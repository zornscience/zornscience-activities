Version: 1.2.6

Validation: all 22 existing unit-test files pass, including site-wide static checks. The dedicated gravimetric-lab browser test covers the full 23-step sequence for the unknown, precipitation and filtration states, constant mass, Instructions focus and Escape, Share URL, reload during heating, and 390 px mobile overflow. The balance readings are 18.642 g empty crucible, 20.642 g crucible + dry sample, and 0.598 g dry paper. Sodium paper + solid: 2.519, 2.487, 2.487 g; potassium: 2.078, 2.046, 2.046 g. No editable data inputs. Chromium visual checks and axe accessibility scan are also performed. Full existing browser suite was not rerun because shared code and existing activities are unchanged.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and walks all 23 steps through the in-progress states, the result and the revealed unknown, the instructions dialog and the share panel. English page text, SVG text, accessible labels and share links were compared with version 1.0.4 through the same states and are identical. The language toggle intentionally adds header controls. The Spanish layout was checked at 320 px, 390 px and 1366 px with no sideways scrolling or clipped SVG labels.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.

## Lab check (1.2.0)

`tests/unit/gravimetric-labcheck.test.js` checks `model.js` (the readings 18.642, 20.642, 0.598, 2.519 and 2.487 g for sodium, 2.078 and 2.046 g for potassium, CaCO₃ 1.889 and 1.448 g) and runs `lab.js` in Node with a stand-in page: with no setup the 23 presses give the same readings as before, and each question's setup (through `zsa-gv:request-lab`) gives Unknown A or B, the right step, a cleared step in progress and the readings each question uses. It asserts every number in the brief against the arithmetic written out in the test, the question data (four distinct values and labels, one right choice that is a slot, its own feedback for each wrong choice that never names the right one, no unfilled slot in English or Spanish), Mexican Spanish for every sentence with the same placeholders (the lab's own Spanish button names, decimal points, tú), the GRLC registry entry (id 21) with all 32 first-try patterns and Show me counts through `codes.checkText`, and the page wiring (version, scripts in order, the mount between the workspace and the model note, unique ids).

`tests/e2e/gravimetric-labcheck.spec.js` answers the whole check in the browser in English and Spanish, pressing the action button the number of times each question says and comparing the balance with the right choice, and decodes the code; tries every wrong choice, Show me and Start over, and reads the code in the teacher checker; checks that without `?check=1` the section is closed and the 23 steps, readings and result are unchanged; and checks layout with no sideways scrolling, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, CSP violations and any string without Mexican Spanish.

## Phone actions

Run `npx playwright test tests/e2e/phone-drawings.spec.js -g gravimetric-lab` from the repository root. The tests use English and Mexican Spanish at 320 x 640, 360 x 640, 390 x 844 and 844 x 390. They check viewport bounds and hit testing after keyboard and touch actions.

Check the oven, balance and focused step together, including a repeated press during drying. Verify the next Tab stop and the 44 px target for About this simulation.
