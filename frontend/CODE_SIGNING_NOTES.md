# Code signing notes

These are the signing pieces for Matt's Life:

## Android binary signing

Purpose:

- required for installing the APK
- required for Android to accept future APK upgrades

Key rule:

- future APKs must use the exact same keystore as the first installed APK

Keep safe:

- keystore file
- keystore password
- key alias
- key password

## OTA update code signing

Purpose:

- signs update payloads delivered by `expo-updates`
- separate from APK signing

Keep safe:

- private signing key

Safe to commit if you choose:

- public certificate

Do not commit:

- private key
- keystore
- credentials files

## Repo status right now

Already in repo:

- stable Android package id
- runtime version policy
- EAS build profiles
- `expo-updates` dependency

Still requires your machine and account:

- Expo project initialization
- Android keystore creation or import
- OTA update configuration
- OTA code-signing key generation
