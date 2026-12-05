# Nuclear Stability Model Lab check: questions and build brief

For Claude Code. Written Nov 30, 2026. The lab is `nuclear-stability/` (Nuclear Stability Model, version 1.0.0, activity slug `nuclear-stability`, Chemistry Unit 1, lesson Nuclear Stability and Nuclear Energy). Build the same Lab check the Calorimetry and Isotope Sorting labs have (`calorimetry-lab/labcheck.js`, `isotope-lab/labcheck.js`, `shared/zsa-labcheck.js`): 5 multiple-choice questions with short feedback on each wrong choice, retry, Show me, and a completion code. The lab version goes from 1.0.0 to 1.1.0.

**No printed sheets.** There is no student Lab check sheet and no answer key PDF for this lab (no `claude/chem-nuclear-stability-lab-check*.pdf`). The questions live only in the lab. Do not make or edit any PDF.

**High school Chemistry level.** The five questions cover the lab's main ideas with the lab's own readouts and words: the Neutrons per proton readout, the band of stability, beta decay and the new element it makes, which change moves a nucleus with too few neutrons onto the band, and a nucleus that decays more than once. The lab does not show decays (its Model details say so), so each decay question has the student act the decay out with the lab's own + and − buttons (a neutron changing into a proton is "remove a neutron, add a proton") and read the name and the label. No question asks the student to type into a field the lab does not have; the lab's own number boxes are not needed either, because Set up the lab puts the starting nucleus in.

**Do not give away the challenges.** The lab has six challenges with Check, Hint and Show me: carbon-12, the first radioactive carbon, carbon-12 plus a proton, a heavier stable oxygen, the only stable fluorine and the heaviest stable argon. No question, choice, feedback or explanation uses or names any of those nuclei (carbon-12, carbon-14, nitrogen-13, oxygen-17, oxygen-18, fluorine-19, argon-40), and no setup is one of them. The nuclei used are lithium-6 and -7, potassium-36 to -39, magnesium-26 and -27, aluminum-27 and -28, sodium-27, oxygen-14 and -15, nitrogen-15, fluorine-15, carbon-11, silicon-30 and -32, phosphorus-32 and sulfur-32 and -34.

## Registry entry (shared/zsa-codes.js)

- Prefix `NSLC` (Nuclear Stability plus LC). `NLC` is the Net Ionic Reactions Lab check, so Nuclear Stability takes NS plus LC. Checked against every prefix in `shared/zsa-codes.js` and every prefix named in a brief in `claude/` (including the ones being added on other branches: CILC, ELC, FLC, KLC, LLC, MMLC, PHLC, SOLC, TLC): `NSLC` is not in use, not reserved, no prefix starts with `NSLC`, and `NSLC` does not start with any prefix (there is no `N`, `NS` or `NSL`).
- Registry id **43**, an extended id (see `claude/lab-check-code-format-brief.md`): the payload is 15 characters, so a code is `NSLC-` plus four groups of 4 and one check group of 1. Put the entry after id 41 (ids 35 to 38 and 42 are being added on other branches).
- Entry, same shape as id 41:

```js
// The Nuclear Stability Model prefix is NSLC because NLC is the Net Ionic Reactions Lab check.
{id:43, prefix:"NSLC", slug:"nuclear-stability", setting:"Lab check", name:"Nuclear Stability Model", maxItems:5,
  stats:[["ratio", "Neutrons per proton"], ["band", "The band of stability"], ["beta", "Beta decay makes a new element"],
    ["positron", "Too few neutrons"], ["chain", "Decay until stable"]],
  totals:[["ratio"], ["band"], ["beta"], ["positron"], ["chain"]], items:[0, 1, 2, 3, 4]}
```

- `tests/unit/codes.test.js`: add `NSLC: 15` to `LENGTH` and `[43, "NSLC", "nuclear-stability"]` to the pinned ids.
- Example code for teachers (computed with `codes.encode`): 4 of 5 right on the first try (question 2 wrong first, then Show me), version 1.1.0, November 30, 2026 (day 333): **`NSLC-03EV-SG02-2K89-0B0V-K`**.

## Mount and event names (id clash check)

