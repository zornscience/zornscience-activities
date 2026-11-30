# Molar Mass Trap Lab check: questions and build brief

For Claude Code. Written Nov 30, 2026. The lab is `molar-mass-trap-lab/` (The Molar Mass Trap Lab, version 1.2.2 before the check, 1.3.0 with it, activity slug `molar-mass-trap-lab`). Build the same Lab check the Calorimetry lab has (`calorimetry-lab/data.js`, `calorimetry-lab/labcheck.js`, `shared/zsa-labcheck.js`): 5 multiple-choice questions with short feedback on each wrong choice, retry, Show me, and a completion code.

There are no printed student sheets for this lab check: no `chem-molar-mass-trap-lab-check.pdf` or key exists, and none is needed for the build. The questions below and the Verified readouts table are the reference. Students already record their data, predictions and debrief on the printed lab worksheet; the Lab check does not replace it.

The lab is at a high school Chemistry level (Chemistry and Honors Chemistry Unit 4, intermolecular forces). The check covers the lab's three tests and its main idea, the trap in its name: the lightest molecule, water, wins several tests, so molar mass alone does not predict cohesion, viscosity or mixing. The questions use the lab's own controls, readouts and words: Add a drop, Settling time, the ruler, Read edges, the upright ruler in the eye-level view, Tilt tube, Turn upright, Stopwatch, Dispense liquid, Add stopper, Gently invert, Advance to 60 s and Read layers. Nothing is typed into a field: every answer is a reading the lab shows.

**Determinism.** Nothing in this lab is random. The puddle sizes, fall times and layer results are fixed in `model.js` (`wax.diameterMm`, `shot.travelMs`, `mixing.oneLayerPairs`, `mixing.densityGmL`, `mixing.portionMl`). The only inputs are the station, the selected liquid or tube, the ruler's zero (it starts at `ruler.startMm`, 14 mm left of center) and what the student adds. The setup fixes all of them by starting every station fresh.

**The lab's own answers.** The lab asks its questions on the printed worksheet (predictions and debrief), not on screen, and has no unknowns. The trap itself is stated on the intro screen ("If molar mass were all that mattered, water would lose every test"), and the molar masses, formulas and Lewis structures are on the intro cards. No question text or wrong-choice feedback below states a result the student has not read from the lab: feedback says how to read the readout or names the mistake (for example, that molar mass alone does not decide the fall time) without saying which liquid wins. The IMF reasoning (hydrogen bonds, London dispersion forces, nonpolar chains, like dissolves like, density) is only in the explanations, which show after a right answer or Show me.

## Registry entry (shared/zsa-codes.js)

- Prefix `MMLC` (Molar Mass plus LC). `MLC` is the Metals lab check, so the plain initial plus LC is taken. `MMLC` is not in use on main or on any branch, is not reserved by another brief in `claude/` (checked every `Prefix` line), does not start another prefix and no prefix starts it (`M`, `MM` and `MML` are not prefixes; `MLC` does not start `MMLC`).
- Registry id **42**, an extended id (see `claude/lab-check-code-format-brief.md`; add the row `| 42 | MMLC | Molar Mass Trap Lab | built |` to its id table). Codes are two characters longer than ids under 32: `MMLC-` plus 17 characters, payload length 15.
- Entry, after id 41:

```js
// The Molar Mass Trap prefix is MMLC because MLC is the Metals lab check.
{id:42, prefix:"MMLC", slug:"molar-mass-trap-lab", setting:"Lab check", name:"Molar Mass Trap Lab", maxItems:5,
  stats:[["diameter", "Water on wax paper"], ["spread", "Mineral oil on wax paper"], ["race", "The steel shot race"],
    ["mix", "Water and glycerin"], ["layers", "Water and 1-octanol"]],
  totals:[["diameter"], ["spread"], ["race"], ["mix"], ["layers"]], items:[0, 1, 2, 3, 4]}
```

