# Learning notes

A tour of the code, for someone who knows a bit of web development and is new to apps.

## Where things live

```
src/
  app/                    Screens. Every file is a route (Expo Router).
    _layout.tsx           Wraps everything: opens the database, sets colors, declares modals
    (tabs)/_layout.tsx    The bottom tab bar
    (tabs)/(home)/        Home tab: overdue and upcoming reminders
    (tabs)/items/         Items tab: everything, grouped by category
    item/new.tsx          Add item (opens as a sheet)
    item/[id]/index.tsx   Item detail: fields, reminders, history
    item/[id]/edit.tsx    Edit item (sheet)
    reminder/new.tsx      Add reminder (sheet)
    reminder/[id].tsx     Edit or delete a reminder (sheet)
  components/             Reusable pieces: buttons, form fields, rows
  db/                     All the SQL: schema, items, reminders
  lib/                    Plain helpers: dates, categories, notifications
  hooks/                  React hooks: theme colors, loading data on focus
  constants/theme.ts      Colors for light and dark mode, spacing
```

Folders in `(parentheses)` group routes without adding to the URL: `(tabs)/items/index.tsx` is the route `/items`. A `[id]` folder or file is a URL parameter: `/item/3` opens `item/[id]/index.tsx` with `id = '3'`.

## How a tap becomes saved data

Follow "Done" on the Home screen:

1. `ReminderRow` (`components/reminder-row.tsx`) calls `onDone`.
2. The Home screen shows a confirmation (`lib/confirm.ts`), then calls `markDone(db, id)`.
3. `markDone` (`db/reminders.ts`) adds a `history` row and moves `next_due_on` forward, in one transaction. Then it cancels the old notification and schedules the next one.
4. The screen calls `reload()`, which re-runs its query and re-renders.

When you come back to a screen, `useFocusQuery` (`hooks/use-focus-query.ts`) loads its data again. That's how the Items list shows an item you just added, without a state-management library.

## React Native vs the web

| On the web | In React Native |
|---|---|
| `<div>` | `<View>` |
| `<p>`, `<span>`, text anywhere | `<Text>`. All text **must** be inside one. |
| `<button>`, `onClick` | `<Pressable onPress>` (see `components/button.tsx`) |
| `<input>` | `<TextInput>`, with `onChangeText` giving you a string |
| CSS files, classes | `StyleSheet.create({...})` objects passed to `style` |
| Styles inherit (font, color) | Mostly don't. Each `<Text>` sets its own, hence `ThemedText`. |
| `display: block` by default | Everything is flexbox, and the default direction is **column** |
| Page scrolls by itself | Nothing scrolls unless it's inside a `<ScrollView>` or list |
| `px`, `rem`, `%` | Unitless numbers (points). `16` is about the same as `16px`. |
| `localStorage`, server DB | SQLite file on the phone (`expo-sqlite`) |
| `confirm()` | `Alert.alert()` |
| `<a href>`, browser history | `router.push()` / `<Link>`; a stack of screens you swipe back through |

Two more things that trip people up:

- **Platform files.** `date-field.ios.tsx` and `date-field.tsx` both exist. On the iPhone the bundler picks the `.ios` file (the native iOS date picker); elsewhere it picks the plain one.
- **Native code.** Some libraries include Swift or Kotlin. Those need a rebuild of the app (`npx expo run:ios`), not just a reload. Expo Go comes with a fixed set of them built in.

## The database

The schema is in `db/schema.ts`. It matches SPEC.md, plus:

- Foreign keys with `ON DELETE CASCADE`, so deleting an item removes its reminders and history in SQLite itself.
- A `user_version` number to track which migrations have run. To change the schema later, **add** a migration to the end of the list. Don't edit one that's already on your phone: it won't run again.

Every query is a plain SQL string with `?` placeholders. Never build SQL by pasting user text into the string.

## Notifications

`lib/notifications.ts` schedules one local alert per reminder, at 9 am on the due date. iOS asks for permission the first time a reminder is saved. If the due date is already past, nothing is scheduled; the reminder still shows as overdue on Home.

The `expo-notifications` plugin in `app.json` sets `enableRemoteNotifications: false`. That leaves out the Push Notifications capability, which a free Apple account can't sign. This is the issue SETUP.md warns about under "Watch for later". Local alerts don't need push.

## Things to try next

- Change a color in `constants/theme.ts` and watch the app update.
- Add a field to a category in `lib/categories.ts`, e.g. `{ key: 'capacity', label: 'Capacity' }` for Plumbing. No database change needed, because it's stored in `details` JSON.
- Replace the app icon (milestone 6): `assets/expo.icon` for iOS.