- The lab finds its own elements with `root.querySelector("#zsa-ns-" + id)`, and **`#zsa-ns-check` is already taken**: it is the challenges' Check my nucleus button. The lab also uses `zsa-ns-` for every other id and class (`zsa-ns-hint`, `zsa-ns-show`, `zsa-ns-feedback`, `zsa-ns-count`, `zsa-ns-progress`, `zsa-ns-challenge`, `zsa-ns-trail`, `zsa-ns-live`, `zsa-ns-reset` and so on). So the mount is **`<div class="zsa-ns-checkmount" id="zsa-nslc-check"></div>`**, after the two cards (`</section></div>`) and before the live region and Model details. Nothing in the repo uses `zsa-nslc`, and `$("...")` can never reach it (it always prepends `zsa-ns-`).
- The lab's own events are `ns-model` (model.js) and `ns-data` (data.js). The new setup event is **`zsa-ns:request-lab`**; no file in the repo uses `zsa-ns:`. `labcheck.js` reads the question data through the existing `ns-data` event (the `check` block is part of `copy`), as `lab.js` does.
- The shared runner names its radios `NSLC-question` and its code box `NSLC-code`; neither clashes.

## What to add to lab.js: one setup event

`state`, `render`, `cap`, `hyphenName`, `elementName`, `statusWord`, `fmtRatio` and `t` are inside the lab closure. Add this before `function init()`:

```js
  root.addEventListener("zsa-ns:request-lab", event => event.detail.receive({
    model,
    setup(s) {                                   // s = {z: protons, n: neutrons}
      state.z = Math.max(0, Math.min(model.MAX_Z, s.z));
      state.n = Math.max(0, Math.min(model.MAX_N, s.n));
      render(false, false);
    },
    format: {
      name: (z, n) => cap(hyphenName(z, n)),     // the name line, "Aluminum-27" / "Aluminio-27"
      lower: hyphenName,                         // the name in a sentence, "aluminum-27"
      element: elementName,                      // "magnesium" / "magnesio"
      status: (z, n) => t(statusWord(model.classify(z, n).status)),   // the label, "Stable" / "Estable"
      ratio: fmtRatio                            // the Neutrons per proton readout, n / z to 2 decimals
    }
  }));
```

Notes:
- `render(false, false)` sets the number boxes, the nuclide symbol, the name, the label, Mass number, Neutrons per proton, the message, the drawing and the chart. It does not announce (the runner announces "The lab is set up") and the message has no "New element" line, because no student button was pressed.
- The setup never touches the challenges: their number, progress, trail, feedback and tries stay as they were, and Check my nucleus keeps checking the nucleus the student builds.
- The formats are the ones the screen uses (`$("name")` is `cap(hyphenName(...))`, the badge is `t(statusWord(...))`, `$("ratio-out")` is `fmtRatio(...)`), so a choice always matches the screen in both languages.

## How the numbers and names are filled in

Every slot comes from `model.js` (`classify`, `element`, `MAX_N`, `MAX_Z`) and the `format` above. Nothing is typed in. With `f = format` and the question's setup `{z, n}`, `shown(a, b) = f.name(a, b) + " (" + f.status(a, b) + ")"` (the name and the label as one choice):

| Q | Slot | Value (English) |
|---|---|---|
| 1 `ratio` (3, 3) | `right` | `f.ratio(3, 4)` = 1.33 |
| | `flipped` | `f.ratio(4, 3)` = 0.75 (protons per neutron) |
| | `before` | `f.ratio(3, 3)` = 1.00 (before the neutron) |
| | `mass` | `f.ratio(3, 7)` = 2.33 (mass number per proton) |
| | extra | `z` 3, `n` 4, `massNumber` 7, `start` lithium-6, `name` lithium-7, `element` lithium |
| 2 `band` (19, 17); `k` = first stable neutron count above 17 (by `classify`) = 20 | `right` | `f.ratio(19, k)` = 1.05 |
| | `equal` | `f.ratio(19, 19)` = 1.00 (potassium-38) |
| | `before` | `f.ratio(19, 17)` = 0.89 (the start) |
| | `mass` | `f.ratio(19, 19 + k)` = 2.05 |
| | extra | `name` potassium-39, `equalName` potassium-38, `equalStatus` Radioactive, `start` potassium-36, `startStatus` Radioactive, `element` potassium, `massNumber` 39 |
| 3 `beta` (12, 15) | `right` | `shown(13, 14)` = Aluminum-27 (Stable) |
| | `neutron` | `shown(12, 14)` = Magnesium-26 (Stable) (only removed a neutron) |
| | `proton` | `shown(13, 15)` = Aluminum-28 (Radioactive) (only added a proton) |
| | `reverse` | `shown(11, 16)` = Sodium-27 (Radioactive) (a proton into a neutron) |
| | extra | `start` magnesium-27, `name` aluminum-27, `z2` 13, `n2` 14, `mass` 27, `element` magnesium, `before` 1.25, `after` 1.08 |
| 4 `positron` (8, 7) | choices | fixed text (below) |
| | extra | `start` oxygen-15; `name` nitrogen-15 and `nameStatus` Stable (7, 8); `beta` fluorine-15 (9, 6), `neutron` oxygen-14 (8, 6), `alpha` carbon-11 (6, 5), each with its `...Status` Radioactive; `z2` 7, `n2` 8 |
| 5 `chain` (14, 18); beta decays until `classify` says stable: (15, 17), (16, 16) | `right` | `shown(16, 16)` = Sulfur-32 (Stable) |
| | `one` | `shown(15, 17)` = Phosphorus-32 (Radioactive) (stopped after one decay) |
| | `neutrons` | `shown(14, 16)` = Silicon-30 (Stable) (removed two neutrons) |
| | `protons` | `shown(16, 18)` = Sulfur-34 (Stable) (added two protons) |
| | extra | `start` silicon-32, `middle` phosphorus-32, `oneStatus` Radioactive, `name` sulfur-32, `mass` 32 |

