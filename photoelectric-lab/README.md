# Photoelectric Effect Lab

Version: 1.1.0

The first thing on the page is a large drawing: a lamp that hangs over a glass vacuum tube, the metal plate and the collector inside it, and an electron counter with lit digits. The light is drawn in its own color, with one wavy ray for each brightness level and longer waves for longer wavelengths (ultraviolet is dashed). There is one electron for each brightness level, and a longer arrow is a faster electron. When the lamp is switched or set, the electrons cross the tube once, slower ones more slowly (not with reduced motion). The readouts, the speed bar and the lamp's controls sit under the drawing, with a spectrum over the wavelength slider. On phones the drawing stays at the top of the screen while the student works with the lamp, and the tables follow the task card. On a phone held sideways the drawing stays beside the controls and the task.

Since version 1.0.4 the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.3: a second finger can no longer move or end a drag another finger started.

Version 1.0.2 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.0.1 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Chemistry virtual lab for Unit 2 (Quantum), Photoelectric Effect, also listed under Physics Unit 9 (The Photoelectric Effect) and AP Chemistry 3.12 (Properties of Photons). A lamp of any wavelength (200 to 700 nm) and brightness (1 to 5) shines on a metal plate in a vacuum phototube. An electron counter shows how many electrons leave each second and a speed bar shows how fast. Students see that color (frequency), not brightness, decides whether electrons come out, find the threshold frequency of an unknown metal, identify it from a table and work out the kinetic energy of its electrons with KE = h(ν − ν₀). Master To Do row 76 (photoelectric effect simulation for Chemistry Unit 2).

