# Stoichiometry Yield Lab

Version: 1.0.9

Phone procedure steps keep the equipment and balance reading with the current action. The readings table follows the task.

Version 1.0.8: the action button keeps white text on its dark background while a step runs, so students can read it.

Version 1.0.7: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Spanish Next dish label no longer clipped.

Version 1.0.5: the bench is redrawn on a dark glass stage like the Titration lab: a brushed-metal balance with a glowing display, a polished beaker whose liquid has a surface and a glow, a glass funnel and flask, and a drying oven whose window glows while it is on. On a phone the stations stand two by two so the drawing is large, the run bar folds under a Change the run button, and the four steps shrink to one row, so the bench is on screen at once. The masses, steps, drags and Lab check codes are unchanged.

Version 1.0.4: a drag follows only the pointer that grabbed it, so a second finger cannot trigger a step. Nothing else changes.

Version 1.0.3 a draggable sample dish: drag it onto the glowing station (balance, beaker, funnel or drying oven) to do the next step; the big button still works, and a finger on the dish does not scroll the page.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.0.1 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab for Unit 6, Limiting & Excess Reactants (also AP Chemistry 4.5 Stoichiometry). Students react a weighed amount of copper(II) chloride with a weighed amount of aluminum foil or iron filings, find the limiting reactant and the theoretical yield of copper, then filter, rinse and dry the copper to constant mass for the actual yield and calculate the percent yield. It fills the lab gap next to the Limiting Reactant Visualizer and the Stoichiometry Coach, which never isolate a product.

