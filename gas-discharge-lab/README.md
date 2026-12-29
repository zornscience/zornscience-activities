# Gas Discharge Tube Lab

Version: 1.0.4

On phones the tube, spectroscope and power button share the task card. The same reference tables follow the task.

Version 1.0.3: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.2: a second finger can no longer move or end a drag another finger started.

Version 1.0.1 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab for Unit 2, Emission Spectra. A high-voltage power supply makes the gas in a sealed discharge tube glow, and a spectroscope spreads the glow into its line spectrum on a scale from 400 to 700 nm. Students build a reference table from five known gases, identify two unknown tubes from their lines, find the energy of one photon of a line and explain how the lines identify a gas.

- Part 1, Known gases: hydrogen, helium, neon, mercury and sodium. Each gas's glow and lines go into the reference table. A check on helium's 588 nm and sodium's 589 nm lines ends the part: the whole pattern tells two gases apart.
- Part 2, Identify the unknowns: move the marker along the scale (or jump with Previous line and Next line), record every bright line of Unknown A (one gas) and Unknown B (two gases), then name the gases. One missing line rules a gas out.
- Part 3, Energy of a line: the brightest line of Unknown A in meters, its frequency (c = λν) and the energy of one photon (E = hν), one step at a time, then which of hydrogen's lines comes from the biggest drop to n = 2.
- Part 4, Explain it: a claim, evidence and reasoning builder (word banks) for Unknown B, checked sentence by sentence.

The parts can be opened in any order. Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (GDLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the five gases and their lines, the seeded unknown tubes, the marker, identifying a tube, and the light equations to 3 significant figures with the common mistakes. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-gd:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-gd:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the four-part track, the tube and power supply drawing, the spectroscope view and marker, the reference table, the identification checks, the energy steps, hydrogen's drops, the builder and Copy my data. Answers the Lab check's `zsa-gd:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-gd-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (word banks, Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

The lines are the brightest visible lines of each gas, rounded to the nearest nanometer, and match the lesson Emission Spectra:

| Gas | Glow | Lines (nm) |
| --- | --- | --- |
| Hydrogen | pink-purple | 410, 434, 486, 656 |
| Helium | pale pinkish orange | 447, 471, 492, 502, 588, 668 |
| Neon | bright red-orange | 540, 585, 594, 607, 614, 633, 640, 651, 693 (nine strong lines at least 5 nm apart, from the NIST Handbook of Basic Atomic Spectroscopic Data) |
| Mercury | pale blue-violet | 405, 436, 546, 577, 579 |
| Sodium | yellow-orange | 589 (drawn as a close pair, read as one line) |

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws Unknown A (one of the five gases), then Unknown B (two of the other four), so knowing A does not give B away. All 30 combinations occur. Two gases in a tube can have lines 1 nm apart (helium 588 and sodium 589); both are kept, and the marker reads the nearer one.

The light equations follow the lesson: c = λν and E = hν with c = 2.998 × 10⁸ m/s and h = 6.626 × 10⁻³⁴ J·s. Each step uses the rounded result of the step before, as in the lesson's worked examples, and every answer has 3 significant figures (for 656 nm: 6.56 × 10⁻⁷ m, 4.57 × 10¹⁴ s⁻¹ and 3.03 × 10⁻¹⁹ J). The wrong choices are the common mistakes: keeping 10⁻⁹ after moving the decimal, moving the exponent the wrong way, λ ÷ c or c × λ for the frequency, h ÷ ν or h × λ for the energy, and working in nanometers. Hydrogen's lines are the drops to n = 2 (656 nm from n = 3 up to 410 nm from n = 6).

## What students do

| Part | What students do |
| --- | --- |
| 1. Known gases | Choose a gas and turn on the power supply. The tube glows, the spectroscope view shows the lines, and the glow and lines go into the reference table. A safety note says only the teacher changes the tubes and turns the power supply on. After all five, one check: how to tell helium's 588 nm line from sodium's 589 nm line. |
| 2. Identify the unknowns | Choose Unknown A or B and turn on the power supply. Move the marker (a slider, or Previous line and Next line) and press Record this line on each bright line. Unknown A is named with radio buttons, Unknown B with two toggle buttons. A check before every line is recorded says how many are recorded so far; a wrong gas gets one of its lines that the tube does not have. |
| 3. Energy of a line | Three steps for the brightest line of Unknown A (meters, frequency, energy), each wrong choice a common mistake, then which hydrogen line carries the most energy per photon, with hydrogen's drops, spectrum and table on the bench. |
| 4. Explain it | Claim (the two gases in Unknown B), evidence (the number of lines, and that none of the gases' lines is missing) and reasoning (energy levels, the energy gap and the set of wavelengths). Check marks each sentence and names the first wrong blank in the reasoning. Evidence can be checked only once every line of Unknown B is recorded. Copy my data and Try a new run follow. |

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: why neon glows red-orange, Unknown A, Unknown B, the energy of a photon of Unknown A's brightest line and the biggest drop in hydrogen. Set up the lab opens the question's part, gas or tube with the power off, without recording a line or filling in anything. Finishing all five gives a completion code with the prefix GDLC (registry id 52, for example `GDLC-0378-SG02-2M01-0M0F-M`: 4 of 5 right on the first try, question 3 shown, December 3, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The tube drawing, the spectroscope view and hydrogen's drops are SVG images with a title in words: the tube, whether it glows, the number of lines and, in Part 1, their wavelengths. The marker readout, the observation box and the reference table repeat every line.
- The marker is a native range input from 400 to 700 nm whose value text names the line under it. Previous line and Next line jump the marker from line to line, so no line needs fine dragging.
- Gas and tube choices are toggle buttons (`aria-pressed`); the four parts are buttons with `aria-current="step"` and "(done)" in words.
- One polite live region announces each recorded line, each part and each check. Feedback is also text with a check mark or a circle arrow and a hidden "Correct." or "Not yet.".
- 44 px targets and no sideways scrolling at 360 px; the tables scroll inside their own regions. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, each known gas's glow and lines, the lines recorded and the gases named for each unknown, the energy steps, the student's checked claim, evidence and reasoning, and a link to open the same run. A row is filled in only after its check is right. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the recorded lines, the answers and the Lab check. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary and the live Spanish lesson Espectros de emisión (tubo de descarga, espectroscopio, espectro de líneas, línea brillante, longitud de onda, frecuencia, fotón, constante de Planck, nivel de energía, banco de palabras, afirmación, evidencia y razonamiento, número de ensayo). New terms (fuente de alimentación, marcador, soporte, registrar una línea, Desconocido A and B, the line color words) are in `SPANISH_TERMS.md` with their sources and in the Style Kit glossary (v1.88). Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Emission Spectra, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. Five known gases, two seeded unknown tubes with a marker and recorded lines, the energy of a line in three steps, hydrogen's drops, a claim, evidence and reasoning builder, Copy my data, the Lab check (GDLC), English and Mexican Spanish.
