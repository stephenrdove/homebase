@AGENTS.md

## This project

HomeBase is a learning project: the owner is new to app development. Explain React Native and Expo concepts briefly when they come up, and keep code plain and well commented.

- Read `SPEC.md` for scope. Anything under "Not yet" stays out unless the owner asks.
- Stack is fixed by the spec: Expo Router, `expo-sqlite` with plain SQL, `expo-notifications` for local alerts. No state library, UI kit, ORM or backend.
- Data access lives in `src/db/`; screens call those functions with `useSQLiteContext()`. Screens reload on focus with `useFocusQuery`.
- Dates are `YYYY-MM-DD` strings in local time. Use the helpers in `src/lib/dates.ts`, never `new Date(string)` or `toISOString()`.
- Schema changes: append a migration in `src/db/schema.ts`. Never edit a shipped one.
- Anything that changes a reminder's due date must reschedule its notification (see `reschedule` in `src/db/reminders.ts`).
- The app targets iPhone. Web and Android don't need to work.
