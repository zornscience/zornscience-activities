# Verification

Version: 1.2.5

## The unknown stays hidden (1.2.5)

Run `npx playwright test tests/e2e/flame-unknown-hidden.spec.js`. In English and Spanish, with each of the eight salts as the unknown, testing the unknown must leave every symbol under the flame unmarked, before and after all eight known samples have been tested. The page's text, labels and descriptions must not change from one unknown to another except for the flame color text. Each known sample must still lift its own symbol, and Clear flame must lower it.

## Forced colors and sample observations

Run `npx playwright test tests/e2e/flame-forced-colors.spec.js` in Chromium. The tests check the burner parts, flame and core, hose, bottles and caps in light and dark forced colors in English and Spanish. They test all eight salts as known samples and as unknowns using the lab setup hook. Only a tested sample supplies the chamber's color description. The live readout must use the existing observation and the unknown label must stay generic. Clear flame and New investigation must restore the ready state.

Also inspect both palettes at phone and desktop sizes. Check the wire loop, bottle symbols, names, formulas, tested marks and swatches. Compare the ordinary view before and after testing a sample with the previous version.

## Lab check (1.2.0)

- `node --test tests/unit/flame-test-labcheck.test.js`: every choice in the five questions resolved from `model.js` and the lab's readout formats (the readouts in the brief and on the live lab: Crimson red flame, Barium BaCl₂, Cesium CsCl, 3 / 8 tested and Calcium CaCl₂), checked against the salts' own flame text and a tray count worked here, four different values and labels per question, feedback for each wrong choice, no unfilled {slot} in English or Spanish, no question or wrong-choice feedback naming the unknown, the `FLLC` registry entry (id 33, an extended id) and all 32 first-try patterns through the teacher checker, the `zsa-ft:request-lab` hook, `model.js` as the only copy of the salts, and the page wiring.
- `npx playwright test tests/e2e/flame-test-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish by clicking the lab's bottles and reading the flame readout and the tray counter, with a valid completion code; Show me, Start over and the teacher checker; Set up the lab clearing earlier tests; the unknown fixed over 20 setups while New investigation still picks a random unknown; the lab without `?check=1` (a closed Lab check and the lab as before); one `#zsa-ft-check`; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and Spanish strings missing from `data.js`.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- `node --test tests/unit/static.test.js tests/unit/i18n.test.js`: versions, asset queries, markup and language module.
- `npx playwright test tests/e2e/activity-headers.spec.js tests/e2e/a11y.spec.js tests/e2e/layout.spec.js`: header, Instructions dialog, Share panel, accessibility and responsive layout.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and tests known samples, the unknown, Clear flame, New investigation, the Instructions dialog and the Share panel (share link with `?lang=es`), with full-sentence templates. English visible text and accessible labels were compared with version 1.0.5 through the same states and are identical. The language toggle intentionally adds header controls.
