# Reaction Energy Lab verification

Version: 1.3.4

## Forced colors

Run `npx playwright test tests/e2e/scales-forced-colors.spec.js -g reaction-energy-lab`. Check both light and dark palettes in English and Spanish at 360 and 1366 px, before and after running the activity. The energy axis, grid, arrows and pathway labels use system colors. The catalyst path stays dashed and the reaction stage is still described in words.

## Cooling curve mode and its Lab check (1.3.0)

- `node --test tests/unit/reaction-energy-cooling.test.js`: the cooling model for both substances, all three masses and both supercooling settings (readings every 20 s; the liquid falls, the flat segment holds at exactly the freezing point, the solid falls toward the bath; the flat segment lasts 60 s per gram, a little less with supercooling; the dip is one reading below the freezing point, followed by the freezing point), Newton's law worked here for the first readings, the segment label check, every CCLC choice resolved from the model in English and Spanish, Spanish for every string the mode prints, and the CCLC registry entry (id 46) with all 32 first-try patterns through the teacher checker.
- `npx playwright test tests/e2e/reaction-energy-cooling.spec.js`: in English and Spanish, the mode plays to the end, tapping on the graph and on the buttons cycles the labels, Check marks each segment, the Data table and Copy data hold the readings and labels, supercooling draws the dip, settings survive a reload, the page fits at 360 px with no axe violations and no missing Spanish, and the whole Cooling curve Lab check is answered by using the mode and gives a CCLC code the teacher checker reads as valid.
- The RLC Lab check and the other modes are unchanged; their tests pass with only the version and the second Lab check mount updated.

## Lab check (1.2.0)

