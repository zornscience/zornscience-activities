# Is This Water Safe? Copper Dilution Lab: testing

Version: 1.1.1

## Bench drawing (tests/e2e/water-safe-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages, after each action: the drawing, the last reading and the next control are on the screen, its writing is large enough, nothing is cut off, and there is no sideways scrolling.
- The colorimeter's display shows the last reading, and a sample with more copper is a darker purple.
- High contrast (light and dark) keeps the flasks, the bottles, the display and the liquid.

Run from the repository root: `node --test tests/unit/water-safe-lab.test.js tests/unit/water-safe-labcheck.test.js` and `npx playwright test tests/e2e/water-safe-lab.spec.js tests/e2e/water-safe-labcheck.spec.js`.

## Unit tests (tests/unit/water-safe-lab.test.js)

- The chemistry: 1.3 mg/L ÷ 63.55 g/mol is 2.0 × 10⁻⁵ M; 10.00 mL of 0.0100 M in 100.0 mL is 1.00 × 10⁻³ M; 1.00 to 4.00 mL of that in 100.0 mL are the four standards; absorbance is 7700 × concentration (0.077 to 0.308); the colorimeter's top is the top standard, 4.00 × 10⁻⁵ M; the dilution factor is 25.00 mL ÷ 5.00 mL = 5.00.
- 4,000 seeds: every run has one safe tap, one over the limit on scale, one far above and one trap. The safe tap is below the limit, the on-scale tap reads above it, the far above and trap taps read Over range, and the trap's diluted reading is below the limit while the tap water is above it. Every reading is a whole step of 1 × 10⁻⁷ M, and every tap times 5.00 is exact to three figures.
- In every check the right value and the three common mistakes are four different labels as shown, and each mistake is the calculation its feedback names (mg as g, multiplying by the molar mass, g/L as mol/L; the ratio upside down, adding the water, the water alone; the stock as M₁, upside down, the water alone; forgetting, dividing by or using 4.00 for the factor).
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/water-safe-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit terms appear in the Spanish (solución concentrada, matraz aforado, pipeta volumétrica), and the new terms are in `SPANISH_TERMS.md`.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to Dilutions, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/water-safe-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish. Labels that are only a number and a unit are not looked up for Spanish.
- The WSLC registry entry (id 58) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and WSLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/water-safe-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish on seed 1234, with mistakes: Pick one answer, two wrong limits (the work is then shown), the water alone as V₂, the stock as M₁, then the standards and calibration, four taps with two Over range, each diluted and tested again, the factor, the trap tap with the factor forgotten, the far above tap, a wrong then right verdict, the results table and report frames, and Copy my data with the clipboard.
- The scene title follows the flasks, the standards, the taps and the colorimeter, and only names the 25 mL flask for a tap that was diluted.
- Normal motion: the action button says Working while it runs and keeps focus.
- The language switches in place and keeps the run, the readings and the answers, and the back link follows.
- New run asks first once there is work, and the copy fallback selects the table.
- Links: back to the lesson, a safe `?from=`, the clean share link, local requests only, and `?embed=1`.
- Layout and axe at 360, 390 and 1366 px in both languages: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/water-safe-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, the lab's own checks agree, question 2 is wrong first, and the code decodes to 4 of 5 with the first dilution not first-try correct.
- Show me after two wrong tries, Start over, Show me on the trap tap, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 7, 2026: all unit tests and both browser specs pass in Chromium, with the i18n and About browser specs.

## Phone actions

Run `npx playwright test tests/e2e/phone-bench-actions.spec.js -g water-safe-lab` from the repository root. The tests use seed 1234 in English and Mexican Spanish at 320 x 640, 360 x 640, 390 x 844 and 844 x 390. They check viewport bounds and hit testing after keyboard and touch input, with no extra scroll to the result.

Check without a choice, then proceed through both dilutions and the tap readings. Check that the equipment, meter and active control stay together, including after the last sample.
