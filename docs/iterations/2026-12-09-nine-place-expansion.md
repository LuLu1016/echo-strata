# Nine-place expansion — 2026-12-09

## User request

Add at least six places beyond the original Iceland, Kyoto, and New York samples, and make the experience more playable.

## What changed

- Expanded the atlas to nine stops: Røsnæs, Denmark; Doi Suthep/Chiang Mai; Ko Tao; Guadeloupe; Royal Natal/Drakensberg; and Alameda, Mexico City.
- Added one authored four-part score and ten scene-element labels for each place. The music rules are artistic compositions, not geographic facts.
- Added distinct low-poly scene builders for Atlantic shore, mountain rain, tropical island, rainforest, highland dawn, and city plaza.
- Added previous, next, and random destination controls. Next/previous wrap across all nine; random excludes the current stop. The mobile place rail scrolls horizontally and now shows a swipe cue.
- Rebuilt the media manifest with CSV-safe quoting and one source, creator, license, and status row per place.

## Evidence

- Data contract check: 9 places; each has 10 visual labels and a complete eight-step lead phrase, chord progression, bass pattern, and response line.
- Asset-manifest check: 10 records total (NASA globe texture plus nine place recordings); every row parses as exactly nine columns.
- `npm run build -- --bypass-lock`: passed. Vite still reports the existing 669 kB main chunk size warning.
- Browser smoke check on the local page: the counter displayed 09; Next moved 08/09 → 09/09; Random selected 01/09; a 3D canvas and ten-element badge appeared on scene entry. Browser console had no error or warning entries at the time of capture.
- An independent static review confirmed all nine score structures, unique biome branches, next/random logic, and source metadata alignment after fixes.

## Still pending

- Browser playback check for each of the nine remote or local recordings, including failure fallback.
- Full visual review of every diorama at desktop and mobile sizes.
- Owner review of the sound mix and art direction. Gate 3 is therefore not claimed as fully passed.
