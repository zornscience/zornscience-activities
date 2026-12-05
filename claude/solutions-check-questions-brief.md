# Solutions Lab check: questions and build brief

For Claude Code. Written Nov 30, 2026. The lab is `solutions-lab/` (Solutions Lab, version 1.0.5, activity slug `solutions-lab`). Build the same Lab check the Calorimetry lab has (`calorimetry-lab/data.js`, `calorimetry-lab/labcheck.js`, `shared/zsa-labcheck.js`): 5 multiple-choice questions with short feedback on each wrong choice, retry, Show me, and a completion code. Chemistry course, high school level (lessons 550 Characteristics of Solutions, 551 Solubility Curves, 552 Molarity Calculations, 553 Dilutions).

There are no printed student sheets for this lab yet: no `chem-solutions-lab-check.pdf` and no key. A teacher sheet PDF can be made later from this brief (the questions, setups and verified readouts below are everything it needs).

**Determinism.** The lab has no randomness outside its Challenges tab (New numbers). Make a Solution, Dilute and Solubility Curves give the same readouts for the same setup and steps, every time. The Lab check uses only those three tabs.

**The lab's own answers.** The Challenges tab has fixed answers (NaCl and CuSO₄ preparations, a 2.00 M NaCl dilution and serial dilution, three curve-point classifications, KNO₃ crystals on cooling, NH₄Cl saturation temperature) and random ones from New numbers (KNO₃, NaCl and NH₄Cl curve points; 2.00 M NaCl aliquots into 100 mL). The Lab check avoids every one of them: it uses KCl and a 1.00 L water demonstration in Make a Solution, a 4.00 M NaCl stock into a 250.0 mL flask in Dilute, and NaNO₃ and NH₃ (gas) in Solubility Curves. No question, choice, feedback or explanation states a Challenge answer or a solubility value of KNO₃, NaCl or NH₄Cl.

## Registry entry (shared/zsa-codes.js)

- Prefix `SOLC` (SOL for Solutions plus LC). `SLC` is the Snell's Law check, so the Solutions Lab cannot use it. `SOLC` is not in the registry, not reserved by another brief in `claude/` (checked every `Prefix` line), not the start of another prefix and not started by one (no prefix is `S`, `SO` or `SOL`, and none begins with `SOLC`). `SLC` and `STLC` do not start it: the second letter differs.
- Registry id **37**, an extended id (see `claude/lab-check-code-format-brief.md`): codes are two characters longer than ids under 32, so the payload LENGTH is 15 and a code is `SOLC-` plus 17 characters in groups of 4.
- Entry, same shape as id 41, in id order (after 31, before 41):

```js
{id:37, prefix:"SOLC", slug:"solutions-lab", setting:"Lab check", name:"Solutions Lab", maxItems:5,
  stats:[["molarity", "Molarity of a solution"], ["water", "Liters of solution, not water"], ["dilute", "Diluting a stock solution"],
    ["cooling", "Crystals on cooling"], ["gas", "Gas solubility and temperature"]],
  totals:[["molarity"], ["water"], ["dilute"], ["cooling"], ["gas"]], items:[0, 1, 2, 3, 4]}
```

- Bump `zsa-version` from 1.0.5 to 1.1.0 in `solutions-lab/index.html` (and every `?v=`), README and TESTING version lines and changelog. Add `../shared/zsa-labcheck.css`, `../shared/zsa-codes.js`, `../shared/zsa-labcheck.js` and `labcheck.js` the way `calorimetry-lab/index.html` does (after `lab.js`).
- Mount: `<div class="labcheck-mount" id="zsa-sol-check"></div>` after the Data table card, before the About section.
- **Id and event clash check.** `#zsa-sl-check` is the Snell's Law lab's mount (`snells-law-lab/index.html`, its tests), and `.zsa-sl-check` is this lab's own checkbox label class (Measure 1.00 L of water instead, Conductivity tester, Particle view, Cool gently). So the mount is `#zsa-sol-check`: nothing in the repo (or any branch) uses `zsa-sol`. The setup event is `zsa-sl:request-lab`, in the lab's own namespace next to its existing `zsa-sl:request-model`; no other `zsa-sl:` event exists, and the other labs' setup events are `zsa-cal:`, `zsa-ek:`, `zsa-snell:` and so on. Do not reuse any lab id: `make-*`, `dilute-*`, `curve-*`, `check-challenge-N`, `challenge-*`, `classify-N`, `stock`, `pipet`, `cylinder`, `tare`, `mix`, `seed`, `heat`, `cool`, `temperature`, `gentle`, `conductivity`, `tester`, `bulb`, `particles`, `data-*`, `copy-*`, `lab-live`, `lab-back`.
- The lab root is `main.zsa-sl` (`[data-zsa-activity="solutions-lab"]`). `data.js` must answer `zsa:request-data` with `{check}`.
- `README.md` says "There are no completion codes" (Challenges). Reword: only the Lab check issues a completion code; the Challenges still do not.

