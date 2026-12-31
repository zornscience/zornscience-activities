# Properties of Liquids Lab

Version: 1.1.0

Version 1.1.0: the lab opens on a large drawing of the bench: a penny under a dropper, a temperature probe wired to a screen with its graph, or a test tube of blue water. On phones it sits right above the button; from 601 px it stays beside the task; from 980 px the data tables sit under it. The run bar is below the lab. The numbers, questions, data and words did not change.

Version 1.0.6: the action button keeps white text on its dark background while a step runs, so students can read it.

Version 1.0.4: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.3: a second finger can no longer move or end a drag another finger started.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.0.1 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab for Unit 4, Properties Due to IMF. Students compare water, acetone, isopropyl alcohol and mineral oil three ways (drops on a penny, evaporation from a temperature probe and mixing with water), then run the same evaporation test on a series of alcohols, from methanol to 1-butanol. They explain every result with intermolecular forces (IMFs). It fills the guide's learning events for the lesson: compare the four liquids for cohesion, evaporation rate and solubility, plus the evaporation of a series of alcohols. The closest lab before it, the Chemical Bonding Lab, tests solids.

- Part 1, Drops on a penny: count how many drops of each liquid a penny holds before it spills. Water holds the most, then isopropyl alcohol, then acetone, then mineral oil.
- Part 2, Evaporation: soak filter paper on a temperature probe in each liquid, take it out and record the temperature for 4 minutes. Acetone cools the probe the most, then isopropyl alcohol, then water; mineral oil barely changes it.
- Part 3, Mixing with water: 5 mL of each liquid in 5 mL of water dyed blue, stoppered and shaken. Acetone and isopropyl alcohol make one layer; mineral oil makes two, oil on top. A check asks why.
- Part 4, The alcohol series: methanol, ethanol, 1-propanol and 1-butanol in the same evaporation test. Methanol cools the probe the most and 1-butanol the least. A check asks what changes along the series.
- Part 5, Explain it: two claim, evidence and reasoning builders (word banks), one for water and acetone and one for the alcohol series, checked sentence by sentence.

