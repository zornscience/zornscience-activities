# Series Plating Lab: testing

Version: 1.1.0

`tests/e2e/series-plating-bench.spec.js` (1.1.0) checks at phone, Chromebook and laptop sizes in both languages that the drawing, the settings and the Run button share one screen, that no writing in the drawing is cut off or too small, that the silver coat is thicker than the copper coat after a run, and that high contrast keeps the bars, the wires and the two patterns.

Run from the repository root: `node --test tests/unit/series-plating-lab.test.js` and `npx playwright test tests/e2e/series-plating-lab.spec.js`.

## Unit tests (tests/unit/series-plating-lab.test.js)

- Faraday's law for all nine settings, with the expected numbers written out in the test (and in the answer key, `teacher-keys/series-plating-lab.md`, kept out of this repository; skipped without it), the hand check for 1.00 A and 30.0 min from F, the molar masses and the electrons per ion.
- For every setting, working each step from the shown 4-figure value gives the same 3-figure masses as the exact values.
- The comparison table: the first row that differs is electrons per metal ion, the rows above it match and the rows below it differ; the half-reactions use a true minus and the charges come number first.
- The five same-charge pairs and the ratio 3.39.
- The model uses no random numbers, clock, storage or network.
- Every English string reached through t() or w() and the page has Mexican Spanish with the same placeholders, every Spanish entry is used, and the static text of the page is in `data.js`. No en or em dashes, no usted or vosotros, no decimal commas (F = 96,485 keeps its thousands comma, as in the lesson).
- The glossary and new terms appear in the Spanish and in `SPANISH_TERMS.md`.
- Page wiring: one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to 9.11, and the lab is on the landing page, in the SEO list and in the About list.

## Browser tests (tests/e2e/series-plating-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish: Run before predicting, wrong predictions, the step-by-step table one row at a time with the first differing row and the half-reactions, revised predictions, a repeated save, two saved runs with the same charge, a wrong then right comparison, the three explain questions with a wrong answer each, and Copy my data with the clipboard.
- Nothing takes focus on first load, the language switches in place keeping the runs and answers, and the back link follows the language.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages: no sideways scrolling and 44 px targets.

## Latest results

December 12, 2026: the lab's unit test and the full unit suite pass (Node 22), except tests/unit/parity-base.test.js, which needs @playwright/test and is not installed here. The browser specs were written but not run locally (no browsers installed here); they run in GitHub Actions.

## Phone actions

Run `npx playwright test tests/e2e/phone-bench-actions.spec.js -g series-plating-lab` from the repository root. The tests use seed 1234 in English and Mexican Spanish at 320 x 640, 360 x 640, 390 x 844 and 844 x 390. They check viewport bounds and hit testing after keyboard and touch input, with no extra scroll to the result.

Run before predicting, make both predictions, change the current and time, then run with a tap and Enter. Check the cells, settings, prompt and results in the viewport.
