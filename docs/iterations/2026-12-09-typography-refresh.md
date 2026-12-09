# Typography refresh — 2026-12-09

## Problem
Chinese display text fell back to generic browser/system sans faces. The mixed-script headings and the “创作视角” copy looked like a default generated UI rather than a considered editorial artwork.

## Decision
- Bundle LXGW WenKai locally for Chinese display headings, place titles, and artist-direction text.
- Keep utility copy and controls in the system sans stack; keep Latin metadata in Cormorant Garamond and DM Mono. This gives the Chinese a human, literary texture without reducing control readability.
- Use a 178 KB WOFF2 glyph subset instead of shipping the full ~25 MB TTF. Keep the upstream OFL license with the asset and record the source in the asset manifest.

## Implementation and review
- Added `assets/fonts/echo-wenkai-subset.woff2` and the upstream license file.
- Preloaded the local WOFF2 and applied it to emphasized Chinese display text; removed the stale mobile-only Noto Serif override.
- Confirmed in the local browser that the font face loads and is applied to the home headline and immersive scene title.
- Visual review at desktop size showed the hierarchy remains intact: mono metadata, restrained sans controls, and more expressive Chinese display lettering.

## Limits
The subset covers the current interface and location copy. If copy adds new Chinese characters, regenerate the subset from updated project text before release.
