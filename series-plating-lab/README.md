# Series Plating Lab

Version: 1.1.0

Version 1.1.0 redraws the bench: a power supply with a lit display and binding posts, colored leads with clips, two glass beakers with a blue copper solution and a clear silver solution, and a rough coat of metal that grows on each cathode with the mass it gained. Copper stays hatched and silver dotted. The drawing sits in a dark bench card with its readouts and settings, larger beside the task from 980 px. The science, numbers, wording, questions and Copy my data are unchanged.

On phones the controls, circuit and readouts fit on one bench. Landscape phones show the settings beside the cells.

Version 1.0.3: a second finger can no longer move or end a drag another finger started.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

AP Chemistry virtual lab for Unit 9, topic 9.11 Electrolysis and Faraday's Law. One DC power supply drives two idealized electrolytic cells in series: cell 1 plates copper from Cu²⁺(aq) and cell 2 plates silver from Ag⁺(aq). Students pick one current and one time, predict whether the charge and the mass will match, then walk a step-by-step table from charge to mass for each cell and find the first row where the two cells differ. Then they save two runs with the same charge from a different current and time and compare the masses. From Nick's research brief 15 of 15.

- The same charge passes through both cells, but the silver cathode gains about 3.39 times the mass of the copper cathode: each Ag⁺ takes 1 electron and each Cu²⁺ takes 2, and silver atoms are heavier.
- The comparison table works without the drawing. The first row that differs (electrons per metal ion) is marked in words and by its style, and the reduction half-reactions appear at that row.
- Every question is tap-to-answer with feedback for each choice. Answers are chosen, never typed.

English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0. There is no Lab check or completion code yet; one can be added later if Nick wants it.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The chemistry, with no DOM: the power supply settings, the two metals, Faraday's law for one run, the comparison table's text for each cell, the first row that differs, same-charge pairs and the prediction answers. No random numbers, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-sp:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish. Reaches the page through the `zsa-sp:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The bench (circuit drawing, readouts, current and time buttons, Run both cells), the four parts with their questions, the step-by-step comparison table, the saved runs table and Copy my data. |
| `lab.css` | Styles, prefixed `zsa-sp-` (from the Photoelectric Effect Lab). |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check and the in-place language switch), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

- Faraday's law, as in the lesson: q = I × t (t in seconds), mol e⁻ = q ÷ F with F = 96,485 C/mol e⁻, mol metal = mol e⁻ ÷ electrons per ion, mass = mol metal × molar mass.
- Half-reactions at the cathodes: Cu²⁺(aq) + 2e⁻ → Cu(s) and Ag⁺(aq) + e⁻ → Ag(s). Each anode is a bar of the same metal, so it puts the ions back.
- Molar masses from the College Board AP Chemistry periodic table: Cu 63.55 g/mol, Ag 107.87 g/mol.
- Settings: 0.500, 1.00 or 2.00 A, and 15.0, 30.0 or 60.0 min. Five pairs of settings pass the same charge (900 C, 1.80 × 10³ C and 3.60 × 10³ C).
- Significant figures: the current and the time have 3, so the charge and the masses are shown to 3. Moles are shown to 4 (one guard digit, as in the lesson). Each step is worked from the unrounded value before it, and a unit test checks that working each step from the shown 4-figure value instead gives the same 3-figure masses for all nine settings.
- Model assumptions, shown on the page: enough metal ions in each cell, a constant current and 100% current efficiency.

## What students do

| Part | What students do |
| --- | --- |
| 1. Predict | Two predictions: how the charge through the copper cell compares with the silver cell, and which cathode gains more mass. Run both cells waits for both. The predictions lock after the first run. |
| 2. Compare the cells | Show the next step (or Show all steps) walks the table: current, time, charge, moles of electrons, electrons per metal ion, moles of metal, molar mass, mass. A note explains each new row. Then Check your predictions shows each one with its evidence, and a prediction that was off can be revised. |
| 3. Same charge, another way | Save this run, run another current and time with the same charge, save it. When two saved runs share a charge, a question asks how their masses compare. A hint (double the current and halve the time) shows until then. Up to 6 saved runs; a repeated setting is not saved twice. |
| 4. Explain | Why the charge matches (series circuit), why more moles of silver (electrons per ion), and what explains the factor of 3.39 (both electrons per ion and molar mass). Then Copy my data. |

## Accessibility

- The circuit is an SVG image whose title says how the cells are joined, which way the electrons flow, the setting and the masses gained. The readouts under it give the same in text, and the comparison table works without the drawing.
- Current and time buttons use `aria-pressed`. One polite live region announces each run, step, save and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color: the copper deposit is hatched and the silver deposit dotted, the first differing row says so in words, and saved runs with the same charge say "(same charge)".
- Nothing moves on its own. Nothing takes focus on first load. 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).
- Ion charges, e⁻ and powers of ten are written with real superscripts.

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, both predictions, the last run's setting, charge, moles of electrons and the moles and mass of each metal, each saved run and the same-charge comparison. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the runs and answers. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary and the live Spanish lesson 9.11 Electrólisis y ley de Faraday (corriente, carga eléctrica, masa molar, semirreacción de reducción, cátodo, ánodo, celda electrolítica, constante de Faraday, fuente de poder). The lab's new terms are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point; F = 96,485 keeps its thousands comma, as in the lesson.

## Links and embedding

Back to the lesson goes to 9.11 Electrolysis and Faraday's Law, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish).

## Changelog

- 1.0.1: Widens the power supply in the drawing, so its name (longer in Spanish) no longer runs under the + and − terminals.
- 1.0.0: First version. Two plating cells in series, predictions, the step-by-step comparison with the half-reactions and the first differing row, revised predictions, saved runs with the same charge, three explain questions and Copy my data; English and Mexican Spanish.
