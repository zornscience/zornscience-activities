# Elevator Scale Lab: testing

Version: 1.0.0

Run from the repository root: `node --test tests/unit/elevator-lab.test.js` and `npx playwright test tests/e2e/elevator-lab.spec.js`.

## Unit tests (tests/unit/elevator-lab.test.js)

- The physics, worked out in the test from m = 50.0 kg, g = 9.8 m/s² and a = 2.0 m/s²: the sign of a for all six rides, the velocity signs, F_N = m(g + a) = 590, 490 and 390 N, F_net = ±100 N or 0 N, the weight 490 N on every ride, and where each reading sits against the reading at rest.
- The text the page shows: signed values with the Unicode minus, and the worked line F_N = m(g + a) for each sign of a.
- The checks: predictions, which pairs fit comparison 1 and comparison 2 (and that a repeated ride fits neither), that only the acceleration is right, and the transfer case (590 N right; 490 N and 390 N wrong).
- The model uses no random numbers, clock, storage or network.
- Every English string reached through t() or w() and the page has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary terms appear in the Spanish and the new ones are in `SPANISH_TERMS.md`; velocidad and rapidez are kept apart.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to Newton's Second Law, and the lab is on the landing page, in the SEO list and in About this activity.

## Browser tests (tests/e2e/elevator-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish: a ride without choices or a prediction, a wrong and a right prediction, the cards and reading, a repeated pin, a pair that does not fit, both comparisons with a wrong answer first, the transfer case and its ride, and Copy my data with the clipboard.
- Nothing moves focus on first load, and the keyboard reaches every control.
- The language switches in place keeping the rides, the table and the answers, and the back link follows.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages: no sideways scrolling and 44 px targets.

## Latest results

December 12, 2026: all unit tests pass (Node 22). The browser spec was written but not run in this environment, because Playwright's browsers are not installed here.
