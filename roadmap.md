# Harfi approved roadmap

- [x] Stage 1: Unified speech lifecycle; Arabic/English, whole-word, counting, error/cancellation, stalled-event, story/game timer and desktop/mobile regression checks passed using simulated speech events.
- [ ] Stage 1: Real-device audible verification (requires user testing on a phone with installed voices).
- [x] Stage 2a: Constrained free-coloring engine (pen, soft, crayon, marker, fill, eraser, size, opacity, undo/redo, save) on all letters, digits and drawings.
- [x] Stage 2b: 24 new illustrations added (animals, vehicles, nature, food, space, homes).
- [x] Stage 3: Stickers (36), stroke smoothing, optional shape assist, restore original; tested by tests/draw_assist_test.py.
- [x] Stage 4: Interface language independent of lesson language on all pages; tested by tests/i18n_test.py. Country facts, names of rulers/landmarks and story text remain Arabic pending reviewed translation.
- [x] Stage 5: Word bank (304 words, 13 categories) + picture-choice and memory games with category filter.
- [ ] Stage 5 review: native-speaker review of word bank wording and pictures (needs user).- [x] Studio step 1: 339-sticker library (12 categories, public/js/sticker-library.js), on-canvas resize/rotate/delete handles, two-finger pinch, sticker strip for switching, tool preview under finger.
- [x] Studio step 2a: fit-to-screen layout (canvas pinned, tools beside it on desktop, scrollable panel on phone).
- [x] Studio step 2b-1: 65 OpenMoji cartoon line drawings (local, CC BY-SA).
- [x] Studio step 2b-2: bilingual discovery corners (12 feelings, 14 directions, 12 colors, picture-choice games and four color mixes); desktop/mobile and simulated-speech tests passed.
- [x] Phase 1: Pro removed, sound-activation notice removed.
- [x] Phase 2: feelings/directions/colors moved into Arabic and English sections; explore page removed.
- [x] Phase 3: landing spacing/typography, settings bottom sheet, smaller game buttons.
- [x] Landing refresh: open animated Harfi/Harfoosh brand, paired squircle action docks, premium parent-review cards with compact ratings, gentle pausable drift, local reviews/likes and reduced-motion support; tested by tests/landing_experience_test.py.
- [ ] Phases 4-6: creative studio, info pages/footer, stories + file split (await permission).
