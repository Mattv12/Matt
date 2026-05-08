# Matt's Life

This repo is now structured as a mobile-first life tracking app:

- `backend/` is a FastAPI API with SQLite, projects, tasks, dashboard data, and the reminder worker.
- `frontend/` is now an Expo React Native app using Expo Router, bottom tabs, stack detail screens, and a modal quick-add flow.

## Current architecture

- Phone app: React Native with Expo
- Navigation: Expo Router
- Backend: FastAPI
- UI direction: card-based dashboard
- Notifications: Expo local task reminders scheduled from backend task data

## Run the backend

Run this from the repo root, not from `frontend/`.

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r backend\requirements.txt
uvicorn backend.main:app --reload
```

The backend reads the root `.env` file. You can start from `.env.example`.

## Run the mobile app

Install Node.js first if it is not on your machine yet, then:

```powershell
cd frontend
copy .env.example .env
npm install
npx expo start
```

For Android emulators the app defaults to `http://10.0.2.2:8000`. For iOS simulators it defaults to `http://127.0.0.1:8000`. For a physical phone, set `EXPO_PUBLIC_API_URL` to your computer's LAN IP, for example `http://192.168.1.25:8000`.

The mobile app now includes:

- `expo-dev-client` for real device debugging
- `expo-updates` for OTA-ready releases
- a built-in **System check** screen for backend health, notification status, runtime info, and OTA diagnostics

## Build, install, and update strategy

The mobile app now includes baseline EAS build profiles in `frontend/eas.json`:

- `development`: internal development build for device debugging
- `preview`: internal APK build for sideloading and review
- `production`: store/release build profile

### What is already configured

- Stable app IDs in `frontend/app.json`
- Android package name: `com.mattslife.mobile`
- iOS bundle identifier: `com.mattslife.mobile`
- Initial app version metadata
- Runtime version policy for future OTA compatibility

### What is not committed on purpose

- Android keystores
- `credentials.json`
- private signing keys
- any account-specific Expo project identifiers

These should stay out of Git.

### Recommended workflow

1. Local coding and UI debugging

```powershell
cd frontend
npx expo start
```

2. Device-grade debugging with a development build

Expo recommends a development build for production-style debugging:

```powershell
cd frontend
npm run build:development:android
```

3. Sideloadable APK for Android phone installs

```powershell
cd frontend
npm run build:preview:android
```

That profile is set to generate an APK for direct installation on Android devices.

4. Local build debugging on your own machine

```powershell
cd frontend
npm run build:preview:android:local
```

### Updating the installed app later

There are two different update mechanisms:

- New APK or AAB binary: required when native code, native libraries, permissions, or app config changes
- Over-the-air JavaScript update: good for UI fixes, copy changes, logic fixes, and asset updates between binary releases

For OTA updates with Expo, the next steps are:

```powershell
cd frontend
npm run build:preview:android
```

The OTA file configuration is now committed in the repo. Before relying on OTA updates, install one fresh build that includes the embedded update URL and runtime metadata.

After that, publish updates with:

```powershell
cd frontend
npm run update:preview -- --message "Polish task cards"
```

If you publish with `--environment`, remember that Expo will use EAS environment variables for that environment instead of your local `.env` file. Set `EXPO_PUBLIC_API_URL` in the Expo dashboard for `preview` and `production` before publishing updates from those channels.

### Signing

- Android app installs and upgrades require the same signing key
- If you sideload future APK updates, they must be signed with the same keystore as the first installed APK
- EAS can manage those signing credentials for you, or you can provide your own local credentials

### Cryptographic signing for OTA updates

If you want signed over-the-air updates too, Expo supports end-to-end update code signing. That is separate from APK signing and uses a private key plus certificate. It should be set up only after EAS Update is configured.

For a fuller step-by-step path, see:

- `frontend/BUILD_AND_RELEASE.md`
- `frontend/CODE_SIGNING_NOTES.md`

## Back up and restore data

The Android app is only the phone interface. Your saved projects, tasks, notes, and reminder state live in the backend SQLite database at `data/life_tracker.db`.

Before major commits, GitHub-triggered builds, production builds, server moves, or risky data work, create a timestamped backup:

```powershell
python scripts\backup_data.py
```

Backups are written to `backups/`, which is intentionally ignored by Git.

To restore a backup, stop the backend first, then run:

```powershell
python scripts\restore_data.py backups\life_tracker-YYYYMMDDTHHMMSSZ.db --yes
```

The restore script makes one automatic safety copy of the current database before overwriting it.

## Notes

- The old plain web placeholder was removed because it was empty.
- The dashboard, tasks, and projects tabs all read from FastAPI.
- Task detail screens can mark tasks complete.
- The modal can create tasks and projects quickly.
- The app currently schedules local Expo notifications from task reminder data. Your existing backend Twilio reminder worker is still there, so we can later decide whether you want SMS, Expo push, or both.
