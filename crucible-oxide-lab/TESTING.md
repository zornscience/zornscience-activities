# Crucible Oxide Lab: testing

Version: 1.0.6

Run from the repository root: `node --test tests/unit/crucible-oxide-lab.test.js tests/unit/crucible-oxide-labcheck.test.js` and `npx playwright test tests/e2e/crucible-oxide-bench.spec.js tests/e2e/crucible-oxide-lab.spec.js tests/e2e/crucible-oxide-labcheck.spec.js`.

## Unit tests (tests/unit/crucible-oxide-lab.test.js)

- 4,000 seeds for each mode, metal and error: the crucible and lid, the metal mass and the readings are whole milligrams in range; the crucible and metal masses of a seed are the same in every mode; before the reaction is complete each reading rises by at least 0.004 g, so two readings can never agree too early; constant mass is the heating after the reaction completes; readings after that stay within 0.001 g of the reading at completion.
- The mole ratios, worked out from the readings alone: Mode 1 between 0.99 and 1.01, Mode 2 magnesium between 0.98 and 1.02 and tin between 1.97 and 2.03 at constant mass, the error run between 0.70 and 0.90; the subscripts rule gives MgO and SnO₂; the right ratio and the three common mistakes (the mass ratio, oxygen as O₂, the whole product as oxygen) are four different numbers to two decimals.
- The stop check at seed 1234, tin: one reading, two that disagree, constant mass at heating 4, and any later stop.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/crucible-oxide-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() and the page has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit terms appear in the Spanish, and the new terms are in `SPANISH_TERMS.md`.
- House rules and page wiring: strict IIFEs, no innerHTML, Math.random, storage or network calls, no inline styles, scripts or handlers, one version on every `?v=`, and the lab is on the landing page.

## Unit tests (tests/unit/crucible-oxide-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with the masses of run 2026 worked out in the test with the molar masses written out.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- The COLC registry entry (id 44, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `COLC-0378-SG02-2KG1-0C0V-5` is pinned, and COLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only changes the mode, metal and error; the adapter writes no answer, seed or random number.

## Bench tests (tests/e2e/crucible-oxide-bench.spec.js)

- Use the worksheet seed and pause the browser clock before loading the page. Walk through the nine actions by keyboard and touch at 320 x 640, 360 x 640, 390 x 844, 844 x 390 and 1366 x 768 in English and Mexican Spanish.
- Check the viewport without scrolling to the drawing. One station, the focused action or final heading and the balance display must fit together. Check the crucible and lid bounds, the size of both readouts and all masses against the model.
- During heating check the flame, and during magnesium burning check the flash against the lid in both light and dark forced colors. After heating, both effects must be gone.
- With reduced motion and forced colors, check the glass, the scale digits and the warning about white smoke in the lid error run. The scene must have no animations. After weighing in Mode 2 at 320 px, check that both choices and the reading stay visible before and after pressing Tab.

For a manual check, drag the first button onto the burner, use Tab and Enter for the remaining steps, and compare the balance digits with the table. Repeat with the language switched. In Mode 2 compare magnesium with tin, which should have no magnesium flash.

## Browser tests (tests/e2e/crucible-oxide-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- Both modes start to finish in English and in Spanish on seed 1234, with mistakes: Pick one answer, oxygen as O₂ and the mass ratio, then the work shown after two wrong tries; the wrong formula from the charges; Copy my data with the clipboard. Mode 2 tin: Stop after one reading, Stop when two readings differ by 0.052 g, then constant mass at heating 4 and SnO₂ (with the upside down mistake). Mode 2 magnesium with the lid error: the live region says white smoke escaped, the ratio is 0.79, the unreacted metal reason is wrong and the smoke reason right, and the data panel says why. Each mode keeps its progress.
- Normal motion: the action button says Working. Please wait. and keeps focus; a second press while it works does nothing; the smoke is drawn and named in the scene title while heating 1 runs with the lid off.
- The language switches in place and keeps the run, the mode, the readings and the stop feedback, and the back link follows.
- New run asks first once there is work; the copy fallback selects the table.
- Links: back to the lesson, a safe `?from=`, the clean share link, local requests only, and `?embed=1`.
- Layout and axe at 360, 390 and 1366 px in both languages, at the start, at the heat or stop choice and at the formula: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/crucible-oxide-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab switches mode, metal and error, the lab's own ratio checks agree, question 3 is wrong first, and the code decodes to 4 of 5 with constant mass not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Verification

Version 1.0.6 passed the 14 bench tests in Chromium and the 23 unit checks across the two lab files and the static house rules. The private worksheet key was unavailable. These checks do not replace a screen reader test.

December 2, 2026: all unit tests and both browser specs pass in Chromium.
