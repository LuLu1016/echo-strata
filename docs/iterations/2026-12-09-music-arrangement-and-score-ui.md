# Iteration: place-specific composition profiles and visible score lanes

## Trigger

The owner asked to show each generated music layer, increase diversity, and have the music role rethink the work's first-principles extension and quality.

## Music-role reflection

The previous renderer varied score data but reused the same FM lead, triangle response, sine pad, and triangle bass with nearly fixed envelope, effects, and subdivisions. The score controls were mute buttons without a useful view of the composition. The result could sound like one demo theme repeated across locations even when the notes differed.

The first-principles response is not to map latitude to pitch. A located recording indexes a situated sound event; the composer makes an explicit, inspectable arrangement choice in response; the visitor can isolate and recombine that authored layer. The recording stays a distinct, credited source. This is an editorial composition relationship, not a claim of scientific or cultural inference.

## Changes

- Added `arrangement` profiles for the lead, response, harmony, and bass to all nine place scores, including timbre label, waveform, FM settings, envelope, filter, and effect amounts.
- Added per-score lead/bass subdivisions to vary phrase pacing and low-end activity.
- Updated the Tone.js renderer to apply those profiles before scheduling the score.
- Replaced plain music mute pills with four score-lane cards. Cards visualize note/rest density, expose A/B/return/cadence, response-trigger count, chord roots, bass pitches/filter, and each place's synthetic timbre. Each card remains an individual stem toggle. The field recording remains a separate control.
- In duet mode, the response lane identifies the second location's rhythm contour mapped into the primary scale.
- Independent music-role review found only four response-rhythm shapes across nine locations. Re-authored nine distinct 16-step response contours with 5–9 triggers, without adding random rhythm generation.
- Corrected the renderer comment: quarter-note lead subdivisions stretch the 32-step phrase to eight bars while the chord progression remains four bars.
- Updated `docs/music-agent-brief.md` with the music role's diagnosis, design correction, prompt, contract, and listening gate.

## Reproducible checks

- `npm run build` passes. Vite continues to warn that the main JS chunk exceeds 500 kB minified.
- Local browser check: entered Lækjavík, saw all four score lanes and the separate field recording control, started audio, and confirmed the audio meter moved without console errors.
- Local browser check: selected Kyoto as a duet, confirmed the response lane changed to “Kyoto rhythm contour → Lækjavík mode,” duet state became active, and no browser errors were logged.
- Local browser check: entered Kyoto as the primary place, verified its slower quarter-note theme and distinct synthesis profile in the score panel, started audio with no browser errors, then turned sound off.
- Toggled the melody lane off and on, then returned the master sound control to OFF.

## Not yet validated

The browser checks verify configuration, state, and successful Tone.js startup. They do not establish that the compositions are pleasant. A human listening pass is still required on representative slow/bright scenes and a duet, using headphones or speakers, to judge melody, harshness, register collisions, pacing, field-recording balance, and transition quality. The score labels describe synthesis settings and authored structure; they do not imply physical instrument samples or runtime LLM composition.