- Bright red light frees no electrons from potassium; dim violet light does. Brightness changes the number of electrons, never their speed. Bright light past the threshold frees none at all.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (PELC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM: the metals and their threshold wavelengths, what the phototube shows for a wavelength and brightness, the worked answers with their common mistakes (3 significant figures, each step from the rounded step before), the seeded run generator and number formats (scientific notation with real superscripts). No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-pe:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-pe:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, bench drawing (lamp, beam, phototube, electrons, counter), the readouts and speed bar, the lamp controls, the trial and threshold frequency tables, the four parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-pe:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-pe-` (from the Gas Discharge Tube Lab). |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, word banks, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

- Constants: c = 2.998 × 10⁸ m/s and h = 6.626 × 10⁻³⁴ J·s, as on the lesson page.
- Threshold wavelengths, λ₀ = hc ÷ φ = 1239.84 eV·nm ÷ φ, from the work functions of the polycrystalline metals in the CRC Handbook of Chemistry and Physics, rounded to the nearest nanometer:

| Metal | Work function | λ₀ | ν₀ (table) |
| --- | --- | --- | --- |
| Cesium (Cs) | 2.14 eV | 579 nm | 5.18 × 10¹⁴ s⁻¹ |
| Potassium (K) | 2.29 eV | 541 nm | 5.54 × 10¹⁴ s⁻¹ |
| Sodium (Na) | 2.36 eV | 525 nm | 5.71 × 10¹⁴ s⁻¹ |
| Barium (Ba) | 2.52 eV | 492 nm | 6.09 × 10¹⁴ s⁻¹ |
| Calcium (Ca) | 2.87 eV | 432 nm | 6.94 × 10¹⁴ s⁻¹ |
| Magnesium (Mg) | 3.66 eV | 339 nm | 8.84 × 10¹⁴ s⁻¹ |
| Zinc (Zn) | 4.33 eV | 286 nm | 1.05 × 10¹⁵ s⁻¹ |

- Measured work functions vary with the surface by a few tenths of an eV; the lab uses one value for each metal so the table and the bench always agree.
- Light frees electrons when λ ≤ λ₀ (ν ≥ ν₀). Electrons per second = 200 × brightness. Kinetic energy = h(c ÷ λ − c ÷ λ₀) from the exact values; the speed bar fills at 6.5 × 10⁻¹⁹ J and is named very low (below 0.5 × 10⁻¹⁹ J), low (below 1.5 × 10⁻¹⁹ J), medium (below 3 × 10⁻¹⁹ J) or high.
- Worked answers follow the lesson: nm to m, ν = c ÷ λ, E = hν and KE = h(ν − ν₀), each to 3 significant figures from the rounded step before.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order:

1. Metal X: cesium, sodium, barium or calcium (potassium is the known metal in part 1; magnesium and zinc are in the table only, because their thresholds are in the ultraviolet where few lamps reach).
2. The part 3 wavelength: a multiple of 10 nm from 300 nm up to λ₀ where ν < 1.00 × 10¹⁵ s⁻¹, ν − ν₀ ≥ 1.00 × 10¹⁴ s⁻¹, and h(ν − ν₀) and hν − hν₀ (each rounded first) give the same 3-figure answer, so either method is marked right.
3. The long wavelength: a multiple of 10 nm, 30 to 120 nm past λ₀, never past 700 nm.

## What students do

| Part | What students do |
| --- | --- |
| 1. Brightness and color | Shine bright red (650 nm), dim violet (400 nm, brightness 1) and bright violet (400 nm, brightness 5) light on potassium, or any other setting, and record the trials (up to 12). Three trials, at least one with electrons and one without, unlock two questions: why red light frees none (mistakes: brighter, waiting, wavelength backwards) and what a brighter lamp changes (mistakes: faster, both, nothing). |
| 2. Find the threshold | Find the longest wavelength that frees electrons from Metal X to 1 nm and record it (too long, or not the edge, gets feedback). Change λ₀ to meters (mistakes: 10⁻⁹ kept, exponent the wrong way, × 10⁹), work out ν₀ = c ÷ λ (mistakes: λ ÷ c, c × λ, λ in nanometers) and pick Metal X from the seven metals in the table. |
| 3. Electron energy | For the run's wavelength: meters, frequency and the photon energy hν (mistakes: h ÷ ν, h × λ, from nanometers), then KE = h(ν − ν₀) (mistakes: hν alone, h(ν + ν₀), h(ν₀ − ν)); step 4 waits for ν₀ from part 2. Then bright light at the long wavelength (mistakes: a few electrons, after a while, negative energy). |
| 4. Explain it | A claim, evidence and reasoning builder for "Why doesn't bright light at the long wavelength free electrons from Metal X?", then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. The lamp turns off when the part changes. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: a brighter lamp, the threshold frequency of Metal X, which metal Metal X is, the kinetic energy of an electron and bright light past the threshold. Set up the lab brings back run 2026 and opens the question's part with the lamp off, without filling in anything. Finishing all five gives a completion code with the prefix PELC (registry id 59, for example `PELC-02R2-SG02-2N81-0V0W-J`: 4 of 5 right on the first try, question 4 shown, December 8, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The bench drawing is an SVG image whose title says which plate is in the tube, the lamp's wavelength, color and brightness, and whether electrons come out and how many and how fast. The readouts under it give the same in text, and the slider's `aria-valuetext` reads the lamp.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Brightness buttons use `aria-pressed`.
- One polite live region announces each change, trial and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color: every color is named, ultraviolet is named and drawn dashed, and the speed bar repeats the speed in words.
- Safety in words: a real ultraviolet lamp can burn eyes and skin.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, each potassium trial, the threshold wavelength and frequency of Metal X, the metal, the kinetic energy steps, the long wavelength result, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the trials and the Lab check answers. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary and the live Spanish lesson Efecto fotoeléctrico (efecto fotoeléctrico, fotón, frecuencia umbral, energía cinética, longitud de onda, ultravioleta); the lab's new terms (frecuencia umbral, longitud de onda umbral, función de trabajo, tubo fotoeléctrico, tubo al vacío, contador de electrones, placa de metal, brillo) were added to the Style Kit glossary and are in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Photoelectric Effect, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. Brightness and color on potassium, the threshold of a seeded Metal X, its identity, the kinetic energy of its electrons, bright light past the threshold, the claim, evidence and reasoning builder, Copy my data, the Lab check (PELC); English and Mexican Spanish.
