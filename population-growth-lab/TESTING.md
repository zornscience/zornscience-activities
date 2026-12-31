# Population Growth Lab: testing

Version: 1.0.3

Run the population-growth-lab cases in `tests/e2e/phone-labels.spec.js` in English and Spanish at 320, 360, 390 and 844 px.

Run from the repository root: `node --test tests/unit/population-growth-lab.test.js tests/unit/population-growth-labcheck.test.js` and `npx playwright test tests/e2e/population-growth-lab.spec.js tests/e2e/population-growth-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/population-growth-lab.test.js)

- The duckweed: r from the doubling time worked by hand, each day's gain within 8% of N × r, the count about doubling in T days and a J shape.
- The yeast: the logistic curve worked by hand, each count within its scatter of the curve, millions per mL = (cells ÷ 5) × dilution × 0.25, the dilution rule, 20 to 320 cells in the 5 squares, the squares adding up to the count, and the two flasks matching in the first hours.
- The island: the herd starts at 12, has reached 85% of K before each hard winter, is knocked down by each winter, grows faster after the first winter than before it and never runs far above K.
- dN/dt = r_max N(K − N)/K worked by hand below and above K, and every set of choices (the rate, K, the yeast K, the fastest interval, dN/dt, the overshoot, new fronds per day, the hemocytometer) has four different values; the yeast's fastest interval sits in the middle of the S.
- The three islands: disease and starvation rise with crowding, the freeze and the flood stay within 3 points, the wolves rise, and every percent is its count out of the island's deer (2 of 50 is 4%).
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/population-growth-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network; every frond floats on the pond.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives do not.
- House rules and page wiring: no dashes and no Object.hasOwn in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, AP only as AP®, the back link to 8.4, and the lab is on the landing page, in the SEO list, in the About list and in the code registry.

## Unit tests (tests/unit/population-growth-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- The right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different labels, feedback for every wrong choice, no unfilled slot and no subscript marks, in English and Spanish.
- Over thousands of seeds every question has four different labels.
- The PGLC registry entry (id 68) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and PGLC is a new prefix that no other code starts with or is started by.
- The adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/population-growth-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts in English and in Spanish on seed 1234, with mistakes, then Copy my data with the clipboard.
- With motion on: the pond, the flasks, the island and the winter run to the end, and the tables and the drawings report the model's values; slow motion.
- A new run asks first once there is work, and the language switches in place keeping the results and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/population-growth-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab opens each question's part, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 22, 2026: the whole unit suite (1677 tests: 1676 passed, 1 skipped, 0 failed), and in the browser the lab's 11 tests, the Lab check's 9 tests and the i18n tests all passed. Axe found no violations at 360, 390 and 1366 px in either language.
