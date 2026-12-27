/**
 * Creates and upgrades the database. Runs every time the app opens, from
 * `<SQLiteProvider onInit={migrate}>` in `src/app/_layout.tsx`.
 *
 * SQLite keeps a number called `user_version` in the database file. Each entry in
 * MIGRATIONS moves the schema up one version, so a phone that already has data
 * only runs the steps it hasn't seen. To change the schema later, add a new entry
 * at the end: never edit one that has already shipped to your phone.
 */

import type { SQLiteDatabase } from 'expo-sqlite';

const MIGRATIONS: string[] = [
  // Version 1: the v1 schema from SPEC.md.
  `
  CREATE TABLE items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    category     TEXT NOT NULL,
    brand        TEXT,
    model        TEXT,
    installed_on TEXT,
    notes        TEXT,
    details      TEXT NOT NULL DEFAULT '{}'
  );

  CREATE TABLE reminders (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id         INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    interval_days   INTEGER NOT NULL CHECK (interval_days > 0),
    next_due_on     TEXT NOT NULL,
    notification_id TEXT
  );

  CREATE TABLE history (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    reminder_id INTEGER NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
    done_on     TEXT NOT NULL,
    note        TEXT
  );

  CREATE INDEX reminders_item_id ON reminders(item_id);
  CREATE INDEX reminders_next_due_on ON reminders(next_due_on);
  CREATE INDEX history_reminder_id ON history(reminder_id);
  `,
];

export async function migrate(db: SQLiteDatabase) {
  // Foreign keys are off by default in SQLite and must be turned on for every
  // connection. They make "delete an item" also delete its reminders and history.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version];
    const next = version + 1;
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
      await db.execAsync(`PRAGMA user_version = ${next}`);
    });
    version = next;
  }
}
