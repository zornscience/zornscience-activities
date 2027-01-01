# Energy Pyramid and Trophic Cascade Lab: testing

Version: 1.1.0

## Drawings (tests/e2e/energy-pyramid-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages, in all four parts: the drawing is on the screen with the worked example, the Run button and each result, its writing is large enough, nothing is cut off, and there is no sideways scrolling.
- The otters, urchins, kelp plants and squares match the model.
- High contrast (light and dark) keeps the steps, the living things and the words.

Run `npx playwright test tests/e2e/labels-fit.spec.js` in Chromium. In Spanish, every word in the drawings and step buttons must be whole at 360, 500, 768, 861 and 1366 px.

Run from the repository root: `node --test tests/unit/energy-pyramid-lab.test.js tests/unit/energy-pyramid-labcheck.test.js` and `npx playwright test tests/e2e/energy-pyramid-lab.spec.js tests/e2e/energy-pyramid-labcheck.spec.js`.

## Unit tests (tests/unit/energy-pyramid-lab.test.js)

- The rows of each part and every row's direction (the same for every seed) match the biology written out in the test, not taken from the model.
- 4,000 seeds: the grass energy, urchins and species in their ranges; each level stores exactly a tenth of the level below and the other 90% is not passed on; the mice always get a hundredth of the grass in whole kcal; fewer otters mean more urchins and less kelp; only removing the sea stars halves the species and lets the mussels take over.
- The worksheet run (seed 1234), run 2026 and every row of Other runs to try match the answer key (`teacher-keys/energy-pyramid-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t() or marked with w() in `lab.js`, every static string in the page and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no comma inside a Spanish number. Each Spanish measure brings its own article.
- Style Kit and lesson terms appear in the Spanish, and the new terms are in `SPANISH_TERMS.md`.
- The design for low readers: 1-tap predictions that lock Run, a worked example button, a key terms bar of six terms with short glosses, and 3 single-variable trials after the example in every part.
- Page wiring: one version on every `?v=`, the Lab check after the lab, the back link to Energy Pyramids, the landing page card, the SEO and About entries and the EPLC registry entry.

## Unit tests (tests/unit/energy-pyramid-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and every resolved choice, feedback and explanation agrees with the model and with the answer key, with a thousands comma in English only.
- 600 runs in both languages: every slot fills and the choices stay different.
- Each question has four choices, one right, with different labels and feedback for every wrong choice, in English and Spanish.
- The EPLC registry entry (id 56, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `EPLC-02R2-SG02-2MG1-0R0W-Q` is pinned, and EPLC is a new prefix.

## Browser tests (tests/e2e/energy-pyramid-lab.spec.js and energy-pyramid-labcheck.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts start to finish in English and in Spanish on seed 1234: Run locked until a prediction, the worked example, a surprise, the values in the table, the picture's title, the live region and Copy my data.
- The pyramid shows only the levels already run in Part 1 and the whole pyramid of the year in Part 2; the kelp drawing has one plant per kelp plant in the table; the shore shows the mussels when the sea stars are removed.
- The key terms bar, New run, the in-place language switch and the back link.
- Layout and axe at 360 and 1366 px in both languages: no sideways scrolling and 44 px targets.
- The whole Lab check answered while doing the lab, the teacher checker, and no Lab check without `?check=1`.

## Latest results (December 5, 2026)

- Unit: the full suite (`npm run test:unit`) with the landing page counts updated, 1,357 tests; the 16 new tests pass (two were fixed after the first run: a rounding check and the term table rows).
- Browser: the 15 new tests pass in Chromium; the About, i18n, offline, lab accessibility, language guard, activity header, routing, codes, SEO and layout specs (761 tests) pass with the new lab.

## Phone actions

Run `npx playwright test tests/e2e/phone-bench-actions.spec.js -g energy-pyramid-lab` from the repository root. The tests use seed 1234 in English and Mexican Spanish at 320 x 640, 360 x 640, 390 x 844 and 844 x 390. They check viewport bounds and hit testing after keyboard and touch input, with no extra scroll to the result.

Focus the example button, run the example, then Tab to a prediction. Tap a prediction and run the next trial. Check the drawing beside each button and result, and the next Tab after each result.
