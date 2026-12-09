# Artist view: unfolding and writing reveal

## Change

Renamed the location-story disclosure to **“这片风景的创作视角”**. Opening it now reveals the story panel from top to bottom, then writes the artist-inspired interpretation character by character with a fine amber stroke and caret. The text remains fully available through its accessible label, and the animation becomes immediate when the visitor requests reduced motion. Closing and reopening replays the reveal from the full source text.

## Verification

- `npm run build` passes; Vite continues to report the existing main bundle size warning.
- In the current 1280 × 800 in-app browser, opened Iceland and Kyoto scenes and observed each place's own creative-direction text begin revealing under the new label.
- Closed and reopened the panel to check that the full text is restored before replay.
- This was a UI behavior check. It is not an art-direction sign-off or a dedicated assistive-technology audit.
