# Metals Reactivity Lab

Version: 1.0.7

On phones the existing reaction scene and stopwatch now sit beside the trial button and the time observation. The results table stays below the task.

Version 1.0.6: the action button keeps white text on its dark background while a step runs, so students can read it.

Version 1.0.5: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.4: a second finger can no longer move or end a drag another finger started.

Version 1.0.3 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab for Unit 2, Periodic Trends (Periods) and Periodic Trends (Groups). Students drop the same size piece of metal into water with phenolphthalein, or into 1.0 M hydrochloric acid, and time how long it takes to react completely. Then they compare the atoms and explain the two trends with effective nuclear charge and Coulomb's law. It fills the guide's summative lab for the unit: investigate the reactivity of metals to find periodic trends, with a claim, evidence and reasoning on Coulomb's law and effective nuclear charge.

- Part 1, Down a group: lithium, sodium and potassium in water. Potassium is fastest, then sodium, then lithium.
- Part 2, Across a period: sodium, magnesium and aluminum in water (only sodium reacts in the five minutes watched), then magnesium and aluminum in acid (magnesium is much faster).
- Part 3, Inside the atoms: Bohr models drawn to scale with the atomic radius, a table of protons, core electrons, Zeff, outer energy level, atomic radius and ionization energies, and two checks on Zeff.
- Part 4, Explain it: two claim, evidence and reasoning builders (word banks), one for each trend, checked sentence by sentence.

The parts can be opened in any order. Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (MRLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the five metals and their atom facts, the seeded trial times, the order of reactivity and what the student sees at each moment of a trial. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-mr:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-mr:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the four-part track, the beaker drawing and stopwatch, the Reaction results table, the atoms, the Zeff checks, the two builders and Copy my data. Answers the Lab check's `zsa-mr:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-mr-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (word banks, Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

Active metals react with water to make a metal hydroxide and hydrogen gas (2 Na + 2 H₂O → 2 NaOH + H₂). The hydroxide is a base, so phenolphthalein turns pink. Magnesium and aluminum react with acid (Mg + 2 HCl → MgCl₂ + H₂; 2 Al + 6 HCl → 2 AlCl₃ + 3 H₂). Group 1 metals never go into acid.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws every trial's time, to 0.1 s, in a fixed order:

| Trial | Time to react completely | What students see |
| --- | --- | --- |
| Lithium, water | 44.0 to 58.0 s | floats, fizzes steadily, water turns pink |
| Sodium, water | 10.0 to 15.0 s | melts into a ball, zips around, fizzes fast, water turns pink |
| Potassium, water | 3.0 to 4.8 s | lilac flame, zips around, pops, water turns pink |
| Magnesium, water | not finished in 5 minutes | a few tiny bubbles, faint pink around the metal |
| Aluminum, water | not finished in 5 minutes | no visible change |
| Magnesium, acid | 24.0 to 36.0 s | fizzes fast right away, gets warm |
| Aluminum, acid | 150.0 to 230.0 s, after a 40.0 to 70.0 s slow start | slow start (the oxide layer), then steady bubbles |

The ranges never overlap, so every run gives the real order: K < Na < Li in water, and Mg < Al in acid. The times are illustrative; "About this model" says that a real piece's size, surface and the water temperature change them.

The atom facts follow the lessons: Zeff ≈ protons − core electrons (+1 for Li, Na and K; +1, +2, +3 for Na, Mg and Al), outer energy level n, atomic radius (Li 152, Na 186, K 227, Mg 160, Al 143 pm) and ionization energies in kJ/mol (Li 520, Na 496, K 419; Mg 738 and 1451; Al 578, 1817 and 2745). Aluminum's first ionization energy is lower than magnesium's, so the table also shows the energy to remove all the valence electrons (Na 496, Mg 2189, Al 5140 kJ/mol), which is why aluminum is the least reactive of the three. "About this model" says so in words.

## What students do

| Part | What students do |
| --- | --- |
| 1. Down a group | Choose lithium, sodium or potassium and drop it into water with phenolphthalein. The animation plays in 2.6 to 8.6 s whatever the lab time; the stopwatch shows the lab time. The observations and the time go into the task card and the Reaction results table. A safety note says group 1 metals are handled only by the teacher, behind a safety screen. |
| 2. Across a period | Choose sodium, magnesium or aluminum and water or hydrochloric acid. Sodium in acid is not done, and the card says why. |
| 3. Inside the atoms | Switch between group 1 and period 3. Bohr models to scale and a facts table. Two checks: Zeff down group 1 (+1 for all three) and across period 3 (+1, +2, +3), each wrong choice a common mistake (the protons, the core electrons, the energy levels, or the group trend). |
| 4. Explain it | Two builders. Claim (reactivity increases down the group; decreases across the period), evidence (the fastest and slowest metals, with the student's own times filled in) and reasoning (Zeff, distance, the pull and how easily the electron is lost). Check marks each sentence and names the first wrong blank in the reasoning. Evidence can be checked only once the part's trials are done. Copy my data and Try a new run follow. |

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: the order down group 1, why the water turns pink, magnesium and aluminum in acid, why potassium reacts fastest and why aluminum reacts slowest. Set up the lab opens the question's part, metal, liquid or comparison without running a trial or filling in anything. Finishing all five gives a completion code with the prefix MRLC (registry id 47, for example `MRLC-0378-SG02-2M01-0F05-H`: 4 of 5 right on the first try, question 3 shown, December 3, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The beaker drawing is an SVG image whose title says what is in the beaker, where the metal is, whether it is fizzing or burning, and whether the water is pink. The task card lists what was seen in words, and the Reaction results table repeats every time.
- Metal, liquid and comparison are toggle buttons (`aria-pressed`); the four parts are buttons with `aria-current="step"` and "(done)" in words.
- One polite live region announces each trial's start and result, each part and each check. Feedback is also text with a check mark or a circle arrow and a hidden "Correct." or "Not yet.".
- Zeff is written with a true subscript. In the Lab check, whose text cannot hold a subscript, it is written out as effective nuclear charge.
- With `prefers-reduced-motion`, a trial finishes at once and the flame does not flicker.
- 44 px targets and no sideways scrolling at 320 px; the two tables scroll inside their own regions. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, every trial's time and observations, the student's checked claim, evidence and reasoning for each trend, and a link to open the same run. A sentence is filled in only after its builder is all correct. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the trials, the answers and the Lab check. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary (carga nuclear efectiva, Zeff, electrones internos, electrones de valencia, nivel de energía, radio atómico, primera energía de ionización, ley de Coulomb, modelo de Bohr, fenolftaleína, cronómetro, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo). The trial words follow the live Spanish lesson Tendencias periódicas (grupos) (se derrite en una bolita, corre por la superficie, gas hidrógeno, llama lila, jalón for the pull of the nucleus). New terms (reactividad, pantalla de seguridad, prueba for one metal in one liquid, sisea, chisporrotea, truena, capa de óxido, reaccionar por completo) are in `SPANISH_TERMS.md` with their sources and in the Style Kit glossary (v1.83). Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Periodic Trends (Groups), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials, so the Periodic Trends (Periods) lesson can link here with `?from=` and get its own back link. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.1: Spanish grammar fix in the group 1 pre-lab note: "forma un hidróxido metálico y gas hidrógeno" (was "e gas").
- 1.0.0: First version. Seven trials in water and acid with seeded times, the atoms side by side with two Zeff checks, two claim, evidence and reasoning builders on Coulomb's law, Copy my data, the Lab check (MRLC), English and Mexican Spanish.
