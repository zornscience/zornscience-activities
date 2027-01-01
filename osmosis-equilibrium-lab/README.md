# Osmosis at Equilibrium Lab

Version: 1.1.0

Version 1.1.0: the bench opens on a large close-up of the membrane beside the whole cell. Each window fills the two channels with one drop for every molecule counted, and the cell grows or shrinks inside its dashed starting ring (no motion with reduced motion). The three solutions are tabs on the drawing, and the prediction and window buttons sit right under it, on one screen on phones. The key, the comparison and the table follow. The run bar is under the lab. The model, numbers, questions and words did not change.

Version 1.0.1: In Spanish, dashed lines are "discontinua", the Style Kit word.

Biology Unit 6 virtual lab for Passive Transport (grade 9, on-level). It targets one misconception: that when a cell stops changing size, water has stopped crossing the membrane (Fisher et al., 2011, Osmosis and Diffusion Conceptual Assessment). A model cell with 0.3 M sugar inside sits in an outside solution with less sugar (0.1 M), the same sugar (0.3 M) or more sugar (0.5 M). The membrane lets water through but not sugar. Students predict what the cell will do, then step through six equal time windows and count the water molecules that cross in and out, the net movement of water and the cell volume. At equal concentrations they compare two windows side by side, choose the explanation that fits the counts, and build a claim, evidence and reasoning about dynamic equilibrium. The potato core lab (`../osmosis-lab/`) is the follow-up. English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The model and every check, with no DOM: the three solutions, the seeded window generator, totals, the outcome, and the checks for the prediction, the step 2 explanation and the claim, evidence and reasoning. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `oe-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the feedback messages. Reaches the page through the `oe-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, bench (solution picker, prediction, membrane drawing, window buttons, counter table, comparison with the prediction), the three steps and Copy my data. |
| `lab.css` | Styles, prefixed `zsa-oe-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (word banks, Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The model

Signs follow the potato core lab: "in" means into the cell, and net = in − out, so a positive net makes the cell swell.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) gives each solution six windows:

- Every window has a base count of 17 to 23 water molecules crossing each way at random.
- Less sugar outside (hypotonic): each window has 2, 3 or 4 extra molecules crossing in, so the net is +2 to +4 every window and +12 to +24 in all.
- More sugar outside (hypertonic): the same, crossing out (net −2 to −4 every window).
- Same sugar outside (isotonic): the six nets are 0, 0, +a, −a, +b, −b in a shuffled order, with a and b each 1 or 2. The total net is always exactly 0, but single windows wobble, as real random crossings do. The two windows with net 0 are the pair compared in step 2. The earlier one always has more crossings, so the "osmosis is slowing down" distractor is tempting and the feedback can answer it with the student's counts.
- The cell volume starts at 100 units and changes by 1 unit per molecule of net movement. So the final volume is 100 + total net: 112 to 124 units in less sugar, 100 in the same sugar, 76 to 88 in more sugar.

The drawing is a close-up of the membrane (water as blue circles, sugar as orange hexagons that never cross, beads with channels as the membrane) next to the whole cell, whose solid outline scales with the volume over a dashed ring at the starting size (not to scale). Arrow thickness follows the count; the numbers are written next to each arrow.

## What students do

| Step | What students do |
| --- | --- |
| 1. Predict and observe | For each outside solution: predict swell, shrink or stay the same size (one tap; it locks once counting starts), then press Next window six times (or Show all windows). The readout, drawing and counter table show in, out, net and volume for each window, with totals after window 6. Then the prediction is compared with the result, with the reason in the student's own totals. A results table in the task card collects all three solutions. |
| 2. Compare two windows | The two equal-concentration windows with net 0, side by side (drawing plus counts), a plain-language box on dynamic equilibrium, and the student's own prediction for that solution. The student chooses the explanation that fits the counts: water kept crossing both ways with no net movement (right), water stopped, osmosis was slowing down, or sugar crossed. Each wrong choice gets feedback with the counts; the student can change the choice and check again. |
| 3. Explain | A claim, evidence and reasoning builder with word banks (two blanks each). Wrong picks get a note (for example, the evidence uses the totals from the wrong solution). Then a summary, Copy my data, the potato core lab as the follow-up, and Try a new run. |

Steps unlock in order (step 2 after all three solutions are observed; step 3 after the step 2 explanation is right); students can go back without losing work. Nothing is graded.

## Accessibility

- The solution picker is a group of toggle buttons (`aria-pressed`) with the concentration and the tonicity; an observed solution says so in words and with a check mark.
- The drawing is an SVG image (`role="img"`) with a title and label that state the window's counts, net and volume. The same numbers are in the readout line, the counter table and (in step 2) a list, so nothing depends on the drawing. Water in and out use a solid and a dashed arrow, not only two colors, and the key lists every symbol.
- Nothing moves on its own: windows change only when a button is pressed (step mode), so there is no animation to pause.
- One polite live region announces each window, the comparison, each check and each step change. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". Focus stays on Next window while stepping, moves to the comparison after window 6, and moves to the step heading only when the step changes. The page never moves focus on first load.
- Every interaction is a button, a radio choice or a word bank chip: no typing. 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages at 360, 390 and 1366 px in the browser tests).

## Copy my data

Tab-separated rows (two columns) that paste into a document, a worksheet or a spreadsheet: activity, run number, the inside concentration, each solution's prediction and totals (in, out, net, final volume), the two compared windows, the three CER sentences and a link to open the same run. Unanswered parts show ____. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run and the student's progress. `?lang=es` opens in Spanish. Terms follow Style Kit section 6 and the live Spanish lesson Transporte pasivo (ósmosis, movimiento neto de agua, equilibrio dinámico, membrana celular, solución hipotónica, isotónica e hipertónica, se hincha, se encoge). New terms (intervalo de tiempo, conteo, cruces de agua, célula modelo, volumen de la célula) are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point, and a negative net uses the Unicode minus sign.

## Links and embedding

Back to the lesson goes to Passive Transport (Biology Unit 6), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the seed or answers.

## Not yet

- No Lab check (`?check=1`) or completion code. A Lab check with a code can be added later if Nick wants one; it needs a registry id in `shared/zsa-codes.js`.
- The Passive Transport lesson page does not link to this lab yet.

## Changelog

- 1.0.0: First version. Seeded runs with three outside solutions and six time windows each, a prediction compared with the result, a side-by-side comparison of two windows at equal concentrations with explanation feedback, a claim, evidence and reasoning builder, Copy my data, English and Mexican Spanish.
