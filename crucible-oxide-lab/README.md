# Crucible Oxide Lab

Version: 1.0.6

Version 1.0.6 shows one station at a time. The current action sits beside the drawing or directly below it on a phone. The balance display stays in view when a step runs. The original readings table still records every weighing.

Version 1.0.5: the action button keeps white text on its dark background while a step runs, so students can read it.

Version 1.0.4: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.3: a second finger can no longer move or end a drag another finger started.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab with two modes, for Unit 3 (Binary Compounds) and Unit 6 (Empirical Formulas). Students heat a weighed metal in a crucible with a lid until it has combined with oxygen from the air, weigh the product, find the oxygen by difference and work out the formula of the oxide. Design notes: Dec 1 research brief, Topic 1, items 1 and 8.

- Mode 1, formula of an ionic compound (Unit 3): magnesium ribbon is burned once. The mole ratio of oxygen to magnesium comes out 1.00, so the formula is MgO, as the charges of Mg²⁺ and O²⁻ predict.
- Mode 2, empirical formula and constant mass (Unit 6): magnesium ribbon or tin granules are heated, cooled in the desiccator and weighed again and again until two readings in a row agree within 0.002 g. The oxygen by difference gives MgO or SnO₂. Optional error, for magnesium only: Lift the lid too long. White smoke of magnesium oxide escapes, the ratio comes out about 0.75 to 0.85, and students explain why.

Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (COLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded run generator for both modes, constant mass, the stop check, the mole ratio and its common mistakes, and the subscripts rule. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-cox:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-cox:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar (mode, metal, lid error, new run), progress track, bench drawing, balance display, readings table, the procedure, the formula checks and Copy my data. Answers the Lab check's `zsa-cox:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-cox-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

The dry, cool and weigh routine follows the Gravimetric Analysis Lab. The original SVG drawings in `lab.js` show the crucible on a clay triangle over the burner, inside the desiccator, on the balance or on the bench for sample preparation. The scene uses the current action, lid position and contents. The digital display shows zero off the balance. On the balance, the illustrated display and the text reading use the same recorded mass.

## The science

The metal combines with oxygen from the air: 2 Mg + O₂ → 2 MgO and Sn + O₂ → SnO₂. Mass of metal = (crucible, lid and metal) − (crucible and lid). Mass of oxygen = (crucible, lid and product) − (crucible, lid and metal). Each mass ÷ molar mass (Mg 24.31, Sn 118.71, O 16.00 g/mol) gives moles; dividing by the smaller gives the ratio.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in a fixed order so that the mode never changes the masses of a seed:

- The crucible and lid: 24.000 to 31.999 g.
- Magnesium ribbon: 0.200 to 0.320 g. Tin granules: 0.600 to 1.000 g.
- For Mode 2, how many heatings the reaction takes (magnesium 2 or 3, tin 3 or 4), the share that has reacted after each earlier heating, and a balance drift of −0.001, 0 or +0.001 g for each reading after the reaction is complete.
- For the error run, the share of the magnesium carried off as smoke: 6% to 10%.

The balance reads to 0.001 g; masses are whole milligrams, so there is no rounding drift. Before the reaction is complete each reading rises by at least 0.004 g, so a student can never see two agreeing readings too early. Constant mass (`constantAt`) is the first heating within 0.002 g of the one before it; over 20,000 seeds it is always the heating after the reaction completes.

Over 20,000 seeds: Mode 1 ratios are 0.997 to 1.003; Mode 2 magnesium 0.99 to 1.01 and tin 1.98 to 2.02 at constant mass; the error run 0.74 to 0.86. The subscripts rule (`subscripts`) follows the lesson: within 0.1 of a whole number, round; otherwise multiply by 2, 3 or 4.

The model leaves out magnesium nitride (some magnesium reacts with nitrogen in the air; many procedures add water and heat again). "About this model" says so. Tin makes no smoke, so the lid error is offered for magnesium only, and the run bar says why.

## What students do

| Part | What students do |
| --- | --- |
| 1. Prepare | Heat the empty crucible and lid, cool them in the desiccator, weigh them. |
| 2. Add the metal | Sand and coil the magnesium ribbon, or add the tin granules; weigh. |
| 3. Burn and weigh (Mode 1) | Heat gently with the lid on, then strongly until the glowing stops, lifting the lid a little now and then; cool; weigh. |
| 3. Heat to constant mass (Mode 2) | Heat, cool, weigh; after each weighing choose Heat, cool and weigh again or Stop: the mass is constant. Stopping with one reading, or with two readings more than 0.002 g apart, says why and keeps going. With the error on, the first heating leaves the lid off and white smoke rises. |
| 4. Find the formula | The four steps of the calculation, then two choice checks: the mole ratio of oxygen to the metal (with three common mistakes: the mass ratio, oxygen as O₂ and the whole product as oxygen) and the formula (MgO or SnO₂ against the formulas those mistakes give). In the error run, the second check asks why the ratio is low (smoke, unreacted metal, water picked up, a different formula), and students explain it in their own words on the worksheet. After two wrong tries at the ratio, the work is shown step by step. Copy my data and Try a new run follow. |

The procedure runs in order. Each mode, metal and error keeps its own progress while the page is open, so switching back and forth loses nothing. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: oxygen by difference and the formula of magnesium oxide (Mode 1), constant mass and the empirical formula of tin oxide (Mode 2, tin), and white smoke (Mode 2, magnesium with the error). Set up the lab switches to the question's mode, metal and error without filling in anything. Finishing all five gives a completion code with the prefix COLC (registry id 44, for example `COLC-0378-SG02-2KG1-0C0V-5`: 4 of 5 right on the first try, question 3 shown, December 1, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The bench drawing is an SVG image whose title says where the crucible is, what it holds, where the lid is, and whether the burner is lit, the magnesium glows or smoke rises. The balance display and the Balance readings table repeat every mass in text.
- Mode, metal and the error are toggle buttons (`aria-pressed`) and a checkbox. The progress track is a list with `aria-current="step"` and "(done)" in words.
- One polite live region announces each action, each reading and each check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". While an action runs, its button stays focused and says "Working. Please wait.".
- Burning magnesium comes with a warning in words: never look straight at it.
- With `prefers-reduced-motion`, actions finish at once. The result includes the existing magnesium warning and, in the lid error run, the smoke observation.
- Forced colors use system colors for the vessel, lid, flame, magnesium flash, glass edges and balance digits. The action button still works by keyboard, tap or drag onto the drawing.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, mode, metal, the lid (Mode 2, magnesium), run number, every balance reading, the heatings that agreed (Mode 2), the molar masses, the student's checked mole ratio and formula (or why the ratio is low), and a link to open the same run. Nothing calculated is filled in before the student checks it. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the progress and the Lab check answers. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary (balanza, mechero Bunsen, masa constante, relación molar, fórmula empírica); the lab's own terms were added to it in Style Kit v1.76 (triángulo de porcelana) and v1.77 (the rest). New terms (tapa del crisol, triángulo de porcelana, pinzas para crisol, cinta de magnesio, granalla de estaño, lijar, humo blanco, óxido de estaño(IV), oxígeno por diferencia, calentar hasta masa constante) are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Binary Compounds (Unit 3) in Mode 1 and Empirical Formulas (Unit 6) in Mode 2, or their `/es/` twins in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`, `?mode=`, `?metal=` and `?error=lid`.

## Changelog

- 1.0.1: Spanish tin text says "No arde con llama" (it said flama; the Style Kit glossary uses llama).
- 1.0.0: First version. Two modes (Mode 1 burns magnesium once; Mode 2 heats magnesium or tin to constant mass), the optional lid error with white smoke, seeded masses, choice checks for the mole ratio and the formula with feedback for each common mistake, Copy my data, the Lab check (COLC), English and Mexican Spanish.
