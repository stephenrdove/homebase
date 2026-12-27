/**
 * Items: the things in the house. Plain SQL, one function per query.
 */

import type { SQLiteDatabase } from 'expo-sqlite';

import { type Category, isCategory } from '@/lib/categories';
import { type ISODate } from '@/lib/dates';
import { cancelNotification } from '@/lib/notifications';

export type Details = Record<string, string>;

export type Item = {
  id: number;
  name: string;
  category: Category;
  brand: string | null;
  model: string | null;
  installedOn: ISODate | null;
  notes: string | null;
  details: Details;
};

/** What the add/edit form produces. */
export type ItemInput = Omit<Item, 'id'>;

/** A row as SQLite returns it: snake_case columns, `details` still a JSON string. */
type ItemRow = {
  id: number;
  name: string;
  category: string;
  brand: string | null;
  model: string | null;
  installed_on: string | null;
  notes: string | null;
  details: string;
};

function parseDetails(json: string): Details {
  try {
    const value = JSON.parse(json);
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function fromRow(row: ItemRow): Item {
  return {
    id: row.id,
    name: row.name,
    category: isCategory(row.category) ? row.category : 'Other',
    brand: row.brand,
    model: row.model,
    installedOn: row.installed_on,
    notes: row.notes,
    details: parseDetails(row.details),
  };
}

/** Empty strings become NULL so "not set" is stored one way. */
function blankToNull(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function cleanDetails(details: Details): string {
  const cleaned: Details = {};
  for (const [key, value] of Object.entries(details)) {
    const trimmed = value.trim();
    if (trimmed) cleaned[key] = trimmed;
  }
  return JSON.stringify(cleaned);
}

export async function listItems(db: SQLiteDatabase): Promise<Item[]> {
  const rows = await db.getAllAsync<ItemRow>('SELECT * FROM items ORDER BY name COLLATE NOCASE');
  return rows.map(fromRow);
}

export async function getItem(db: SQLiteDatabase, id: number): Promise<Item | null> {
  const row = await db.getFirstAsync<ItemRow>('SELECT * FROM items WHERE id = ?', id);
  return row ? fromRow(row) : null;
}

export async function createItem(db: SQLiteDatabase, input: ItemInput): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO items (name, category, brand, model, installed_on, notes, details)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    input.name.trim(),
    input.category,
    blankToNull(input.brand),
    blankToNull(input.model),
    input.installedOn,
    blankToNull(input.notes),
    cleanDetails(input.details),
  );
  return result.lastInsertRowId;
}

export async function updateItem(db: SQLiteDatabase, id: number, input: ItemInput) {
  await db.runAsync(
    `UPDATE items
     SET name = ?, category = ?, brand = ?, model = ?, installed_on = ?, notes = ?, details = ?
     WHERE id = ?`,
    input.name.trim(),
    input.category,
    blankToNull(input.brand),
    blankToNull(input.model),
    input.installedOn,
    blankToNull(input.notes),
    cleanDetails(input.details),
    id,
  );
}

/** Deletes the item, its reminders and their history, and cancels its alerts. */
export async function deleteItem(db: SQLiteDatabase, id: number) {
  const reminders = await db.getAllAsync<{ notification_id: string | null }>(
    'SELECT notification_id FROM reminders WHERE item_id = ?',
    id,
  );
  await Promise.all(reminders.map((r) => cancelNotification(r.notification_id)));
  // ON DELETE CASCADE (see schema.ts) removes the reminders and history rows.
  await db.runAsync('DELETE FROM items WHERE id = ?', id);
}

export async function countItems(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM items');
  return row?.count ?? 0;
}
