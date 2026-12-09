# SPEC

## Problem

When I can't sleep, I pick up my phone and end up scrolling. I'd be better off with a calming meditation as the first thing I see.

## Target user

Someone with trouble sleeping who is willing to choose the hours when they want help.

## Features for v0.1

1. **Meditation list:** a preselected list from `data/meditations.json` (title, length, link). Tapping one opens its link.
2. **Night window:** the user picks a start and end time in Settings, saved on the device. There is no built-in default. Windows that cross midnight work.
3. **Night-first screen:** when the app opens inside the window, the meditation list is the first screen. Outside it, a short "not night time" screen with a **Browse anyway** button.

## Added after v0.1

- **Your own audio:** the user can add an audio file from their own device (MP3, M4A, WAV and similar, up to 100 MB). On a phone the app keeps a copy on that device and plays it inside the app. On the web it lasts until the page is reloaded. Files never leave the device and are never committed to the repo. Own files can be removed.
- **Your own YouTube links:** the user can paste a YouTube video or playlist link (watch, youtu.be, shorts, live, embed or playlist). It is checked, cleaned up into a standard link, titled from YouTube (or the user's own title), and saved on the device. Links open in YouTube and can be removed.

## Out of scope

- Accounts or login inside the app, and any backend or server upload
- LLM or AI features
- Audio or video files in the repo (the preselected list is links only; own files stay on the user's device)
- Detecting phone unlock or taking over the lock screen (not possible on iOS; Android-only stretch goal)
- Hosting, paid services, a polished UI

## Tech stack

Expo (React Native) with TypeScript. One codebase for phone (Expo Go) and web (`npx expo start --web`). Settings and the list of own files stored on-device (AsyncStorage). Own files are picked with `expo-document-picker`, copied with `expo-file-system` and played with `expo-audio`. Jest for tests.

## How to run it

See README.md: `npm install`, then `npx expo start` or `npx expo start --web`. Optional `Containerfile` serves the web build.

## How to test it

`npm test` runs unit tests for `isNight(now, window)`: inside the window, outside it, windows that cross midnight, and edge times. Manual check: change the window in Settings and confirm the first screen changes.

## Notification workaround

A local notification scheduled at the start of the window ("Can't sleep? Tap for a meditation") opens the app to the list.
