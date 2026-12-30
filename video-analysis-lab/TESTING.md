# Video Analysis Lab: testing

Version: 1.0.1

Run `npx playwright test tests/e2e/phone-measurements.spec.js -g video-analysis-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Step through both practice clips with Next frame. Check the last unmarked frame, drag each ruler end from its outer edge and check the graph labels.

Run from the repository root: `node --test tests/unit/video-analysis-lab.test.js` and `npx playwright test tests/e2e/video-analysis-lab.spec.js`.

## Unit tests (tests/unit/video-analysis-lab.test.js)

- The fits: a straight line and a parabola recover exact data (slope 1.4, acceleration 9.8), r² is 1 for exact data and below 1 for noisy data, and too few points or equal times give no fit.
- The scale (meters per pixel, none when the ruler ends are on top of each other or the length is not positive), meters with y up, time with slow motion (frame 6 at 30 frames per second, 4 times slower, is 0.050 s), number formats with a true minus sign on the page and a plain one in copied data, the table text, axis ranges and ticks, and the `?from=` back link (https zornscience.org only).
- The clips: the metadata matches `clips/truth.json`, the WebP sheets on disk are the right size and small, the meter stick is 1 m, and the ruler starts away from the stick.
- Marking the ball's true center in every second frame of the falling ball gives −9.80 m/s²; marking the airborne frames of the ball rolling off the table gives 1.400 m/s and −9.80 m/s². The answer key (`teacher-keys/video-analysis-lab.md`, kept out of this repository; skipped without it) gives the same answers.
- Every English string reached through tr() and the page has Mexican Spanish with the same placeholders. No en or em dashes, no usted or vosotros, no decimal commas. The new terms are in `SPANISH_TERMS.md`.
- House rules and wiring: no dashes in the lab's files, one version on every `?v=`, `media-src blob:` and `connect-src 'none'`, the back link to Kinematic Equations, and no fetch, storage or innerHTML.

## Browser tests (tests/e2e/video-analysis-lab.spec.js)

Every test fails on a console error or warning, a page error, or a CSP violation.

- Falling ball: drag the ruler onto the stick, place the origin, mark the fall, and the parabola fit gives −9.80 m/s².
- Ball rolling off a table: the straight line gives 1.400 m/s, and each clip keeps its own marks.
- An uncalibrated ruler is flagged; undo, remove and clear take marks away.
- Keyboard: move a ruler end and the origin with the arrow keys (Shift for 10 pixels), Page Down changes frames, and the crosshair marks a frame with Enter, then moves on by the advance setting.
- Copy data gives tab-separated rows with the header "Frame, t (s), x (m), y (m)".
- Spanish: the page, the fit words and the live announcements are in Mexican Spanish with no English left, and the back link goes to the /es/ lesson.
- `?from=` sets the back link only for zornscience.org, and embed mode hides the page chrome.
- Your own video: a WebM made in the browser opens from the file input and steps frame by frame at the chosen frame rate and slow motion.

The lab is also in the shared accessibility (axe, English and Spanish), about, activity header, offline and language tests.
