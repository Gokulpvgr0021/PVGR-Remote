# NAUX PARTY — The aux, handled.

Party games, DJ music player, quiz, spin wheel and local party mode. Pure HTML/CSS/JS, no dependencies, works offline as an installable PWA.

## What works
- DJ player: add songs from your phone or drag and drop, shuffle, repeat all/one, previous/next, seek, volume, queue ("play next"), remove, clear. Songs stay in your browser and are never uploaded. The playlist is cleared when you reload (browsers can't keep file access), so re-add songs each session.
- Truth or Dare, Would You Rather, Never Have I Ever, Challenges, Activities, Quiz (with Tamil cinema), Spin the Wheel, Quick Games. All support your own custom content.
- Party Mode: one device, players take turns. This is **local mode only**.
- Settings: theme, sound, vibration, volume, player names, backup export/import, reset, clear data.

## Online multiplayer
Not included. Rooms are local to one device. Adding online rooms needs a real-time backend such as Firebase (free tier): create a project at console.firebase.google.com, enable Realtime Database, and wire room codes to database paths in `app.js`.

## Deploy on GitHub Pages (from an Android phone)
1. Unzip NAUX_PARTY.zip with the Files app (tap the zip, then Extract).
2. In Chrome, open github.com and sign in (or create a free account). Use Menu ⋮ → Desktop site if buttons look cramped.
3. Tap + → New repository. Name it `naux-party`, set Public, tap Create repository.
4. Tap "uploading an existing file". Select all extracted files (index.html, style.css, app.js, manifest.json, service-worker.js, the three icon PNGs, README.md). Tap Commit changes.
5. Go to Settings → Pages. Under Branch choose `main` and `/ (root)`, then Save.
6. Wait 1–2 minutes. Your site is at `https://YOUR-USERNAME.github.io/naux-party/`.
7. Open it in Chrome, tap ⋮ → Add to Home screen (or Settings → Install app inside the site).

## Notes
- The site must be served over https (GitHub Pages is) for install and offline support.
- After updating files, change `naux-party-v1` in `service-worker.js` so phones fetch the new version.

## App feel
The site runs fullscreen when installed, has Android back-button navigation between screens, no pull-to-refresh, no text selection or zoom, press animations, and home-screen shortcuts (long-press the icon).
