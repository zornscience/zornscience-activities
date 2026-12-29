# Gas Discharge Tube Lab: testing

Version: 1.0.4

Run `npx playwright test tests/e2e/phone-observations.spec.js -g gas-discharge-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Turn on the power. Check the tube, line spectrum, power control and observation together. Check wavelength labels and marker controls.

Run from the repository root: `node --test tests/unit/gas-discharge-lab.test.js tests/unit/gas-discharge-labcheck.test.js` and `npx playwright test tests/e2e/gas-discharge-lab.spec.js tests/e2e/gas-discharge-labcheck.spec.js`.

## Unit tests (tests/unit/gas-discharge-lab.test.js)

- The lines of hydrogen, helium, neon, mercury and sodium match the lesson Emission Spectra, sit on the 400 to 700 nm scale and each gas has one brightest line; neon's lines are at least 5 nm apart; hydrogen's lines agree with the Rydberg formula for the drops to n = 2.
- 4,000 seeds: Unknown A is one gas and Unknown B two other gases, never A; every tube's lines are the gases' lines, sorted; the right answer always identifies the tube; all 30 combinations occur.
- For all 30 combinations: every wrong gas for Unknown A is ruled out by a line A does not have, no gas outside Unknown B has all its lines in B, and every pair but the right one is wrong.
- The marker reads the nearest line within 1 nm (helium 588 and sodium 589 both kept; a tie goes to the shorter wavelength), and Next line and Previous line step through the lines and stop at the ends.
- The light equations give the lesson's answers to 3 significant figures (656 nm: 6.56 × 10⁻⁷ m, 4.57 × 10¹⁴ s⁻¹, 3.03 × 10⁻¹⁹ J; 486 nm: 4.09 × 10⁻¹⁹ J), E = hν and E = hc ÷ λ agree, and the four choices of each step differ.
- The worksheet run (seed 1234), run 2026 and every row of Other runs to try match the answer key (`teacher-keys/gas-discharge-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t() or marked with w() in `lab.js`, every static string in the page, every gas name and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit and lesson terms appear in the Spanish, line color words agree with una línea, and the new terms are in `SPANISH_TERMS.md`.
- Page wiring: one version on every `?v=`, the Lab check after the lab, the lesson link and back link, no typed answers (one range input, the marker), the landing page card, the SEO and About entries and the GDLC registry entry.

## Unit tests (tests/unit/gas-discharge-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and every resolved choice, feedback and explanation agrees with the model, with arithmetic worked in the test and with the answer key.
- 600 runs: every slot fills, every wrong pair holds a gas with a line Unknown B does not have, and the choices stay different.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice, no unfilled slot and no feedback that names the answer, in English and Spanish; Spanish never ends a pair with "y hidrógeno".
- The GDLC registry entry (id 52, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `GDLC-0378-SG02-2M01-0M0F-M` is pinned, and GDLC is a new prefix that no other code (the open lab PRs' MRLC, IRLC, LPLC, SYLC and MVLC included) starts with or is started by.
- The lab hands the check its model and a setup that only opens a part, gas or tube with the power off; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/gas-discharge-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts start to finish in English and in Spanish on seed 1234, with mistakes: a check before every line is recorded, a wrong gas for each unknown, a wrong step in the energy, a wrong blank in the reasoning; the lines reach the reference table, the live region, the evidence and Copy my data (with the clipboard).
- The marker: the slider, Previous line and Next line, the readout and the value text, and Record this line only on a line.
- New run asks first once there is work; the language switches in place and keeps the run and the recorded lines; the back link follows the language.
- Links: back to the lesson, a safe `?from=`, and an unsafe one ignored.
- Layout and axe at 360, 390 and 1366 px in both languages, at parts 1 to 4: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/gas-discharge-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab opens the right part, gas or tube with the power off and keeps focus, question 3 is wrong first and names a line, and the code decodes to 4 of 5 with Unknown B not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the check in place and keeps its answers and the recorded lines. Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results (December 3, 2026)

- Unit: the full suite (`npm run test:unit`) on the latest main with the card counts updated, 1,208 tests, all passing; the 18 new tests pass.
- Browser: the 20 new tests pass in Chromium; the About, activity header, lab accessibility, SEO, offline, i18n and accessibility specs (635 tests) pass with the new lab.
