# Is This Water Safe? Copper Dilution Lab

Version: 1.1.0

Version 1.1.0: the lab opens on a large drawing of the bench. What the step uses stands on the table (the stock solution and its flask, then the four standards, then the four taps) and the rest waits on a shelf, with the colorimeter always in view. On phones the drawing sits right above the button; from 601 px it stays beside the task; from 980 px the data tables sit under it. The run bar is below the lab. The numbers, questions, data and words did not change.

On phones the flasks and last reading sit above the active button. The data tables follow the task. After calibration and the last sample, focus goes to the first control of the new part so the reading stays visible.

Version 1.0.6: the action button keeps white text on its dark background while a step runs, so students can read it.

Version 1.0.5: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.4: a second finger can no longer move or end a drag another finger started.

Version 1.0.3 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab for Unit 7 (Solutions), Dilutions, also listed under Molarity Calculations and Beer's Law. Students act as a water quality technician. A town has four taps whose water may have too much copper. Students change the federal action level for copper (1.3 mg/L) to mol/L, make colorimeter standards from a 0.0100 M copper(II) sulfate stock solution in two dilution steps (M₁V₁ = M₂V₂), calibrate the colorimeter, test the four taps, dilute the samples that read Over range, multiply by the dilution factor and decide which taps are safe. Master To Do row 144 (one scenario lab, "Is this water safe?", molarity and dilution).

- One tap in every run is a trap: its diluted sample reads below the limit, but the tap water, 5.00 times as concentrated, is above it. Forgetting the dilution factor gives the wrong verdict, not only a wrong number.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The report uses claim, evidence and reasoning sentence frames for the worksheet.