- In `tests/unit/codes.test.js`: add `MMLC: 15` to `LENGTH`, `[42, "MMLC", "molar-mass-trap-lab"]` to the pinned ids, and change the made-up extended ids `[32, 33, 42, 63, 64, 500, 1055]` to `[63, 64, 500, 900, 901, 1055]` (42 is now registered).
- Bump `zsa-version` from 1.2.2 to 1.3.0 in `molar-mass-trap-lab/index.html`, every `?v=`, and the `Version:` lines of `README.md` and `TESTING.md`. Add `../shared/zsa-labcheck.css` after `lab.css`, and `../shared/zsa-codes.js`, `../shared/zsa-labcheck.js` and `labcheck.js` after `lab.js`.

## Mount and event names (id clash check)

- The lab root is `main.zsa-mmt` (`[data-zsa-activity="molar-mass-trap-lab"]`). The lab's CSS classes all start `zsa-mmt-`, but no element id does. Its own events are `zsa:molar-mass-copy`, `zsa:molar-mass-model`, `zsa:molar-mass-shot` and `zsa:molar-mass-mixing`.
- Mount: `<div class="labcheck-mount" id="zsa-mmt-check"></div>` right after `#workspace` and before `<details class="zsa-mmt-model">` (About this simulation). No id or class `zsa-mmt-check` exists in the lab, its CSS or the repo.
- Setup event: `zsa-mmt:request-lab`. Language event: `zsa-mmt:language`. Neither name is used anywhere in the repo.
- Data: `data.js` answers `zsa:request-data` with `{check}` (the lab did not use that event) and exports `{copy, check}` in Node (no test or tool required the old `copy` export).
- Do not reuse the lab's ids: `dispense`, `read-edges`, `edge-reading`, `ruler-position`, `settle-clock`, `shot-operate`, `shot-time`, `shot-stopwatch`, `shot-tubes`, `mix-liquid`, `mix-action`, `mix-read`, `mix-advance`, `mix-observation`, `mix-recipe`, `mix-elapsed`, `intro`, `intro-start`, `workspace`, `restart`, `instructions`, `share` and the rest in `index.html`.

## What to add to the lab: one setup event and a language event

`state`, `drag`, `showIntro`, `mixingStation` and `shotStation` are inside the `lab.js` closure. Add before the final `renderLabels(); renderBench();`:

```js
// s = {station: "wax" | "shot" | "mixing", liquid: "W" | "G" | "O" | "M" (wax and shot), tube: 1 to 5 (mixing)}
function labSetup(s) {
  state = model.createState();   // all three stations fresh, as Start fresh does: no drops, ruler zero at its start, shots at the bottom, empty tubes
  drag = null;
  mixingStation.reset();
  state.station = s.station;
  if (s.station === "wax") state.wax.liquid = s.liquid;
  if (s.station === "shot") state.shot.liquid = s.liquid;
  if (s.station === "mixing") state.mixing.tube = s.tube;
  for (const id of ["instructions", "share", "restart"]) if ($(id).open) $(id).close();
  showIntro(false);              // opens the bench; focus stays on Set up the lab
  renderBench();
}
root.addEventListener("zsa-mmt:request-lab", (event) => event.detail.receive({
  model,
  setup: labSetup,
  format: {edge: formatEdge, height: formatHeight, stopwatch: (ms) => shotStation.reading(ms) + " s"},
  layers: (pair, stage) => mixingStation.describe({aliquots: pair.map((code) => ({code, ml: model.mixing.portionMl[code]})), inversions: 0}, stage, 0),
  bands: (bands) => mixingStation.describeBands(bands)
}));
```

and these small refactors, so a choice always prints exactly as the screen does:

