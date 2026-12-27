/**
 * Reminders and their history.
 *
 * Every function that changes a reminder's due date also keeps its scheduled
 * notification in step: cancel the old one, schedule a new one, save its id.
 */

import type { SQLiteDatabase } from 'expo-sqlite';

import { addDays, type ISODate, today } from '@/lib/dates';
import { cancelNotification, scheduleReminderNotification } from '@/lib/notifications';

export type Reminder = {
  id: number;
  itemId: number;
  title: string;
  intervalDays: number;
  nextDueOn: ISODate;
  notificationId: string | null;
};

/** A reminder plus the name of its item, for the Home screen. */
export type UpcomingReminder = Reminder & { itemName: string; itemCategory: string };

export type HistoryEntry = {
  id: number;
  reminderId: number;
  reminderTitle: string;
  doneOn: ISODate;
  note: string | null;
};

export type ReminderInput = {
  title: string;
  intervalDays: number;
  nextDueOn: ISODate;
};

type ReminderRow = {
  id: number;
  item_id: number;
  title: string;
  interval_days: number;
  next_due_on: string;
  notification_id: string | null;
};

function fromRow(row: ReminderRow): Reminder {
  return {
    id: row.id,
    itemId: row.item_id,
    title: row.title,
    intervalDays: row.interval_days,
    nextDueOn: row.next_due_on,
    notificationId: row.notification_id,
  };
}

// ---------- Reading ----------

export async function listUpcoming(db: SQLiteDatabase): Promise<UpcomingReminder[]> {
  const rows = await db.getAllAsync<ReminderRow & { item_name: string; item_category: string }>(
    `SELECT reminders.*, items.name AS item_name, items.category AS item_category
     FROM reminders
     JOIN items ON items.id = reminders.item_id
     ORDER BY reminders.next_due_on, items.name COLLATE NOCASE`,
  );
  return rows.map((row) => ({
    ...fromRow(row),
    itemName: row.item_name,
    itemCategory: row.item_category,
  }));
}

export async function listRemindersForItem(
  db: SQLiteDatabase,
  itemId: number,
): Promise<Reminder[]> {
  const rows = await db.getAllAsync<ReminderRow>(
    'SELECT * FROM reminders WHERE item_id = ? ORDER BY next_due_on',
    itemId,
  );
  return rows.map(fromRow);
}

export async function getReminder(db: SQLiteDatabase, id: number): Promise<Reminder | null> {
  const row = await db.getFirstAsync<ReminderRow>('SELECT * FROM reminders WHERE id = ?', id);
  return row ? fromRow(row) : null;
}

export async function listHistoryForItem(
  db: SQLiteDatabase,
  itemId: number,
): Promise<HistoryEntry[]> {
  const rows = await db.getAllAsync<{
    id: number;
    reminder_id: number;
    reminder_title: string;
    done_on: string;
    note: string | null;
  }>(
    `SELECT history.id, history.reminder_id, history.done_on, history.note,
            reminders.title AS reminder_title
     FROM history
     JOIN reminders ON reminders.id = history.reminder_id
     WHERE reminders.item_id = ?
     ORDER BY history.done_on DESC, history.id DESC`,
    itemId,
  );
  return rows.map((row) => ({
    id: row.id,
    reminderId: row.reminder_id,
    reminderTitle: row.reminder_title,
    doneOn: row.done_on,
    note: row.note,
  }));
}

// ---------- Writing ----------

async function getItemName(db: SQLiteDatabase, itemId: number) {
  const row = await db.getFirstAsync<{ name: string }>('SELECT name FROM items WHERE id = ?', itemId);
  return row?.name ?? 'HomeBase';
}

/** Schedules the alert for a reminder's current due date and saves its id. */
async function reschedule(db: SQLiteDatabase, reminder: Reminder) {
  await cancelNotification(reminder.notificationId);
  const notificationId = await scheduleReminderNotification({
    itemName: await getItemName(db, reminder.itemId),
    title: reminder.title,
    dueOn: reminder.nextDueOn,
  });
  await db.runAsync(
    'UPDATE reminders SET notification_id = ? WHERE id = ?',
    notificationId,
    reminder.id,
  );
}

export async function createReminder(
  db: SQLiteDatabase,
  itemId: number,
  input: ReminderInput,
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO reminders (item_id, title, interval_days, next_due_on) VALUES (?, ?, ?, ?)',
    itemId,
    input.title.trim(),
    input.intervalDays,
    input.nextDueOn,
  );
  const id = result.lastInsertRowId;
  await reschedule(db, { id, itemId, ...input, notificationId: null });
  return id;
}

export async function updateReminder(db: SQLiteDatabase, id: number, input: ReminderInput) {
  const existing = await getReminder(db, id);
  if (!existing) return;
  await db.runAsync(
    'UPDATE reminders SET title = ?, interval_days = ?, next_due_on = ? WHERE id = ?',
    input.title.trim(),
    input.intervalDays,
    input.nextDueOn,
    id,
  );
  await reschedule(db, { ...existing, ...input });
}

export async function deleteReminder(db: SQLiteDatabase, id: number) {
  const existing = await getReminder(db, id);
  await cancelNotification(existing?.notificationId);
  await db.runAsync('DELETE FROM reminders WHERE id = ?', id);
}

/**
 * "Mark done": records the date in history and moves the reminder to
 * `doneOn + interval_days`.
 */
export async function markDone(
  db: SQLiteDatabase,
  reminderId: number,
  opts: { doneOn?: ISODate; note?: string } = {},
) {
  const reminder = await getReminder(db, reminderId);
  if (!reminder) return;

  const doneOn = opts.doneOn ?? today();
  const nextDueOn = addDays(doneOn, reminder.intervalDays);

  // Both writes succeed together or not at all.
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO history (reminder_id, done_on, note) VALUES (?, ?, ?)',
      reminderId,
      doneOn,
      opts.note?.trim() || null,
    );
    await db.runAsync('UPDATE reminders SET next_due_on = ? WHERE id = ?', nextDueOn, reminderId);
  });

  await reschedule(db, { ...reminder, nextDueOn });
}

export async function deleteHistoryEntry(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM history WHERE id = ?', id);
}

/** Re-creates every alert for an item, e.g. after it was renamed. */
export async function rescheduleItemReminders(db: SQLiteDatabase, itemId: number) {
  for (const reminder of await listRemindersForItem(db, itemId)) {
    await reschedule(db, reminder);
  }
}