## The five questions

All wrong choices are different common mistakes, all four options show different values in every question, and every wrong choice of questions 3 and 5 is exactly what the lab shows after that wrong move (checked below). "Label" is the lab's word for the Stable / Radioactive badge (Instructions: "Watch the element, the nuclide symbol and the label change"). In each setup the student uses the lab's own + and − buttons.

### 1. `ratio`: Neutrons per proton
- setup: `{z: 3, n: 3}` (Lithium-6, Stable, Neutrons per proton 1.00)
- question: "Press the + button for neutrons once. What does the Neutrons per proton readout show now?"
- choices: `right` `{right}` correct; `flipped` `{flipped}`; `before` `{before}`; `mass` `{mass}`
- feedback:
  - flipped: "That is protons per neutron, {z} ÷ {n}. The readout divides the other way: neutrons ÷ protons."
  - before: "{before} is the reading for {start}, before you add the neutron. Press the + button for neutrons once and read again."
  - mass: "That is the mass number divided by the protons, {massNumber} ÷ {z}. Neutrons per proton uses only the neutrons: {n} ÷ {z}."
- explanation: "With {z} protons and {n} neutrons, {name} has {n} ÷ {z} = {right} neutrons per proton. Adding a neutron raised the ratio and made a different isotope, but the element is still {element} because the number of protons did not change."

### 2. `band`: The band of stability
- setup: `{z: 19, n: 17}` (Potassium-36, Radioactive, "too few neutrons", 0.89)
- question: "Add neutrons one at a time. Stop at the first {element} nucleus whose label says Stable. What does the Neutrons per proton readout show?"
- choices: `right` `{right}` correct; `equal` `{equal}`; `before` `{before}`; `mass` `{mass}`
- feedback:
  - equal: "{equal} is the reading for {equalName}, which has equal numbers of protons and neutrons. Its label says {equalStatus}: equal numbers are not enough for a nucleus this big. Keep adding neutrons."
  - before: "{before} is the reading for {start}, before you add any neutrons. Its label says {startStatus}. Add neutrons until the label says Stable."
  - mass: as in question 1 (the same string).
- explanation: "The first stable {element} nucleus is {name}: {n} neutrons for {z} protons, or {right} neutrons per proton. On the chart, small stable nuclei sit on or near the line where neutrons equal protons. Bigger stable nuclei need more neutrons than protons, so the band of stability curves above that line."

### 3. `beta`: Beta decay makes a new element
- setup: `{z: 12, n: 15}` (Magnesium-27, Radioactive, "too many neutrons")
- question: "The message says {start} has too many neutrons. In beta decay, one neutron in the nucleus changes into a proton. Show that in the lab: remove one neutron and add one proton. What do the name and the label show?"
- choices: `right` `{right}` correct; `neutron` `{neutron}`; `proton` `{proton}`; `reverse` `{reverse}`
- feedback:
  - neutron: "That only removes a neutron, so the element is still {element}. In beta decay the neutron does not leave the nucleus: it changes into a proton. Add a proton too."
  - proton: "That adds a proton but keeps every neutron. The new proton comes from a neutron, so remove one neutron as well."
  - reverse: "That changes a proton into a neutron, the opposite of beta decay, and leaves even more extra neutrons. Remove a neutron and add a proton."
