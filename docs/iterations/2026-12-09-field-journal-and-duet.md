# Iteration: field journal and cross-place duet

## Trigger

The owner judged the previous near-black interface, generic E monogram, glassmorphism, neon accents, and procedural island as visibly AI-like. The requested direction was to reuse real media and established rendering libraries while giving the Agent workflow a more meaningful creative role.

## Decisions

- Shift the UI from a generic sci-fi dashboard to an annotated night field journal: custom contour mark, serif display typography, mineral/amber accents, fewer glass effects, and editorial source labels.
- Reuse the project's existing Lækjavík source video as the scene's muted full-bleed film. Extract a still from the existing clip for the selected place card; keep attribution and license in the asset manifest.
- Keep the actual recording as a distinct user-controlled audio stem. The muted video is visual evidence, not a replacement for the recording.
- Add a cross-place duet. The secondary place supplies the rhythm contour of its authored response line, revoiced in the primary place's scale. Its recording is a separate quiet layer. This creates a visitor-authored relation while keeping the sources attributable.
- Reframe the Agent plan around research/evidence, listening dramaturgy, visual direction/asset scouting, implementation, and independent evaluation. The owner remains the final artistic decision maker.
- Convert the three evidence layers into an optional game loop: collect place, field recording, and score traces in the diorama to unlock a listening capsule. The reward describes the visitor's authored interpretation; it does not claim to recover a personal memory or a definitive local soundtrack.
- Add a mechanics/narrative design role to the proposed Agent team. Its contract is a state machine and sourced reward text, with a human approval gate for meaning.
- Add explicit country/territory metadata per place and show it in the selector, place card, scene heading, and provenance panel; country tags must not imply that an approximate pin is the exact recording point.
- Reject a blanket “paint each place in a named painter's style” instruction. Use a separately credited, locally researched visual grammar and an original treatment; keep documentary media distinct from interpretation.
- Keep the 2050 slider out of the factual product until we have sourced scenarios and clear uncertainty labeling. Recording dates can support a timeline only where metadata verifies them.

## Implementation

- Updated the wordmark, display type, palette, place card, sound mixer, and responsive interaction styles.
- Added a source-backed still frame, muted film background, and data fields for the Iceland backdrop image/video.
- Added the duet selector, second recording layer, and deterministic Tone.js rhythm remapping. Added live provenance text to the creative-trace drawer.
- Rewrote the first-principles and Agent workflow notes; added a visual asset decision record.
- Added the three collectible diorama anchors, click and A/S/D input, progress feedback, completion capsule, and a melody note for each collection action when the melody stem is enabled.
- Added a restrained Three.js geodesic arc between the active duet pair so the musical relationship is also legible on the rotating atlas.
- Added structured country and territory labels for all nine place records; Guadeloupe is labeled as an overseas department of France, not an independent country.
- Rewrote the first-principles claim as three concrete breakthroughs: situated evidence, visitor-authored recomposition, and unlockable interpretation. The capsule text now updates to describe the active duet and explicitly says what the edit does not prove.
- Documented Solar System Scope's attribution requirement and cautioned against claiming its static night map is live. The current Three.js globe remains the renderer; a duet arc can be added in that system without adding a duplicate globe library.

## Observed evidence

- The local browser rendered the new Iceland scene with its real coast footage behind the transparent Three.js diorama.
- The local browser showed the selected second place, `DUET` state, and the primary/secondary transformation explanation in both the mixer and trace drawer.
- The local browser showed the custom contour wordmark and the brighter, continent-visible Earth texture after the texture emission adjustment.
- Browser screenshot shows the editorial landing screen and clearly visible mapped continents.
- The Vite production build completed successfully. It still reports the existing main chunk warning (>500 kB).

## Remaining review

- Listening quality and transitions have not been reviewed by a human ear for all place pairings. The browser check here confirmed the UI state and score contract, not musical pleasantness.
- The immersive footage/3D balance needs a visual pass on desktop, mobile, reduced-motion, and low-power hardware.
- Documentary image candidates for the other eight destinations need source and license review; unrelated Iceland imagery must not be reused for them.
- Trace collection and capsule completion have not yet been clicked through in the browser, and note pleasantness is not yet checked by ear. Verify these before treating the new mechanic as release-ready.
- The idea of a painterly location background remains a direction proposal. Each location needs a sourced local visual reference and a human art-direction pass before those backgrounds are produced.
- The Vite bundle remains above the 500 kB minified warning threshold.
