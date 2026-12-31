# Solutions Lab

Version: 1.2.7

Version 1.2.7 makes the Instructions and Share windows readable: their text was light on white and is dark on white again. Look only; the model and questions are unchanged.

In forced colors both flasks show a dashed fill line and a solid meniscus. The existing solution color words appear once liquid is in the flask and clear on reset.

Version 1.2.5: a second finger can no longer move or end a drag another finger started.

Version 1.2.4 makes the drag controls work with a finger: the dragged controls no longer start a page scroll, and dragging near the top or bottom of the screen scrolls the page so a far target can be reached. Nothing else changes.

Version 1.2.3 puts the whole lab on the dark glowing stage and lets you drag a step button (tare, add solute, transfer, add water, heat, cool, seed) onto the glowing balance, flask or beaker it acts on. The buttons and keyboard work as before; the model, the questions and the Lab check are unchanged.

Version 1.2.2 also lightens the red fill line on the dark stage so it stays easy to see.

Version 1.2.2 gives the Make a Solution flask a dark stage with a lit-up balance readout and chunkier tabs. Look only; the model and questions are unchanged.

Version 1.2.1 works in older school browsers that lack Object.hasOwn (Safari before 15.4, Chrome before 93): its own-key lookups use Object.prototype.hasOwnProperty.call instead. Nothing else changes.

Version 1.2.0 shows crystal growth in Solubility Curves. The beaker draws one crystal mark per 4 g of crystals (up to 63 marks for 250 g), so the pile now grows with the crystal mass instead of stopping at 32 g. Marks that are new since the last step grow from the bottom of the beaker. Drop in a seed crystal now shows a dark seed falling to the bottom, the crystals growing from it, and a status line that says how many grams crystallized out of the supersaturated solution; the Dissolved (g) readout, the graph point and the Data table show the new dissolved mass on the curve. Unchecking Cool gently still settles the beaker the same way but does not show a seed. Reduced motion shows the finished pile with no seed or growth animation. The model in `chem.js`, the serial dilution flow (Use as stock in Dilute, Use this as the new stock), the Challenges and the Lab check questions are unchanged.

Version 1.1.1 checks only the instrument in use when transferring V₁: a leftover bad graduated-cylinder reading no longer blocks a volumetric pipet, the hidden cylinder field is disabled, and a V₁ that cannot be used says so in the status line.

Version 1.1.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `SOLC`, registry id 37 in `shared/zsa-codes.js`, an extended id, so its codes are two characters longer). `?check=1` opens it; without it the Lab check is a closed section below the Data table and the lab works as before. Set up the lab picks the tab and puts the question's solute, flask, stock, pipet, mass or temperature in the controls, then starts that tab over (through the `zsa-sl:request-lab` event in `lab.js`, which also hands over the readouts' number formats); the student still tares, weighs, transfers, fills and mixes, or adds solute and moves the Temperature slider, then reads the lab's own readouts. `labcheck.js` fills every number in the questions from `chem.js` (the `zsa-sl:request-model` event) for each setup, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish, and avoid every Challenge answer. The brief is `claude/solutions-check-questions-brief.md`; there is no printed Lab check sheet yet. The rest of the lab, its science and its Challenges are unchanged.

Version 1.0.5 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.0.4 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.3 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

A high school Chemistry Unit 7 activity for lessons 550 Characteristics of Solutions,
551 Solubility Curves, 552 Molarity Calculations, and 553 Dilutions.
Open `/solutions-lab/` on the static site. There is no build step or runtime dependency.

## Files and integration

