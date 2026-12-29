# Water Potential and Transpiration Lab

Version: 1.0.1

The bag balances, selected mass and soak controls stay together on phones. The soak button keeps keyboard focus while unavailable, and Tab reaches the mass table.

AP® Biology virtual lab for Unit 2 (Cell Structure and Function), 2.7 Tonicity and Osmoregulation, also listed under 2.5 Membrane Transport, 2.4 Membrane Permeability and the Biology lesson Passive Transport. Four animated benches. Four bags of dialysis tubing hold distilled water, sucrose or NaCl and soak for 30 minutes in beakers of other solutions on balances; students find solute potentials with ΨS = −iCRT and explain which way water moved, including a bag of NaCl that gains water from a beaker of sucrose with a higher molarity and a bag with no net change because its NaCl makes as many particles as the sucrose outside. Red onion epidermis on seven NaCl slides is counted under the microscope; the concentration at which half of the cells have plasmolyzed gives the cells' ΨS and, in distilled water, their turgor pressure. A potometer times a leafy shoot in room air, with a fan, a lamp, a clear plastic bag, and petroleum jelly on the lower or upper leaf surfaces, and students find the rate of transpiration per leaf area and explain each change. Nail polish peels of both leaf surfaces give the stomatal density. A claim, evidence and reasoning builder explains why the fan raised the rate, beside a figure of the water potentials from soil to air. Master To Do row 245, candidate 2 (water potential and transpiration lab).

- The scenes are animated SVG drawings: a 30-minute clock runs while the bags swell or shrink and the balances change, and a close-up shows water molecules crossing the tubing among sucrose molecules and Na⁺ and Cl⁻ ions; a count line sweeps the onion cells and rings each plasmolyzed one; the potometer's bubble moves along the pipette while vapor rises from the leaves and the fan turns; a count line sweeps the leaf peel and rings each stoma. Every value is also in the readouts and the tables, and with reduced motion the scenes are drawn still and each soak, count or run ends at once.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (WPLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 21, 2026 before building. PhET has no water potential, plasmolysis or transpiration simulation, and ChemCollective has no biology labs. The site's Osmosis: Potato Cores lab (grade 9) finds an isotonic point from mass change, and the Osmosis Equilibrium lab shows dynamic equilibrium; neither has ΨS = −iCRT, ionization, plasmolysis, turgor pressure, transpiration or stomata. Free potometer and stomata pages are diagrams or worksheets without data to collect. The build passes on three conditions: AP® Biology tasks (ΨS = −iCRT with i and kelvin, water moving toward the lower Ψ even against molarity, ΨP from Ψ = ΨP + ΨS, a rate per leaf area and the environmental factors of transpiration, stomatal density, and an explanation from the water potential gradient), data students collect themselves in the spirit of the AP® Biology investigations on osmosis and transpiration, and a completion code paired with lessons 2.7, 2.5, 2.4 and Passive Transport.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: ΨS = −iCRT, the four bags (their contents, the change in mass in proportion to the difference in Ψ across the tubing, with weighing scatter), 50 onion cells per slide with seeded sap concentrations, the potometer readings for each condition, the stomata of each peel, the steps worked out with their common mistakes and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-wp:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-wp:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the four animated scenes, the controls, the tables, the bar chart of mass change, the plasmolysis graph with its 50% line, the water against time graph, the path of water figure, the five parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-wp:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-wp-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- Ψ = ΨP + ΨS in bars. ΨS = −iCRT with i = 1 for sucrose and 2 for NaCl, C in mol/L, R = 0.0831 L·bar/(mol·K) and T in kelvin (°C + 273). Pure water in an open beaker has Ψ = 0, and water moves from higher Ψ to lower Ψ. Room temperature is 20, 22 or 25 °C (seeded).
- Bags bench: a base concentration c of 0.10 to 0.20 M (seeded, in steps of 0.02). Bag A holds distilled water in 3c sucrose (loses water). Bag B holds 2c sucrose in distilled water (gains water). Bag C holds c NaCl in 2c sucrose: the same particle concentration, so the same Ψ and no net change. Bag D holds c NaCl in 1.5c sucrose: the beaker has the higher molarity, but the bag has more particles and the lower Ψ, so it gains water. The bags are loose and the beakers open, so ΨP = 0. Each bag starts at 15.0 to 20.0 g and changes by 0.12 g for each bar of difference in Ψ over 30 minutes, ± 0.02 g of scatter.
- Cells bench: slides of 0, 0.05, 0.10, 0.15, 0.20, 0.25 and 0.30 M NaCl, 50 cells each. Each cell's sap concentration is drawn around the onion's seeded mean (0.11 to 0.17 M, as NaCl, with a spread of 0.03 M), and a cell plasmolyzes when its sap is weaker than the slide. A set is redrawn until the share plasmolyzed never falls as the salt rises, the 0 M slide has none, no slide is at exactly 50%, the 0.30 M slide has more than half, and the 50% point (interpolated between the two slides around it) is within 0.015 M of the mean. At the 50% point the solution's Ψ equals the cells' ΨS (ΨP = 0); in distilled water the cells reach Ψ = 0, so ΨP = −ΨS.
- Potometer bench: the shoot's water uptake is taken as its transpiration. The room air rate is 0.90 to 1.20 mL/(min·m²) (seeded), the leaf area is 80 to 110 squares of 1 cm², and each condition multiplies the rate by a seeded factor: fan 1.8 to 2.4, lamp 1.4 to 1.7, plastic bag 0.30 to 0.45, petroleum jelly on the lower surfaces 0.15 to 0.25 and on the upper surfaces 0.85 to 0.95. The pipette holds 1.0 mL and is read to 0.01 mL every 3 minutes for 30 minutes, with a small reading error.
- Peel bench: the field of view at 40× is a circle 0.45 mm across, 0.16 mm². The lower surface has 180 to 280 stomata per mm² and the upper surface 20 to 50 (seeded), placed at random without overlapping; the count is the density × 0.16, rounded.
- The path of water figure uses typical values: soil −3, root −6, stem −8, leaf −12 and air at 50% humidity about −950 bars.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: the temperature, c, the onion's mean sap, the room air rate, the five condition factors, the leaf area and the two stomatal densities. The bags, the cells, each potometer condition and each peel use their own streams.

