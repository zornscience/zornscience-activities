# Stoichiometry Yield Lab: testing

Version: 1.0.9

Run `npx playwright test tests/e2e/phone-instruments.spec.js -g stoichiometry-yield-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Weigh the copper(II) chloride. Check the balance against the table, then dissolve the sample by keyboard and check the next action.

Run from the repository root: `node --test tests/unit/stoichiometry-yield-lab.test.js tests/unit/stoichiometry-yield-labcheck.test.js` and `npx playwright test tests/e2e/stoichiometry-yield-lab.spec.js tests/e2e/stoichiometry-yield-labcheck.spec.js`.

## Unit tests (tests/unit/stoichiometry-yield-lab.test.js)

- 4,000 seeds for each metal and the drying error: one metal is limiting and the other is in excess in every run; the masses and readings are whole milligrams in range; the error never changes a seed's masses; before the copper is dry each reading falls by at least 0.004 g, so two readings can never agree too early; constant mass is the drying after the copper is dry; later readings stay within 0.001 g of the dry copper.
- The limiting reactant, theoretical yield and percent yield worked out from the readings with the molar masses and coefficients written out agree with the model; the percent yield at constant mass is between 89% and 98% and the error run's between 102% and 130%; the theoretical yield choices are four numbers at least 10% apart (with the metal's molar mass in place of the "same mass" mistake when copper(II) chloride is limiting, where the two would be equal).
- The stop check at seed 1234, iron: one reading, two that disagree (0.140 g and then 0.014 g apart), constant mass at drying 4, and any later stop.
- The worksheet run (seed 1234) and the other runs (2026, 517) match the answer key (`teacher-keys/stoichiometry-yield-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage, network or innerHTML; the drawing's reaction progress uses up the limiting reactant.
- Every English string reached through t() and the page has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit terms appear in the Spanish, and the new terms are in `SPANISH_TERMS.md`.
- House rules and page wiring: one version on every `?v=`, the lessons and back link, no typed answers, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/stoichiometry-yield-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with the masses of run 2026 worked out in the test with the molar masses written out (aluminum limiting, copper(II) chloride limiting with iron, the wet copper over 100%).
- Each question has four choices (five for the percent yield), one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- The SYLC registry entry (id 50, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `SYLC-0378-SG02-2M01-0J03-X` is pinned, and SYLC is a new prefix that no other code (MRLC, IRLC and LPLC from other open pull requests included) starts with or is started by.
- The lab hands the check its model and a setup that only changes the metal and the error; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/stoichiometry-yield-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- Aluminum and iron start to finish in English and in Spanish on seed 1234, with mistakes: Pick one answer, the smaller mass (right reactant, wrong reason) and the reactant that makes more, then the work shown after two wrong tries; the CuCl₂ molar mass mistake; Stop after one reading, Stop when two readings differ by 0.093 g, then constant mass at drying 3; the flipped ratio and the paper left in, then the work shown; the "not dry" reason. Copy my data with the clipboard. Then Try it with iron filings: leftover iron and a pale green solution, the leftover reactant mistake, the iron molar mass mistake and the acid step. Then aluminum with the drying error: one short drying, 110.6%, the "copper lost" reason is wrong and the wet reason right. Each metal and the error keep their own progress.
- Normal motion: the action button says Working. Please wait. and keeps focus; a second press while it works does nothing; the drawing's title says copper is forming during the reaction and what is left after it.
- The language switches in place and keeps the run, the metal, the readings and the stop feedback, and the back link follows.
- New run asks first once there is work; the copy fallback selects the table.
- Links: back to the lesson, a safe `?from=`, the clean share link, local requests only, and `?embed=1`.
- Layout and axe at 360, 390 and 1366 px in both languages, at the start, at the limiting reactant check, at the dry or stop choice and at the percent yield: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/stoichiometry-yield-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab switches the metal and the error, the lab's own checks agree (limiting reactant, 0.781 g, 91.5%, 110.4%), question 3 is wrong first, and the code decodes to 4 of 5 with the evidence question not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 3, 2026: all unit tests and both browser specs pass in Chromium.
