# Spatial splice: two places in one island

## Product decision

The earlier duet prototype placed two complete islands side by side. It made the pair easy to parse, but missed the intended “fold two landscapes into one impossible world” interaction. This iteration replaces the side-by-side layout with a shared orthographic stage: the primary biome occupies the left half-space and the invited biome occupies the right half-space. A two-color flowing seam makes the cut legible. The globe arc and duet score transformation remain intact.

The seam is an authored visual connection, not a geographic or acoustic fact. The second score still contributes its rhythmic contour mapped into the primary score's scale; source recordings remain separate.

## Implementation

- Enabled Three.js local clipping and assigned complementary world-space planes to cloned materials in the two diorama groups.
- Kept both biome groups centered, similarly scaled, and synchronized in rotation so their halves meet rather than drift apart.
- Replaced the old horizontal seam with a ribbon path that follows the shared center cut.
- Clears clipping from the primary diorama when the visitor removes the second place.
- Updated the user-facing description and process-PDF evidence to match the implemented geometry.

## Verification

- `npm run build` passes after the change. Vite reports the existing main-bundle size warning.
- In the in-app browser at 1280 × 720, entered Iceland, opened the experience tools, selected Kyoto, enabled the duet, and visually confirmed the two biome treatments share one island stage with a visible center flow.
- Removed and re-enabled the second place; the duet control state changed as expected and the scene recreated without a visible runtime error.
- The screenshot is an implementer-session observation, not an independent evaluator sign-off. Human visual review is still required, especially for pairs whose geometry is sparse or visually similar.

## Limits

- The cut uses a shared world-space vertical plane; it is not a bespoke topographic seam per pair.
- There are 36 selectable combinations, but they reuse nine authored biome scenes and the same composition rule.
- Human visual review, field-recording audibility/CORS verification, and headphone listening remain release gates.
