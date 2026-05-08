# Credentials checklist

This is the practical list of accounts, keys, and secrets for Matt's Life.

## Make now

### 1. Expo account

Needed for:

- EAS Build
- internal Android builds
- EAS Update later

What to save:

- Expo account email
- Expo account password or password-manager entry
- 2FA backup codes if you enable two-factor authentication

## 2. Android signing choice

You have two options.

### Option A: Let EAS manage the Android keystore

This is the simplest option.

What happens:

- during your first Android build, EAS can generate the keystore for you
- Expo stores it for future builds

What you should back up afterward:

- downloaded keystore file if you export it
- keystore password
- key alias
- key password

Important:

- do not rely on copying a key string by itself
- the most important backup is the actual keystore file plus its passwords and alias

### Option B: Make your own Android keystore

This is better if you want direct control of the signing file from day one.

What you will need to save:

- `.jks` or `.keystore` file
- keystore password
- key alias
- key password

## 3. Root app env values

Needed only if you want SMS reminders through Twilio.

File:

- root `.env`

Values:

- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_FROM_NUMBER`
- `TWILIO_TO_NUMBER`

## Make later when we turn on specific features

### 4. EAS Update code signing

Needed for:

- cryptographically signed OTA updates

What to save:

- private key file
- public certificate

Important:

- private key stays private and should not go in Git
- this is separate from Android APK signing
- according to Expo docs, EAS Update code signing is available on EAS Production or Enterprise plans

### 5. Firebase / FCM credentials

Needed only if we move from local reminders to remote Android push notifications.

What to save:

- Firebase project name
- FCM V1 service account JSON file

### 6. Apple Developer credentials

Needed only if we build for iPhone or use iOS push notifications.

What to save:

- Apple Developer account
- APNs key details if we enable iOS push

### 7. Store accounts

Needed only if you publish to app stores.

What to save:

- Google Play Developer account details for Android store release
- Apple Developer Program details for App Store release

## Recommended backup set

If you use a thumbdrive, keep these in one encrypted folder:

- keystore file
- a text file with keystore password, key alias, and key password
- Expo account recovery details
- Twilio account details
- future OTA code-signing private key and certificate

## Current status of this repo

Already set up:

- Expo app config
- EAS build profiles
- dev client dependency
- OTA-ready dependency
- local reminder scheduling

Not set up yet:

- Expo project linkage from your account
- Android keystore creation/import
- Firebase FCM
- iOS Apple credentials
- OTA code-signing key pair
