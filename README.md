# BhashaSarthi

A free, open source translation app for English and 21 Indian languages, built with React Native (Expo) and Google Gemini.

Status: in development. It is not yet published on any app store.

## Features

- Translate typed text, up to 500 characters
- Voice input, up to 60 seconds: Gemini transcribes and translates it
- Listen to a translation, if your phone has a voice for that language
- Swap languages and text
- History of the last 50 translations, stored on the device
- Copy, share or report a translation
- Search in the language picker

An internet connection is required. Text and recordings are sent to Google to be translated.

## Supported languages

Assamese, Bengali, Bodo, Dogri, English, Gujarati, Hindi, Kannada, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu, Urdu

Quality differs between languages and has not been benchmarked.

## Setup

You need Node.js 22.13 or newer, and Android Studio or Xcode. Expo Go does not work, because the app uses native Firebase modules.

### 1. Install

```bash
git clone https://github.com/theshivam7/BhashaSarthi.git
cd BhashaSarthi
npm install
```

### 2. Create a Firebase project

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. Add an Android app (and an iOS app if needed) with the ID `com.theshivam7.BhashaSarthi`, or your own ID in `app.json`.
3. Put `google-services.json` and `GoogleService-Info.plist` in the project root. Both are ignored by Git.
4. Open AI Logic and choose the Gemini Developer API.
5. Open App Check and register your apps: Play Integrity for Android, DeviceCheck for iOS.

No Gemini API key is stored in the app. Do not add one to the code or to a `.env` file.

### 3. Run

```bash
npx expo run:android
```

or

```bash
npx expo run:ios
```

Debug builds print an App Check debug token in the device log. Register it under App Check, then Manage debug tokens.

### EAS builds

The config files are not committed, so upload them as [EAS file environment variables](https://docs.expo.dev/eas/environment-variables/) named `GOOGLE_SERVICES_JSON` and `GOOGLE_SERVICE_INFO_PLIST`.

## Development

```bash
npm test
npm run lint
```

```
App.js        navigation and theme
screens/      one file per screen
components/   language bar, result card, language list item
hooks/        voice recording
services/     Gemini calls through Firebase AI Logic
utils/        translation logic, storage, colors, language list, in-app text
tests/        unit tests for utils/translation.js
website/      landing page and privacy policy
```

## Contributing

Issues and pull requests are welcome. Keep changes focused, run the tests and the linter, and say which platform you tested on.

## License

[MIT](LICENSE). Developed by [Shivam Sharma](https://www.linkedin.com/in/theshivam7/).
