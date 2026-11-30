# Verification

Version: 1.4.0

## Lab check (1.4.0)

- `node --test tests/unit/calorimetry-labcheck.test.js`: every choice in the five questions resolved from `model.js` (the values in the brief and on the live lab: 24.99, -65.009, 5.730, 26.38 and 21.39 °C), the right answer checked against an energy balance worked here, four different values and labels per question, feedback for each wrong choice, no unfilled {slot} and no comma decimal in English or Spanish, the `CALC` registry entry (id 20) and all 32 first-try patterns through the teacher checker, the `zsa-cal:request-lab` hook, and the page wiring.
- `npx playwright test tests/e2e/calorimetry-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish by running the lab (Set up the lab, start, Go to final reading, then the thermometer or the Measured temperatures table), with a valid completion code; Show me, Start over and the teacher checker; the setup resetting a run in progress; the lab without `?check=1` (a closed Lab check, the default setup, and Check calculation still working); one `#zsa-cal-check`; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and Spanish strings missing from `data.js`.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- `node --test tests/unit/equilibrium-thermo.test.js`: conservation, positivity, ongoing equal equilibrium rates, cold-metal energy transfer, equal-temperature behavior and limiting reactants.
- `npx playwright test tests/e2e/equilibrium-thermo.spec.js`: free exploration, independent activities without cross-links or intro banners, headers/help/sharing, pause/step controls, calculations and sign feedback, comparison trials, equal-temperature case, input validation, CSV and mobile layout.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and runs both experiments through feedback, the worked solution, the comparison table, the instructions dialog and the share panel. English page text, SVG markup, accessible labels and CSV output were compared with version 1.2.1 through the same states and are identical. The language toggle intentionally adds header controls.
