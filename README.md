# HomeBase

An iPhone app for keeping track of the things in a house: what they are, their details, and when they were last looked after.

- [SPEC.md](SPEC.md): what v1 does and doesn't do
- [docs/SETUP.md](docs/SETUP.md): getting the Mac and iPhone ready
- [docs/LEARNING.md](docs/LEARNING.md): a tour of the code, and how React Native differs from the web

## Run it

```bash
npm install
npx expo start          # press i for the iOS Simulator, or scan the QR code with Expo Go
```

To install it on your iPhone with a free Apple account (see SETUP.md for the one-time steps):

```bash
npx expo run:ios --device --configuration Release
```

## Checks

```bash
npm run typecheck       # TypeScript
npm run lint            # ESLint
```

## Status

A first draft of every v1 milestone is in place. None of it has been run on a phone yet, so treat each milestone as "written, needs trying" until it works on yours.

| Milestone | State |
|---|---|
| 1. Hello, phone | Template app created with Expo SDK 58 |
| 2. Items list | Done, with real data rather than hard-coded items |
| 3. Saving | SQLite with add, edit and delete |
| 4. Reminders | Due dates, "Done", history |
| 5. Notifications | 9 am alert on the due date, on the phone |
| 6. Polish | Empty states and dark mode done; app icon still the Expo default |