The parts can be opened in any order. Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (LPLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the eight liquids and their molecule facts, the seeded drop counts and temperature drops, the cooling curve, the penny dome and the mixing results. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-lq:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-lq:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the five-part track, the penny, probe and test tube drawings, the results tables, the table of molecules, the two checks, the two builders and Copy my data. Answers the Lab check's `zsa-lq:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-lq-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (word banks, Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

Stronger IMFs hold the molecules of a liquid together. That gives more cohesion (more drops on a penny before it spills), slower evaporation (a smaller temperature drop on the probe) and a higher boiling point. Evaporation takes energy, so the molecules that escape from the wet filter paper carry energy away and the probe cools; when the paper dries, the probe warms back up. Like dissolves like: polar liquids mix with water, and a nonpolar liquid is pushed out into its own layer.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws the room temperature (21.0 to 23.0 °C), then the four drop counts, then the eight temperature drops, to 0.1 °C, in a fixed order:

| Liquid | Strongest IMF | Drops on the penny | Temperature drop, ΔT | Lowest point |
| --- | --- | --- | --- | --- |
| Water | hydrogen bonding | 30 to 38 | 3.0 to 4.8 °C | still falling at 240 s |
| Acetone | dipole-dipole | 12 to 16 | 15.0 to 19.0 °C | 60 s, then the paper dries |
| Isopropyl alcohol | hydrogen bonding | 17 to 22 | 6.5 to 8.5 °C | 120 s |
| Mineral oil | London dispersion only | 8 to 11 | 0.0 to 0.3 °C | barely changes |
| Methanol | hydrogen bonding | | 11.0 to 14.0 °C | 80 s |
| Ethanol | hydrogen bonding | | 8.0 to 10.0 °C | 110 s |
| 1-Propanol | hydrogen bonding | | 4.2 to 5.8 °C | 170 s |
| 1-Butanol | hydrogen bonding | | 1.6 to 2.8 °C | still falling at 240 s |

The ranges never overlap, so every run gives the real order: water > isopropyl alcohol > acetone > mineral oil on the penny, acetone > isopropyl alcohol > water > mineral oil in evaporation, and methanol > ethanol > 1-propanol > 1-butanol in the series. The probe follows T = room − ΔT · x · e^(1 − x), with x = t / (time of the lowest point), so it falls, reaches its lowest point and warms back up. The drop counts follow classroom data (water about 30 to 40 drops on a penny, rubbing alcohol about 20, oils about 10). The temperature drops follow the usual probe and filter paper results. "About this model" says that real counts depend on the dropper and the penny, and real drops on the air in the room.

The table of molecules gives the formula, whether the molecule is polar, its strongest IMF, its electrons and its boiling point: water H₂O (10, 100 °C), acetone CH₃COCH₃ (32, 56 °C), isopropyl alcohol CH₃CHOHCH₃ (34, 82 °C), mineral oil C₁₅H₃₂ to C₄₀H₈₂ (122 to 322, above 300 °C), methanol CH₃OH (18, 65 °C), ethanol C₂H₅OH (26, 78 °C), 1-propanol C₃H₇OH (34, 97 °C) and 1-butanol C₄H₉OH (42, 118 °C).

Mineral oil is the honest exception to "London dispersion only means weak IMFs". Its molecules are so long (15 to 40 carbon atoms) that their London dispersion forces add up, so it barely evaporates and boils above 300 °C. On the penny it spreads flat over the copper and runs off after a few drops, because it wets the metal, not because its IMFs are weak. "About this model" and Part 5 say so, and the water and acetone builder compares the two polar liquids only, where every test points the same way.

## What students do

| Part | What students do |
| --- | --- |
| 1. Drops on a penny | Choose a liquid and add drops. The dome grows drop by drop and the counter counts; the next drop spills over the edge. What was seen and the count go into the task card and the Penny results table. A safety note says acetone and isopropyl alcohol are flammable. |
| 2. Evaporation | Choose a liquid and soak the probe. The graph draws the temperature for 4 minutes of lab time in about 5 seconds; the reading and the clock show the lab values, and earlier liquids stay on the graph in gray. The start, the lowest temperature and ΔT go into the Evaporation results table. |
| 3. Mixing with water | Choose acetone, isopropyl alcohol or mineral oil. The tube is shaken and settles into one or two layers. Once all three are done, a check asks why mineral oil makes its own layer; each wrong choice is a common mistake (too heavy, polar, needs more shaking). |
| 4. The alcohol series | Run the four alcohols in the evaporation test. Once all four are done, a check asks what changes from methanol to 1-butanol (the molecules get bigger, with more electrons, so the London dispersion forces get stronger). |
| 5. Explain it | Two builders. Claim (water has stronger IMFs than acetone; the evaporation rate decreases from methanol to 1-butanol), evidence (the student's own drop counts and temperature drops filled in) and reasoning (the strongest IMF of each liquid, cohesion and evaporation; hydrogen bonds in every alcohol, stronger London dispersion forces and slower evaporation). Check marks each sentence and names the first wrong blank. Evidence can be checked only once the trials it needs are done. Copy my data and Try a new run follow. |

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: water and acetone on the penny, evaporation of water and acetone, like dissolves like, the order of the alcohols and why 1-butanol is slowest. Set up the lab opens the question's part and liquid without running a trial or filling in anything. Finishing all five gives a completion code with the prefix LPLC (registry id 49, for example `LPLC-0378-SG02-2M01-0H0B-B`: 4 of 5 right on the first try, question 3 shown, December 3, 2026) to paste into Google Classroom. The Lab check questions are not the in-lab checks, so the lab never hands out a code answer. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- Each drawing is an SVG image whose title says what is on the bench: the penny and the drops so far, the probe, the liquid and the reading, or the tube and its layers. The task card lists what was seen in words, and the results tables repeat every number.
- Liquids are toggle buttons (`aria-pressed`); the five parts are buttons with `aria-current="step"` and "(done)" in words.
- One polite live region announces each trial's start and result, each part and each check. Feedback is also text with a check mark or a circle arrow and a hidden "Correct." or "Not yet.".
- Formulas use true subscripts on the page. The Lab check, whose text cannot hold a subscript, names the molecules in words.
- With `prefers-reduced-motion`, a trial finishes at once.
- 44 px targets and no sideways scrolling at 320 px; the tables scroll inside their own regions. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, room temperature, every drop count with what was seen, every temperature drop, every mixing result, the student's checked claim, evidence and reasoning for each builder, and a link to open the same run. A sentence is filled in only after its builder is all correct. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the trials, the answers and the Lab check. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary and the live Spanish lesson Propiedades debidas a las fuerzas intermoleculares (FIM, puentes de hidrógeno, fuerzas de dispersión de London, dipolo-dipolo, cohesión, tensión superficial, rapidez de evaporación, lo semejante disuelve a lo semejante, no polar, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo). Liquid names are lowercase with the article in sentences (el agua, el metanol; "de el" and "a el" contract to "del" and "al") and capitalized without it in buttons and tables. New terms (cúpula, se derrama, colorante vegetal, tapa el tubo, agita, descenso de temperatura, sensor, papel filtro, la serie de los alcoholes) are in `SPANISH_TERMS.md` with their sources and in the Style Kit glossary. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Properties Due to IMF, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials, so another lesson (for example Types of IMF) can link here with `?from=` and get its own back link. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. Drops on a penny, evaporation from a temperature probe and mixing with water for four liquids, the alcohol series, two checks, two claim, evidence and reasoning builders on IMFs, Copy my data, the Lab check (LPLC), English and Mexican Spanish.
