# Verification

Version: 1.5.3

## Forced colors

Run `npx playwright test tests/e2e/glassware-forced-colors.spec.js -g calorimetry-lab`. Check both light and dark palettes in English and Spanish at 360 and 1366 px, before and after running the activity. In forced colors the probe, ticks, cup, insulation, liquid and temperature plot use the system palette. The sample leader stays clear of the label.

## Hot and cold water, and real cups (1.5.0)

- `node --test tests/unit/calorimetry-cups.test.js`: the ideal calorimeter gives the same final temperature and trace as before; heat given off, gained, taken by the cup and passed to the room adds up to 0 for every cup, lid and experiment; the ranking of designs; no cup changes a run at room temperature; the trace starts at the initial reading and ends at the final one; and every string in `lab.js` that a student sees has Spanish.
- `npx playwright test tests/e2e/calorimetry-cups.spec.js`: the mixing experiment and its feedback (sign, kilojoules, both masses added), real cups with the metal and acid experiments (own data accepted, accepted value explained, percent error, heat table), the comparison column, the case where the room swamps the data, deep links, the Lab check setup returning to perfect insulation, Spanish without leftover English, axe and no sideways scroll at 360 and 1366 px.

## Lab check (1.4.0)

- `node --test tests/unit/calorimetry-labcheck.test.js`: every choice in the five questions resolved from `model.js` (the values in the brief and on the live lab: 24.99, -65.009, 5.730, 26.38 and 21.39 °C), the right answer checked against an energy balance worked here, four different values and labels per question, feedback for each wrong choice, no unfilled {slot} and no comma decimal in English or Spanish, the `CALC` registry entry (id 20) and all 32 first-try patterns through the teacher checker, the `zsa-cal:request-lab` hook, and the page wiring.
- `npx playwright test tests/e2e/calorimetry-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish by running the lab (Set up the lab, start, Go to final reading, then the thermometer or the Measured temperatures table), with a valid completion code; Show me, Start over and the teacher checker; the setup resetting a run in progress; the lab without `?check=1` (a closed Lab check, the default setup, and Check calculation still working); one `#zsa-cal-check`; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and Spanish strings missing from `data.js`.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- `node --test tests/unit/equilibrium-thermo.test.js`: conservation, positivity, ongoing equal equilibrium rates, cold-metal energy transfer, equal-temperature behavior and limiting reactants.
- `npx playwright test tests/e2e/equilibrium-thermo.spec.js`: free exploration, independent activities without cross-links or intro banners, headers/help/sharing, pause/step controls, calculations and sign feedback, comparison trials, equal-temperature case, input validation, CSV and mobile layout.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and runs both experiments through feedback, the worked solution, the comparison table, the instructions dialog and the share panel. English page text, SVG markup, accessible labels and CSV output were compared with version 1.2.1 through the same states and are identical. The language toggle intentionally adds header controls.