- `index.html`: shared header, instructions and Share dialogs, four keyboard tabs, lab controls, data table, footer, CSP and version.
- `chem.js`: DOM-independent calculations, significant figures, exact curve data, state transitions, parameter validation, and challenge checking. CommonJS export; browser event `zsa-sl:request-model` on the activity root.
- `lab.js`: apparatus, meniscus, particles, graph, ordered steps, keyboard interactions, data exports, and challenge views.
- `data.js`: full English to Mexican Spanish dictionary through `zsa-i18n`, and the Lab check questions (`check`, answered through `zsa:request-data`).
- `labcheck.js`: the Lab check (`?check=1`), run by `../shared/zsa-labcheck.js` with codes from `../shared/zsa-codes.js`. Mount `#zsa-sol-check` (`#zsa-sl-check` is the Snell's Law lab's mount and `.zsa-sl-check` is this lab's checkbox class).
- `lab.css`: responsive layout and reduced-motion behavior.
- `README.md` and `TESTING.md`: setup, model decisions, and validation.
- `../tests/unit/solutions-lab.test.js` and `../tests/e2e/solutions-lab.spec.js`: automated checks.
- `../tests/unit/solutions-labcheck.test.js` and `../tests/e2e/solutions-labcheck.spec.js`: Lab check checks.
- `../SPANISH_TERMS.md`: activity terminology.

The remote pH & Buffer Lab 1.0.1 was read as the reference because this checkout did
not contain its folder. The activity reuses the existing, unchanged `shared/`
header, Inter font, base styles, i18n, and embed scripts. The Style Kit v1.8,
sections 1 and 4 through 7, was read from its master Google Doc.

No accounts, saved state, tracking, or runtime network requests. Only the Lab check issues a completion code.
Experiments live only in the open page. Reloading or changing language starts fresh.
Language links preserve the current URL settings, including `from` and `embed`.
Share uses the shared dialog's clean activity URL with language, without student data.

## Parameters

Parameters can be combined. Unknown values use the defaults below. Input changes
update the settings in the URL; masses, answers, data rows and serial stock history
are never placed in the URL.

Parameter | Accepted values | Default
--- | --- | ---
`mode` | `make`, `dilute`, `solubility`, `challenge` | `make`
`solute` | Make/dilute: `nacl`, `kno3`, `kcl`, `cuso4`, `sucrose`; solubility: `kno3`, `nano3`, `nh4cl`, `kcl`, `nacl`, `nh3` | `nacl`, or `kno3` for solubility
`flask` | `50`, `100`, `250`, `500`, `1000`; dilute excludes `1000` | `250`, or `100` for dilute
`stock` | `1`, `2`, `4` M, used in dilute | `2`, or `1` for dilute with `solute=cuso4`
`temp` | Integer from `0` to `100` °C | `25`
`conductivity` | `1` opens the tester in make | off
`lang` | `es` for Mexican Spanish, otherwise English | English
`from` | Absolute HTTPS URL with hostname exactly `zornscience.org`, no credentials or nonstandard port | Chemistry course
`embed` | `1` hides shared chrome and reports height to `https://zornscience.org` | standalone

The flask labels are `50.00`, `100.0`, `250.0`, `500.0`, and `1000.` mL.
`cuso4` in Make uses the pentahydrate's molar mass; its diluted aqueous solute is
labeled CuSO₄. Dilute has the three requested presets. A valid URL can additionally
initialize another supported solute with a permitted preset molarity.
A made solution or serial stock is kept at full precision only within the page.
A fresh URL intentionally cannot restore that experimental stock.

Lesson presets:

- 550: `/solutions-lab/?mode=make&solute=sucrose&conductivity=1`
- 551: `/solutions-lab/?mode=solubility&solute=kno3`
- 552: `/solutions-lab/?mode=make&solute=nacl&flask=250`
- 553: `/solutions-lab/?mode=dilute&solute=cuso4`
- Combined: `/solutions-lab/?mode=solubility&solute=nh3&temp=0&lang=es&embed=1`
- Safe return: `/solutions-lab/?mode=make&flask=250&from=https%3A%2F%2Fzornscience.org%2Fscience%2Fchemistry%2F`

## Chemistry and measurement model

### Making a solution

Ideal behavior at 25 °C. The mass range is 0.01 to 250.00 g, measured to 0.01 g.
The class atomic masses are H 1.01, C 12.01, N 14.01, O 16.00, Na 22.99,
S 32.06, Cl 35.45, K 39.10, Cu 63.55. The resulting molar masses are exactly
58.44, 101.11, 74.55, 249.71, and 342.34 g/mol for the five listed solutes.
The hydrate work includes all nine O and ten H atoms.

`molarity (M) = moles of solute ÷ liters of solution`.
The flask's calibrated final volume is the solution volume, not a measurement of
water to add to solid. No component-volume additivity or density calculation is
used for ordinary preparation. Make and Dilute do not enforce physical solubility
limits; use the Solubility Curves mode to investigate phase separation.

Preparation is locked in order: place and tare, weigh, transfer, dissolve,
fill to the line, stopper and invert. Setup changes require Start over after taring.
Typed mass supports the same balance precision as the scoop buttons. Overfilling
permanently disables filling and mixing until Start over. There is no pour-out action.

The fill controls are schematic portions, not measured wash-bottle flow rates:
a big squirt adds 6% of the flask volume and a single illustrated drop adds 0.1%.
After adding water partway (80%), three big squirts reach 98%; use 20 small drops
for the final approach. The bottom of the concave meniscus meets the single etched
line at exactly the flask volume. Reduced motion skips swirl, inversion and crystal
animations; Heat and Cool change temperature by 10 °C immediately instead of
running their 1 °C animation timer. The slider always supports 1 °C steps.

Balance digits determine mass significant figures, including trailing decimal zeros.
Flask labels determine volume significant figures. Molarity uses the fewer of these.
Values stay unrounded internally. Scientific notation is used when necessary to
preserve significant figures. Worked solutions show the mL to L conversion.

The water misconception toggle is available only on the 1000. mL flask. It uses
an explicitly illustrative apparent molar volume of 20 mL/mol. Thus 1.00 mol of
NaCl in 1.00 L of water produces 1.0200 L and 0.9804 M in this model. This is not
a measured partial molar volume or a prediction of density. The supplied request
specified only a volume above 1.00 L and M below 1.00; both are satisfied.

Ionic solutes use a bright bulb and the label strong electrolyte; sucrose uses off
and nonelectrolyte. The model also reserves dim for future weak electrolytes.
Brightness is qualitative and independent of molarity. CuSO₄ color intensity
increases with molarity using an illustrative blue opacity; all other solutions
are colorless.

### Dilution

`M₁V₁ = M₂V₂`, with 1 the stock and 2 the diluted solution. V₂ is the total final
solution volume. Moles in the measured aliquot before and after dilution are equal.
Water added is `V₂ − V₁`, an ideal volume bookkeeping assumption after the flask
is filled to the line. It is not a density or real mixing-volume model.
Volumetric pipets are 5.00, 10.00, and 25.00 mL; the 10 mL graduated cylinder
supports 0.1 through 10.0 mL in 0.1 mL steps.
M₂ significant figures also account for stock precision and V₁ measurement precision.
Live moles-before and moles-after readouts use M₂ significant figures. Internally
and in CSV exports, mole values remain unrounded.
The particle diagram uses twelve schematic solute markers on both sides, not a
molecular count. Its liquid heights are schematic and have a minimum visible height
to keep the twelve particles distinct. Blue color decreases continuously as water is added.

Serial dilution retains exact previous concentrations and records a source-step
relationship. The serial challenge checks an actual connected chain, so two
unrelated experiments at the right concentrations do not satisfy it.

### Solubility

Every supplied table value is used unchanged, with linear interpolation between
0, 10, 20 ... 100 °C. Units are g solute per 100 g H₂O. The beaker has 100 g of
water and accepts up to 250 g of added solute. Graph axes use 10 °C and 10 g
gridlines, with 30 g labels on the default 150 g scale and 50 g labels on the
250 g scale. KNO₃ or a mass over
150 g changes the maximum to 250 g.

Solution state uses the dissolved amount. The solid graph point, live state readout,
and data table all use dissolved solute. Any crystals or undissolved solid mean
saturated. With no solid, dissolved mass above solubility + 1 g means
supersaturated; within **±1 g** means saturated, and below means unsaturated.
The abstract point-classification challenges retain their original curve rule.

At a fixed temperature, excess solid stays undissolved. Normal cooling crystallizes
the excess, and heating redissolves it. Gentle cooling can retain dissolved excess
only if no crystals were present before cooling. Any added solid seeds a
supersaturated solution immediately: dissolved solute returns to the curve and the
added grams join the crystals. The seed-crystal button adds no measurable mass. In the beaker drawing, each crystal mark stands for 4 g of crystals.
Turning gentle cooling off equilibrates the solution. This is a simplified
nucleation demonstration, not a kinetic model.

NH₃ is dissolved gas. Excess escapes, never forms crystals, and cannot be restored
by cooling unless more gas is explicitly added. Gas escaped is cumulative. Seed
and gentle-cooling controls are disabled for NH₃. Total mass added includes gas
already escaped; the dissolved amount is reported separately.

### Challenges

The first set has the exact fixed targets from the request. Preparation and
single/serial dilution challenges check actual finished experiments, with ±1%
concentration tolerance. Solubility checks include three classifications, 54 g
KNO₃ crystallized, and NH₄Cl saturation at 40 °C. Numeric answers allow ±0.5 g or
±0.5 °C; classification uses the curve's ±1 g rule. New numbers randomizes sensible
flasks, concentrations, aliquots, curve points, and temperatures. Each answer is
checked by the same model. Hints are available. The Challenges do not issue completion codes; only the Lab check does.

## Accessibility, localization and exports

Native buttons, inputs, details and dialogs support keyboard operation. Tabs use
arrow keys, Home and End. Status readouts use polite live regions. Every drawing
has a localized text alternative; data tables provide the numeric counterpart.
Table overflow is confined to its labeled, keyboard-focusable region at 360 px.
All experiment data can be copied as tab-separated text or downloaded as a CSV
with localized column headers. Copy has a selectable-text fallback. Downloads
use a local Blob, not a server. Language changes start a fresh experiment.

New terminology recorded in `SPANISH_TERMS.md`: matraz aforado, línea de aforo,
menisco, balanza, pipeta volumétrica, probeta graduada, piseta, cristal semilla,
solución insaturada, solución sobresaturada, electrolito fuerte, no electrolito,
alícuota, tarar, sacarosa, sulfato de cobre(II) pentahidratado.

ZornScience. CC BY-NC-SA 4.0.

## Version 1.0.2

Dilute mole columns now use the readouts' significant figures, hiding floating-point tails such as 0.0019999999999999996 behind the correct 0.00200 display. Download CSV still exports the original unrounded moles; Copy data follows the table.
