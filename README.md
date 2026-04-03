# Southern Culture on the Fly Reader

A lightweight Expo/React Native mobile app for browsing and reading the latest issue and back issues from [southerncultureonthefly.com](https://www.southerncultureonthefly.com/).

## Features

- Fetches issues from the site's WordPress API.
- Highlights the newest issue as **Current Issue**.
- Lists all older entries under **Back Issues**.
- Opens each issue in an in-app browser for comfortable reading.
- Pull to refresh support.

## Tech Stack

- Expo + React Native
- TypeScript
- `react-native-webview` for embedded reading

## Getting Started

```bash
npm install
npm run start
```

Then run on iOS/Android via Expo Go or simulator.

## Notes

If the website API structure changes, adjust the endpoint mapping in `src/services/issues.ts`.