- explanation: "One neutron became a proton, so the nucleus now has {z2} protons and {n2} neutrons. The new number of protons makes a new element, {name}, and the mass number stays {mass}. The neutrons per proton drop from {before} to {after}, onto the band of stability, and {name} is stable."

### 4. `positron`: Too few neutrons
- setup: `{z: 8, n: 7}` (Oxygen-15, Radioactive, "too few neutrons")
- question: "The message says {start} has too few neutrons. Try each change below in the lab, and press Set up the lab before each one. Which change gives a stable nucleus?"
- choices:
  - `right` "A proton changes into a neutron (positron emission)." correct (remove a proton, add a neutron: Nitrogen-15, Stable)
  - `beta` "A neutron changes into a proton (beta decay)." (Fluorine-15, Radioactive)
  - `neutron` "The nucleus loses a neutron." (Oxygen-14, Radioactive)
  - `alpha` "The nucleus loses 2 protons and 2 neutrons (alpha decay)." (Carbon-11, Radioactive)
- feedback:
  - beta: "That gives {beta}, and its label says {betaStatus}. The nucleus already has too few neutrons, and beta decay turns one more neutron into a proton."
  - neutron: "That gives {neutron}, and its label says {neutronStatus}. Losing a neutron leaves even fewer neutrons."
  - alpha: "That gives {alpha}, and its label says {alphaStatus}. Alpha decay takes away as many neutrons as protons, so the nucleus still has too few neutrons."
- explanation: "In positron emission a proton changes into a neutron: {z2} protons and {n2} neutrons make {name}, and its label says {nameStatus}. A nucleus with too few neutrons sits below the band of stability on the chart. Changing a proton into a neutron moves it up and to the left, onto the band. Beta decay does the opposite, for nuclei with too many neutrons."

### 5. `chain`: Decay until stable
- setup: `{z: 14, n: 18}` (Silicon-32, Radioactive, "too many neutrons")
- question: "The message says {start} has too many neutrons. Do one beta decay at a time (remove one neutron and add one proton) until the label says Stable. Which nucleus do you end with?"
- choices: `right` `{right}` correct; `one` `{one}`; `neutrons` `{neutrons}`; `protons` `{protons}`
- feedback:
  - one: "That is the nucleus after one beta decay. Its label still says {oneStatus}, so do another beta decay."
  - neutrons: "That removes neutrons but adds no protons. In beta decay each neutron changes into a proton, so the element changes and the mass number stays {mass}."
  - protons: "That adds protons but keeps every neutron. Each new proton comes from a neutron, so the mass number stays {mass}."
- explanation: "Each beta decay changes one neutron into a proton, so the mass number stays {mass}. The nucleus goes from {start} to {middle}, whose label still says {oneStatus}, and then to {name}, which is stable. A nucleus far from the band of stability can decay more than once, making a new element each time, until it reaches the band."

## Labels and Spanish

- Labels: copy the `check.labels` block from `calorimetry-lab/data.js` unchanged, with their Spanish word for word (the lab already has "Show me": "Muéstrame").
- Put the questions in `nuclear-stability/data.js` as `copy.check = {labels, questions}` (they reach `labcheck.js` through `ns-data`). Move the Spanish dictionary into a `const es` and export `{copy, es}` for Node (`module.exports`) before the page code, so the unit tests can read both.
- Ship Mexican Spanish now, tú. Lab words: lectura Neutrones por protón, etiqueta, Estable / Radiactivo, el botón + de los neutrones, Preparar el laboratorio, demasiados / muy pocos neutrones (the lab's messages), número de masa, la gráfica, banda de estabilidad, isótopo. Names as the lab writes them: on screen "Aluminio-27", in a sentence "el aluminio-27" (every element name here is masculine). Style Kit section 6: decaimiento beta, decaimiento alfa, decaer. New term: emisión de positrones (sources below). Titles: Neutrones por protón (the readout's own name), La banda de estabilidad, El decaimiento beta forma un elemento nuevo, Muy pocos neutrones, Decaer hasta ser estable.
- emisión de positrones, sources: OpenStax Química 2e, 21.3 Decaimiento radiactivo ("La emisión de positrones se observa en los nucleidos en los que el cociente n:p es bajo"); UNAM thesis repository (ru.dgb.unam.mx), theses on tomografía por emisión de positrones (Instituto de Física, DGAPA-PAPIIT); UNAM Facultad de Química course notes (amyd.quimica.unam.mx, Química Inorgánica I: a proton gives a neutron, a positron and a neutrino).

