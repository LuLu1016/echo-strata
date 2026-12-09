# Music Composer Agent brief

## Composer review and reflection

### Diagnosis

The earlier location scores mostly changed notes and tempo while the renderer used the same FM lead, triangle response, sine pad, and triangle bass with nearly fixed envelopes and timing. That made locations differ in data, but they could still sound like variations of one generic demo. The UI also presented mute switches without showing the musical material behind each track.

### First-principles correction

Coordinates should help find the recording, not dictate pitch. The productive connection is: **a field recording is a situated event; the authored score chooses a listening relationship to that event; the visitor can inspect, isolate, and recombine those layers.** In this pass, each location receives a distinct, explicitly authored synthesis profile and pacing choice. The raw field recording stays separate. The score panel exposes phrase contour, response density, chord roots, bass notes, timbre labels, and the active stem controls.

This is a product-level extension from “place → automatic note” to “place → evidence → inspectable arrangement → visitor remix.” The profiles are editorial composition choices, not music inferred from location or a claim about local tradition. They are authored configuration rendered deterministically in Tone.js; this project does not claim that a live AI model is composing notes at runtime.

### Changes in this pass

- Added a per-location `arrangement` profile for FM lead, response synth, sustained harmony, filtered bass, and delay/reverb amount.
- Added independent lead and bass subdivisions so slower scenes can leave more space while selected scenes use a more active low pulse.
- Follow-up peer review found only four distinct response-rhythm shapes across nine scores. Re-authored the response patterns as nine distinct, low-density contours (5–9 events per 16 steps) to avoid moving the sameness into the counterline.
- Added a four-lane score display with visual note/rest patterns and per-location timbre/rhythm/harmony details. Each lane is also its own mute/solo-style toggle; the field recording remains a separate control.
- In duet mode, the response lane visualizes the second score's rhythm contour, while the primary score keeps its own scale and original recording remains separately credited.

### Remaining music gate

Code diversity does not guarantee pleasant music. A human still needs to listen to representative slow, bright, and duet combinations, checking motif memorability, register collision, harsh FM sidebands, chord pacing, bass masking, field-recording balance, and transitions. If a profile sounds unpleasant, change its structured values and re-run the same comparison. Do not call the compositions “validated” until that listening record exists.

## Role and division of work

The Composer Agent returns a structured authored score in `data/places.json`. The human owner chooses the emotional direction and approves the balance. The Tone.js renderer in `src/audioEngine.js` performs the score deterministically; it does not generate random notes or substitute ambient noise for music.

## Prompt

> Compose a calm but memorable theme for this place. Start from the described recording texture and intended listening relation, not from latitude/longitude. Use a documented pitch palette; write distinct A, B, return, and cadence phrases with rests, varied durations, and a resolving final note. Specify a per-place synthesis profile for lead, response, harmony, and bass (honest synthetic timbre label, waveform, envelope, register/density, filter/effect settings) plus lead/bass subdivisions. Keep profiles audibly distinct from existing places without becoming harsh or crowded. Make every value inspectable in `data/places.json` and every track visible to visitors. Treat field audio as a separate, credited layer. Return valid score data matching the schema. Do not use random notes, a noise oscillator, continuous arpeggios, alarm-like intervals, GPS-derived pitch, or claim the arrangement represents a local tradition.

## Score contract

Each `audio.music_rule` contains:

- `scale_notes`: pitch palette for the lead.
- `melody_a`, `melody_b`, `melody_cadence`: three eight-step phrases; steps may be rests or note events with duration and velocity.
- `chord_progression`: four one-bar voicings.
- `bass_notes` and `bass_pattern`: low roots/fifths distributed across the four bars.
- `counter_notes` and `counter_pattern`: a sparse responding line.
- `tempo_bpm` and `swing`.
- `lead_step` / `bass_step` for each part's actual rhythmic subdivision. The 32-step theme spans four bars at `8n` or eight bars at `4n`; the chord progression retains its four one-bar voicings and repeats under a longer theme.
- `arrangement.lead/response/harmony/bass` for reproducible voice and envelope settings plus visitor-facing timbre descriptions; `arrangement.delay_wet` and `reverb_wet` for restrained effects.

The renderer uses four configurable musical voices: FM lead, response synth, sustained chords, and filtered bass. Per-place parameters vary timbre, envelope, filter, pacing, and effects. The location recording is mixed separately underneath. No noise generator is used in the music bus.

## Human listening gate

The user reported that the earlier short loop sounded monotonous. The current revision adds per-location timbre/envelope/effect profiles, varied lead/bass subdivisions, visible lane structure, and existing phrase/cadence variation. The owner must listen on headphones or speakers and judge melody, pacing, mix, and transitions. Do not call the composition pleasant or validated until that listening review is recorded.
