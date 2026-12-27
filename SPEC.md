# HomeBase: v1 spec

An iPhone app for keeping track of the things in a house: what they are, their details, and when they were last looked after.

This replaces the broader March 2026 spec for the first build.

## Goals

1. Learn iOS app development with Expo.
2. Ship something small enough to finish and useful enough to keep on your phone.

## In v1

- **Items:** add, edit and delete things like the furnace, roof, or a room's paint.
- **Details:** brand, model, install date, notes, plus a few fields by type (filter size, paint color and code).
- **Reminders:** repeat every N days. Start with the furnace filter.
- **History:** "Mark done" records the date and schedules the next one.
- **Local only:** data stays on the phone. No accounts.

## Not yet

Photos, documents, seasonal checklists, warranty alerts, sharing between phones, cloud sync, Android.

## Screens

| Screen | What it shows |
|---|---|
| Home | Overdue and upcoming reminders, soonest first |
| Items | All items, grouped by category |
| Item detail | Fields, reminders, history, "Mark done" |
| Add/edit item | Form that adapts to the category |

## Stack

- Expo SDK 58, TypeScript
- Expo Router for navigation
- `expo-sqlite` for storage, with plain SQL
- `expo-notifications` for local (on-device) reminders

Left out on purpose: state management, UI kit, ORM, backend. Add one when something hurts without it.

## Data

```
items
  id, name, category, brand, model, installed_on, notes,
  details        -- JSON: { filterSize } or { room, color, code, finish }

reminders
  id, item_id, title, interval_days, next_due_on, notification_id

history
  id, reminder_id, done_on, note
```

- Categories: HVAC, Exterior, Plumbing, Appliance, Paint, Other.
- Dates are stored as `YYYY-MM-DD` in local time.
- Deleting an item deletes its reminders and history, and cancels its notifications.

## Milestones

Each one should run on your phone before you start the next.

1. **Hello, phone:** the template app running on your iPhone.
2. **Items list:** hard-coded items, tap through to a detail screen.
3. **Saving:** SQLite with add, edit and delete.
4. **Reminders:** due dates, "Mark done", history.
5. **Notifications:** an alert on the due date.
6. **Polish:** app icon, empty states, dark mode.

## Done means

You can add your furnace, get told when the filter is due, mark it done, and see when you last did it.