## What to add to lab.js: one setup event

The model already exists as `chem.js` and is requested with `zsa-sl:request-model`. Add the setup event before the final `selectStock();renderMake();...` line:

```js
root.addEventListener("zsa-sl:request-lab",function(e){e.detail.receive({
  setup:function(s){
    if(s.mode==="make"){$("make-solute").value=s.solute;$("make-flask").value=s.flask;$("water-demo").checked=!!s.water;$("typed-mass").value=s.mass;resetMake();}
    else if(s.mode==="dilute"){$("stock").value=s.stock;$("pipet").value=s.pipet;$("dilute-flask").value=s.flask;selectStock();}
    else {$("curve-solute").value=s.solute;$("temperature").value=s.temp;$("gentle").checked=false;resetCurve();}
    showMode(s.mode,false);
  },
  format:{fixed:function(v,d){return f(v,d);},sig:function(v,d){return M.sig(v,d);}}
});});
```

Notes:
- Set up the lab picks the tab, the solute, the flask (or stock, pipet and flask, or the temperature) and fills in the Set mass (g) box, then starts that tab over. It never presses tare, transfer, fill, mix, Add 10 g or moves the slider: the student does.
- `format.fixed` is the lab's `f()` (toFixed, used by the Mass, Volume (water demo), Water added and every Solubility Curves readout) and `format.sig` is `M.sig` (Molarity, Moles and Volume readouts).
- Make: the water demo checkbox only shows with the 1000. mL flask, so the setup sets the flask before the checkbox. The Conductivity tester is left as it is.

## How the numbers are filled in

Every number comes from `chem.js` (`M.make`, `M.dilute`, `M.newBeaker`, `M.beaker`, `M.solubility`, `M.SOLUTES`, `M.FLASKS`, `M.sigFigs`) and the lab's formats. Nothing is typed in. With `fx = format.fixed`, `sig = format.sig`:

| Q | Slot | Value |
|---|---|---|
| 1 `molarity` (`r = M.make("kcl", 5.00, 250, false)`) | `right` | `r.displayed` = 0.268 |
| | `moles` | `sig(r.moles, sigFigs("5.00"))` = 0.0671 (the Moles readout) |
| | `perMl` | `sig(r.moles / 250, r.digits)` = 0.000268 (divided by mL) |
| | `grams` | `sig(5.00 / 0.2500, r.digits)` = 20.0 (grams, not moles) |
| | extra | `mass` 5.00, `molar` 74.55, `ml` 250.0, `liters` 0.2500 |
| 2 `water` (`r = M.make("nacl", 58.44, 1000, true)`) | `right` | `r.displayed` = 0.9804 |
| | `target` | `M.make("nacl", 58.44, 1000, false).displayed` = 1.000 |
| | `volume` | `fx(r.volume, 4)` = 1.0200 (the Volume readout) |
| | `grams` | `sig(58.44 / 1.000, r.digits)` = 58.44 |
| | extra | `mass` 58.44, `moles` 1.000 |
| 3 `dilute` (`d = M.dilute({id:"nacl", molarity:4, digits:3}, 25, 250, 4, 4)`) | `right` | `d.displayed` = 0.400 |
| | `moles` | `sig(d.before, d.digits)` = 0.100 (Moles before) |
| | `water` | `sig(4 × 25 / 225, d.digits)` = 0.444 (water added used as V₂) |
| | `flipped` | `sig(4 × 250 / 25, d.digits)` = 40.0 |
| | extra | `m1` 4.00, `v1` 25.00, `v2` 250.0, `waterMl` 225.0, `factor` 10 |
| 4 `cooling` (NaNO₃ at 60 °C, add 100 g, then 20 °C) | `right` | crystals `fx(b.crystals, 1)` = 12.0 |
| | `difference` | `fx(124 - 88, 1)` = 36.0 (drop in solubility) |
| | `dissolved` | `fx(b.dissolved, 1)` = 88.0 |
| | `none` | `fx(0, 1)` = 0.0 |
| | extra | `start` 60, `end` 20, `startSol` 124.0, `endSol` 88.0, `added` 100.0 |
| 5 `gas` (NH₃ at 20 °C, add 50 g, then 40 °C) | `right` | gas escaped `fx(b.escaped, 1)` = 16.0 |
| | `none` | `fx(0, 1)` = 0.0 |
| | `dissolved` | `fx(b.dissolved, 1)` = 34.0 |
| | `added` | `fx(b.added, 1)` = 50.0 (Mass added) |
| | extra | `start` 20, `end` 40, `startSol` 56.0, `endSol` 34.0 |

