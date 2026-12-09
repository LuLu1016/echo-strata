# Project guidance

## Goal
Build **Echo Strata / 回声地层**, a small interactive artwork that turns a few chosen places into navigable visual and sonic memories. The central flow is orbit → choose a place → enter its scene → listen → return.

## Working agreements
- Current user-authorized scope includes nine neutral public place samples. The owner explicitly authorized six additions on 2026-12-09; keep any further expansion behind an explicit human review of all nine scene/audio pairs.
- Treat research facts, source metadata, and artistic mappings as different data. Never present an invented mapping as a geographic or scientific fact.
- Do not invent personal memories or claim that a place matters to the user unless the user supplies that detail.
- Prefer approved, licensed, locally packaged visual/audio assets. Record source, creator, license, and modifications in `assets/asset-manifest.csv`.
- Use primitives only when they are an intentional part of the art direction. Do not ship placeholder geometry or placeholder audio as finished work.
- Preserve clear module boundaries for scene, audio, and interface code. Keep implementation choices proportional to the current milestone.
- Do not describe an iteration, test, or agent result as completed unless it actually happened. Record evidence and the tested revision.
- Every specialist handoff states its deliverable, sources/assumptions, key decision, risk/unknown, reproducible acceptance check, and who actually performed the work.
- Keep country/territory, place, recording coordinates, recording precision, authored score, and visitor-created interpretation as separate facts in the data and UI.
- For visual interpretation, use sourced local references to create an original treatment; distinguish it from documentary media and record rights.
- Product changes should connect to a user capability and a first-principles claim. Decorative complexity by itself is not a reason to ship a feature.

## Milestone gate
Use `EVALUATOR.md` and `docs/evaluator-protocol.md` for the independent read-only evaluator flow, and `docs/deepseek-pm-rubric.md` for the interview-facing score and release gates. A milestone passes only when required behavior works, claims are evidence-backed, and the human owner has reviewed visual and audio quality. A weighted score cannot waive a failed truthfulness, rights, or core-flow gate.
