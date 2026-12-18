# MoodRiff (iOS prototype)

A playable Expo (SDK 58) prototype of MoodRiff, built from the approved v4 brand designs.

## Run it on your iPhone

1. Install **Expo Go** from the App Store on your iPhone.
2. On your computer (Node 20 or newer):
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code with the iPhone Camera app. It opens in Expo Go.
   Your phone and computer need to be on the same Wi-Fi. If they can't see each other, run `npx expo start --tunnel`.

To preview in a desktop browser instead: `npx expo start --web` (the camera falls back to a stand-in clip there).

## What's in it

Look: **Glass**. Footage runs edge to edge and every control floats over it on frosted glass (expo-blur): a detached tab bar (Watch, Discover, Inbox, You, plus the red join key), the action rail, the chain as a filmstrip of real poster frames with Catch at the end, half-sheet comments, profiles with a blurred hero from the person's own footage. Shared pieces live in `src/components/Glass.tsx`, `Filmstrip.tsx`, `Thumb.tsx`.


- **First open**: a chain is already playing, no account needed, one-time "This is a chain" card.
- **Watch**: vertical feed of chains. Each chain plays as one continuous film; the edit timeline under it shows The Cut on V1, chain-link seams, other takes on V2, a live playhead and the open slot. Tap a clip to jump, tap the video to pause.
- **Other takes**: pick The Cut or another take at the point where the chain split.
- **Camera**: real `expo-camera` recording, 2 to 6 seconds, with the ghost of the previous link's last frame over the viewfinder, catch-in/pass-out guides and a 2s minimum marker.
- **Pass it on**: hand your link to one friend, 24-hour countdown.
- **You**: what happened while you were away. A "prototype · skip ahead" chip moves the story forward (your friend catches it, then the chain finishes).
- **Wrapped**: end credits with every link, city and continent, plus share/export.
- **Start something**: chain or collection, invitation, length, mood, who catches first.
- **Daily collection**: grid and montage; add your own photo from the camera or library.
- **Swipe sideways** on the video for the next or previous link. **Double tap** to riff (the chain's reaction).
- **Save** sheet: the full clip as an MP4 with the moodriff mark and credit, the whole chain cut together with end credits, a still frame, share the video file, copy link.
- **Discover**: today's prompt, chains with an open slot (filter by mood), people around the world with their local time.
- **Comments** (the audience): threaded replies, likes, emoji reactions, pin (starter only), Top/New, filter by link, tag a link so people can jump to it, @mentions, delete, report. Long-press a comment for the menu.
- **Crew chat** (only the people who made links) lives in the "…" menu and the inbox. The "…" menu also has mute, not interested and report.

## Prototype notes

- Footage from other people is drawn stand-in scenes (the red cup moving left to right through each city's light). Anything you record is real video and plays in the chain.
- Stand-in clips and whole-chain films are real MP4 files in `assets/clips` and `assets/films`, rendered by `scripts/render-clips.js` from the `/render` web route. Cutting a chain that contains your own real recording needs the server, and the Save sheet says so.
- Data is in memory and resets when the app reloads. The backend is behind `src/data/repository.ts`; `src/data/mockRepository.ts` is the in-memory version. A real API client implements the same interface.

## Structure

```
src/app/            routes (expo-router)
  (tabs)/index.tsx  Watch
  (tabs)/you.tsx    You / come back
  first-open.tsx  takes.tsx  camera.tsx  pass.tsx  start.tsx  daily.tsx  wrapped.tsx
src/components/     Brand (wordmark, link mark, seam), Timeline, Scene, Media, NavBar, Buttons
src/data/           types, mock cast and chains, repository interface, store hooks
src/lib/            playback clock, view state
src/theme/tokens.ts colours, fonts, timeline scale
```

## Dev build (needed for true Dual camera)

Expo Go can't load custom native code. The Dual camera mode records the front
and back cameras at the same moment through our own native module
(`modules/dual-camera`, AVCaptureMultiCamSession, iPhone XS / XR or newer).
In Expo Go it falls back to recording back, then front.

**Option A: a Mac with Xcode (free Apple ID is enough)**

1. `npm install`
2. Plug in your iPhone, turn on Developer Mode (Settings > Privacy & Security).
3. `npx expo run:ios --device` and pick your phone. Xcode may ask you to choose
   your Apple ID as the signing team (Signing & Capabilities). Free Apple IDs
   need re-installing every 7 days.

**Option B: EAS Build in the cloud (needs a paid Apple Developer account)**

1. `npm install -g eas-cli` then `eas login`
2. `eas device:create` and open the link on your iPhone to register it.
3. `eas build --profile development --platform ios`
4. Install the build from the link/QR, then run `npx expo start --dev-client`
   and open the project from the MoodRiff app.

After the first install, JS changes still reload instantly; you only rebuild
when native code or packages change.
