# PVGR PARTY — Online Multiplayer + Android APK

Firebase Web config is already filled in `firebase-config.js` for project `pvgr-party`. No need to edit that file.

## One-time Firebase console actions (I cannot press these inside your account)
1. Firebase Console → Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save.
2. Build → Realtime Database → Rules. Paste the contents of `firebase-database.rules.json` and click Publish.
   These prototype rules permit any signed-in anonymous user to read/write room data. Room codes are random but this is not production-grade security; do not store private information.
3. Realtime Database URL already set in `firebase-config.js`: the Asia Southeast region database for `pvgr-party`.

## Use multiplayer
- Open the app on each phone over HTTPS (GitHub Pages).
- One player enters a name and taps Create new room.
- Share the PVGR-XXXX room code; other phones enter their name/code and Join.
- Host controls start/game selection. Local/offline play remains.

## Build APK on GitHub (phone-only)
1. Upload the contents of this project folder to the repository root on the `main` branch (include `.github/workflows/android-apk.yml`).
2. GitHub repository → Actions → **Build PVGR PARTY Android APK** → Run workflow.
3. Wait for success; open the workflow run → download artifact `PVGR-PARTY-APK`. Extract `app-debug.apk` and install on Android.

Workflow also runs on pushes to `main`. APK is a debug build for personal testing.

## GitHub Pages
Repository Settings → Pages → Deploy from branch → `main` / root. Use the HTTPS site for Firebase online features.

## DJ
Songs selected on each phone remain local and are not streamed/shared. Each phone must add its own songs.
