# Iteration: Artist lens, playable scene, live acoustic terrain

**Date:** 2026-12-09  
**Owner:** Product/art direction and implementation by the primary Codex agent  
**Status:** Implementation and process PDF complete; evaluator verdict HOLD; human visual/audio approval pending.

## Product claim

Place should behave as a listening instrument: source sound and authored score should become visible motion, and a visitor action should change both the scene and its musical response. Artist references should contribute a cited visual principle, not a copied artwork or a false claim about local culture.

## Shipped in this iteration

- Replaced the thin score-only waveform with five layered, color-coded acoustic contours: field recording, melody, response, harmony, and bass. The field recording is tapped through a Web Audio analyser and is included in the live display; the four Tone.js buses retain their independent meters.
- Added short-lived echo rings and motes when A/S/D collects or replays a place, field, or score trace.
- Added visible, keyboard-accessible scene controls for the Kyoto stone lantern and NYC train, while retaining object-click interaction. Lantern state animates its light and pond ripples; train state moves the car along the station rail. Actions trigger a score note when sound is enabled.
- Added per-place Artist Lens controls. The current three treatments translate abstract principles into original scene changes: Eliasson (mist, constructed light, and atmospheric sun), Sugimoto (reduced palette and a glossier, rippling pond), and Hopper (cool/warm architectural light). No source artwork is used as a texture.
- Reframed Daikakuji's story around the documented defensive purpose of its nightingale floor, with a link to the temple's official description. Artist and fact sources are linked separately.
- Changed the Earth opening view from a near-polar view to an oblique view showing more continents; adjusted the atmosphere shader toward blue-violet.
- Added low-contrast, place-specific nebula haze behind the dioramas.
- Added `submission/echo-strata-process.pdf` and its reproducible ReportLab generator. The PDF distinguishes actual browser checks and agent contributions from design intent, records the evaluator's CORS finding and fix, and lists remaining sign-off gates.
- Set `crossOrigin = 'anonymous'` on both field-media elements before assigning remote sources, after the evaluator flagged a Web Audio media-source risk. Remote server CORS headers remain unverified.

## Evidence and checks

- `npm run build`: passed with Vite 8.4.2; build reports the existing large-bundle warning (main JS about 713 kB minified).
- `python3 -m json.tool data/places.json`: passed.
- PDF generation with ReportLab 4.4.9: passed; 7 A4 pages. Rendered all pages to PNG and visually inspected the contact sheet for clipping, overflow, and hierarchy.
- `jq -e '.places | length == 9' data/places.json`: passed.
- `git diff --check`: passed.
- Local browser: `http://127.0.0.1:5173/`, 837×768 viewport. Entered NYC: A/S/D advanced collection 0/3 → 1/3 → 2/3 → 3/3 and revealed the capsule; train button changed to running and train visibly moved; Hopper Lens changed scene lighting. Entered Kyoto: official fact and separate Sugimoto reference links were visible; lantern button toggled and produced its confirmation. A separate follow-up test toggled THEME, RESPONSE, HARMONY, LOW END, and field recording independently; score participation count stepped 5/05 → 4/05 → 3/05 → 2/05 → 1/05 → 0/05, and each control restored independently. A/S/D again revealed the capsule; return button restored the globe. Sound was turned off afterward.
- The evaluator corrected the waveform wording: five contours are visual layers driven by a shared score waveform and separate meters, not five independent waveform analyzers. Movement alone does not establish remote field playback. The PDF was amended to reflect this; see `docs/agent-reviews/2026-12-09-evaluator-final.md`.
- Browser warning/error log query returned no entries in the tested session. This was the implementation-session browser, not independent evaluator verification.

## Research and claim boundaries

- Daikakuji's official English page states that the Murasame-no-roka floor is uguisu-bari so invaders can be heard: <https://www.daikakuji.or.jp/english/scene/>.
- The Art Institute of Chicago's Hopper page describes the expressive role of simplified shapes and light in *Nighthawks*: <https://archive.artic.edu/hopper/artwork/111628>.
- Studio Olafur Eliasson's *The weather project* page documents artificial mist, mirror foil, and mono-frequency lights: <https://olafureliasson.net/artwork/the-weather-project-2003/image/7560>.
- MoMA's Ionian Sea record anchors the Sugimoto reference: <https://www.moma.org/collection/works/165893>.
- A NASA Black Marble image was researched, but the shell environment could not resolve the NASA asset host. No NASA night-light texture was added. The current Earth is still the locally packaged January Blue Marble map plus authored place markers; do not claim that it has NASA city-light imagery.
- The proposed Sakamoto/NYC subway-recording connection remains unsupported and is not used in the work.

## Known gaps / next falsification checks

- The night-lights texture for the globe is not yet integrated. The NASA flat-map source offers a global 3600×1800 image, but its source file needs to be fetched and packaged in an environment with network access; attribution should be added to `assets/asset-manifest.csv`.
- The city game mechanisms are currently single-action set pieces, not a branching Monument Valley-style puzzle. A minimal user study should check whether a visitor can discover one mechanism without reading instructions and can explain why the sound changes.
- Human listening and visual taste approval is still required. The evaluator must independently review source loading, console health, action discoverability, and visual states before a release claim.