## What students do

| Part | What students do |
| --- | --- |
| 1. Bags | ΨS of Bag A's beaker (mistakes: T in °C, no minus sign, i = 2 for sucrose) and inside Bag D (mistakes: T in °C, no minus sign, i = 1 for NaCl). Soak the bags. Which way water moved in Bag D and why (into the bag; mistakes: out because of the higher molarity, neither way, out from lower to higher Ψ). Why Bag C hardly changed (the same Ψ on both sides; mistakes: water cannot cross, the solutes react, too little time). |
| 2. Cells | Count all seven slides. The 50% point by interpolation (mistakes: the slide below, the slide above, half the concentration). The cells' ΨS = −2·C·RT (mistakes: T in °C, no minus sign, i = 1). ΨP in distilled water = −ΨS (mistakes: 0, negative, twice). |
| 3. Transpiration | Run room air. The rate per leaf area, mL ÷ min ÷ m² (mistakes: no ÷ time, no ÷ area, hours). Run the fan, the lamp and the plastic bag: which raised the rate most and why (the fan carries away humid air), why the bag lowered it (humid air, a smaller gradient). Run petroleum jelly on each surface: most water leaves through the lower surface. |
| 4. Stomata | Count the lower surface: density = count ÷ 0.16 mm² (mistakes: × 0.16, ÷ the diameter, the raw count). Count the upper surface: its density. Why most stomata are on the lower surface (shaded and cooler, so less water is lost). |
| 5. Explain it | A claim, evidence and reasoning builder for "How does a fan change the rate of transpiration, and why?" beside the path of water figure, then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: ΨS of Bag D's beaker, Ψ of the 0.25 M NaCl slide, the rate per leaf area with the fan, how many times as many stomata per mm² the lower surface has as the upper, and why the lamp raised the rate. Set up the lab brings back run 2026, opens the question's part and chooses the bag, the slide, the condition or the surface, without soaking, counting, running or filling in anything. Finishing all five gives a completion code with the prefix WPLC (registry id 66, for example `WPLC-02R2-SG02-2RG1-120J-K`: 4 of 5 right on the first try, Show me used once, December 21, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title gives the bags with their contents and masses, the slide and its count, the condition and the water taken up, or the surface and its count. The readouts under it give the same in text, and the bags' solutions are listed in words under the scene.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Bag, slide, condition and surface buttons use `aria-pressed`.
- One polite live region announces each change, soak, count, run and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color alone: every solution is named in words, plasmolyzed cells are ringed with a dashed line and shown with the membrane pulled away from the wall, each condition's line on the graph has its own dash pattern and legend, and with `prefers-reduced-motion` the scenes are still and each soak, count or run ends at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, room temperature, each bag's contents and masses, each counted slide, the 50% point and the cells' ΨS once they are checked, each condition's water uptake (with its rate once step 1 of part 3 is right), each counted surface (with its density once checked), the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the results and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lesson 2.7 of AP® Biology (potencial hídrico, potencial osmótico for ΨS, potencial de presión, bares, turgente, plasmólisis, transpiración, estomas), campo visual as in the Virtual Microscope lab, and células guardianas as in the Style Kit glossary. The new terms (tubo de diálisis, potómetro, vaselina, esmalte de uñas transparente, impresión, densidad estomática, cebolla morada, envés, haz, área foliar, savia celular) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 2.7 Tonicity and Osmoregulation, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. Dialysis bags with ΨS = −iCRT, onion cell plasmolysis with the cells' ΨS and turgor pressure, the potometer with six conditions, stomatal density on both leaf surfaces, the claim, evidence and reasoning builder with the path of water, Copy my data, the Lab check (WPLC); English and Mexican Spanish.
