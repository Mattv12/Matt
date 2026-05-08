# Mobile build and release flow

This file is the practical path for getting Matt's Life onto your Android phone, testing it, and updating it safely later.

## 1. First-time machine setup

Install these on your computer:

- Node.js LTS
- npm
- Android Studio if you want local native Android builds
- Expo account

Then install project packages:

```powershell
cd frontend
copy .env.example .env
npm install
```

## 2. Daily development

Run the backend:

```powershell
cd ..
uvicorn backend.main:app --reload
```

Run the mobile app:

```powershell
cd frontend
npm run start
```

Useful commands:

- `npm run start:clear` clears Metro cache
- `npm run start:tunnel` is helpful when LAN networking is flaky
- `npm run doctor` runs Expo health checks
- `npm run typecheck` runs the TypeScript check

## 3. Device debugging that feels like the real app

The repo now includes `expo-dev-client`, which is the right way to debug native behavior, notifications, and updates on a real phone.

Build the Android development client:

```powershell
cd frontend
npm run build:development:android
```

Install that build on your phone, then connect it to Metro:

```powershell
cd frontend
npm run start
```

Inside the app, use the **System check** screen from the dashboard to verify:

- backend connectivity
- notification permissions
- runtime version
- current update state

## 4. Sideloadable APK for your phone

For an installable APK outside the Play Store:

```powershell
cd frontend
npm run build:preview:android
```

That uses the `preview` profile in `eas.json`, which is configured for internal distribution and APK output.

If you want the build generated on your own machine instead of Expo's servers:

```powershell
cd frontend
npm run build:preview:android:local
```

## 5. How Android upgrades will keep working

Android will only install a newer APK as an upgrade if it is signed by the same keystore as the currently installed app.

That means:

- your first installed APK establishes the signing identity
- every later APK update must use the same keystore
- if the keystore changes, Android treats it like a different app

## 6. Signing strategy

You have two good options:

### Option A: Let EAS manage Android signing

This is the easiest path.

- run your first Android EAS build
- let EAS generate and store the keystore
- download and back up the keystore details after setup

This is a strong option if you want simple repeatable builds.

### Option B: Bring your own keystore

This is the better path if you want to own the signing material directly.

In that case you generate the keystore yourself and provide it to Expo/EAS when asked.

Do not commit the keystore into Git.

## 7. OTA updates between APK releases

The repo is now file-configured for EAS Update:

- `frontend/app.json` includes the Expo update URL and runtime policy
- `frontend/eas.json` maps build profiles to matching channels and EAS environments

Because the update URL is embedded in the native binary, install one fresh build after this config change before relying on OTA updates.

Use a preview build for that first OTA-ready install:

```powershell
cd frontend
npm run build:preview:android
```

After that, an update command looks like:

```powershell
cd frontend
npm run update:preview -- --message "Fix task detail layout"
```

On Expo SDK 55+, the `--environment` flag matters for `eas update`.

Important: `eas update --environment preview` does not read values from the `env` field in `eas.json`, and it does not use your local `.env` files. Set `EXPO_PUBLIC_API_URL` in the Expo dashboard for the matching EAS environment before publishing.

## 8. Cryptographic signing for OTA updates

APK signing and OTA update signing are different things.

- APK signing proves the Android app binary is from the same publisher
- OTA code signing proves the downloaded update payload is signed by your update key

With the base OTA config now committed, the remaining optional step is OTA code signing. The private key must stay private and should not be committed.

## 9. When you need a new binary instead of an OTA update

Make a new APK or store build if you change:

- native libraries
- Expo SDK version
- permissions
- `app.json`
- package dependencies with native code

OTA updates are best for:

- UI fixes
- copy changes
- JavaScript logic fixes
- styling
- image/assets

## 10. Release habit I recommend

1. Build a development client and debug on your phone.
2. Build a preview APK and sideload it.
3. Lock down the signing strategy and back up the keystore.
4. Configure `expo-updates`.
5. Add OTA code signing after the update flow is working.