For questions 4 and 5, `b` starts as `M.newBeaker(solute, start)`, takes `M.beaker(b, "add", 10, false)` once per Add 10 g press, then `M.beaker(b, "temp", end, false)`. The add and end temperature are the question's `steps` (`{add: 100, temp: 20}` and `{add: 50, temp: 40}`), not part of the setup.

## The five questions

All wrong choices are different common mistakes, and all four options show different values in every question (checked below). The labels use the lab's own formats and units.

### 1. `molarity`: Molarity of a solution
- setup: `{mode: "make", solute: "kcl", flask: 250, mass: "5.00"}` (Make a Solution, KCl, 250.0 mL flask, Set mass (g) box 5.00)
- question: "Press Place weigh boat and tare, then Set mass ({mass} g is filled in). Press Transfer solute to flask and Add water partway and swirl. Fill to the line with Big squirt and Single drop, then press Stopper and invert to mix. What does Molarity (M) show?"
- choices (value, label, feedback key): `right` `{right} M` correct; `moles` `{moles} M`; `perMl` `{perMl} M`; `grams` `{grams} M`
- feedback:
  - moles: "That is the moles of KCl. Molarity is moles divided by liters of solution, so divide by {liters} L."
  - perMl: "That divides by {ml} mL. Change mL to liters first: {ml} mL = {liters} L."
  - grams: "That divides grams by liters. Change grams to moles first with the molar mass, {molar} g/mol."
- explanation: "n = {mass} g ÷ {molar} g/mol = {moles} mol of KCl. M = {moles} mol ÷ {liters} L = {right} M. The line on the flask marks {ml} mL of solution, solute included."

### 2. `water`: Liters of solution, not water
- setup: `{mode: "make", solute: "nacl", flask: 1000, mass: "58.44", water: true}` (1000. mL flask, Measure 1.00 L of water instead checked, Set mass (g) box 58.44)
- question: "Measure 1.00 L of water instead is checked. Press Place weigh boat and tare, Set mass ({mass} g), Transfer solute to flask, Add water partway and swirl, then Stopper and invert to mix. What does Molarity (M) show?"
- choices: `right` `{right} M` correct; `target` `{target} M`; `volume` `{volume} M`; `grams` `{grams} M`
- feedback:
  - target: "That is the molarity you get when you fill the flask to the line. Here 1.00 L of water plus the salt made more than 1.00 L of solution."
  - volume: "That is the Volume (L) readout. Read the Molarity (M) row."
  - grams: "That is grams per liter. Change grams to moles first: {mass} g of NaCl is {moles} mol."
- explanation: "{mass} g of NaCl is {moles} mol. 1.00 L of water plus the salt gave {volume} L of solution, so M = {moles} mol ÷ {volume} L = {right} M, not {target} M. Molarity uses liters of solution, so dissolve the solute in some water, then fill to the line."

