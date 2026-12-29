# Verification

Version: 1.5.4

Run `npx playwright test tests/e2e/phone-bench-controls.spec.js --grep equilibrium-lab` for English and Spanish at 320x640, 360x640, 390x844 and 844x390. Add gas and then switch to ions and add a salt. Check each view with its state, the range targets and the two sets of scale labels.

## Ion system (1.5.0)

- `node --test tests/unit/equilibrium-ions.test.js`: the start is at equilibrium; iron, thiocyanate and silver are conserved through every salt and temperature; the direction of each shift; KNO₃ changes nothing; Kc falls on heating; excess Ag⁺ uses up all the SCN⁻; amounts never go below zero; every sentence in `ions.js` has Spanish.
- `npx playwright test tests/e2e/equilibrium-ions.spec.js`: switching systems (the gas clock stops), each salt and both temperature directions, the color text and tubes, excess Ag⁺, the ten-press limit, reset, the CSV, `?system=ions`, reduced motion, the Lab check setup returning to the gas system, Spanish without leftover English, axe and no sideways scroll at 360 and 1366 px.

- `npx playwright test tests/e2e/equilibrium-thermo.spec.js`: includes a reduced-motion test (paused start, Play, Advance, Reset and the Spanish label).

## Lab check (1.4.0)

- `node --test tests/unit/equilibrium-labcheck.test.js`: every choice in the five questions resolved from `model.js` and the lab hook (the values in the brief and on the live lab: Qc 0.126, 64.57 atm, Kc 2.598, reverse rate 0.01169 and Kc 0.150), the right answers checked against Kc, Qc, P = nRT / V and the rate law worked here, four different values and labels per question, feedback for each wrong choice, no unfilled {slot} and no comma decimal in English or Spanish, the `EQLC` registry entry (id 26) and all 32 first-try patterns through the teacher checker, the `zsa-eq2:request-lab` hook and the readouts using its formats, and the page wiring.
- `npx playwright test tests/e2e/equilibrium-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish by doing each question in the lab (Set up the lab, + 0.10 mol, Home on the Volume slider, End on the Temperature slider) and reading the Kc tile, the pressure tile and the Reverse number, with a valid completion code; the lab paused after Set up the lab with no change after 800 ms; each wrong choice's feedback, Start over and the teacher checker; the lab without `?check=1` (a closed Lab check, the clock running and the controls as before); one `#zsa-eqs-check`; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, CSP violations and text with no Mexican Spanish.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- `node --test tests/unit/equilibrium-thermo.test.js`: conservation, positivity, ongoing equal equilibrium rates, cold-metal energy transfer, equal-temperature behavior and limiting reactants.
- `npx playwright test tests/e2e/equilibrium-thermo.spec.js`: free exploration, independent activities without cross-links or intro banners, headers/help/sharing, pause/step controls, calculations and sign feedback, comparison trials, equal-temperature case, input validation, CSV and mobile layout.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and drives adding substance, compression, heating, pause and step, the instructions dialog and the share panel (share link with `?lang=es`), with full-sentence templates. The English page text, attributes and CSV header were compared with version 1.2.1 through the same states and are identical apart from the EN / ES links.
