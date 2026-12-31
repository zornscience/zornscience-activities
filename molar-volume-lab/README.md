# Molar Volume of Hydrogen Lab

Version: 1.1.0

The first thing on the page is a large drawing of the bench. It shows the supplies or the analytical balance, a beaker with a thermometer, the gas measuring tube, the acid and a digital barometer. When the tube is turned over, the picture moves in on the beaker and the tube, with a large close-up of the gas and the curved water surface, and a dashed line once the levels match. The reason for each step follows its button. On phones the drawing, the last reading and the button are on the screen together. On a phone held sideways the drawing stays beside the task.

Version 1.0.7: the action button keeps white text on its dark background while a step runs, so students can read it.

The drawing and Last reading sit above each action. The last pressure reading stays with the calculation heading. The Data table follows the task. This applies up to 600 px wide and on short screens up to 979 px wide and 500 px high. Try a new run returns to the drawing and first action on phones. Larger layouts keep their existing arrangement.

Version 1.0.5: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.4: a second finger can no longer move or end a drag another finger started.

Version 1.0.3 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab for Unit 6 (Stoichiometry), 1-Step Conversions, also listed under AP Chemistry 3.4 Ideal Gas Law. Students react a weighed piece of magnesium ribbon with hydrochloric acid in a gas measuring tube turned upside down in water, read the volume of hydrogen collected, the water temperature, the barometer and the water vapor pressure, then correct the gas to STP and compare its molar volume with 22.4 L/mol. Master To Do row 39 (lab gap: the guide's learning event for molar volume).

- Normal run: the tube is filled to the very top. The molar volume comes out 22.0 to 22.9 L/mol, within about 2% of 22.4 L/mol.
- Optional error: Leave an air bubble in the tube. The water stops a little short of the top, 2.0 to 3.5 mL of air stays in the tube and is read as hydrogen, and the molar volume comes out high (23.0 to 25.4 L/mol). Students choose why and explain it in their own words on the worksheet.

On-level Chemistry has no gas laws unit, so the correction to STP is scaffolded: the page gives each formula in words, and every calculation is a choice check. Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (MVLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded run generator, the water vapor pressure table, the calculation from the readings and its common mistakes, percent error and number formats. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-mv:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-mv:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar (air bubble error, new run), progress track, bench drawing with the tube close-up, the last reading display, the Data table, the procedure, the calculation checks and Copy my data. Answers the Lab check's `zsa-mv:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-mv-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

The analytical balance drawing comes from the Crucible Oxide Lab (`crucible-oxide-lab`). Here it is drawn by `lab.js` so the labels and the scene description can switch language in place.

## The science

Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g). One mole of magnesium makes one mole of hydrogen. The hydrogen collects at the top of the tube, mixed with water vapor. Once the water levels inside and outside the tube are lined up, the gas is at the pressure of the room, so:

- moles of hydrogen = mass of magnesium ÷ 24.31 g/mol
- pressure of the dry hydrogen = barometric pressure − water vapor pressure (Dalton's law)
- volume at STP = volume collected × (pressure of the hydrogen ÷ 760 mmHg) × (273 K ÷ temperature in K)
- molar volume = volume at STP in liters ÷ moles of hydrogen, and percent error = |molar volume − 22.4| ÷ 22.4 × 100

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in a fixed order so that the error never changes the mass, temperature or barometer of a seed:

- Magnesium: 0.0300 to 0.0420 g (the analytical balance reads to 0.0001 g).
- Water temperature: 19 to 25 °C, whole degrees. Water vapor pressure comes from the table on the page (19 °C 16.5 mmHg to 25 °C 23.8 mmHg).
- Barometer: 735 to 758 mmHg, whole numbers.
- A small error of −1.5% to +1.5% on the volume (the gas not quite at the water temperature, a reading between the marks, a little hydrogen dissolving).
- For the error run, the air bubble: 2.0 to 3.5 mL.

The true volume is worked out with the ideal gas molar volume (22.414 L/mol at 273.15 K), then the small error is applied and the volume is read to 0.1 mL. Students use 273 K and 24.31 g/mol, as in the lessons. Over 20,000 seeds the volume read is 30.1 to 45.4 mL, and up to 48.7 mL with the air bubble (the tube holds 50 mL), the molar volume as shown 22.0 to 22.9 L/mol, and the error run 23.0 to 25.4 L/mol. Each step is carried forward as the page shows it (moles to three significant figures, pressure and volume at STP to 0.1), so the molar volume and its choices are exactly what a student gets from the values on the screen. For every seed the right answer and the three common mistakes in each check are four different numbers as shown.

## What students do

| Part | What students do |
| --- | --- |
| 1. Prepare | Sand a short piece of magnesium ribbon, weigh it, wrap it in a copper wire cage hooked to the stopper, add 10 mL of 6 M HCl to the tube and fill it to the very top with water (or stop short of the top in the error run). |
| 2. Collect the hydrogen | Put in the stopper, turn the tube upside down in a beaker of water and clamp it; watch the magnesium react (the gas fills the tube a little at a time); wait 5 minutes and tap the tube; line up the water levels inside and outside the tube; read the volume of gas. A close-up of the tube shows the marks every 0.1 mL and the meniscus. |
| 3. Read the conditions | Read the water temperature and the barometer, and look up the water vapor pressure in the table on the page. Every reading goes into the Data table. |
| 4. Find the molar volume | The four formulas in words, then four choice checks: moles of hydrogen (mistakes: dividing by 2.02 g/mol for H₂, multiplying by the molar mass, doubling for the 2 in 2 HCl), pressure of the dry hydrogen (the barometer alone, adding the vapor, starting from 760 mmHg), volume at STP (no vapor correction, °C instead of K, the temperature ratio upside down) and molar volume (the room volume, milliliters, moles ÷ liters). After two wrong tries at a check, the work is shown step by step. The error run adds a check on why the molar volume is high. Then the percent error, Copy my data and Try a new run. |

The procedure runs in order. The normal run and the error run each keep their own progress while the page is open, so switching back and forth loses nothing. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: moles of hydrogen, the pressure of the dry hydrogen, the volume at STP, the molar volume (all normal run) and the air bubble (error run). Set up the lab turns the error on or off without filling in anything. Finishing all five gives a completion code with the prefix MVLC (registry id 51, for example `MVLC-0378-SG02-2M01-0K0H-7`: 4 of 5 right on the first try, question 3 shown, December 3, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The bench drawing is an SVG image whose title says where the tube is, how much gas is in it, whether the magnesium is fizzing and whether the water levels match. The balance, thermometer, barometer and close-up are hidden from screen readers; the Last reading display and the Data table give every reading in text.
- The error is a checkbox. The progress track is a list with `aria-current="step"` and "(done)" in words.
- One polite live region announces each action, each reading and each check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". While an action runs, its button stays focused and says "Working. Please wait.".
- Safety in words: 6 M hydrochloric acid is corrosive, wear goggles.
- With `prefers-reduced-motion`, actions finish at once and the bubbles do not move.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, the air bubble, run number, every reading, the student's checked moles, pressure, volume at STP, molar volume and percent error (and why it is high in the error run), and a link to open the same run. Nothing calculated is filled in before the student checks it. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the progress and the Lab check answers. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary (volumen molar, TPE, presión de vapor, ley de Dalton, error porcentual, valor aceptado, cinta de magnesio, soporte universal, menisco, vaso de precipitados); the lab's new terms (tubo graduado, espiral de alambre de cobre, tapón con un orificio, recolectado sobre agua, presión barométrica, barómetro, hidrógeno seco, igualar los niveles del agua, burbuja de aire) were added to the Style Kit glossary and are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 1-Step Conversions, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=` and `?error=bubble`.

## Changelog

- 1.0.2: In Spanish, percent error is now error porcentual, the same words as the Spanish lesson (it said porcentaje de error).
- 1.0.1: In the error run with the air bubble, the calculation step says the pressure and molar volume are apparent values (the steps treat all the dry gas as hydrogen), and Copy my data labels the pressure as the dry gas assumed to be all hydrogen. English and Mexican Spanish.
- 1.0.0: First version. Seeded magnesium mass, temperature, barometer and volume; the tube close-up; four calculation checks with feedback for each common mistake; the optional air bubble error; percent error; Copy my data; the Lab check (MVLC); English and Mexican Spanish.