### 3. `dilute`: Diluting a stock solution
- setup: `{mode: "dilute", stock: "nacl-4", pipet: "25", flask: 250}` (Dilute, 4.00 M NaCl, 25.00 mL volumetric pipet, 250.0 mL flask)
- question: "The stock solution is {m1} M NaCl, V₁ is the {v1} mL pipet and V₂ is the {v2} mL flask. Press Measure and transfer V₁, fill to the line with Big squirt, then press Stopper and invert to mix. What does Molarity (M) show?"
- choices: `right` `{right} M` correct; `moles` `{moles} M`; `water` `{water} M`; `flipped` `{flipped} M`
- feedback:
  - moles: "That is Moles before, the moles of NaCl. Molarity is moles divided by liters of solution, or use M₁V₁ = M₂V₂."
  - water: "That uses the water added, {waterMl} mL, as V₂. V₂ is the total final volume, {v2} mL."
  - flipped: "That is M₁ × V₂ ÷ V₁, upside down. Adding water makes the solution weaker, so M₂ is less than {m1} M."
- explanation: "M₁V₁ = M₂V₂, so M₂ = {m1} M × {v1} mL ÷ {v2} mL = {right} M. The {moles} mol of NaCl from the pipet is the same before and after. Only the volume grows, {factor} times, so the solution is {factor} times weaker."

### 4. `cooling`: Crystals on cooling
- setup: `{mode: "solubility", solute: "nano3", temp: 60}` (Solubility Curves, NaNO₃, 60 °C, Cool gently off); steps `{add: 100, temp: 20}`
- question: "NaNO₃ is chosen and the water is at {start} °C. Press Add 10 g until Mass added (g) reads {added}. Then set the Temperature (°C) slider to {end} °C. What does Crystals formed (g) show?"
- choices: `right` `{right} g` correct; `difference` `{difference} g`; `dissolved` `{dissolved} g`; `none` `{none} g`
- feedback:
  - difference: "That is the drop in solubility, {startSol} g minus {endSol} g. It would be right only if the solution were saturated at {start} °C, but only {added} g was added."
  - dissolved: "That is the NaNO₃ still dissolved at {end} °C. Read the Crystals formed (g) row."
  - none: "Cooling lowers the solubility, so the extra solute comes out as crystals. Only gentle cooling can keep it dissolved, and Cool gently (no crystals) is off."
- explanation: "At {start} °C the solubility of NaNO₃ is {startSol} g per 100 g of water, so all {added} g dissolve. At {end} °C it is only {endSol} g, so {dissolved} g stay dissolved and {right} g crystallize. With solid on the bottom, the solution is saturated."

### 5. `gas`: Gas solubility and temperature
- setup: `{mode: "solubility", solute: "nh3", temp: 20}` (Solubility Curves, NH₃ (gas), 20 °C); steps `{add: 50, temp: 40}`
- question: "NH₃ (gas) is chosen and the water is at {start} °C. Press Add 10 g until Mass added (g) reads {added}. Then set the Temperature (°C) slider to {end} °C. What does Gas escaped (g) show?"
- choices: `right` `{right} g` correct; `none` `{none} g`; `dissolved` `{dissolved} g`; `added` `{added} g`
- feedback:
  - none: "Gases are less soluble in warm water, not more. Heating drives some NH₃ out of the water."
  - dissolved: "That is the NH₃ still dissolved at {end} °C. Read the Gas escaped (g) row."
  - added: "That is all of the NH₃ you added. Only the amount above the solubility at {end} °C escapes."
- explanation: "At {start} °C the solubility of NH₃ is {startSol} g per 100 g of water, so all {added} g dissolve. At {end} °C it is only {endSol} g, so {dissolved} g stay dissolved and {right} g of gas escape. Faster moving gas particles escape warm water more easily."

The slider can also be moved with the arrow keys, or with Heat or Cool and Stop: the readouts are the same at the same temperature (checked below).

## Labels and Spanish

- Labels: copy the `check.labels` block from `calorimetry-lab/data.js` unchanged. One clash: "Start over" is already the lab's own button (Make a Solution, Dilute, Solubility Curves), translated "Volver a empezar". Keep that, and give the Lab check's button the shared "Empezar de nuevo" through its own dictionary key, "Lab check: Start over", which `labcheck.js` looks up for the restart label (English still shows "Start over").
- Put the question data in `solutions-lab/data.js` as `check = {labels, questions}` (each question with `steps` where it has them), export `{copy, check}` for Node, and answer `zsa:request-data`.
- Spanish ships now, Mexican Spanish with tú, using the lab's own Spanish for every button and readout: Colocar la navecilla de pesaje y tarar, Fijar la masa, Transferir el soluto al matraz, Agregar un poco de agua y agitar, Chorro grande, Una gota, Tapar e invertir para mezclar, Molaridad (M), Volumen (L), Medir 1.00 L de agua en su lugar, Medir y transferir V₁, Moles antes, Agregar 10 g, Masa agregada (g), Temperatura (°C), Cristales formados (g), Gas liberado (g), Enfriar suavemente (sin cristales). The slider is "el control deslizante" (as in the Pendulum and Projectile checks). No new science terms.
- Style: no em dashes or en dashes, short sentences, "Lab check". Formulas use Unicode subscripts as the lab does.

