# Visual direction: night field journal

## What changes

The previous interface mixed a dark gradient, glass panels, cyan/purple glow and generic orbital decoration. That reads as a UI demo because atmosphere is mostly painted onto controls. The new direction treats this as an editorial field archive: paper-like type hierarchy, restrained mineral/amber accents, one real place image where available, a transparent 3D foreground, and source notes that read like exhibition labels.

## References and reusable resources

- [Codrops: The Spark — Engineering an Immersive, Story-First Web Experience](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) is a reference for making motion and sound carry narrative beats. We borrow the pacing principle, not its layout or code.
- [Three.js examples](https://threejs.org/examples/) includes maintained ocean, shader, background, and post-processing examples. It is a source for proven rendering techniques and edge-case behavior, not a reason to stack effects.
- [Poly Haven license](https://polyhaven.com/license) publishes its contributed HDRIs, textures, and models under CC0. Use it for lighting/material assets when a scene actually needs them, and record each selected asset locally.
- [Solar System Scope Solar Textures](https://www.solarsystemscope.com/textures/) offers Earth night-light and star-field maps under CC BY 4.0; attribution is required. A 2K night-light layer can be tested as a subtle, time-invariant cartographic overlay. Do not describe it as live lighting. The 8K Milky Way map is an optional background source, not an automatic quality upgrade: use it only if it holds detail at the actual camera distance and passes the load budget.
- [globe.gl](https://github.com/vasturiano/globe.gl) documents arcs, rings, and atmospheric effects. This project already has a Three.js globe and scene state, so add a small Three.js arc for a chosen duet rather than introducing a second globe renderer.
- Shadertoy is a discovery catalog, not a blanket code license. Reuse a shader only after checking the individual work's terms; otherwise recreate the visual idea with a clearly licensed implementation.
- Project footage: Alexander Grebenkov's [Lækjavík coast recording](https://commons.wikimedia.org/wiki/File:Ocean_waves_at_L%C3%A6kjavik_beach,_Iceland.webm), CC BY 3.0. The project now uses the existing clip as the Iceland scene's muted ambient film and a small still frame extracted from it as the place-card photograph. The still is derived, attributed, and listed in `assets/asset-manifest.csv`.
- Project globe: NASA's Blue Marble January composite remains the location atlas texture and is credited in the asset manifest.

## Asset rules

1. Prefer documentary images tied to the recording or place; do not reuse the Iceland coast as a generic backdrop for Kyoto, a metro, or a rainforest.
2. Keep source media and music separate. A muted film backdrop is visual context; the field recording remains a separately controlled audio layer.
3. Every media item records source URL, creator, license, local path, and modifications. If no suitable visual source is cleared, let the 3D scene stand on its own rather than silently use an unrelated stock image.
4. Motion should add evidence or guide attention. Avoid decorative particles, constant bloom, rotating UI rings, and perpetual camera movement that do not communicate place or sound.

## Next asset pass

For each of the remaining eight places, the Visual Director / Asset Scout should propose one documentary still (not an AI image), one optional lighting/material asset from a reusable library, and a crop/contrast treatment. The human art director selects the final image and framing. Keep a no-photo fallback for licensing, network, reduced-motion, and low-power cases.

For an interpretive background, research a specific local visual grammar (for example, printmaking, textile pattern, architectural color, or a named historical movement), provide source links, then make an original composition. Do not use a living painter's name as a style-transfer prompt. Documentary evidence and authored interpretation must be labeled separately in the interface.
