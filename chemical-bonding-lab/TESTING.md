# Chemical Bonding Lab checks

Version: 1.3.8

Run the chemical-bonding-lab cases in `tests/e2e/phone-targets.spec.js` in English and Spanish at 320, 360, 390 and 844 px. Check every equipment caption and move the light over every sample.

Run `npx playwright test tests/e2e/chemical-bonding-lab.spec.js tests/e2e/chemical-bonding-labcheck.spec.js` and `node --test tests/unit/static.test.js tests/unit/chemical-bonding-labcheck.test.js`.

## Lab check (1.2.0)

`tests/unit/chemical-bonding-labcheck.test.js`: `model.js` holds the samples and temperatures, and `state(n, 300)` leaves only Unknown 2 solid; `lab.js` has no samples table or melting temperature literal of its own and answers `zsa-bd:request-lab` with the model and a setup that only picks the unknown and station; every choice label is the brief's and the right choices are the model's own results; in English and Spanish every question has four different values and labels, one right choice, feedback for each wrong choice that never names the answer, no unfilled slot, no dash and (Spanish) no digit, comma, digit; every check string has Mexican Spanish with the same placeholders, and the shared labels are word for word the other labs'; the CHLC entry (id 23, stats = the question titles) and all 32 first-try patterns with every Show me count round-trip through the teacher checker; CHLC is not the start of another prefix; the page loads the scripts in order at 1.2.0 with one `#zsa-bd-check` mount.

`tests/e2e/chemical-bonding-labcheck.spec.js`: the whole check answered while using the lab, in English and Spanish: each Set up the lab, the tester LCD (OPEN, then NONE), the water steps and the meter, the hot plate to 300 °C, the cyclohexane steps, the pestle, a wrong first try, and a valid CHLC code with the right per-question results; Show me after two wrong tries, Start over, and the code in the teacher checker; without `?check=1` the Lab check is closed and the lab works as before; at 360 and 1366 px in both languages no sideways scrolling, 44 px targets and no axe violations. Every test fails on console errors or warnings, page errors, CSP violations and any string the page asks `zsa-i18n.js` to translate that has no Mexican Spanish.

The browser checks exercise all four unknowns through solid conductivity, water measurement/preparation/stirring/probing/rinsing, cyclohexane preparation and five-minute endpoints, and malleability. They verify hot plate heating through 300 °C, the hot-boat interlock, cooling and disposal, timer cancellation on station changes, valid SVG rendering, no student answer fields, Instructions/Share dialogs, Escape focus return, and layout at widths 390, 768, and 1366 px.

Visual QA: inspect the watch glass/light, beaker, balance, graduated cylinder, conductivity tester, foil boat/hot plate/tongs, test tube/stirrer, mortar/pestle, and scoopula. Check labels and controls at mobile and desktop sizes. Check the sharing fallback if clipboard access is unavailable. Confirm no sample identity or bonding classification is shown to students.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and runs every station through its observations, the foil boat heating and cooling, the instructions dialog and the share dialog with the `?lang=es` link. English page text, SVG markup, accessible labels and the share link were compared with version 1.0.1 through the same states and are identical. The language toggle intentionally adds header controls. Spanish layout was checked at 320, 390 and 1366 px.

## Narrow screens (1.1.1)

At 320 px, in English and Spanish and with a wide fallback font (DejaVu Sans), the page has no sideways scrolling and every sample icon and caption stays inside its button. Element boxes at 360, 390, 768 and 1366 px in English, and at every width in Spanish, were compared with version 1.1.0 and are identical.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
