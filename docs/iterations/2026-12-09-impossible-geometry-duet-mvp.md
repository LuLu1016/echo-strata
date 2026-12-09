# Impossible Geometry → Acoustic Resonance: MVP

## Product thesis

Monument Valley's useful first principle for this project is not its low-poly look. It is the way a viewpoint makes separated parts appear to connect. Echo Strata turns that perceptual event into an input: the visitor rotates a diorama until two broken bridge spans align, then the scene resolves the visual gap as a musical chord and a luminous strand.

The extension is authored and repeatable. Coordinates still position places and focus the camera; they do not claim to determine notes. A successful bridge alignment is a designed interaction, not a discovered law of acoustics.

## What changed

- Added a pair of offset bridge spans to each diorama and an alignment status indicator.
- When the view reaches the authored alignment angle, the gap lights, the state remains unlocked for that visit, and the score plays the primary place's first chord when sound is on.
- Extended duet mode from a globe arc and score remix to a spatial montage: a second biome-colored island and its landmark composition unfold beside the primary scene, joined by a flowing light seam.
- Balanced both landforms at comparable scale, increased the horizontal separation to prevent their silhouettes from colliding, and gave the six additional place mechanisms distinct visual responses: tide rings, rain streaks, cicada pulses, rising canopy spores, a dawn sun, and a fountain jet with water rings.
- Kept the existing audio contract: the secondary score contributes rhythmic contour voiced in the primary score's scale; field recordings remain distinct layers.
- Adjusted the duet camera framing so the second island and landmark stay inside the scene when re-entering.

## Decision rationale

The interaction keeps the original work's central translation chain visible:

`place and recording → authored spatial composition → visitor alignment → audible resolution`

This is the first concrete “beyond the reference” move: the visitor does not only solve a visual trick; the trick changes the score. Duet mode moves from a map relationship to a spatial relationship, allowing the visitor to assemble two places into one listening frame.

## Verification evidence

- `npm run build` passes. Vite still reports the existing large main-chunk warning (>500 kB minified).
- `git diff --check` passes.
- Browser smoke test: entered Iceland; rotated the scene; confirmed `几何闭合 · 声学谐振已解锁` and the resonance toast; repeated with SOUND ON; no browser console errors or warnings.
- Browser smoke test: selected Kyoto as the second place; confirmed the two-landform scene and seam appeared, the duet copy described the actual remapping rule, and the browser logged no errors or warnings.
- Follow-up browser pass: calibrated the secondary scene root to the primary island's effective 1.32 × 0.98 scale and increased the island center distance; the Iceland + Kyoto screenshot shows separate silhouettes, comparable landform scale, and a clear center seam. The browser logged no errors or warnings.
- The six differentiated mechanism animations were visually checked across Denmark, Chiang Mai, Koh Tao, Guadeloupe, Royal Natal, and Mexico; each button changed to its place-specific active state, and each scene showed its corresponding effect.
- Browser smoke test: returned to the globe and re-entered the duet scene; `aria-hidden` returned to `true` on the immersion layer and the scene recreated successfully.

## Limits and next iteration

- This is a reusable biome-level spatial montage, not 36 pair-specific authored artworks. The nine-place combinations work through shared scene rules; curation of meaningful pairings and bespoke transition art remains a next step.
- The bridge is an alignment puzzle MVP, not a full pathfinding or impossible-geometry level with movable architecture.
- Audio was triggered through the browser interaction, but human listening QA for timbre, loudness, and the felt strength of the resolution remains necessary.
- The alignment angle is currently authored as a single scene-wide tuning target. It should be evaluated across aspect ratios, input devices, and user testing before being treated as final.
