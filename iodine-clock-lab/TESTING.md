# Validation

Automated browser checks cover preparation volumes, the 32 s reference endpoint, stopwatch pause/resume, cold conditioning and mixed temperature, the 20 s challenge, reset during preparation, mobile overflow, runtime errors, and axe accessibility. Pure model checks cover dilution, monotonic concentration and temperature trends, the exact challenge target, and invalid conditions.

Manual review: inspect desktop and narrow-screen glassware; open/close Instructions with keyboard/Escape; open Share and copy a fresh canonical activity link; use all three concentration presets; compare cold, room, and warm trials; confirm accelerated playback preserves simulated endpoint times. No student data table or entry fields should appear; only the Lab check (`?check=1`) has answer choices and a read-only completion code. The share link is read-only.

Timing is illustrative, as disclosed in Instructions and model details. Chemical rate constants are not calibrated to real measurements.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and runs a concentration trial, a temperature trial, a missed and a met 20-second challenge, Instructions and the Share panel (with `?lang=es` in the share link). English text, aria-labels and titles were compared with version 1.0.2 through the same states and are identical apart from the added EN / ES header links.

Version: 1.2.6

Run `npx playwright test tests/e2e/phone-instruments.spec.js -g iodine-clock-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Check the volume slider, presets and speed selector. Measure the stock, wait for the next action, then Tab to New trial.

## Lab check (1.2.0)

`tests/unit/iodine-clock-labcheck.test.js`: every choice label is the brief's and each right choice is the model's own result printed with the lab's formats (and agrees with M₁V₁ = M₂V₂, the inverse time and the volume-weighted mixture worked in the test); in English and Spanish every question has four different values and labels, one right choice, feedback for each wrong choice, no unfilled slot, no dash and no digit, comma, digit; every check string has Mexican Spanish with the same placeholders, the shared labels are word for word the other labs' and the questions use the lab's own Spanish button names and status line; the IOLC entry (id 27, stats = the question titles) and all 32 first-try patterns with every Show me count round-trip through the teacher checker; IOLC is not the start of another prefix; `lab.js` answers `zsa-ic:request-lab` with the model, the formats and a setup that only clicks and sets the controls; the page loads the scripts in order at 1.2.0 with one `#zsa-ic-check` mount.

`tests/e2e/iodine-clock-labcheck.spec.js`: the whole check answered by running the lab at 4× speed, in English and Spanish: each Set up the lab, `#conc-out`, the stopwatch, the thermometer after adding B, the challenge status line, wrong first tries with their own feedback, Show me, and a valid IOLC code with the right per-question results; Start over and the code in the teacher checker; without `?check=1` the Lab check is closed and a full trial works as before; at 360 and 1366 px in both languages no sideways scrolling, 44 px targets and no axe violations. Every test fails on console errors or warnings, page errors, CSP violations and any string the page asks `zsa-i18n.js` to translate that has no Mexican Spanish.

## All labs

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
