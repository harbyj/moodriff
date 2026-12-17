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

- **First open**: a chain is already playing, no account needed, one-time "This is a chain" card.
- **Watch**: vertical feed of chains. Each chain plays as one continuous film; the edit timeline under it shows The Cut on V1, chain-link seams, other takes on V2, a live playhead and the open slot. Tap a clip to jump, tap the video to pause.
- **Other takes**: pick The Cut or another take at the point where the chain split.
- **Camera**: real `expo-camera` recording, 2 to 6 seconds, with the ghost of the previous link's last frame over the viewfinder, catch-in/pass-out guides and a 2s minimum marker.
- **Pass it on**: hand your link to one friend, 24-hour countdown.
- **You**: what happened while you were away. A "prototype · skip ahead" chip moves the story forward (your friend catches it, then the chain finishes).
- **Wrapped**: end credits with every link, city and continent, plus share/export.
- **Start something**: chain or collection, invitation, length, mood, who catches first.
- **Daily collection**: grid and montage; add your own photo from the camera or library.

## Prototype notes

- Footage from other people is drawn stand-in scenes (the red cup moving left to right through each city's light). Anything you record is real video and plays in the chain.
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
