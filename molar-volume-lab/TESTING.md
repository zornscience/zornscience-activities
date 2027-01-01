# Molar Volume of Hydrogen Lab: testing

Version: 1.1.0

## Bench drawing (tests/e2e/molar-volume-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages, after each of the 12 steps: the drawing, the last reading and the button are on the screen, its writing is large enough, nothing is cut off, and there is no sideways scrolling.
- The balance, the barometer, the thermometer and the close-up agree with the run, with and without the air bubble.
- The sandpaper and the bubbles move only while their step runs.
- High contrast (light and dark) keeps the tube, the marks, the close-up and the water line.

## Phone actions

Run `npx playwright test tests/e2e/phone-actions.spec.js -g molar-volume-lab`. Check the active control and the resulting observation at 320, 360 and 390 px and in phone landscape in English and Mexican Spanish. Test Enter and taps with reduced motion. Rotate during the first animated step in embed mode and verify focus and the result without manually scrolling. Complete the calculations and use Try a new run. Confirm that the first action has focus and the drawing and reset meter are in view.

Run from the repository root: `node --test tests/unit/molar-volume-lab.test.js tests/unit/molar-volume-labcheck.test.js` and `npx playwright test tests/e2e/molar-volume-lab.spec.js tests/e2e/molar-volume-labcheck.spec.js`.

## Unit tests (tests/unit/molar-volume-lab.test.js)

- 4,000 seeds with and without the air bubble: the mass, temperature, barometer, water vapor pressure and hydrogen of a seed are the same in both; every reading is in range and in whole steps (0.0001 g, 1 °C, 1 mmHg, 0.1 mL); the air bubble is 2.0 to 3.5 mL; the gas always fits in the 50 mL tube.
- The molar volume, worked out from the readings alone with 24.31 g/mol, 760 mmHg and 273 K written out and each step rounded as the page shows it: 21.9 to 22.95 L/mol in the normal run and 22.9 to 25.5 L/mol with the air bubble. From the values as shown, a student always gets the lab's answer. In every check the right value and the three common mistakes are four different numbers as shown.
- Each common mistake is the calculation its feedback names (H₂'s molar mass, multiplying, doubling; the barometer alone, adding the vapor, 760 mmHg; no vapor correction, °C, the ratio upside down; the room volume, milliliters, moles ÷ liters).
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/molar-volume-lab.md`, kept out of this repository; skipped without it), with and without the air bubble.
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() and the page has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit terms appear in the Spanish (TPE, never STP), and the new terms are in `SPANISH_TERMS.md`.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to 1-Step Conversions, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/molar-volume-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with the readings of run 2026 worked out in the test; a student who rounds each step gets the same molar volume.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish. Labels that are only a number and a unit are not looked up for Spanish.
- The MVLC registry entry (id 51, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and MVLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only turns the air bubble on or off; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/molar-volume-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish on seed 1234, with mistakes: Pick one answer, two wrong moles (the work is then shown), the barometer alone, °C instead of K and milliliters, then the right answers, the percent error and Copy my data with the clipboard. The air bubble run: the readings change, the molar volume is 24.1 L/mol, the unreacted magnesium reason is wrong and the bubble reason right. Each run keeps its progress.
- The tube close-up appears once the tube is upside down; the scene title follows the gas.
- Normal motion: the action button says Working. Please wait. and keeps focus; a second press while it works does nothing.
- The language switches in place and keeps the run and the readings, and the back link follows.
- New run asks first once there is work.
- Links: back to the lesson, a safe `?from=`, the clean share link, local requests only, and `?embed=1`.
- Layout and axe at 360, 390 and 1366 px in both languages, at the start, at the vapor table and at the checks: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/molar-volume-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab turns the air bubble on and off, the lab's own checks agree, question 3 is wrong first, and the code decodes to 4 of 5 with the volume at STP not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 3, 2026: all unit tests and both browser specs pass in Chromium.
