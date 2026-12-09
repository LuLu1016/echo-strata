# Music Agent review: score diversity and first-principles fit

## Review scope and provenance

- Reviewer: independent `music_agent_review` sub-agent, read-only static review of `src/audioEngine.js`, `data/places.json`, and the score UI.
- Candidate: local music-score / score-lane iteration on 2026-12-09.
- Audio listening: **not performed by the reviewer**. Browser startup checks were performed by the implementing session and are recorded separately in `docs/iterations/2026-12-09-music-arrangement-and-score-ui.md`.

## Finding

The prior renderer made nine note sets share the same basic synthesizer voice choices and nearly fixed envelopes, effects, and timing. That can sound like one demo theme with different notes. The revised code and data do make real synthesis-level changes: carrier waveform, FM harmonicity/modulation, attack/release, pad envelope/wave, bass filter, effects, and lead/bass subdivisions vary by location. The reviewer also found all nine A/B themes distinct, but only four response-rhythm shapes were shared across the nine scores.

## Product principle

> A place does not directly generate notes. It indexes a situated sound; the composer makes an inspectable musical interpretation; visitors can separate and recombine those layers.

The four score lanes and separate recording control make that distinction visible. Duet mode can then reinterpret the second place's rhythm without claiming the field recordings or cultural traditions are the same.

## Accepted change

The implementing session replaced the four shared response rhythms with nine authored 16-step contours, each with 5–9 events. These are deterministic score data, not random variation. The score UI count updates from this data. The stale “four-bar score” code comment was also corrected: a 32-step theme takes four bars at `8n` or eight bars at `4n`, while the chord progression remains a four-bar cycle.

## Risks kept open for human listening

1. Some chord voicings include notes outside the displayed melody scale. That may be intentional color or an unpleasant clash; listen before changing.
2. Slower eight-bar lead phrases can feel spacious or too long over a four-bar chord loop.
3. Words such as “wood” and “glass” describe synthetic timbre intent; they are not acoustic instrument samples.
4. Scene changes stop and start the generated score. Check for cut tails, loudness jumps, and mask between recording and score.

## Minimum listening experiment

Listen on the same headphones/speakers to Iceland, Kyoto, and New York for 20–30 seconds each, then Iceland × Kyoto. Toggle each score lane, compare locations without looking at their labels, and record motif recall, perceived timbre/density difference, harshness, chord friction, bass masking, field/score balance, and transition artifacts. Revise one profile or pattern at a time and repeat the same comparison. No “pleasant” or “validated” claim should be made until the owner records this listen-through.
