# Agent collaboration plan

## Product principle

Coordinate data, field evidence, authored composition, and visitor edits stay distinct. An Agent can propose a transformation, but it cannot quietly turn an approximate pin into a precise claim or an artistic mapping into a geographic fact.

## Proposed roles and handoffs

| Role | Owns | Deliverable / contract | Human decision gate |
|---|---|---|---|
| **01 · Story and evidence curator** | Research, place pairing, recording attribution, time uncertainty, and narrative | `data/places.json` evidence fields plus pair rationale; curatorial cycle order separated from source timestamps | Approve the thesis, selected places, claims, and pairings |
| **02 · Composer and soundscape arranger** | Authored score, sound design, and cross-place transformation | `music_rule` per place; distinct lead/response/harmony/bass; duet contour mapping; instrument and transition notes | Listen across scenes and approve melody, pacing, mix, and cultural framing |
| **03 · Visual director and asset scout** | Artist references, visual interpretation, source media, model/material selection, rights | Original per-place treatment with one traceable reference, documentary media kept distinct, complete asset manifest | Approve art direction, references, and each asset before integration |
| **04 · Interaction and integration engineer** | Onboarding, scene mechanics, UI state, 3D/audio integration, loading, performance, accessibility | Working app consuming the shared `data/places.json` contract; keyboard/touch controls; reproducible local run | Review each playable vertical slice and resolve product/evidence tradeoffs |
| **05 · Independent evaluator** | Reproducible review only | PASS/FAIL/HOLD report with steps, browser errors, screenshots, audio limits, and evidence; no implementation edits | Human owner resolves taste findings and signs off release |

### Human product / art director

The human owner makes the irreducibly subjective calls: which place pair matters, which source can carry a scene, when the duet is pleasing rather than merely possible, and what the work should say. The owner also accepts or rejects every evaluator result.

Three explicit decision gates keep the work human-directed: **(1) visual direction and material restraint, (2) selection and licensing of external assets, and (3) interaction feel and musical quality**. Agents bring evidence and alternatives to each gate; the owner records the decision and reason.

## Hard boundaries

- Curator states confidence and attribution; it does not invent a user's memory.
- Composer labels pitch/rhythm mappings as authored rules; it does not imply that coordinates determine music.
- Asset scout proposes sources; engineer does not ship an asset before recording its license and creator.
- Visual interpretation may reference regional traditions, but does not impersonate a living artist or pass generated imagery off as documentary evidence.
- Time labels must come from verified recording metadata or be clearly labeled as authored fiction. There is no unsupported “2050 forecast” mode.
- Engineer integrates the agreed contract; it does not use generic mesh quantity as a substitute for visual direction.
- Evaluator does not patch its own finding or approve a version it authored.
- PDF process evidence comes from real prompts, decisions, failures and screenshots. Do not stage or fabricate an Agent failure to make the workflow look more sophisticated.

## Gates

1. **Evidence gate:** location, recording, author, rights, and precision are present.
2. **Meaning gate:** the human approves why this pair of places belongs together.
3. **Playable gate:** one-place listening works; each stem can be isolated; rotating the diorama aligns the impossible bridge and resolves into a chord; the three trace actions unlock the listening capsule; selecting a second place changes the spatial scene and recomposes the score while keeping source recordings attributable.
4. **Craft gate:** source photo/video is visually integrated with the 3D foreground; motion is restrained and still works with reduced motion and without video.
5. **Evaluator gate:** build and browser checks pass; playback is tested on supported browsers; the human listens through representative solo and duet states.

## What happened in this iteration

The main Codex agent inspected the current implementation and bundled source footage, extracted a credited still frame from the existing Iceland recording, introduced cross-place duet behavior, and prepared this role plan. The roles are explicit task contracts; a role in the document is not proof that a separate Agent ran.

The **impossible geometry / acoustic resonance** iteration is documented separately in [its implementation log](iterations/2026-12-09-impossible-geometry-duet-mvp.md). That slice was browser-tested for bridge unlock, duet scene assembly, return/re-entry, and console errors. The evaluator role remains a proposed independent review step; it was not run as a separate agent for that implementation.
