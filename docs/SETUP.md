# MacBook and iPhone setup

Checked December 13, 2026. Expo changes quickly, so trust its docs if they differ: https://docs.expo.dev

## 1. Tools on the Mac

1. Update macOS.
2. Install **Xcode** from the Mac App Store. Open it once and let it install the iOS components.
3. Check Node with `node -v`. You need 22.13+ (on 22), 24.3+ (on 24), or 26+.

## 2. Create the project

```bash
npx create-expo-app@latest homebase --template default@sdk-58
cd homebase
npx expo start
```

Press `i` to open it in the iOS Simulator. Edit a screen in `src/app/` and watch it update.

## 3. Put it on your iPhone

**Try Expo Go first (quickest).**

1. Install Expo Go from the App Store.
2. Make a free Expo account. Sign in on the Mac (`npx expo login`) and in the phone app.
3. Run `npx expo start` and scan the QR code with the iPhone camera. Use the same Wi-Fi for both.

Sources disagree on whether the App Store version of Expo Go has caught up to SDK 58, and Expo's setup page still describes a route that needs the paid Apple program. If Expo Go won't open your project, skip it and use the next option.

**Build it yourself (free Apple account).**

1. In Xcode, go to Settings, then Accounts, and add your Apple Account.
2. Plug in the iPhone and tap "Trust".
3. On the iPhone, turn on Developer Mode (Settings, Privacy & Security).
4. Run `npx expo run:ios --device --configuration Release` and pick your phone. This version works without your Mac running. Leave off `--configuration Release` while coding if you want fast reload (your Mac has to stay running).

If signing fails, open `ios/homebase.xcworkspace` in Xcode and select your "Personal Team" under Signing & Capabilities.

With a free account the app stops opening after 7 days. Run the Release command again to reinstall. Don't delete the app first, or you'll lose its saved data.

## Watch for later

When you add `expo-notifications`, free signing may fail with a Push Notifications capability error. Your reminders are local and don't need push, so the fix is to remove that entitlement. Ask Claude Code to handle it if it comes up.

## 4. Start building

Put `SPEC.md` in the project folder, open Claude Code there, and try:

> Read SPEC.md. We're on milestone 2. I'm new to app development, so explain the plan and the React Native differences from web before writing code.
