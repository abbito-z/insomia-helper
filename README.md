# insomia-helper

> **People who can't sleep** waste time scrolling when they pick up their phone at night. The smallest version is **a mobile app** that **opens to a short list of preselected meditations when you open it during a night window you choose**.

## Prerequisites

- Node.js 20 or newer
- For a phone: the **Expo Go** app (iOS or Android)
- Optional: Podman, for the container (web version)

## Run it

```bash
git clone https://github.com/abbito-z/insomia-helper.git
cd insomia-helper
npm install
npx expo start          # scan the QR code with Expo Go
npx expo start --web    # or open the web version in a browser
```

With the container (web version):

```bash
podman build -t insomia-helper .
podman run --rm -p 8080:80 insomia-helper   # then open http://localhost:8080
```

> The app code and Containerfile are being added in upcoming PRs; see GitHub Issues.

## How to use it

1. On first launch, open **Settings** and choose your night window (for example 11:00 PM to 5:00 AM).
2. Open the app during that window: the first screen is the meditation list.
3. Tap a meditation to open it. Outside the window, the app shows a short "not night time" screen with a **Browse anyway** button.

## Settings

| Setting | Meaning | Default |
| --- | --- | --- |
| Night window start / end | Hours when the meditation list is shown first | none; you choose on first launch |

There are no API keys, accounts, or secrets.

## Limits

iOS does not let apps detect when the phone is unlocked, and Expo Go cannot on Android either. The app checks the time whenever it opens, and a notification at the start of your window can open it for you.

## Status

MVP in progress. Work is tracked in GitHub Issues.