A Lab check (`?check=1`) gives a completion code (WSLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded run generator (which tap is which, and its copper), the checks' right values and common mistakes, and number formats (scientific notation with real superscripts). No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-ws:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-ws:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, bench drawing (stock, flasks, standards, colorimeter, tap samples), the last reading display, the Calibration and Data tables, the procedure with its checks, the verdict, the results table, the report frames and Copy my data. Answers the Lab check's `zsa-ws:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-ws-` (from the Molar Volume of Hydrogen Lab). |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

- The limit: the US EPA action level for copper in drinking water, 1.3 mg/L. 1.3 mg/L ÷ 1000 mg/g ÷ 63.55 g/mol = 2.05 × 10⁻⁵ mol/L, written 2.0 × 10⁻⁵ M at two significant figures. The verdicts compare with the unrounded value, and every tap is well away from it (safe taps at most 1.60 × 10⁻⁵ M, the others at least 2.40 × 10⁻⁵ M), so rounding never changes a verdict.
- The standards: 10.00 mL of 0.0100 M CuSO₄ into a 100.0 mL volumetric flask gives 1.00 × 10⁻³ M. Then 1.00, 2.00, 3.00 and 4.00 mL of that into 100.0 mL flasks give 1.00 to 4.00 × 10⁻⁵ M. Straight from the stock, the 2.00 × 10⁻⁵ M standard would take 0.200 mL, too little to measure well, which is why it takes two steps.
- The colorimeter: copper ions are almost colorless at these concentrations, so a color reagent (bicinchoninate, as in water test kits) is added to every standard and sample. It is a powder and does not change the volume. The absorbance is proportional to the concentration (Beer's law, 7700 per mol/L in a 1 cm cell, so the standards read 0.077, 0.154, 0.231 and 0.308). Calibrated with the standards, the colorimeter reads up to the top standard, 4.00 × 10⁻⁵ M, to three significant figures; above it, it shows Over range.
- The dilution: an over range sample is diluted 5.00 mL into a 25.00 mL volumetric flask. Dilution factor = 25.00 mL ÷ 5.00 mL = 5.00, and the tap water = diluted reading × 5.00.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) shuffles four kinds of tap over the letters A to D and draws one value for each, always in the same order. Concentrations are whole units of 1 × 10⁻⁷ M, the colorimeter's last digit:

| Kind | First reading | Diluted reading | Tap water | Verdict |
| --- | --- | --- | --- | --- |
| safe | 0.40 to 1.60 × 10⁻⁵ M | | the same | Safe |
| over | 2.40 to 3.80 × 10⁻⁵ M | | the same | Above the limit |
| high | Over range | 2.40 to 3.80 × 10⁻⁵ M (even units) | 1.20 to 1.90 × 10⁻⁴ M | Above the limit, even without the factor |
| trap | Over range | 0.84 to 1.60 × 10⁻⁵ M | 4.20 to 8.00 × 10⁻⁵ M | Above the limit, but looks safe without the factor |

The high tap's diluted reading is drawn in steps of 2 units, so 5.00 × it is exact at three significant figures. Over 4,000 seeds the unit tests check every kind on every letter.

## What students do

| Part | What students do |
| --- | --- |
| 1. Set the limit | Change 1.3 mg/L to mol/L (mistakes: mg left as g, multiplied by the molar mass, g/L read as mol/L). |
| 2. Make the standards | Pipet 10.00 mL of stock into a 100.0 mL flask and fill to the line; check the new concentration (mistakes: the ratio upside down, 100.0 mL of water added to the 10.00 mL, 90.0 mL of water used as V₂); check the volume for the 2.00 × 10⁻⁵ M standard (mistakes: straight from the stock, the ratio upside down, the water instead of the solution); make the four standards; add the color reagent and calibrate the colorimeter (the Calibration table). |
| 3. Test the taps | Test taps A to D. Two read Over range: dilute each 5.00 mL to 25.00 mL and test it again. Every reading goes into the Data table. |
| 4. Decide which taps are safe | The dilution factor (mistakes: the water alone, 25.00 mL of water added, upside down); the copper in each diluted tap (mistakes: the factor forgotten, divided by 5.00, times 4.00); then Safe or Above the limit for each tap, with feedback for the first wrong tap by its kind. Then the results table (M, mg/L and the verdict), claim, evidence and reasoning frames for the worksheet, Copy my data and Try a new run. |

After two wrong tries at a check, the work is shown step by step. The procedure runs in order; Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: the limit in mol/L, the first dilution, why a volumetric pipet and not a beaker, the tap that looks safe (the trap, with and without the factor) and which taps are above the limit. Set up the lab brings back run 2026 without filling in anything. Finishing all five gives a completion code with the prefix WSLC (registry id 58, for example `WSLC-02R2-SG02-2N01-0T0H-4`: 4 of 5 right on the first try, question 4 shown, December 7, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The bench drawing is an SVG image whose title says what is in the flasks, whether the standards are purple, which taps have been tested, what the dilution flask holds and what the colorimeter shows. The drawing's labels and display are hidden from screen readers; the Last reading display, the Calibration table and the Data table give every reading in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Each verdict is a fieldset of two radios named for its tap.
- One polite live region announces each action, each reading and each check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". While an action runs, its button stays focused and says "Working. Please wait.".
- Nothing relies on color: Over range is written, and the purple only repeats the readings.
- Safety in words: copper(II) sulfate is harmful if swallowed, wear goggles.
- With `prefers-reduced-motion`, actions finish at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, the student's limit in mol/L, the calibration absorbances, every reading (with Over range), the student's dilution factor and copper in each diluted tap, the verdict for each tap, and a link to open the same run. Nothing calculated is filled in before the student checks it. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the progress and the Lab check answers. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary (solución concentrada, matraz aforado, línea de aforo, pipeta volumétrica, estándar, colorímetro, absorbancia, sulfato de cobre(II), agua destilada, menisco); the lab's new terms (nivel de acción, llave, factor de dilución, fuera de rango, reactivo de color, técnico de calidad del agua) were added to the Style Kit glossary and are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Dilutions, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.1: The Stock label on the bench starts at the left edge, so the longer Spanish label (Solución concentrada) is no longer cut off. If a wide font would push it into the Standards label, the label is squeezed to fit.
- 1.0.0: First version. The limit, two-step standards, the calibrated colorimeter, four seeded taps with one trap, dilution of over range samples, the dilution factor, the verdict, claim, evidence and reasoning frames, Copy my data, the Lab check (WSLC); English and Mexican Spanish.
