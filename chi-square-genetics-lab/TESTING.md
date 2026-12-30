# Chi-Square Genetics Lab: testing

Version: 1.0.1

Run the chi-square-genetics-lab cases in `tests/e2e/phone-focus.spec.js` in English and Spanish at 320, 360, 390 and 844 px.

Run from the repository root: `node --test tests/unit/chi-square-genetics-lab.test.js tests/unit/chi-square-genetics-labcheck.test.js` and `npx playwright test tests/e2e/chi-square-genetics-lab.spec.js tests/e2e/chi-square-genetics-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/chi-square-genetics-lab.test.js)

- Chi-square worked by hand (244, 75, 66, 31 against 234, 78, 78, 26 is 3.35), the critical values, the curve's density at 2 and 5% of its area above 7.81.
- The F2 ear: 16 rows of 22 to 28 kernels, whole 9:3:3:1 expected counts, the drawn ear matching its counts, χ² between 0.4 and 4.5, and four different χ² and expected count choices.
- The fly crosses: the crossover chances match the map's distances, each cross adds up, parental types outnumber recombinants, χ² rejects 1:1:1:1, the ranges, b to vg at least 0.8 short of the sum, one closest pair, b and vg at the ends, four different choices, and b to vg near the expected 16.8% on average (16.6 among the runs kept).
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/chi-square-genetics-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives do not.
- House rules and page wiring: no dashes and no Object.hasOwn in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, AP only as AP®, the back link to 5.4, and the lab is on the landing page, in the SEO list, in the About list and in the code registry.

## Unit tests (tests/unit/chi-square-genetics-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- The right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different labels, feedback for every wrong choice, no unfilled slot and no subscript marks, in English and Spanish.
- Over thousands of seeds every question has four different labels.
- The CSLC registry entry (id 69) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and CSLC is a new prefix that no other code starts with or is started by.
- The adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/chi-square-genetics-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts in English and in Spanish on seed 1234, with mistakes, the crossover viewer, then Copy my data with the clipboard.
- With motion on: the count and both sorts run to the end, the scene titles report the model's values, and slow motion slows the sort.
- A new run asks first once there is work, and the language switches in place keeping the results and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/chi-square-genetics-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab opens each question's part, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 22, 2026, on Linux with Chromium 1243 (Playwright):

- Unit tests: 16 of 16 for this lab (8 lab, 8 Lab check). Full unit suite: 1704 of 1706 pass, 1 skipped; the one failure is a stale local copy of another lab's private answer key (Work and Energy), not this lab.
- Browser tests: 11 of 11 in chi-square-genetics-lab.spec.js and 9 of 9 in chi-square-genetics-labcheck.spec.js; the site's i18n spec passes with the new lab included (68 browser tests in all).
- Screenshots checked by eye for all four parts in English and Spanish at 1366 px and on a 390 px phone.