- `node --test tests/unit/reaction-energy-labcheck.test.js`: every choice in the five questions resolved from `chem.js` with the lab's number formats (the values in the brief and on the live lab: 7.83 kJ, −56.5 kJ, 226.8 kJ, −808 kJ and a 13.5 °C rise), the right answers checked against heat, Hess and bond sums worked in the test, four different values and labels per question, feedback for each wrong choice, no unfilled {slot} and no comma decimal in English or Spanish, Spanish for every string with the lab's own words, the `RLC` registry entry (id 28) and all 32 first-try patterns through the teacher checker, the `zsa-re:request-lab` hook (the course now a `let`, a setup that presses nothing), and the page wiring (one `#zsa-re-check`, no Lab check style on the lab's `.zsa-re-check` class).
- `npx playwright test tests/e2e/reaction-energy-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish by using the lab (Total q and the Segment calculator, the phase selects, Reverse and Multiplier until Σ ΔH reads 226.8 kJ and the Net reaction matches the target, the bond tallies and Check, a prediction and Start process), with a valid completion code; the lab's own heating, Hess and bond Check buttons after a setup; a page opened in the AP course switched to Chemistry numbers and kJ, with `check=1` kept in the URL; a setup stopping a running process; each wrong choice's own feedback, Start over and the teacher checker; the lab without `?check=1` (a closed Lab check and the Energy diagram Check unchanged); and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and Lab check strings missing from the Spanish in `data.js`.
- The existing `tests/e2e/reaction-energy-lab.spec.js` still passes unchanged, including all 15 README presets, which never call the setup.

## Check before answers (1.1.1)

Five browser tests in `tests/e2e/reaction-energy-lab.spec.js` cover the fix that withholds answers until Check:

- Stoichiometry: no Calculation steps, no final q and no heading on load or after the mass, substance or reaction changes; they appear after Check and are gone again after any change or a mode switch. The Data table keeps its row throughout.
- Energy diagram: the ΔH, Ea and exothermic or endothermic readout is hidden and empty on load and after any change to the reactant, product, peak or catalyst; it appears after the Check in Read and sketch and is cleared again after a change or a mode switch.
- Switching to Mexican Spanish reloads the lab and returns both modes to the state before Check.
- Before Check there is no empty box: the readout has no layout box, and the Stoichiometry answer card holds only its notes.

The two older tests that read the readout and the final q now press Check first. These tests fail on 1.1.0.

## Lab bench verification (1.1.0)

Six browser tests in `tests/e2e/reaction-energy-lab.spec.js` cover the bench:

- The ball passes through all five stages in order as the progress slider moves, sits 13 units above the peak at the top, rides a lower barrier with the catalyst, and Run reaction ends at 100% with "Products formed." announced. With motion, the ball moves during the run.
- For H₂ + Cl₂, CH₄ + 2O₂ and N₂ + 3H₂: the bond lines before and after (2, 8 and 6 for each), the button order and focus, the energy bars (678 to 862 for HCl), no digits on the bench, the Data table still at 0 and Show answer still hidden, then Reset.
- The flask goes through ice warming, ice melting, liquid water warming, water boiling and steam warming as the time slider moves, its thermometer reads the same temperature as the particle text, and cooling uses the cold plate and the cooling stages.
- With reduced motion, the boiling bubbles stay in the same place across updates, including the 100 ms updates while Play runs.
- Mexican Spanish text and text alternatives, with no English left on the bench.

The existing test that keeps the ΔH and Ea labels inside the charts still passes with the ball added. `tests/e2e/labs-a11y.spec.js` passes for this lab in both languages. axe-core was also run by hand on Energy diagram, Bond Enthalpies and Heating curve at 1280x800 and 390x664 in English and Spanish: no violations, and no sideways scrolling from 320 to 1920 px. Screenshots were checked by hand at both sizes and in both languages, before, during and after each animation.

## Commands

From the repository root:

```sh
node --test tests/unit/reaction-energy-lab.test.js tests/unit/reaction-energy-labcheck.test.js
npx playwright test tests/e2e/reaction-energy-lab.spec.js tests/e2e/reaction-energy-labcheck.spec.js
npm run test:unit
npm run test:browser
```

The repo's existing PHP tests require a PHP CLI in PATH. Browser tests require Playwright Chromium or a local configuration selecting an installed Chromium. The activity itself needs neither PHP nor Node.

The e2e spec writes fourteen full-page screenshots, one per mode per language, to `test-results/reaction-energy-screenshots/`. Set `ZSA_RE_SCREENSHOTS` to change the destination. The suite also checks each mode at 360 px, with reduced motion, using axe WCAG 2 A/AA and WCAG 2.1 AA rules. It checks external requests, CSP violations and page errors. All 15 README presets run in both languages with console-error checks. Fresh-load DOM checks cover every bond, process and formation reaction, plus the heating challenge, before and after commitment.

## Automated coverage

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- All supplied diagram, heating, stoichiometry, bond, formation, Hess and KOH examples, including all six Hess sets and independently rounded water constants.
- The peak-for-ΔH, missing stoichiometric coefficient, three N-H bonds, missing Hess multiplier and missing reversed-sign mistakes.
- Catalyst invariance, phase endpoints, heat conservation and positive/negative reverse paths.
- Coefficient and formation-sum checks, ethanol's missing formation enthalpy, Hess cancellation and target matching.
- Blank and malicious answer rejection; scientific notation parsing without evaluation; safe lesson URLs and invalid parameter fallbacks.
- Keyboard tab navigation, accessible charts and tables, native bond selectors, Hess reversal and multipliers, live feedback, mobile layout, language restart and preserved URL settings.
- Shared dialog focus restoration, fresh Share URLs, embed behavior, clipboard fallback and downloaded CSV content.

## Executed checks for 1.0.1

- Full unit suite: 286 passed, using a workspace-local PHP CLI with SQLite, ctype and iconv for the existing WordPress tests.
- Full browser suite with installed Chromium: 589 passed; the existing exhaustive Lewis builder AP feedback-routing group 2 exceeded its 400-second limit. That single case passed when rerun in a fresh worker (2.4 minutes), without source changes.
- Focused Reaction Energy Lab suite: all 15 tests passed, including fresh-load answer guards, student-entry mirroring, prediction feedback, process cancellation, Unicode signs, consistent segment units, subscripts, mobile chart bounds, offline operation and accessibility.
- All 15 README presets passed in English and Spanish with zero browser console errors. The final complete-curve accessible-title check also passed for every preset in both languages.
- Model comparison against the original revision confirmed every exported chemistry constant and reaction preset was unchanged. Only the equation formatter changed in chem.js.

## Manual review

1. Open each lesson preset in README.md, in English and with `lang=es`. Verify the course wording and units.
2. Change all three PE values, toggle Catalyst, and verify that both arrows begin at the reactant line. Check read and sketch answers.
3. Choose a prediction, then start each process. Verify that classification and thermometer changes appear only at completion, with prediction feedback. Only KOH assigns numerical thermometer temperatures.
4. Run heating and cooling. Compare A to E with the complete 1.00 g curve graph; Check reveals phase and endpoint columns in the sample Data table. At a plateau, temperature and particle speed stay fixed while spacing changes. With reduced motion, the particles remain visible without animation.
5. Use phase selectors for melting, freezing, boiling and condensation at their exact endpoint temperatures. Reset playback and jump with the time slider.
6. Check both reactant and product masses in stoichiometry. In bonds, count each molecule's bonds before applying the coefficient.
7. Compare H₂O(l) and H₂O(g) formation values. Solve ethanol without treating its missing value as zero.
8. Solve each Hess set using only the keyboard. Confirm canceled species, final stoichiometry and energy sign.
9. Copy data with clipboard denied, then download CSV. Open the file in a spreadsheet and check units and full precision.
10. Verify no storage or application network calls appear, and that the interface remains usable at 360 px.

The build report records the executed checks and any environment or pre-existing suite failures. Rounding differences are fully documented in README.md.
