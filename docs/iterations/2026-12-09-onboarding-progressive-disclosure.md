# First-visit guide and progressive disclosure

## Product question

How can a first-time visitor understand the artwork's deeper interactions without reading a manual or seeing every control at once?

## Decision

Use a three-page editorial introduction, one idea per page:

1. **The idea:** nine public places, field recordings, authored scores, and artistic ways of seeing.
2. **The action:** rotate the diorama until the broken bridge aligns; the alignment produces a light and a chord.
3. **The composition:** choose a second place; its terrain unfolds beside the first, while its rhythmic contour is remapped into the primary score's scale.

The visitor can go backward, use progress markers, move with arrow keys, or skip. The final action initializes/unlocks the audio context; it does not play sound until a place is chosen and entered. On later visits, the guide stays dismissed.

After the guide, the immersive experience has one compact **体验工具** launcher. Place clues, the score mixer, and the two-place spatial montage each expand separately. This preserves the full-screen diorama as the default view and lets the visitor open one tool at a time.

## Why this structure

The guide teaches concepts in the same order the user encounters them: understand the atlas, try the rotation, then experiment with a second place. It does not require the visitor to memorize every control. The deeper panel is available on demand, rather than competing with the world during first contact.

## Verification

- Production build passes; `git diff --check` passes.
- First-visit browser test: moved through all three guide pages; final button closed the guide and set the interface to SOUND ON with no console errors or warnings.
- Entry test: selected Iceland and entered with audio enabled; the 3D scene remained dominant and the experience-tools panel, mixer, and duet panel all began closed.
- Disclosure test: opened the tools launcher, then opened the mixer and duet sections separately; both controls were available and the browser reported no errors or warnings.
- The final guide action unlocks the Tone.js context. It does not start audio without an active location; entering a selected location starts that location's score and recording according to the existing settings.

## Limits

- The guide's visual diagrams are authored CSS illustrations, not screenshots of every live state. Their role is to explain the interaction without promising 36 bespoke scenes.
- Skip behavior is implemented, but a separate fresh-profile test of skip persistence is still useful.
- The composition is still a prototype. First-time comprehension needs a short usability test with people who have not seen the project before.
