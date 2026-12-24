# Ion Ratio Lab

Version: 1.0.2

Version 1.0.2: a second finger can no longer move or end a drag another finger started.

Version 1.0.1 drag a metal atom onto a nonmetal atom to move an electron (it glows while you drag; tapping the two atoms in turn still works).

Chemistry virtual lab for Unit 3, Lewis Structures (ionic bonding). Students build neutral ionic compounds from ions in the right ratio, first by moving valence electrons between Lewis dot diagrams, then with paper cutouts whose tabs and notches stand for the charges. It fills the guide's learning events for the lesson (an ionic bonding simulation, and paper cutouts matched in the right ratios to build neutral formulas), which had no activity. The Ion Charge Trainer (3.1, predicting charge) comes before it and the Ionic Reaction Builder (3.4) after.

- Part 1, Move the electrons: sodium and chlorine, magnesium and chlorine, potassium and sulfur, magnesium and nitrogen (the lesson's own examples). Students add atoms and tap to move one electron at a time from a metal atom to a nonmetal atom until electrons lost = electrons gained, then choose the formula.
- Part 2, Fit the cutouts: calcium and oxygen, aluminum and chlorine, lithium and nitrogen, aluminum and oxygen. Each cation cutout has one tab per positive charge and each anion cutout one notch per negative charge. Students add cutouts until every tab sits in a notch with the fewest pieces, then check the fit.
- Part 3, Predict the formula: a seeded round of six new compounds, one of each ratio shape (1:1, 1:2 or 2:1, 1:3 or 3:1, 2:3 or 3:2) and two more. A right answer shows its cutouts.
- Part 4, Explain it: a claim, evidence and reasoning builder (word banks) for aluminum oxide, Al₂O₃, checked sentence by sentence.

The parts can be opened in any order. Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (IRLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the 14 elements and their ions, formulas, the smallest whole-number ratio, the charge check, the electron bench for Part 1, the formula choices with their mistakes, and the seeded Part 3 round. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-ir:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-ir:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the four-part track, the Lewis dot diagrams, the cutouts, the round, the builder, the results table and Copy my data. Answers the Lab check's `zsa-ir:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots with formulas from the model and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-ir-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (word banks, Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.css` (About this activity).

## The science

Metals give their valence electrons to nonmetals until every nonmetal atom has an octet. Every electron lost is gained, so the charges of the ions add to zero, and the formula is the smallest whole-number ratio of the ions (a formula unit). The elements each form one common ion:

| Group | Elements | Ion |
| --- | --- | --- |
| 1 | Li, Na, K | 1+ |
| 2 | Mg, Ca | 2+ |
| 13 | Al | 3+ |
| 15 | N, P | 3− |
| 16 | O, S | 2− |
| 17 | F, Cl, Br, I | 1− |

Lewis dots go one on each side first, then pair up, as in the lesson. Gained electrons are drawn as red rings and the atom's own as solid dots, and a nonmetal ion is drawn in brackets with its charge. In Part 1 a bench that balances with more atoms than it needs (for example 2 Na and 2 Cl) is accepted as balanced, and the card says it is the same ratio and that a formula uses the smallest one. In Part 2 a fit with extra pieces (2 Ca²⁺ and 2 O²⁻) is not accepted, and the feedback says to divide by the common factor.

Every formula choice has the right answer and the common mistakes: the subscripts the wrong way round, one of each, the charges copied without reducing, a multiple of the right ratio, and near misses. Each mistake has its own feedback with the charge check written out, such as 2(+2) + 3(−3) = −5.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, the shared `freshSeed` picks one and the page writes it into the address) picks the six Part 3 compounds from the 40 metal and nonmetal pairs not used in Parts 1 and 2 (mulberry32): one of each ratio shape, then two more, never the same metal more than twice. Parts 1, 2 and 4 are the same in every run.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: magnesium and chlorine (how many chlorine atoms one magnesium atom needs), magnesium and nitrogen (how many electrons move), the calcium oxide cutouts (two of each fit too; the formula), the aluminum oxide cutouts (how many of each) and why the charges add to zero. Set up the lab opens the question's part and pair without moving an electron or filling in anything. Finishing all five gives a completion code with the prefix IRLC (registry id 48, for example `IRLC-0378-SG02-2M01-0G0B-2`: 4 of 5 right on the first try, question 3 shown, December 3, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- Every atom is a button whose name says the atom, how many valence electrons it has left to give or still needs, and whether it is giving electrons now (`aria-pressed`). Tapping a nonmetal atom moves one electron from the metal atom that is giving; when that atom runs out, the next one takes over.
- The Lewis diagrams and the cutouts are pictures with words: the cutouts drawing is an image whose title counts the cutouts, tabs and notches and says whether the edges fit, and the Electron count and Total charge (written as a charge check) sit under each picture as text.
- Gained electrons differ from the atom's own in shape (ring or dot) as well as color, and a tab or notch with no partner is outlined in a dashed box.
- The pairs are toggle buttons (`aria-pressed`); the four parts are buttons with `aria-current="step"` and "(done)" in words. Steppers say their count and turn off at their limits.
- One polite live region announces each electron moved, each part and each check. Feedback is also text with a check mark or a circle arrow and a hidden "Correct." or "Not yet.".
- Formulas and charges use true subscripts and superscripts on the page. The Lab check runner shows Unicode subscripts.
- 44 px targets and no sideways scrolling at 320 px; the tables scroll inside their own regions. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, each Part 1 formula with the electrons moved, each Part 2 formula with its charge check, each Part 3 formula with whether it was right on the first try, the first-try score, the checked claim, evidence and reasoning, and a link to open the same run. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the electrons, the cutouts, the answers and the Lab check. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary (estructura de Lewis, electrones de valencia, catión, anión, ion, enlace iónico, unidad fórmula, subíndice, red cristalina, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo) and the live Spanish lesson Estructuras de Lewis (diagramas de puntos de Lewis, lugares abiertos, ceder and pasar electrones, ion de sodio, ion cloruro). Ratio is relación, the Style Kit glossary's word, and the smallest whole-number ratio is la relación más pequeña de números enteros, as in the Ionic Reaction Builder (the live lesson says proporción). New terms (the title Laboratorio de la relación de iones, recorte, pestaña, muesca, los bordes encajan) are in `SPANISH_TERMS.md` with their sources and in the Style Kit glossary (v1.85). Element names go in lowercase inside a sentence and the sentence is capitalized as a whole, so Spanish can put an article in front (El magnesio forma Mg²⁺).

## Links and embedding

Back to the lesson goes to Lewis Structures (Unit 3), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials, so another lesson can link here with `?from=` and get its own back link. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. Lewis dot diagrams with electrons moved one at a time, paper cutouts with tabs and notches, a seeded round of six formulas, a claim, evidence and reasoning builder for aluminum oxide, Copy my data, the Lab check (IRLC), English and Mexican Spanish.
