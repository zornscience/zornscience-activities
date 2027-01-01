# Biomolecules Food Testing Lab: testing

Version: 1.1.1

## Phone layout

Run `npx playwright test tests/e2e/phone-trials.spec.js -g biomolecules-lab` in Chromium. Check 320 x 640, 360 x 640, 390 x 844 and 844 x 390 in English and Spanish. Run the worked example, make a prediction, run another test and check the latest observation.

Run from the repository root: `node --test tests/unit/biomolecules-lab.test.js tests/unit/biomolecules-labcheck.test.js` and `npx playwright test tests/e2e/biomolecules-lab.spec.js tests/e2e/biomolecules-labcheck.spec.js`.

## Bench drawing (tests/e2e/biomolecules-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages, in all five parts: after a row the drawing is on the screen with its result, its writing is at least 11 px, nothing is cut off, and there is no sideways scrolling.
- Each tube, spot and well has the model's color for its sample and test, and rows not run yet show no result.
- The drops and the color change play once after a run, not after a prediction, and never with reduced motion.
- High contrast (light and dark) keeps the tubes, the results' colors and the numbers.

## Unit tests (tests/unit/biomolecules-lab.test.js)

- Every sample's level has a color and a meaning for each test; negatives are blue, yellow-brown, blue and no spot; the color scales go up in order; starch and egg white stay blue in the sugar test and glucose stays yellow-brown in the starch test.
- Each part has five rows with water first, every row's direction matches the levels, and each part's directions include at least two different answers.
- 4,000 seeds: three different mystery foods, never milk, all eight foods occur; no two foods share a set of nutrients; the right picks are judged right and every other set names a test that tells them apart; every other food offered differs by at least one test.
- The worksheet run (seed 1234), run 2026 and every row of Other runs to try match the answer key (`teacher-keys/biomolecules-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t() or marked with w() in `lab.js`, every static string in the page and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit and lesson terms appear in the Spanish, and the new terms are in `SPANISH_TERMS.md`.
- Page wiring: one version on every `?v=`, the Lab check after the lab, the lesson link and back link, no typed answers, the landing page card, the SEO and About entries and the BMLC registry entry.

## Unit tests (tests/unit/biomolecules-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and every resolved choice, feedback and explanation agrees with the model and with the answer key.
- 600 runs: every slot fills and the choices stay different.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice, no unfilled slot and no feedback that names the answer, in English and Spanish.
- The BMLC registry entry (id 53, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `BMLC-02R2-SG02-2MG1-0N0S-2` is pinned, and BMLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only opens a part and a mystery food; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/biomolecules-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts start to finish in English and in Spanish on seed 1234: Run locked until a prediction, the worked example, a surprise, wrong nutrients and a wrong food with feedback that names a test; the colors reach the tables, the drawing's title, the live region and Copy my data (with the clipboard).
- The key terms bar opens and closes each gloss, with the other language's word tagged.
- New run asks first once there is work; the language switches in place and keeps the run and the rows run; the back link follows the language.
- Links: back to the lesson, a safe `?from=`, and an unsafe one ignored.
- Layout and axe at 360, 390 and 1366 px in both languages, at all five parts: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/biomolecules-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab opens the right part and food and keeps focus, question 4 is wrong first, and the code decodes to 4 of 5 with question 4 not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the check in place and keeps its answers and the rows run. Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results (December 5, 2026)

- Unit: the full suite (`npm run test:unit`) with the landing page counts updated, 1,304 tests, all passing; the 18 new tests pass.
- Browser: the 20 new tests pass in Chromium; the About, activity header, lab accessibility, SEO, offline, i18n and accessibility specs (689 tests) pass with the new lab.
