# Electrochemistry verification

Version: 1.5.6

Run `npx playwright test tests/e2e/phone-measurements.spec.js -g electrochemistry-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Run the cell, step through a zinc and silver sample and check the two-digit event message, including the last event. Check captions again on the empty bench.

## Lab check (1.5.0)

- `node --test tests/unit/electrochemistry-labcheck.test.js`: every choice in the five questions resolved from `model.js` (the values in the brief and on the live lab: +1.56 V, Cu with −, 3 Zn lost and 6 Ag deposited, more than 0.46 V, and K⁺), the right answers checked against reduction potentials worked here, four different values and labels per question, feedback for each wrong choice, no unfilled {slot} and no comma decimal in English or Spanish, the `ELLC` registry entry (id 25) and all 32 first-try patterns through the teacher checker, the `zsa-ec:request-lab` hook, and the page wiring.
- `npx playwright test tests/e2e/electrochemistry-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish by reading the lab after Set up the lab (the voltmeter, the beaker labels, the particle counts after three presses of Step once, the status line and the electron flow line), with a valid completion code; Show me, Start over and the teacher checker; the setup clearing a run in progress; the lab without `?check=1` (a closed Lab check, the zinc / copper default and Step once still working); one `#zsa-ec-check` with `#bridge`, `#voltage` and `#status` unchanged; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and Spanish strings missing from `data.js`.

`npm run test:unit`
`npx playwright test tests/e2e/electrochemistry.spec.js`

Unit tests verify all three metal-pair potentials in both orientations and modes, balanced silver reactions, event-level atom/charge conservation for every pair and mode, finite sample bounds, and readiness for missing components, mismatched/identical half-cells and driving-voltage thresholds.

Browser tests verify ready initial setup, step/run/pause/restart, silver atom ratios, swapped orientation, powered threshold feedback, disconnected-bridge feedback, keyboard placement and focus retention, dialog focus, narrow-screen overflow, reduced motion, sample completion, and display switches.

Visual/teaching review: ensure electrons follow the load/source leads rather than the dashed meter branch; K⁺ goes toward the cathode and NO₃⁻ toward the anode; no electron crosses the bridge; charged solution markers are distinct from neutral electrode deposits; supply voltage and calculated E° are separate. Verify the removed banner, standalone reaction section and prediction section remain absent. At 390 px, controls stack without horizontal page scrolling.

Verification completed for 1.3.0: all 20 repository unit-test files passed; all four activity browser scenarios passed in Chromium. Electron marker positions were confirmed to change during playback. Desktop and 390 px screenshots were inspected; no horizontal page overflow was detected. The optional custom builder follows the apparatus on narrow screens and opens automatically for powered mode. Live GitHub Pages deployment verification is separate from these local browser checks.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and walks the ready cell, single steps for zinc/copper and zinc/silver, running and pausing, electrolytic mode below and above the required voltage, a disconnected bridge and circuit, a cleared bench, placed metals, identical and mismatched half-cells, a completed 12-event sample, the instructions dialog and the share panel. English page text, SVG markup, accessible labels and share links were compared with version 1.3.0 through 22 states and are identical. The language toggle intentionally adds header controls. Spanish was checked at 320 px, 390 px and 1366 px: no horizontal page scrolling, SVG labels stay inside their drawing boxes and select options fit their controls.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
