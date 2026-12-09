# Iteration: Expand the full location chooser

**Date:** 2026-12-09  
**Request:** The selected-place card clipped the location rail on smaller screens; let visitors expand it and see every available place.

## Change

- Replaced the cramped inline rail with a clear “浏览全部地点 09 / 展开清单” control.
- Added an accessible native dialog containing all nine place choices and country/region labels. The layout uses two columns on wider screens and one column on narrow screens.
- Selecting a place closes the chooser and updates the selected-place card and globe focus. The close button, Escape key, and backdrop click dismiss the dialog.

## Verification

- `npm run build`: passed; existing Vite large-bundle warning remains.
- Local browser: opened the chooser and confirmed all nine destinations and labels were visible at once at 837×768; selected Lækjavík and confirmed the chooser closed and the selected card updated.
- Tested Escape dismissal and reopened the chooser; browser warning/error log query was empty.
- Final browser state leaves the chooser open so the full list is immediately reviewable.
