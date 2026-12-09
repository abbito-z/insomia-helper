# insomia-helper

> **When I can't sleep, I pick up my phone** and waste time scrolling. The smallest version is **a mobile app** that **opens to a short list of preselected meditations when I open it during a night window I choose**.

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

The container builds the web version and serves it with nginx. The phone version runs through Expo Go only.

Run the tests:

```bash
npm test
```

### Troubleshooting

- **`Cannot find module 'metro/...'` when starting Expo:** delete `node_modules` and run `npm ci`.
- **Container runs but `http://localhost:8080` won't load on Windows:** Podman's WSL machine may not be forwarding `localhost`. Open the machine's address instead. Run `wsl -d podman-machine-default ip -4 addr show eth0` to find it, then open `http://<that address>:8080`.

## How to use it

1. On first launch the app asks for your night window in 24-hour time, for example start `23:00` and end `05:00`. Windows that cross midnight work.
2. Open the app (or switch back to it) during that window: the first screen is the meditation list.
3. Tap a meditation to open its YouTube video or playlist. Outside the window, the app shows a short "not night time" screen with **Browse anyway** and **Change night window** buttons.
4. Change the window any time from **Settings** on the meditation list.
5. On a phone, the app asks to send notifications when you save. Allow it and you get a daily reminder at the start of your window ("Can't sleep? Tap for a meditation instead of scrolling."). Tapping it opens the meditation list. Changing the window moves the reminder. The web version has no reminder.
6. To use your own recording, tap **+ Add your own audio** at the top of the list and pick an audio file (MP3, M4A, WAV and similar, up to 100 MB). It appears under **Your meditations** with **Play** and **Remove** buttons. While it plays, its card shows a progress bar with elapsed and total time, and a bar at the bottom of the screen keeps **Play/Pause** and **Stop** in reach as you scroll. Drag the knob on either progress bar to scrub (the time follows your finger and the audio jumps there when you let go), or tap the bar to jump straight to a point. The bottom bar also has **−15s** and **+15s** buttons. Pressing **Play** after a file finishes starts it over. On a phone the app keeps its own copy on the device. On the web it lasts until you reload the page. Your files are never uploaded anywhere.
7. To add a YouTube video or playlist you like, tap **+ Add a YouTube link**, paste the link (from YouTube's **Share** button) and tap **Add**. The title is filled in from YouTube if you leave it blank. Links are saved on your device, on the phone and the web, and open in YouTube when tapped. Anything that isn't a YouTube video or playlist link is rejected with a message.

Example: with a window of `23:00` to `05:00`, opening the app at 2:10 AM shows "Can't sleep?" and the list; opening it at 2:10 PM shows "It's not night time yet". Typing `25:00` shows "Use 24-hour times like 23:00 and 05:30." instead of saving.

## Settings

| Setting | Meaning | Default |
| --- | --- | --- |
| Night window start / end | Hours when the meditation list is shown first | none; you choose on first launch |

The window is saved on your device only. There are no API keys, accounts, or secrets.

## Limits

iOS does not let apps detect when the phone is unlocked, and Expo Go cannot on Android either. The app checks the time whenever it opens, and a notification at the start of your window can open it for you.

## Status

MVP in progress. Work is tracked in GitHub Issues.