## Tests to add

1. `tests/unit/nuclear-stability-labcheck.test.js`: every choice label in English and Spanish as in the table; the right answers against the 45 stable nuclides listed in the test and the decays worked there (not the model's own `classify`); every setup and wrong move inside the lab's range; one right choice, four different values and labels, feedback for each wrong choice, no unfilled `{slot}`, no dash and no digit,comma,digit in both languages; no question uses or names a challenge's nucleus; Spanish for every Lab check string with the same slots and the shared labels word for word; the registry entry, `payloadLength` 15, all 32 first-try patterns with every Show me count through `codes.checkText`, and the example code; `NSLC` is a new prefix; the `zsa-ns:request-lab` hook (model, the screen's formats, a setup that only sets the counts); the scripts, the stylesheet and one mount.
2. `tests/e2e/nuclear-stability-labcheck.spec.js`: the whole check answered with the lab's own buttons in English and Spanish (a wrong try on question 2, Show me on question 3) and a valid NSLC code with the right per-question results; each wrong move of questions 3 and 5 gives the label in its choice, twice; each wrong choice's feedback, Start over and the code in the teacher checker; Set up the lab leaves the challenges and their feedback alone; without `?check=1` the Lab check is a closed section and the lab and its challenges work as before (both languages); layout, 44 px targets and axe at 360 and 1366 px in both languages. Fail on console errors or warnings, page errors, CSP violations and Lab check text without Spanish.
3. Existing: `nuclear-stability.spec.js`, `labs-a11y.spec.js`, `i18n.spec.js`, `static.test.js` (versions), `nuclear-stability.test.js` (its challenge regex reads `data.js`; the Lab check setups are written `{z: 3, n: 3}`, without brackets, so it still finds exactly six challenges).

## Verified readouts (live lab, Nov 30, 2026)

Headless Chromium on the live lab (1.0.0, before any change), served locally, setting each start with the lab's own Protons and Neutrons boxes and then pressing the lab's own + and − buttons, in English and Spanish. Then again through the `zsa-ns:request-lab` setup in the Lab check spec: identical. No console errors.

| Q | Setup and steps | Name, label, Neutrons per proton |
|---|---|---|
| 1 | Lithium-6 (Stable, 1.00); + neutron | **Lithium-7, Stable, 1.33** (Litio-7, Estable) |
| 2 | Potassium-36 (Radioactive, too few neutrons, 0.89); + neutron three times | Potassium-37 Radioactive 0.95; Potassium-38 Radioactive 1.00; **Potassium-39 Stable 1.05** |
| 3 | Magnesium-27 (Radioactive, too many neutrons, 1.25); − neutron, + proton | **Aluminum-27, Stable, 1.08**, message "New element: aluminum." Wrong moves: − neutron only Magnesium-26 Stable; + proton only Aluminum-28 Radioactive; − proton, + neutron Sodium-27 Radioactive |
| 4 | Oxygen-15 (Radioactive, too few neutrons, 0.88), from the setup each time | − proton, + neutron **Nitrogen-15 Stable**; − neutron, + proton Fluorine-15 Radioactive; − neutron Oxygen-14 Radioactive; − 2 protons, − 2 neutrons Carbon-11 Radioactive |
| 5 | Silicon-32 (Radioactive, too many neutrons, 1.29); beta decay twice | Phosphorus-32 Radioactive 1.13; **Sulfur-32 Stable 1.00**. Wrong moves: − 2 neutrons Silicon-30 Stable; + 2 protons Sulfur-34 Stable |

Spanish names and labels match: Potasio-39 Estable, Aluminio-27 Estable ("Elemento nuevo: aluminio."), Nitrógeno-15 Estable, Fósforo-32 Radiactivo, Azufre-32 Estable.

## Teacher docs (for the coordinator)

TEACHERS.md, check/index.html, shared/README.md and SPANISH_TERMS.md get one line each, written by the coordinator from the build report. The checker needs no code change; its cache version moves when the coordinator merges the registry.
