# Freezing Point Depression Lab

Version: 1.0.5

Version 1.0.5: On phones Start cooling brings the tube, the thermometer and the button into one view, and the graphs' words are larger. No readings, questions or answers changed.

Version 1.0.4: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.3: a second finger can no longer move or end a drag another finger started.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry Unit 7 virtual lab for Characteristics of Solutions: "What makes a mixture a solution?" (NGSS HS-PS1-3). It fills the colligative properties gap in the Unit 7 labs (the district guide's Stage 3 freezing point lab): compare the freezing point of water with dissolved sugar and dissolved salt, and connect the drop to the number of dissolved particles. No Chemistry lesson covers colligative properties yet, so step 1 has a short background section. Four test tubes each hold 20.0 g of water; three also hold the same number of moles of sucrose, sodium chloride or calcium chloride. Students cool each tube in an ice and salt bath, read its freezing point from the cooling curve, find each drop from their own water reading, count the dissolved particles per formula unit, compare each drop with sugar's, choose a conclusion and answer four reflection questions. English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science and every check, with no DOM: the samples, the seeded run generator, the cooling curves, reading typed numbers, and the checks for freezing points, drops, particles, ratios and the conclusion. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `fpd-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, the feedback messages and the reflection questions. Reaches the page through the `fpd-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, bench (tube picker, bath, thermometer, cooling curves, readings table), the five steps, the bar graph and Copy my data. |
| `lab.css` | Styles, prefixed `zsa-fpd-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

The freezing point drop is ΔT = i × Kf × m, with Kf = 1.86 °C·kg/mol for water, m the moles of solute per kilogram of water and i the dissolved particles per formula unit (sucrose 1, NaCl 2, CaCl2 3). The model uses the ideal i; real NaCl and CaCl2 solutions drop a little less because some ions stay paired ("About this model" says so). The page never shows the formula as something to calculate: on-level students find the pattern (about 1 : 2 : 3) from their own data.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) picks:

- The moles of each solute: 0.0080 to 0.0160 mol in steps of 0.0010 (0.40 to 0.80 mol/kg in 20.0 g of water). The masses follow from the molar masses (sucrose 342.34, NaCl 58.44, CaCl2 110.98 g/mol), so the sugar tube always has the most grams and the smallest drop.
- A thermometer calibration offset from −0.3 to +0.3 °C. Pure water reads this offset, not 0.0 °C, which is why students measure pure water too and find each drop from their own water reading.
- For each tube, a start temperature (20.0 to 21.5 °C) and a supercooling depth (0.5 to 1.2 °C).

The cooling curve has a reading every 10 s for 600 s, each rounded to 0.1 °C like a digital probe. The liquid cools toward the −10.0 °C bath (Newton's law of cooling, k = 0.0065 per second), dips below its freezing point, then jumps back up to the freezing point when ice forms. Pure water then holds level; a solution drifts slowly down (25% of its drop over the rest of the run), because the water left behind gets more concentrated. The freezing point a student reads is the reading where the curve levels off right after the dip, which is always the highest reading after the dip. Over 4,000 seeds the drop ratios come out 2.0 to 2.1 and 3.0 to 3.1.

## What students do

| Step | What students do |
| --- | --- |
| 1. Predict | A table of what is in each tube (moles and grams of solute), a short background on freezing point depression, and a prediction: which tube freezes at the lowest temperature (or all the same). There is no wrong prediction; step 4 compares it with the results. |
| 2. Cool the tubes | Choose a tube, press Start cooling and watch the thermometer, the tube (ice crystals grow once it freezes) and the graph. Skip to the end is there while it runs. Zoom in near freezing shows 120 to 600 s and −6 to 2 °C. The readings table (every 10 s) is the accessible view of the curve. Type each freezing point and check it. Hints name the slip: the bottom of the dip, the start temperature, a missing minus sign, typing 0.0 for pure water when the thermometer reads a little off, the last reading of a sloping solution curve, or a general reading hint. After two tries, the hint says where the curve levels off. |
| 3. Find the drop | For each solution: the drop (water's freezing point − the solution's), the dissolved particles per formula unit (1 to 4), and the drop ÷ sugar's drop to 1 decimal place. Check my work marks every field; the notes name the slips (a negative drop, subtracting from 0 instead of the water reading, adding instead of subtracting, CaCl2 counted as 2 or 4, dividing the wrong way, subtracting instead of dividing, rounding). A right particle count shows the dissociation equation and a picture of four formula units dissolved. |
| 4. Conclude | A bar graph of the three drops with their particle counts, a results table with the mass of solute, and a conclusion: the number of dissolved particles decides the drop. Each wrong choice gets its own evidence from the student's data (mass, ions only, chlorine). Then the student's prediction is compared with the result. |
| 5. Reflect | Four questions: why salt drops it about twice as much as sugar, what the heavy sugar sample shows, road salt and calcium chloride, and a prediction for aluminum chloride (4 particles). Each has a sentence starter; a sample answer with the run's numbers opens only after the student writes at least 20 characters. Copy my data and Try a new run are at the end. |

Steps unlock in order; students can go back without losing work. Nothing is graded.

## Checking answers

| Box | Accepted | Why |
| --- | --- | --- |
| Freezing point | within 0.051 °C of the reading where the curve levels off | the student reads it from the table to 0.1 °C |
| Drop | within 0.051 °C of the student's water reading − the solution's reading | subtraction of two readings to 0.1 °C |
| Particles | the exact count (1, 2 or 3) | counting is exact |
| Drop ÷ sugar's drop | within 0.051 of the ratio of the two drops rounded to 1 decimal place | the ratio to 1 decimal place |

## Accessibility

- The tube picker is a group of toggle buttons (`aria-pressed`) with names, formulas and masses; a cooled tube says so in words and with a check mark.
- The graph is an SVG image with a title and a description that names the tubes on it and points to the readings table. The readings table (in a details element, open by default, scrollable and focusable) is the full data for the tube in the bath.
- Every curve has its own color, line pattern and marker shape, and labels at the end of each curve; the legend repeats all three. The bar graph uses hatching patterns and labels its bars with numbers and particle counts.
- One polite live region announces the start and end of each cooling run, each check and each step change. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". Focus moves to the step heading only when the step changes; redraws while a tube cools never move focus.
- With `prefers-reduced-motion`, a tube cools at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages at 360, 390 and 1366 px on every step).

## Copy my data

Tab-separated rows (two columns) that paste into a document, a worksheet or a spreadsheet: activity, run number, water per tube, moles per solution, the prediction, the four freezing points (with the grams of each solute), each solution's drop, particles and ratio, the four reflection answers and a link to open the same run. Unanswered boxes show ____. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run and the student's progress. `?lang=es` opens in Spanish. Terms follow Style Kit section 6 (punto de congelación, curva de enfriamiento, unidad fórmula, ion de sodio, ion cloruro, propiedades coligativas, tubo de ensayo, ensayo). New terms (descenso del punto de congelación, sobreenfriamiento, baño de hielo y sal, termómetro digital, partículas disueltas) are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point and temperatures use the Unicode minus sign.

## Links and embedding

Back to the lesson goes to Characteristics of Solutions (Chemistry Unit 7), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the seed or answers.

## Not yet

- No Lab check (`?check=1`) yet. It is on the Master To Do with the Chemistry lab check rollout and needs a registry id.

## Changelog

- 1.0.1: Sucrose uses 342.34 g/mol, the value from the Chemistry two-decimal atomic masses (H 1.01) that the Solutions Lab already uses (it was 342.30). Sugar masses can change in the last digit; drops, particle counts and seeds are unchanged.
- 1.0.0: First version. Seeded runs with four tubes (pure water, sucrose, NaCl, CaCl2), cooling curves with supercooling and a calibration offset, mistake-specific hints for reading freezing points, drops, particle counts, ratios and the conclusion, a bar graph, four reflection questions with sample answers, Copy my data, English and Mexican Spanish.
