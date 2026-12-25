<div align="center">

# BhashaSarthi

[![React Native](https://img.shields.io/badge/React_Native-0.88-blue?logo=react)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo-58-black?logo=expo)](https://expo.dev)
[![Gemini](https://img.shields.io/badge/Powered_by-Google_Gemini-4285F4?logo=google)](https://ai.google.dev)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open_Source-Yes-brightgreen)](https://github.com/theshivam7/BhashaSarthi)

**Translation between English and 21 Indian languages, powered by Google Gemini.**

[Run it](#run-it) · [What it does](#what-it-does) · [Contribute](#contribute)

</div>

![BhashaSarthi: translate between English and 21 Indian languages. Screens of the language picker, a Telugu translation and the dark theme.](assets/readme-banner.png)

A free, open source app. Type or speak, and see how the translation sounds. Built with React Native (Expo).

**Version 1.0.** There is no ready-made download yet, so you build it yourself. It is not on any app store.

**Tested so far:** live translation in the iOS Simulator, from English into 14 of the 21 Indian languages. Voice input, Android and real phones are not tested yet.

## What it does

- Translates text (up to 500 characters) or speech (up to 60 seconds)
- Detects the language you are translating from
- Shows how the translation sounds, in English letters
- Reads it aloud, if your phone has a voice for that language
- Keeps your last 50 translations on the phone, plus any you pin
- Lets you copy, share or report a translation
- Has light and dark themes

**Languages:** Assamese, Bengali, Bodo, Dogri, English, Gujarati, Hindi, Kannada, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu, Urdu

Quality differs between languages and has not been measured. Bodo and Santali can mix in letters from other scripts.

**Privacy:** translation needs the internet. Your text or recording is sent to Google, and only after you agree in the app.

## Run it

You need Node.js 22.13 or newer, and Android Studio or Xcode. Expo Go does not work.

```bash
git clone https://github.com/theshivam7/BhashaSarthi.git
cd BhashaSarthi
npm install
```

Then connect your own Firebase project:

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. Add an Android or iOS app with the ID `com.theshivam7.BhashaSarthi` (or your own, set in `app.json`).
3. Put `google-services.json` or `GoogleService-Info.plist` in the project root. Git ignores both.
4. In AI Logic, choose the Gemini Developer API.
5. In App Check, register the app (Play Integrity for Android, DeviceCheck for iOS).

No Gemini API key goes into the app or the code.

```bash
npx expo run:android
```

```bash
npx expo run:ios
```

Debug builds print an App Check debug token in the log. Add it under App Check, Manage debug tokens.

## Build an Android APK

1. In App Check, add the SHA-256 fingerprint of your signing key (`npx eas-cli credentials -p android` shows it).
2. So that an APK installed outside Google Play works, set `PLAY_RECOGNIZED` and `LICENSED` to Not required, and require Device integrity ([Firebase guide](https://firebase.google.com/docs/app-check/android/play-integrity-provider)).
3. In EAS, add `google-services.json` as a File [environment variable](https://docs.expo.dev/eas/environment-variables/) named `GOOGLE_SERVICES_JSON` (`preview` environment).
4. Build:

```bash
npx eas-cli build -p android --profile preview
```

An iPhone cannot install an app from GitHub. Use Xcode, or TestFlight with a paid Apple Developer account.

## Develop

```bash
npm test
npm run lint
```

`node scripts/check-model.mjs` tries the app's prompts against the Gemini API without Firebase. Set `GEMINI_API_KEY` in your shell, never in a file.

```
screens/      one file per screen
components/   parts of the screens
navigation/   tabs and stacks
hooks/        translation state and voice recording
services/     Gemini calls through Firebase
utils/        translation logic, prompts, storage, language list
theme/        colors, spacing, type
website/      landing page and privacy policy
```

## Next

Planned for version 2.0: [open source translation that runs on your device](https://github.com/theshivam7/BhashaSarthi/issues/1) and [document translation](https://github.com/theshivam7/BhashaSarthi/issues/2), on Android, iOS and [the web](https://github.com/theshivam7/BhashaSarthi/issues/3).

## Contribute

Issues and pull requests are welcome. Keep changes small, run the tests and linter, and say which platform you tested on.

[MIT license](LICENSE).

---

<div align="center">

Developed by [Shivam Sharma](https://www.linkedin.com/in/theshivam7/), IIT Madras

</div>