## Tests to add

1. Every choice value and label in every question is different, one right choice, feedback for each wrong choice, no unfilled `{slot}` in English or Spanish, no digit,comma,digit in Spanish.
2. The right choice equals the model result for each setup (slot table), and the values match the Verified readouts below.
3. (Playwright) after Set up the lab, the student's steps give the right choice: Q1 and Q2 the Molarity (M) row of `#make-readouts`; Q3 the Molarity (M) row of `#dilute-readouts` (and the `#dilute-equation`); Q4 and Q5 the Crystals formed (g) and Gas escaped (g) rows of `#curve-readouts` after `#add-ten` presses and the `#temperature` slider.
4. Registry: id 37 `SOLC` decodes, `maxItems` is 5, payload length 15, all 32 first-try patterns through `codes.checkText`, no prefix clash. In `tests/unit/codes.test.js` add `SOLC: 15` to LENGTH and `[37, "SOLC", "solutions-lab"]` to the pinned ids; change the made-up extended ids list to `[63, 64, 500, 900, 901, 1055]` so it does not use the reserved ids 32 to 40.
5. `document.querySelectorAll('#zsa-sol-check').length === 1`; the lab's Challenges (Check answer) and checkboxes still work.
6. The setup is idempotent: running a Make setup after a mixed solution clears it (Start over state), and a Solubility setup clears the beaker.
7. Without `?check=1` the Lab check is closed and the lab behaves as before; axe, no sideways scroll and 44 px targets at 360 and 1366 px in both languages.

## Verified readouts (live lab, Nov 30, 2026)

Headless Chromium on the served lab with the setup event above, driving the real buttons, in English and with `?lang=es` (same numbers). Matches `chem.js` in every row.

| Q | Setup and steps | Readout |
|---|---|---|
| 1 | KCl, 250.0 mL; tare, Set mass 5.00 (balance 5.00 g), transfer, swirl, Big squirt 3 times, Single drop 20 times, mix | Mass 5.00; Moles 0.0671; Volume 0.2500 L; **Molarity 0.268** (wrong: 0.0671, 0.000268, 20.0) |
| 2 | NaCl, 1000. mL, water demo; tare, Set mass 58.44, transfer, swirl, mix | Moles 1.000; Volume 1.0200 L; **Molarity 0.9804**; status "Measuring 1.00 L of water gave 1.0200 L of solution: 0.9804 M instead of 1.000 M." (wrong: 1.000, 1.0200, 58.44) |
| 3 | 4.00 M NaCl, 25.00 mL pipet, 250.0 mL; Measure and transfer V₁, Big squirt 15 times, mix | "4.00 M × 25.00 mL = M₂ × 250.0 mL → M₂ = 0.400 M"; Moles before 0.100; Water added 225.0; **Molarity 0.400** (wrong: 0.100, 0.444, 40.0) |
| 4 | NaNO₃ at 60 °C; Add 10 g ten times (Mass added 100.0, Solubility 124.0, unsaturated); slider to 20 °C | Solubility 88.0; Dissolved 88.0; **Crystals formed 12.0**; saturated (wrong: 36.0, 88.0, 0.0) |
| 5 | NH₃ (gas) at 20 °C; Add 10 g five times (Mass added 50.0, Solubility 56.0, unsaturated); slider to 40 °C | Solubility 34.0; Dissolved 34.0; **Gas escaped 16.0**; saturated (wrong: 0.0, 34.0, 50.0) |

Moving the slider with the arrow keys (20 presses for Q5, 40 for Q4) gives the same readouts. With the fill steps, the meniscus reaches the line exactly (80% after Add water partway and swirl, 6% per Big squirt, 0.1% per Single drop; Q3 starts at 10%). No console errors.
