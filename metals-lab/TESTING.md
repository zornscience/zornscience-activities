# Verification

Version: 1.2.5

Run the metals-lab cases in `tests/e2e/phone-targets.spec.js` in English and Spanish at 320, 360, 390 and 844 px. Check every equipment caption and move the light over every sample.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- `node --test tests/unit/static.test.js tests/unit/i18n.test.js`: versions, asset queries, markup and language module.
- `npx playwright test tests/e2e/metals-lab.spec.js`: all three unknowns through every station, acid → solid → observation → waste order, pause, locked sample switches during an acid test, cancelled stale animations, instructions and share focus, axe and a 390 px viewport.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and runs every station for the unknowns, including the full acid observation and waste disposal, plus the Instructions dialog and the Share panel (share link and email with `?lang=es`), with full-sentence templates. English page text, SVG text, accessible labels and the share link were compared with version 1.0.2 through the same 62 states and are identical. The language toggle intentionally adds header controls. In Spanish the page has no sideways scrolling at 320 px, 390 px or 1366 px, and SVG labels stay inside their drawings.

## Narrow screens (1.1.1)

At 320 px, in English and Spanish and with a wide fallback font (DejaVu Sans), the page has no sideways scrolling and every sample icon and caption stays inside its button. Element boxes at 360, 390, 768 and 1366 px in English, and at every width in Spanish, were compared with version 1.1.0 and are identical.

## Lab check (1.2.0)

`tests/unit/metals-lab-labcheck.test.js` checks that `model.js` holds the readouts the brief verified on the live lab (and the old temperature formula, every half second of the run, for all three unknowns), that `lab.js` reads them from the model and hands the check the model, the setup and the temperature format through one `zsa-mt:request-lab` event, and that setup only picks the unknown and the station. It asserts every choice from the model (Dark gray and shiny; WEAK; SOLID FRACTURES; 24.6 °C, 22.0 °C, 2.6 °C, 19.4 °C; OPEN), the question data (one right choice, four different values and labels, a feedback message for each wrong choice that never names the right one, no unfilled slot in English or Spanish), Mexican Spanish with the same placeholders for every string the check shows (the shared labels word for word as in the other lab checks, decimal points, tú), all 32 first-try patterns with Show me counts through `codes.checkText`, the MLC registry entry (id 22) and the page wiring with one mount and unique ids.

`tests/e2e/metals-lab-labcheck.spec.js` answers the whole check in the browser in English (full animation) and Spanish (reduced motion), pressing the lab's own buttons, with every right choice equal to the bench (the bench note's color word, the tester reading, the status line before, during and after the press, the temperature after the 15 second acid run, OPEN after Lift probes) and a valid code; Set up the lab after an acid run unlocks the samples. It also checks every wrong choice's feedback, Show me, Start over and the teacher checker; the closed Lab check and the unchanged lab without `?check=1`; and no sideways scrolling, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, CSP violations or a string with no Mexican Spanish.
