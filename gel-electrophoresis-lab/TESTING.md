# Gel Electrophoresis and Restriction Mapping Lab: testing

Version: 1.0.3

Run the gel-electrophoresis-lab cases in `tests/e2e/phone-focus.spec.js` in English and Spanish at 320, 360, 390 and 844 px.

Run from the repository root: `node --test tests/unit/gel-electrophoresis-lab.test.js tests/unit/gel-electrophoresis-labcheck.test.js` and `npx playwright test tests/e2e/gel-electrophoresis-lab.spec.js tests/e2e/gel-electrophoresis-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/gel-electrophoresis-lab.test.js)

- The distance formula worked by hand: shorter DNA moves farther, the distance grows in proportion to the run time, and every band stays on the 60 mm gel.
- The standard curve: the least-squares fit of the ladder gives each sample's size within 8%, and each set of size choices (the curve, the nearest band, from the far end, ten times) has four different values.
- Plasmid X: a circle cut at k sites gives k pieces that add up to its length, the double digest places the BamHI sites, and the three wrong maps give gels that differ from the right one and from each other.
- The fingerprint: exactly one suspect matches at every region, the relative at two of three and the others at one or none; the evidence has one bright band; the chance of a match is the product of the three frequencies.
- Over thousands of seeds the run generates, and every choice set has four different values.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/gel-electrophoresis-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives do not.
- House rules and page wiring: no dashes and no Object.hasOwn in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, AP only as AP®, the back link to 6.8, and the lab is on the landing page, in the SEO list, in the About list and in the code registry.

## Unit tests (tests/unit/gel-electrophoresis-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- The right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- Over thousands of seeds every question has four different labels.
- The GELC registry entry (id 67) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and GELC is a new prefix that no other code starts with or is started by.
- The adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/gel-electrophoresis-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts in English and in Spanish on seed 1234, with mistakes: the wells at the red (+) electrode, positive bases, the middle sample, more charge, the base pair graph, the nearest ladder band, all lanes added, a map with band sizes as positions, the relative, the sum of the chances, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: a run, a stain, a measurement and a digest run to the end, and the tables and the drawing's title report the model's values; slow motion.
- A new run asks first once there is work, and the language switches in place keeping the results and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/gel-electrophoresis-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab pours a 15-minute gel and opens each question's part, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 22, 2026: the whole unit suite (1659 tests: 1658 passed, 1 skipped, 0 failed), and in the browser the lab's 12 tests, the Lab check's 9 tests and the i18n tests all passed. Axe found no violations at 360, 390 and 1366 px in either language.
