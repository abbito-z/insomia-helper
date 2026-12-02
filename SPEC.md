# SPEC

## Problem
People who can't sleep pick up their phone at night and end up scrolling. They'd be better off with a calming meditation as the first thing they see.

## Target user
Someone with trouble sleeping who is willing to choose the hours when they want help.

## Features for v0.1
1. **Meditation list:** a preselected list from `data/meditations.json` (title, length, link). Tapping one opens its link.
2. **Night window:** the user picks a start and end time in Settings, saved on the device. There is no built-in default. Windows that cross midnight work.
3. **Night-first screen:** when the app opens inside the window, the meditation list is the first screen. Outside it, a short "not night time" screen with a **Browse anyway** button.

## Out of scope
- Accounts or login inside the app, and any backend
- LLM or AI features
- Audio or video files in the repo (links only)
- Detecting phone unlock or taking over the lock screen (not possible on iOS; Android-only stretch goal)
- Hosting, paid services, a polished UI

## Tech stack
Expo (React Native) with TypeScript. One codebase for phone (Expo Go) and web (`npx expo start --web`). Settings stored on-device (AsyncStorage). Jest for tests.

## How to run it
See README.md: `npm install`, then `npx expo start` or `npx expo start --web`. Optional `Containerfile` serves the web build.

## How to test it
`npm test` runs unit tests for `isNight(now, window)`: inside the window, outside it, windows that cross midnight, and edge times. Manual check: change the window in Settings and confirm the first screen changes.

## Notification workaround
A local notification scheduled at the start of the window ("Can't sleep? Tap for a meditation") opens the app to the list.
