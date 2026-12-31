# Verification

Version: 1.3.3

Reduced motion: `tests/e2e/physics-reduced-motion.spec.js` checks the lab in English and Spanish with the setting on: no animation frames after a release, every reading against the model, the Show the motion anyway box, the setting changing during a visit, 320, 390 and 1366 px, and axe.

Run `npx playwright test tests/e2e/phone-experiments.spec.js -g faraday-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Use the strength slider, press Enter on Release magnets and wait until both magnets are caught. Check the observation, focus and Release again with both motion settings.

Automated browser coverage: `tests/e2e/faraday-lab.spec.js`. Checks Instructions, sharing URL, pause/resume, copper drop completion, faster plastic completion, pole reversal, mobile overflow and runtime errors.

Manual checks: compare intact/slotted/plastic, repeat at both strength limits, switch overlays while paused, reverse poles (current and field arrows reverse while braking stays upward), close Instructions with Escape, copy/share fallback, 390 px and desktop layouts. The cutaway must not alter fall timing. Current and induced field overlays disappear at rest and for plastic. No introduction band or data-entry UI.

Version 1.1.0 adds Observe/Explain views, a fixed reference ring with flux/current explanations, deterministic replay scrubbing, exploration prompts, automatic pause when hidden, and a bench-first mobile layout.

Verified v1.1.0: both browser tests pass, covering replay pausing, increasing/decreasing flux, current reversal, unchanged replay timing after pole reversal, insulating plastic, broken copper loops, view presets, sharing, Instructions and mobile overflow. Chromium desktop and 390 px screenshots reviewed; axe WCAG A/AA audit has zero violations. Repository static checks pass page/CSP/version checks; the existing standing-waves strict-IIFE formatting failure remains outside this change.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es` on a fake clock and checks page text, accessible attributes (including the replay slider's spoken value) and every word drawn on the canvas for leftover English. It covers the initial state, the instructions dialog (the goal and the three steps built around a bold button name), the share panel (share link with `?lang=es`, email subject and body, Copy link), the Explain view, a copper drop while falling, paused, resumed, in slow motion and caught, replay at increasing and decreasing flux, reversed poles, plastic while falling and after both magnets land, the slotted tube, the Observe view, the model note and Reset, with no sideways scrolling at 320 and 390 px. English visible text, accessible labels, canvas text and share links were compared with version 1.1.0 through 17 states and are identical apart from one frame-timed replay reading. The noscript message is now bilingual. The language toggle intentionally adds header controls.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.

## Lab check (1.3.0)

Run `node --test tests/unit/faraday-labcheck.test.js` and `npx playwright test tests/e2e/faraday-labcheck.spec.js`. The unit test checks every resolved question against the lab's model and the values on the printed Lab check sheet, the FLC registry entry (id 19) and every first-try pattern, the wiring, and that every Lab check string has Mexican Spanish with the same placeholders. The browser test answers the whole check by using the lab, in English and Spanish, and decodes the code.
