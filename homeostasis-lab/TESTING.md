# Homeostasis Feedback Loop Lab: testing

Version: 1.1.0

## Drawing (tests/e2e/homeostasis-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages, in all five parts: the drawing is on the screen with the worked example, the Run button and each result, its writing is large enough, nothing is cut off, and there is no sideways scrolling.
- The organ is crossed out only when the sensor is off, and shivering and sweating follow the model.
- High contrast (light and dark) keeps the body, the lines and the words.

Run from the repository root: `node --test tests/unit/homeostasis-lab.test.js tests/unit/homeostasis-labcheck.test.js` and `npx playwright test tests/e2e/homeostasis-lab.spec.js tests/e2e/homeostasis-labcheck.spec.js`.

## Unit tests (tests/unit/homeostasis-lab.test.js)

- The rows of each part, every row's direction (the same for every seed) and the responses match the physiology written out in the test, not taken from the model.
- 4,000 seeds: resting values in their ranges; with the sensor on every value stays in the normal range and a large meal never peaks above 140 mg/dL; with the sensor off every changed row leaves the range and the no-meal row stays at rest; the graph curves pass through the table values.
- The worksheet run (seed 1234), run 2026 and every row of Other runs to try match the answer key (`teacher-keys/homeostasis-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t() or marked with w() in `lab.js`, every static string in the page and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit and lesson terms appear in the Spanish, and the new terms are in `SPANISH_TERMS.md`.
- The design for low readers: 1-tap predictions that lock Run, a worked example button, a key terms bar of six terms with short glosses, and 3 single-variable trials after the example in every part.
- Page wiring: one version on every `?v=`, the Lab check after the lab, the back link to Organ Systems, no typed answers, the landing page card, the SEO and About entries and the HFLC registry entry.

## Unit tests (tests/unit/homeostasis-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and every resolved choice, feedback and explanation agrees with the model and with the answer key.
- 600 runs: every slot fills and the choices stay different.
- Each question has four choices, one right, with different labels, feedback for every wrong choice, no unfilled slot and no feedback that names the answer, in English and Spanish.
- The HFLC registry entry (id 54, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `HFLC-02R2-SG02-2MG1-0P0K-2` is pinned, and HFLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only opens a part; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/homeostasis-lab.spec.js and homeostasis-labcheck.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts start to finish in English and in Spanish on seed 1234: Run locked until a prediction, the worked example, a surprise, the values in the table, the graph's title, the loop strip, the live region and Copy my data (with the clipboard).
- The key terms bar, New run, the in-place language switch, the back link and `?from=`.
- Layout and axe at 360, 390 and 1366 px in both languages, at all five parts: no sideways scrolling and 44 px targets.
- The whole Lab check answered while doing the lab in both languages, Show me, Start over, the teacher checker, the language switch, and no Lab check without `?check=1`.

## Latest results (December 5, 2026)

- Unit: the full suite (`npm run test:unit`) with the landing page counts updated, 1,323 tests, all passing; the 17 new tests pass.
- Browser: the 20 new tests pass in Chromium; the About, activity header, lab accessibility, SEO, offline, i18n and accessibility specs (698 tests) pass with the new lab.

## Phone actions

Run `npx playwright test tests/e2e/phone-drawings.spec.js -g homeostasis-lab` from the repository root. The tests use English and Mexican Spanish at 320 x 640, 360 x 640, 390 x 844 and 844 x 390. They check viewport bounds and hit testing after keyboard and touch actions.

Run the example, Tab to a prediction, tap a choice and run the next trial. Check both graph keys together in part 4 at 320 px.
