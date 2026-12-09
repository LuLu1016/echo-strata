# Milestone evaluator protocol

The evaluator works read-only in a fresh context where possible. It receives the candidate revision, this protocol, [the DeepSeek PM rubric](deepseek-pm-rubric.md), approved references, and asset manifest—not the generator's self-assessment. It returns blockers and evidence; the implementation agent fixes them. The human owner makes the final visual/audio acceptance decision. Do not describe the rubric as DeepSeek's official internal hiring scorecard.

## Gate 3: nine-place atlas

The owner authorized expansion from three to nine places on 2026-12-09. Approximate region pins are labeled in `data/places.json`.

### Automated / reproducible checks
- App starts and the required scene/data/assets load without failed essential requests.
- The visitor can select each of the nine places by its list entry and globe marker; the globe must rotate the selected coordinate to the front before scene entry. The visitor can then enter its distinct scene and return to orbit.
- Next-stop navigation wraps through all nine places; random selection always changes destination.
- Earth auto-rotates at idle, and a manual drag takes over without breaking location selection.
- Each place maps to its own field recording and authored score; remote audio availability and fallback behavior are checked. The asset manifest and on-scene source links must agree.
- Each scene presents ten distinct place-specific visual elements; the score has a changing lead phrase, answering line, chord progression, and moving bass, with the field recording kept behind it.
- In immersion, verify that four visible score lanes accurately reflect the selected place's phrase, response rhythm, chord roots, bass line, and synthesis profile; each lane can be muted independently, and the original field recording remains a separate control. Compare at least two locations to confirm the audio renderer actually applies different profiles, not only different labels.
- No uncaught runtime errors during the main flow. Verify desktop and mobile selector access, including the scroll/swipe affordance for all nine stops.
- Capture landing/orbit/immersive-state screenshots at a recorded browser and viewport.

### Human review
- The scene follows the approved art direction and contains no unapproved placeholder asset.
- Framing, transition timing, and text hierarchy make the experience understandable.
- Listen to the complete transition on headphones or speakers; note clipping, abrupt cuts, or unwanted masking.
- Listen to at least one slower timbre profile, one brighter/faster profile, and one duet. Judge motif distinction, musical coherence, harshness, register collision, balance, and whether the secondary rhythm is audible without covering the field source.
- Confirm attribution and license records for every shipped asset.

## Gate decision

- **PASS:** every required behavior works, no release blocker remains, and the human owner accepts visual/audio quality.
- **FAIL:** report each blocker with steps, screenshot/log evidence, expected result, and actual result. Fix blockers before packaging or publishing.

Performance results must name the device, browser, viewport, and measurement method. A universal FPS number is not a pass condition. Visual comparisons must use the same environment as their reference images.

## Gate 4: interview submission and listening-capsule loop

- Confirm the repository, directly viewable artwork, and process PDF are all present and mutually consistent.
- Reproduce place selection and check country/territory labels plus recording-coordinate precision.
- Enter a location, collect the place/field/score traces by scene marker and by A/S/D, and confirm the capsule unlocks only after all three. Switch solo/duet state and confirm the capsule explains the current authored transformation without overclaiming.
- Select/remove a duet and verify its arc, score mapping description, and independent recording credits agree.
- In duet mode, confirm both selected biomes are visibly present as complementary left/right halves on one shared island; remove the second place and confirm the primary diorama returns to its uncropped scene.
- Confirm sound begins only after an intentional user action. Listen to representative solo and duet passages; record the actual browser and speakers/headphones.
- Check that the process PDF shows genuine prompts, outputs, human choices, evaluator findings, and iteration diffs. Mark any proposed-but-unrun Agent roles as proposals, not execution evidence.
- Complete the seven-dimension scoring and release gates in `docs/deepseek-pm-rubric.md`, then produce the report from that file's template.

This gate fails if the PDF is missing, an essential core interaction fails, rights/provenance are materially wrong, or claims about Agent participation and validation are unsupported. Aesthetic questions that cannot be decided objectively are listed for the human owner rather than hidden inside the score.
