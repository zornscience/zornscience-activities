# Virtual Microscope and Cell Structure Lab: testing

Version: 1.1.0

## Bench drawing (tests/e2e/microscope-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages, in all four parts: the drawing is on the screen with the worked example, the Run button, the focus knob and each result, its writing is large enough, nothing is cut off, and there is no sideways scrolling.
- The knob on the microscope turns with the slider, the scale bar is as long as the field width says, and the packets leaving the cell match the protein sent out.
- High contrast (light and dark) keeps the microscope, the view and the cell.

Run `npx playwright test tests/e2e/labels-fit.spec.js` in Chromium. In Spanish, every word in the drawings and step buttons must be whole at 360, 500, 768, 861 and 1366 px.

## Phone layout

Run `npx playwright test tests/e2e/phone-trials.spec.js -g microscope-lab` in Chromium. Check 320 x 640, 360 x 640, 390 x 844 and 844 x 390 in English and Spanish. Run the worked example, predict, place a slide and focus the microscope. Check the recorded row.

Run from the repository root: `node --test tests/unit/microscope-lab.test.js tests/unit/microscope-labcheck.test.js` and `npx playwright test tests/e2e/microscope-lab.spec.js tests/e2e/microscope-labcheck.spec.js`.

## Unit tests (tests/unit/microscope-lab.test.js)

- The rows of each part, every row's direction (the same for every seed) and the cell parts match the biology written out in the test, not taken from the model.
- 4,000 seeds: cell lengths and protein output in their ranges, focus targets between 25 and 75, the knob sharp only within 5 of the target and blurry everywhere else.
- The worksheet run (seed 1234), run 2026 and every row of Other runs to try match the answer key (`teacher-keys/microscope-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t() or marked with w() in `lab.js`, every static string in the page and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no comma inside a Spanish number.
- Style Kit and lesson terms appear in the Spanish, and the new terms are in `SPANISH_TERMS.md`.
- The design for low readers: 1-tap predictions that lock Run, a worked example button, a key terms bar of six terms with short glosses, and 2 or 3 single-variable trials after the example in every part.
- Page wiring: one version on every `?v=`, the Lab check after the lab, the back link to Prokaryotic and Eukaryotic Cells, the landing page card, the SEO and About entries and the VMLC registry entry.

## Unit tests (tests/unit/microscope-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and every resolved choice, feedback and explanation agrees with the model and with the answer key.
- 600 runs: every slot fills and the choices stay different.
- Each question has four choices, one right, with different labels and feedback for every wrong choice, in English and Spanish.
- The VMLC registry entry (id 55, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `VMLC-02R2-SG02-2MG1-0Q05-6` is pinned, and VMLC is a new prefix.

## Browser tests (tests/e2e/microscope-lab.spec.js and microscope-labcheck.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts start to finish in English and in Spanish on seed 1234: Run locked until a prediction, the worked example, placing a slide, focusing with the knob, a surprise, the values in the table, the picture's title, the live region and Copy my data.
- The key terms bar, New run, the in-place language switch and the back link.
- Layout and axe at 360 and 1366 px in both languages: no sideways scrolling and 44 px targets.
- The whole Lab check answered while doing the lab, the teacher checker, and no Lab check without `?check=1`.

## Latest results (December 5, 2026)

- Unit: the full suite (`npm run test:unit`) with the landing page counts updated, 1,340 tests, all passing; the 16 new tests pass.
- Browser: the 14 new tests pass in Chromium; the About, activity header, lab accessibility, SEO, offline, i18n and accessibility specs (707 tests) pass with the new lab.