- 2 Al(s) + 3 CuCl₂(aq) → 2 AlCl₃(aq) + 3 Cu(s) and Fe(s) + CuCl₂(aq) → FeCl₂(aq) + Cu(s).
- In every run one metal is the limiting reactant and the other is in excess, so the two metals show both cases: the copper(II) chloride runs out (the blue-green color is gone, metal is left) or the metal runs out (no metal left, the solution is still blue-green).
- Optional error: Weigh the copper after one short drying. Water still in the copper is weighed as copper, the percent yield comes out over 100%, and students explain why.

Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (SYLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded run generator for both metals and the error, the limiting reactant and yields from the balance readings with their common mistakes, constant mass and the stop check, and the share of the reaction done for the drawing. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-sy:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-sy:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar (metal, the drying error, new run), progress track, bench drawing, balance display, readings table, the procedure, the four choice checks and Copy my data. Answers the Lab check's `zsa-sy:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-sy-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.css` (About this activity, written by `tools/build-about.js`).

The balance drawing and the dry and weigh routine come from the Crucible Oxide Lab (`crucible-oxide-lab`).

## The science

Moles of copper(II) chloride = mass ÷ 134.45 g/mol (anhydrous CuCl₂, so the molar mass matches the equation). Moles of metal = mass ÷ molar mass (Al 26.98, Fe 55.85 g/mol). The copper each can make comes from the coefficients: 1 mol Cu per mol CuCl₂, 3/2 mol Cu per mol Al and 1 mol Cu per mol Fe. The reactant that makes less copper is limiting, and that copper × 63.55 g/mol is the theoretical yield. Actual yield = (paper and copper at constant mass) − (dry filter paper). Percent yield = actual ÷ theoretical × 100%. Every number the lab checks is worked out from the balance readings, as a student would, never from hidden values.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in a fixed order so that the metal and the error never change the masses of a seed:

- Which metal is limiting (a coin flip; the other metal is then in excess).
- For each metal: copper(II) chloride 2.000 to 3.000 g; the metal as a share of what would use up all the copper(II) chloride (0.55 to 0.80 when limiting, 1.30 to 1.80 in excess); a dry filter paper of 0.800 to 1.000 g; the share of the copper that ends up weighed (90.0% to 97.5%); how many dryings it takes (2 or 3), the water left after each earlier drying (0.080 to 0.160 g, then 0.010 to 0.030 g); a balance drift of −0.001, 0 or +0.001 g for each reading after the copper is dry; and, for the error run, the water left after one short drying (15% to 30% of the copper).

The balance reads to 0.001 g; masses are whole milligrams, so there is no rounding drift. Before the copper is dry each reading falls by at least 0.004 g, so two readings can never agree too early. Constant mass (`constantAt`) is the first drying within 0.002 g of the one before it; over 20,000 seeds it is always the drying after the copper is dry. Over 20,000 seeds the percent yield at constant mass is 89.8% to 97.7%, and the error run's is over 100% (about 103% to 127%).

Leftover metal is dissolved with a little hydrochloric acid before filtering, because it would be weighed as copper; copper does not react with it. Many schools use the dihydrate, CuCl₂·2H₂O (170.49 g/mol); "About this model" says so. The model leaves out the little hydrogen aluminum also makes in the solution (the fizzing), so all of the limiting reactant goes into copper.

## What students do

| Part | What students do |
| --- | --- |
| 1. Mix | Weigh the copper(II) chloride in a tared weigh boat, dissolve it in 50 mL of water, weigh the metal, add it and stir. The solution starts blue-green; when the reaction stops, students see red-brown copper and either leftover metal and a colorless (Al) or pale green (Fe) solution, or no metal left and a paler blue-green solution. |
| 2. Limiting reactant | The equation and the four steps, then two choice checks: the limiting reactant (with three common mistakes: the reactant that makes more, the one that is left over, the smaller mass) and the theoretical yield (with the copper from the excess reactant, the molar mass of CuCl₂ in place of Cu, and the mass of the limiting reactant or the molar mass of the metal). After two wrong tries, the work is shown step by step. |
| 3. Recover the copper | Dissolve any leftover metal with hydrochloric acid, weigh a dry filter paper, filter and rinse, then dry and weigh; after each weighing choose Dry and weigh again or Stop: the mass is constant. Stopping with one reading, or with two readings more than 0.002 g apart, says why and keeps going. The error run dries once, briefly. |
| 4. Percent yield | The two formulas, then two choice checks: the percent yield (with the flipped ratio, the paper left in, dividing by the copper the excess could make, and dividing by the mass of the limiting reactant; any mistake within 2 points of another choice is left out) and the reason it is not 100% (copper lost) or over 100% (still wet). Copy my data, Try it with the other metal and Try a new run follow. |

The procedure runs in order. Each metal and the error keep their own progress while the page is open, so switching back and forth loses nothing. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: find the limiting reactant and the theoretical yield (aluminum), evidence in the beaker and the percent yield at constant mass (iron), and over 100% (aluminum with the drying error). Set up the lab switches to the question's metal and error without filling in anything. Finishing all five gives a completion code with the prefix SYLC (registry id 50, for example `SYLC-0378-SG02-2M01-0J03-X`: 4 of 5 right on the first try, question 3 shown, December 3, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The bench drawing is an SVG image whose title says what is on the balance, what is in the beaker and its color, and where the copper and filter paper are. The "What you saw" list, the balance display and the Balance readings table repeat every observation and mass in text, so nothing relies on color or the picture alone.
- The metal is a pair of toggle buttons (`aria-pressed`) and the error a checkbox. The progress track is a list with `aria-current="step"` and "(done)" in words.
- One polite live region announces each action, each reading and each check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". While an action runs, its button stays focused and says "Working. Please wait.".
- A safety note in words: goggles, copper(II) chloride is harmful if swallowed, hydrochloric acid is corrosive.
- With `prefers-reduced-motion`, actions finish at once and nothing moves.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, metal, equation, drying, run number, every balance reading, the dryings that agreed, the molar masses, what students saw, the student's checked limiting reactant, theoretical yield, actual and percent yield and the reason, and a link to open the same run. Nothing calculated is filled in before the student checks it. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the progress and the Lab check answers. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary and the live Spanish lesson Reactivo limitante y en exceso (reactivo limitante, reactivo en exceso, sobrante, rendimiento teórico, real y porcentual, secado hasta masa constante, balanza, tarar, navecilla de pesaje, piseta, papel filtro). New terms (cloruro de cobre(II), limadura de hierro, papel aluminio, embudo, horno de secado, varilla de agitación, verde pálido, secado for one round of drying) are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Limiting & Excess Reactants (Chemistry Unit 6), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`, `?metal=` and `?error=wet`.

## Changelog

- 1.0.0: First version. Aluminum foil or iron filings with copper(II) chloride, one metal limiting and the other in excess in every run, seeded masses, choice checks for the limiting reactant, the theoretical yield, the percent yield and its reason with feedback for each common mistake, drying to constant mass, the optional drying error, Copy my data, the Lab check (SYLC), English and Mexican Spanish.
