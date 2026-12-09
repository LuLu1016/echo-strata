# 回声地层 | Echo Strata

An interactive artwork about how a place is carried by images, sounds, and memory. Inspired by NASA's Voyager Golden Record and soundscape mapping; presented as a night field journal where visitors can isolate and recombine located traces.

> **Current status:** nine-place interactive prototype. Iceland, Kyoto, New York, Denmark, Thailand, Guadeloupe, South Africa, and Mexico City are public samples, not personal memories. Place facts, music rules, media provenance, and license details live in `data/places.json` and `assets/asset-manifest.csv`.

## Intended experience

1. On a first visit, move through a three-page visual introduction: what the atlas is, how rotation tunes resonance, and how two places fold together. The final action unlocks audio; the visitor chooses when to enter a location and hear it.
2. Watch the Earth rotate slowly or drag it by hand.
3. Open “浏览全部地点” to scan all nine geolocated sound studies and their country labels, or use next-stop/random controls to discover one.
4. Enter a distinct, draggable 3D diorama. Experience tools stay collapsed until requested; clue collection, the sound mixer, and spatial montage can be opened independently.
5. Rotate a scene until its two broken bridge spans align in the viewpoint. The alignment is a one-time puzzle: it lights a connecting strand and plays a resolving chord, turning Monument Valley's visual impossibility into an authored acoustic event.
6. Invite another location into a duet: an arc connects the two points on the globe; the two biome scenes share one island, with the primary scene clipped to the left half and the invited scene clipped to the right. A luminous seam joins the cut, while the second score contributes its rhythmic contour remapped into the first score's scale. Both original field recordings remain separate layers.
7. In an immersive scene, collect three diorama traces—place, field recording, and score—by clicking their floating markers or pressing A / S / D. Completing the set unlocks a listening capsule that explains the scene as an authored interpretation assembled from evidence, not a recovered personal memory. The capsule changes in duet mode to identify both locations and explain how their musical layers were recomposed.
8. Return to orbit and choose another trace.

The always-available **项目背景** drawer explains the first-principles framing, the nine artist references, and the proposed agent handoffs in three short tabs. Artist cards focus the globe and enter the selected scene. Agent roles are presented as workflow contracts; the page distinguishes those contracts from work actually performed in this iteration. The process PDF is served from `public/docs/echo-strata-process.pdf`.

The globe uses NASA's Blue Marble map. Nine immersive scenes use distinct custom Three.js compositions. Iceland's scene adds footage from the actual recording location as a muted background film and an attributed still frame on the location card; other locations do not reuse that unrelated image. Iceland's recording is bundled locally; the other recordings stream from Wikimedia Commons and need an internet connection. Each place has a separate structured score with its own synthetic timbre/envelope profile and lead/bass pacing. The score display exposes theme, response, chord, and bass lanes with their note/rest contours, pitches, and timbre labels; the field recording has a separate control. In duet mode, the second place's rhythmic contour is voiced in the primary place's scale as a new authored arrangement. Coordinates locate recordings and guide the camera; they do not determine music. Coordinates that are not present in the recording metadata are explicitly marked as approximate area pins.

## Project roles

The proposed collaboration uses evidence, composition, visual direction, mechanics/narrative, integration, and independent evaluation roles, with the human owner acting as product and art director. Responsibilities, contracts, human decision gates, and this iteration's actual work are documented in [the agent workflow](docs/agent-workflow.md). The [DeepSeek PM rubric](docs/deepseek-pm-rubric.md) turns the assignment into weighted evidence checks and a repeatable reflection loop; it is a project rubric, not DeepSeek's official scorecard.

## Run locally

Run `npm install`, then `npm run dev`. Production build: `npm run build`; preview it with `npm run preview`.

## Typography

Chinese display copy and artist-direction text use a locally hosted, 178 KB WOFF2 subset of [LXGW WenKai](https://github.com/lxgw/LxgwWenKai), licensed under SIL OFL 1.1. The source license is included at `assets/fonts/OFL-LXGW-WenKai.txt`; the subset keeps the project’s current interface glyphs only. UI labels and long utility copy remain in the system sans stack for legibility, while Latin editorial and telemetry faces remain Cormorant Garamond and DM Mono. Font provenance is recorded in `assets/asset-manifest.csv`.

## Source and attribution

See `assets/asset-manifest.csv` for third-party assets and their license/provenance. Do not treat the code license as covering included media.

## Deliverables

- Interactive web artwork: run locally with `npm run dev`; a hosted demo is not yet deployed.
- Public source repository: [github.com/LuLu1016/echo-strata](https://github.com/LuLu1016/echo-strata).
- Process PDF: [`submission/echo-strata-process.pdf`](submission/echo-strata-process.pdf), also served by the app at `public/docs/echo-strata-process.pdf`.

The Vercel project can import the public GitHub repository. Hosting still needs to be connected and deployed.

## Current review status

The first independent evaluation returned **FAIL** because the selected-state empty panel overlapped the place details and the JSON place contract was not connected to the app. Both fixes are in the current revision. The current update expands the atlas from three to nine destinations, adds next/random navigation, authored scores, and six additional place-specific dioramas. The data and production build pass; local browser checks cover location navigation, scene entry/return, A/S/D trace collection, scene mechanisms, Artist Lens, and independent muting/restoring of all four score stems plus field audio. The final evaluator review is **HOLD**: the PDF and build gates pass, but remote field-audio playback/CORS headers and human visual/audio sign-off remain pending. See the [nine-place iteration log](docs/iterations/2026-12-09-nine-place-expansion.md), [latest artist-lens iteration](docs/iterations/2026-12-09-artist-lens-and-live-terrain.md), and [evaluator report](docs/agent-reviews/2026-12-09-evaluator-final.md). The final hosted package should bundle and optimize remote recordings or provide a clear offline fallback.

The current `npm run build` succeeds with one Vite warning: the Three.js application bundle is above 500 kB minified. The Tone.js score is split into a lazy-loaded chunk.

The latest iteration adds a rotatable impossible-bridge resonance puzzle and a left/right clipped spatial montage for any selected pair of the nine places. The duet is a reusable prototype mechanic, not 36 individually art-directed environments. Each place now offers a documented visual reference and a playable scene mechanism; the six additional mechanisms have distinct tide, rain, cicada, canopy, dawn, and fountain animations. The 24-hour order is an authored listening cycle, not recorded time metadata. See the [impossible geometry and duet iteration](docs/iterations/2026-12-09-impossible-geometry-duet-mvp.md) and [spatial splice iteration](docs/iterations/2026-12-09-spatial-splice.md).

The first-visit introduction and independently collapsible experience tools are documented in the [onboarding and progressive-disclosure iteration](docs/iterations/2026-12-09-onboarding-progressive-disclosure.md).