- `lab.js`: `formatEdge = (mm) => String(mm).replace("-", "−")` and `formatHeight = (mm) => mm.toFixed(1)`, used by the Read edges handler (it already printed this way).
- `shot.js`: return `reading: (elapsedMs) => readingText({startedAt: 0}, elapsedMs)` from the station (the Stopwatch text for a finished fall, "<0.5" under 0.5 s).
- `mixing.js`: return `describe: describeObservation` and `describeBands` from the station (the Read layers text, in the page language).
- `i18n.onChange` in `lab.js`: dispatch `zsa-mmt:language` at the end. The lab switches language in place (the header's EN/ES links do not reload), so `labcheck.js` rebuilds the check in the new language, keeping the panel open or closed; its answers start over.

Set up the lab does not add a drop, tilt a tube, fill, stopper or invert a tube, or press Read edges or Read layers. The student does that.

## How the values are filled in

Every value comes from `model.js` and the lab's readout formats. Nothing is typed in. In `labcheck.js`, a settled puddle is `g(code) = model.waxGeometry(code, {createWaxSample(), drops: 3, settlesAt: 0}, wax.settleMs)`, `edge(r, zero) = format.edge(model.edgeReadings(r, zero).right)`, `h = format.height`, `sw(code) = format.stopwatch(shot.travelMs[code])`, `name(code)` the liquid's name in the page language, and `layers`/`bands` the Read layers text.

| Q | Slot | Value | English |
|---|---|---|---|
| 1 `diameter` | `right` | `edge(gW.radiusMm, -gW.radiusMm)` (zero on the left edge) | 10 |
| | `radius` | `edge(gW.radiusMm, 0)` (zero left at the center) | 5 |
| | `unaligned` | `edge(gW.radiusMm, ruler.startMm)` (ruler not moved) | 19 |
| | `height` | `h(gW.heightMm)` | 3.3 |
| 2 `spread` | `right` | `h(gM.heightMm)` | 0.8 |
| | `double` | `h(2 * gM.heightMm)` (the 2x eye-level drawing read as full size) | 1.6 |
| | `water` | `h(gW.heightMm)` | 3.3 |
| | `diameter` | `edge(gM.radiusMm, -gM.radiusMm)` | 22 |
| 3 `race` | `right` | the code with the largest `travelMs`: `code + " " + name + ": " + sw(code)` | G Glycerin: 6.40 s |
| | `heaviest` | the same for `liquids.heaviest` = M (heaviest molecules, from the intro) | M Mineral oil: 2.25 s |
| | `alcohol` | the same for `liquids.alcohol` = O (the heavier alcohol) | O 1-octanol: 0.98 s |
| | `fastest` | the code with the smallest `travelMs` | W Water: <0.5 s |
| | extra | `W`, `G`, `O`, `M` = `sw(code)` | <0.5 s, 6.40 s, 0.98 s, 2.25 s |
| 4 `mix` (pair W, G) | `right` | `layers(pair, "settled")` | One uniform blue-tinted layer. |
| | `before` | `layers(pair, "invert-ready")` (read before inverting) | Before inversion, a blue band sits above a clear band. |
| | `early` | `layers(pair, "settling")` (read before the 60 s stand) | Streaks are visible in the tube. Read the settled layers after five inversions and 60 s upright. |
| | `apart` | `bands(mixPouredBands(pair))` (as if they stayed apart) | A blue band above a clear band. |
| 5 `layers` (pair W, O); `s = mixSettledBands(pair)` | `right` | `layers(pair, "settled")` | A smaller clear band above a blue band. |
| | `oneLayer` | `bands([mixBand("WO", total)])` (as if they mixed) | One uniform blue-tinted layer. |
| | `sink` | `bands(s reversed)` (the heavier molecules below) | A blue band above a smaller clear band. |
| | `equal` | `bands(s with every ml = 1)` (equal portions) | A clear band above a blue band. |

## The five questions

All wrong choices are different real mistakes, and all four options show different values in every question, in English and Spanish (checked by the unit test).

### 1. `diameter`: Water on wax paper
- setup: `{station: "wax", liquid: "W"}` (box W selected, no drops anywhere, ruler zero 14 mm left of center)
- steps: press Add a drop 3 times; wait until the Settling time reads 0:30; move the ruler (drag or slider) so zero lines up with the left edge; press Read edges.
- readout: Read edges, "Left edge 0 mm. Right edge 10 mm. Side-view height about 3.3 mm."
- question: "Press Add a drop 3 times for box W. When the Settling time reads 0:30, move the ruler so its zero lines up with the left edge of the puddle, then press Read edges. What is the diameter of the water puddle?"
- choices: `right` "{right} mm" correct; `radius` "{radius} mm"; `unaligned` "{unaligned} mm"; `height` "{height} mm"
- feedback:
  - radius: "That is half the puddle, from the center to one edge. The diameter goes all the way across, from the left edge to the right edge."
  - unaligned: "That reading has the ruler's zero away from the left edge. Move the ruler until zero lines up with the left edge, then read the right edge."
  - height: "That is the height in the eye-level view. The diameter is the width across the top view."
- explanation: "With zero on the left edge, the right edge reads {right} mm, so the water puddle is {right} mm across and about {height} mm tall. Water molecules are small, but each one forms hydrogen bonds with its neighbors. This strong cohesion pulls the water into a tall bead on the wax."

### 2. `spread`: Mineral oil on wax paper
- setup: `{station: "wax", liquid: "M"}`
- steps: Add a drop 3 times in box M; wait for 0:30; read the upright ruler in the eye-level view (the dashed line marks the top) or press Read edges.
- readout: "Side-view height about 0.8 mm"; with zero aligned, "Left edge 0 mm. Right edge 22 mm."
- question: "Mineral oil molecules are more than 15 times heavier than water molecules. Add 3 drops to box M and wait until the Settling time reads 0:30. How tall is the puddle? Read the upright ruler in the eye-level view, or press Read edges."
- choices: `right` "{right} mm" correct; `double` "{double} mm"; `water` "{water} mm"; `diameter` "{diameter} mm"
- feedback:
  - double: "The eye-level view is enlarged 2 times, so the drawing is twice as tall as the puddle. Read the upright ruler beside it, which shows real millimeters, or press Read edges."
  - water: "About {water} mm is the height of the water bead. Read the height of the mineral oil puddle in box M."
  - diameter: "That is the width across the top view. The height is in the eye-level view."
- explanation: "The mineral oil puddle is about {right} mm tall and {diameter} mm across, much flatter than the {water} mm water bead, even though its molecules are much heavier. Mineral oil molecules are nonpolar and attract each other only by London dispersion forces. They are also attracted to the nonpolar wax, so the oil spreads out. Molar mass alone does not predict cohesion."

### 3. `race`: The steel shot race
- setup: `{station: "shot", liquid: "W"}` (tube W selected, every shot at the bottom, Stopwatch 0.00 s)
- steps: for each tube, choose it, press Tilt tube, then Turn upright; the Stopwatch starts when the shot leaves the stopper and stops at first contact.
- readout: Stopwatch W "<0.5 s", G "6.40 s", O "0.98 s", M "2.25 s".
- question: "Time one fall in each tube: choose the tube, press Tilt tube, then Turn upright, and read the Stopwatch when the shot touches the bottom. Which tube has the longest fall time?"
- choices: `right` "{right}" correct; `heaviest` "{heaviest}"; `alcohol` "{alcohol}"; `fastest` "{fastest}"
- feedback:
  - heaviest: "Mineral oil does have the heaviest molecules, but molar mass alone does not decide how fast the shot falls. Compare all four Stopwatch readings."
  - alcohol: "1-octanol molecules are heavier than glycerin and water molecules, but compare the Stopwatch readings, not the molar masses. Time the shot in every tube."
  - fastest: "That is the shortest time, the fastest fall. A liquid that holds the shot back more gives a longer time. Look for the largest Stopwatch reading."
- explanation: "The Stopwatch reads {G} in glycerin, {M} in mineral oil, {O} in 1-octanol and {W} in water. Glycerin has three O-H groups, so each molecule forms many hydrogen bonds with its neighbors. That makes glycerin very viscous, more viscous than mineral oil, whose molecules are about three times heavier but attract each other only by London dispersion forces."

### 4. `mix`: Water and glycerin
- setup: `{station: "mixing", tube: 1}` (all five tubes empty, tube 1 selected); `pair: ["W", "G"]`
- steps: choose W Water in Liquid in pipette, press Dispense liquid; the same with G Glycerin; Add stopper; Gently invert 5 times (the tube stands itself back up); Advance to 60 s; Read layers.
- readout: Read layers, "One uniform blue-tinted layer." (Before inverting it reads "Before inversion, a blue band sits above a clear band."; before 30 s of stand time, "Streaks are visible in the tube. ...")
- question: "In tube 1, choose W Water in the pipette and press Dispense liquid. Do the same with G Glycerin. Press Add stopper, press Gently invert 5 times, then press Advance to 60 s. What does Read layers report?"
- choices: `right` "{right}" correct; `before` "{before}"; `early` "{early}"; `apart` "{apart}"
- feedback:
  - before: "That is the reading before you invert the tube. Invert it 5 times and let it stand for 60 s, then press Read layers."
  - early: "That reading comes before the tube has stood for 60 s. Press Advance to 60 s, or wait until the stopwatch reads 1:00, then press Read layers."
  - apart: "That is how the two liquids sit when they are first added. Read the layers after 5 inversions and 60 s upright."
- explanation: "Water and glycerin form one layer, and the blue dye spreads through all of it. Both liquids have O-H groups and form hydrogen bonds, so their molecules attract each other about as well as they attract their own kind. Like dissolves like."

### 5. `layers`: Water and 1-octanol
- setup: `{station: "mixing", tube: 1}`; `pair: ["W", "O"]`
- steps: as question 4 with W Water and O 1-octanol (the pipette adds 0.5 mL of 1-octanol).
- readout: Read layers, "A smaller clear band above a blue band."
- question: "In tube 1, use the pipette to add W Water and O 1-octanol. It adds only 0.5 mL of 1-octanol. Press Add stopper, press Gently invert 5 times, then press Advance to 60 s. What does Read layers report?"
- choices: `right` "{right}" correct; `oneLayer` "{oneLayer}"; `sink` "{sink}"; `equal` "{equal}"
- feedback:
  - oneLayer: "An O-H group alone does not decide whether two liquids mix. Invert the tube 5 times, advance to 60 s, then press Read layers."
  - sink: "Heavier molecules do not make a liquid sink. The denser liquid sits below. Check which band Read layers names on top."
  - equal: "Look at the band sizes. The pipette adds 1.0 mL of water but only 0.5 mL of 1-octanol, so the bands are not the same size."
- explanation: "Water and 1-octanol form two layers. Most of a 1-octanol molecule is a long nonpolar carbon chain, so it cannot join in water's hydrogen bonding, even with its one O-H group. The smaller clear 1-octanol band floats on the blue water because 1-octanol is less dense, even though its molecules are heavier."

## Labels and Spanish

- Labels: the shared `check.labels` block, word for word as in `calorimetry-lab/data.js`, English and Spanish.
- Put the question data in `molar-mass-trap-lab/data.js` as `check = {labels, questions}`, and the Spanish in `copy.es` next to the lab's own strings. Ship Spanish now: Mexican Spanish, tú, the same {slots}, decimal points.
- Reuse the lab's Spanish: Agregar una gota, Tiempo de reposo, Leer los bordes, regla vertical, vista lateral, vista desde arriba, casilla, charco, gota, Inclinar tubo, Poner en vertical, Cronómetro, perdigón, Agregar líquido, Poner el tapón, Invertir con cuidado, Avanzar a 60 s, Leer las capas, franja, capa, colorante, Agua, Glicerina, 1-octanol, Aceite mineral. Choice labels for questions 3 to 5 are built from the lab's own Spanish names and Read layers text, so they match the screen.
- Terms from `SPANISH_TERMS.md`: puentes de hidrógeno, fuerzas de dispersión de London, no polar, lo semejante disuelve a lo semejante, masa molar, cohesión. New term: viscoso / viscosidad (sources: UNAM "13 Líquidos y sólidos", epaginapersonal.unam.mx; UAEH Preparatoria 4 journal article, repository.uaeh.edu.mx).
- `labcheck.js` looks up only strings with words; "{right} mm" is not looked up (mm is the same in Spanish).

## Tests to add

1. `tests/unit/molar-mass-trap-labcheck.test.js`: the values above in English and Spanish; the right answers against a cap volume pi h (3a² + h²) / 6 for 0.15 mL and the 0.5 s Stopwatch rule worked in the test; the fall order G, M, O, W; one right choice, four different values, labels and numbers per question, feedback for each wrong choice, no unfilled {slot}, no dashes, no digit,comma,digit, in English and Spanish; every Spanish string present with the same slots, the shared labels word for word, the lab's button names in the questions; the `MMLC` entry (id 42, payload length 15) and all 32 first-try patterns with Show me counts through `codes.checkText`; the prefix clash check; the `zsa-mmt:request-lab` hook (setup only resets and selects; the formats are the ones Read edges and the Stopwatch use); script order, one mount, version 1.3.0.
2. `tests/e2e/molar-mass-trap-labcheck.spec.js` (Playwright clock, reduced motion): the whole check answered with the lab's controls in English and Spanish (with a wrong try on question 1 using the unaligned 19 mm reading, and Show me on question 3), the code decoded to id 42 with the right stats; a setup in the middle of a glycerin fall resets the Stopwatch to 0.00 s; each wrong choice's feedback for questions 3 and 5; Start over; the teacher checker row; the in-place language switch rebuilds the check in Spanish and keeps it open; without `?check=1` the check is closed, the intro shows and the wax station works; layout, no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, CSP violations and missing Spanish.
3. The existing `molar-mass-trap-*.spec.js`, `labs-a11y.spec.js` and `i18n.spec.js` pass unchanged.

## Verified readouts (live lab, Nov 30, 2026)

Headless Chromium 1243 on the live lab (version 1.2.2, before the check was added, so a fresh page load is the setup's starting state), driving the real controls in English and in Spanish (`?lang=es`). The same readouts were checked again on 1.3.0 by the e2e spec after Set up the lab.

| Q | Setup and steps | Readout (English) | Readout (Spanish) |
|---|---|---|---|
| 1 | box W, 3 drops, clock 0:30, Read edges with the ruler not moved | Left edge 9 mm. Right edge **19 mm**. Side-view height about 3.3 mm. | Borde izquierdo 9 mm. Borde derecho 19 mm. Altura aproximada en la vista lateral 3.3 mm. |
| 1 | zero moved 5 mm left of center, Read edges | Left edge 0 mm. Right edge **10 mm**. Side-view height about **3.3 mm**. | Borde izquierdo 0 mm. Borde derecho 10 mm. Altura aproximada en la vista lateral 3.3 mm. |
| 2 | box M, 3 drops, clock 0:30, Read edges (ruler not moved) | Left edge 3 mm. Right edge 25 mm. Side-view height about **0.8 mm**. | Borde izquierdo 3 mm. Borde derecho 25 mm. Altura aproximada en la vista lateral 0.8 mm. |
| 2 | zero 11 mm left of center, Read edges | Left edge 0 mm. Right edge **22 mm**. Side-view height about 0.8 mm. | Borde izquierdo 0 mm. Borde derecho 22 mm. Altura aproximada en la vista lateral 0.8 mm. |
| 3 | each tube: Tilt tube, Turn upright, wait for the stop | before: 0.00 s; W **<0.5 s**, G **6.40 s**, O **0.98 s**, M **2.25 s** | the same numbers |
| 4 | tube 1, W then G, Add stopper, Read layers | Before inversion, a blue band sits above a clear band. | Antes de invertir el tubo, hay una franja azul sobre una franja transparente. |
| 4 | 5 inversions (5 / 5 inversions), Read layers at once | Streaks are visible in the tube. Read the settled layers after five inversions and 60 s upright. | Se ven vetas en el tubo. Lee las capas después de cinco inversiones y 60 s de reposo en vertical. |
| 4 | Advance to 60 s (1:00), Read layers | **One uniform blue-tinted layer.** (tube label: Tube 1 · W Water 1.0 mL + G Glycerin 1.0 mL) | Una sola capa de color azul uniforme. |
| 5 | tube 2, W then O, Add stopper, Read layers | Before inversion, a clear band sits above a blue band. | Antes de invertir el tubo, hay una franja transparente sobre una franja azul. |
| 5 | 5 inversions, Advance to 60 s, Read layers | **A smaller clear band above a blue band.** (Tube 2 · W Water 1.0 mL + O 1-octanol 0.5 mL) | Una franja transparente más pequeña sobre una franja azul. |

The wrong-choice texts that are not readouts on this run ("A blue band above a clear band.", "A blue band above a smaller clear band.", "A clear band above a blue band.", the oil height 1.6 mm) come from the same `describeBands` templates and model, and are what the lab prints for those band orders and sizes.
