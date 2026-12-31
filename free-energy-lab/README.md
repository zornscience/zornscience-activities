# Free Energy Lab

Version: 1.2.6

Version 1.2.6: typed answers can be written the usual ways. 3.60 x 10^-3, 3.60*10^-3 and 3.60 × 10⁻³ are read like 3.60e-3, and −1,420 (with a typeset minus and a comma for thousands) like -1420. Before, Check did nothing for them. When an entry is empty or not a number, Check now says what to type, and that message replaces the last feedback, so an old "Correct answer." no longer stays up. The reader is one shared file, `shared/zsa-number.js`. The questions, answers and tolerances did not change.

The thermometer and its 273 K and 373 K marks use the system palette. The phase and temperature remain available in the readout.

Version 1.2.4 drag the thermometer (the glowing knob) up or down to set the chamber temperature; the slider still works, and a finger on the thermometer does not scroll the page.

Version 1.2.3 redraws the Particle view. The solid and the liquid rest on the floor of the box, the liquid is as close together as the solid but out of order, and no two gas particles overlap. Before, both floated in mid box and some liquid and gas particles were drawn on top of each other.

Version 1.2.2 updates the dissolving explanations to the three-factor model used on the AP 9.6 lesson pages: the solid breaks up (ΔS > 0), the water makes room (ΔS > 0) and the ions are hydrated, which orders nearby water (ΔS < 0). English and Mexican Spanish, wording only. The chemistry, data, checks and Lab check are unchanged.

Version 1.2.1 works in older school browsers that lack Object.hasOwn (Safari before 15.4, Chrome before 93): its own-key lookups use Object.prototype.hasOwnProperty.call instead. Nothing else changes.

Version 1.2.0 adds the Lab check. With `?check=1` a five-question Lab check opens below the Data table (entropy change from tables, Gibbs energy at 298 K, the crossover temperature, a catalyst and the barrier, from Gibbs energy to K) and gives a completion code (FRLC, registry id 31). Without `?check=1` it is a closed Lab check section and the rest of the lab is unchanged. English and Mexican Spanish. See "Lab check" below.

Version 1.1.0 adds lab bench drawings in the dark bench look of the other virtual labs. Entropy Explorer has a phase chamber: 27 water molecules at 1 atm with a chamber temperature slider from 150 to 500 K. Below 273 K they vibrate in a fixed lattice (more as the temperature rises), from 273 to 373 K they slide past each other under a liquid surface, and above 373 K they spread through the chamber, faster when hotter. At exactly 273 K and 373 K half the molecules are in each phase. A thermometer marks both temperatures, and a relative, schematic entropy meter rises with temperature, with a bigger jump for boiling than for melting (as for water, about 109 versus 22 J/(mol·K)). The chamber keeps its temperature when the process changes. The ΔG vs T graph is redrawn on the dark bench: the ΔG > 0 zone is shaded red and labeled not favored (Chemistry: nonspontaneous), the ΔG < 0 zone green and labeled favored (spontaneous), and a yellow marker with a drop line glides to the chosen temperature and is labeled with T only, so the answer stays hidden until Check. The graph is as wide as its card, so its text keeps its size on a phone. ΔG° and K has a linking drawing: free energy levels for reactants and products (products lower when ΔG° is negative), the relation K = e^(−ΔG°/RT), and the equilibrium mixture of a simple A ⇌ B reaction with that K (40 particles, squares for A and diamonds for B, so color is not needed). The side the student must calculate shows a question mark until the Check passes; then the mixture converts to its equilibrium counts. The mixture uses no circles, so the log scale marker is still the panel's only circle. Every drawing has a text alternative. Nothing moves until the student changes the temperature, motion stops 10 seconds after the last change, and Pause motion stops it at any time. With reduced motion every drawing is still and shows the same information. The chemistry, calculations, answer gates, Data table, Copy data and Download CSV are unchanged.

Version 1.0.4 improves keyboard and screen reader access. The data table was inside two nested scroll regions, which made two Tab stops with the inner focus ring clipped; it is now one labelled, focusable region. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science and scoring are unchanged. The lab had no completion code then; since 1.2.0 the Lab check issues one.

Version 1.0.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

A standalone, bilingual activity at `/free-energy-lab/` for AP Chemistry 9.1 to 9.7 and Chemistry, Entropy, Enthalpy & Gibbs Energy. Open through a static server, for example `npm run serve`, then visit `/free-energy-lab/`. No build step or runtime dependencies. No accounts, persistence, tracking, or requests beyond the initial local assets. All calculations run in the tab.

Worked answers and computed Data rows stay hidden until the relevant Check passes. One wrong numeric Check enables Show solution. Control and dissolving classifications reveal their explanations after a selection is checked. The formation exercise and the ΔH/ΔS to ΔG to K chain each require their own Check. Changing problem data hides the previous answer again.

## Files

- `bench.js`: the phase chamber, the ΔG vs T chart and the ΔG° to K link (`zsa-fe:request-bench` event). `lab.js` draws everything else.
- `labcheck.js`: the Lab check. `lab.js` answers its `zsa-fe:request-lab` event with the model, the course, the readouts' number formats and a setup; `labcheck.js` fills every slot in the questions (`data.js`, `check`) from the model and hands them to `../shared/zsa-labcheck.js` (with `../shared/zsa-codes.js` and `../shared/zsa-labcheck.css`).

## Lab check (`?check=1`)

`?check=1` opens the Lab check below the Data table; without it the section is there but closed. Five multiple-choice questions, each with feedback for every wrong choice (a common mistake), retry, Show me after two tries, and after the last question the first-try score and an FRLC completion code (registry id 31) that teachers read at activities.zornscience.org/check/. Set up the lab opens the question's mode from its defaults (every worked answer hidden), picks the reaction or case and, for ΔG and Temperature, types ΔH and ΔS and sets 298 K. The student then follows the question: types the two sums and presses Check products and Check reactants, or types 0, presses Check and Show solution, or presses Add a catalyst, and reads the lab's readout. The mount is `#zsa-fe-check`, outside every `#panel-*` (the panels are rebuilt on every mode change).

| # | Id (code stat) | Setup | Right answer, from `chem.js` | Wrong choices |
| --- | --- | --- | --- | --- |
| 1 | `entropy` Entropy change from tables | ΔS° Calculator, CH₄ combustion | ΔS −242.8 | 242.8 (reactants minus products), −312.7 (product coefficients left out), −37.8 (reactant coefficients left out) |
| 2 | `gibbs` Gibbs energy at 298 K | ΔG and Temperature, 2NO₂ → N₂O₄, 298 K | ΔG −4.8 kJ | 5.24 × 10⁴ (ΔS in J), −52.8 (T = 25), −110 (TΔS added) |
| 3 | `cross` The crossover temperature | ΔG and Temperature, ΔH 178, ΔS 161, 298 K | 1.11 × 10³ K | 1.11 K (ΔS in J), 904 K (ΔS ÷ ΔH), 1.11 × 10⁶ K (both converted) |
| 4 | `catalyst` A catalyst and the barrier | Kinetic vs Thermodynamic Control, H₂ + Cl₂ | Ea 54 kJ/mol after Add a catalyst | 180 (no change), 190.6 (the size of ΔG), 126 (the drop) |
| 5 | `k` From Gibbs energy to K | ΔG° and K, N₂O₄, ΔG to K, 298 K | K 6.9 | 1 (ΔG in kJ), 0.14 (+ΔG), 1.1 × 10¹⁰ (T = 25) |

Every number comes from `chem.js` (`entropy`, `entropyTable`, `thermo`, `crossover`, `control`, `toK`) through `labcheck.js`, printed with the readouts' own formats, so no answer is written in the page. The numbers are the same in AP and Chemistry (`course=chem`). The page language is set at load (the EN / ES links reload the page), so the check is built once in that language. The Lab check strings have their own Mexican Spanish table (`check.es` in `data.js`), because the Lab check's Check button is "Comprobar" in every lab while this lab's own Check buttons say "Verificar". Example code: `FRLC-03EV-SG00-2K8H-Z11` (4 of 5 first try, question 2 wrong first, November 30, 2026). The student sheet and key are `claude/chem-free-energy-lab-check.pdf` and `claude/chem-free-energy-lab-check-key.pdf`.

## Modes

- **Entropy Explorer:** eight sign predictions, solid/liquid/gas boxes, volume comparison, gas-mole changes, hydration, and normalized Maxwell-Boltzmann style argon speed distributions at 300 K and 400 K.
- **ΔS° Calculator:** coefficient-weighted sums checked independently, an absolute S° table, and an unknown S°(NO₂) problem. Inputs accept numbers or sums such as `213.7 + 2 × 69.9`. The Data table initially shows reaction coefficients and reference S° values; calculated rows appear only after both sums pass. Elements have nonzero absolute entropy.
- **ΔG and Temperature:** editable ΔH/ΔS, a 100 to 2000 K slider and numeric alternative, explicit J-to-kJ conversion, an answer check with a conversion-mistake diagnostic, a shaded straight-line graph, crossover calculation, four sign cases, and the SO₃ formation method. The SO₃ preset uses formation data only, without inventing temperature data.
- **Kinetic vs Thermodynamic Control:** independent reference ΔG and activation barrier, catalyst, heat and light interventions, a rate meter, and classification checks. Ea and rate are illustrative. Heating changes the kinetic comparison while holding the displayed reference ΔG fixed.
- **ΔG° and K:** both calculation directions, a −60 to +60 kJ slider, a logarithmic K marker, and a ΔH/ΔS to ΔG to K chain. Calculations use R = 8.314 J/(mol·K) and retain the exponent internally.
- **Dissolving and Coupled Reactions:** salt classification, hydration diagrams showing water orientation, and keyboard-operated partner selection with signed Gibbs-energy addition and actual stoichiometric cancellation.

## URL parameters

Parameters combine. Unsupported strings, empty numeric values, nonfinite values, and out-of-range numbers fall back to defaults. `rxn` takes priority over `case` when both are supplied. A reaction ID is interpreted within the selected mode.

| Parameter | Values and defaults |
| --- | --- |
| `mode` | `entropy` (default), `ds`, `dg`, `control`, `k`, `coupled` |
| `rxn` or `case`, entropy | `water` (default), `combustion`, `caco3`, `argon`, `haber`, `nacl`, `expansion`, `melting` |
| `rxn` or `case`, ds | `ch4` (default), `nh4cl`, `no2`, `haber` |
| `rxn` or `case`, dg | `haber` (default), `caco3`, `n2o4`, `so3`, `all`, `never`. The last two are illustrative sign cases. |
| `rxn` or `case`, control | `sucrose` (default), `hcl`, `unfavored` |
| `rxn` or `case`, k | `haber` (default), `acetic`, `n2o4`, `no` |
| `rxn` or `case`, coupled | `nh4no3` (default), `caco3`, `iron`, `mercury` |
| `dh` | For dg: −10000 to +10000 kJ, default from the selected reaction |
| `ds` | For dg: −10000 to +10000 J/K, default from the selected reaction |
| `t` | For dg: 100 to 2000 K, default 298 K |
| `course` | `chem` selects Chemistry; any other value selects AP |
| `lang` | `es` selects Mexican Spanish; any other value selects English |
| `from` | Absolute HTTPS lesson URL on exactly `zornscience.org`, without credentials or a nondefault port. Its path follows the selected language. Invalid URLs use the course fallback. |
| `embed` | `1` enables the existing shared embed behavior |

AP uses thermodynamically favored, J/(mol<sub>rxn</sub>·K), kJ/mol<sub>rxn</sub>, and ΔG°. Chemistry uses spontaneous, J/K, kJ, and ΔG. Chemistry supplies NH₃ S° = 192.8, Haber ΔS = −198.1, and CaCO₃ ΔH = 178, ΔS = 161. AP supplies NH₃ S° = 192.5, Haber ΔS° = −198.8, and CaCO₃ ΔH° = 178.3, ΔS° = 160.6. All quoted reaction energies refer to the stoichiometric equation as written.

Language links preserve URL settings and reload a fresh activity. Answers and in-tab changes are not saved. The shared Share dialog supplies a fresh canonical activity URL and selected language, without student state, embed, or source lesson. Lesson return links and the home link follow `/es/` for Spanish.

## Lesson presets

All paths below start with `/free-energy-lab/`.

| Lesson | Query |
| --- | --- |
| AP 9.1 | `?mode=entropy` |
| AP 9.2 | `?mode=ds&rxn=ch4` |
| AP 9.3 | `?mode=dg&rxn=haber` |
| AP 9.4 | `?mode=control&case=sucrose` |
| AP 9.5 | `?mode=k&case=haber` |
| AP 9.6 | `?mode=coupled&case=nh4no3` |
| AP 9.7 | `?mode=coupled&case=iron` |
| Chemistry Entropy, Enthalpy & Gibbs Energy | `?mode=dg&rxn=caco3&course=chem` |

Additional examples:

- `/free-energy-lab/?mode=dg&dh=40&ds=100&t=600&lang=es`
- `/free-energy-lab/?mode=dg&rxn=so3`
- `/free-energy-lab/?mode=entropy&case=argon&lang=es`
- `/free-energy-lab/?mode=ds&rxn=no2`
- `/free-energy-lab/?mode=k&case=acetic&lang=es&embed=1`
- `/free-energy-lab/?mode=coupled&case=mercury`

## Accessibility and data

Tabs support Arrow Left, Arrow Right, Home and End. Native controls, partner selection and numeric temperature entry support the keyboard. Visible focus, live feedback, SVG descriptions, text explanations and captioned tables provide alternatives to every graphic. Nothing requires dragging or animation. The layout fits 360 px, and reduced motion is respected.

The Data table describes the current mode. Copy data follows the displayed table, with a selectable-text fallback. Calculated rows use the lesson precision without trailing-zero padding; reference values keep their supplied precision. Download CSV uses up to fifteen significant figures and typographic scientific notation, preserving precision for review without displaying programming exponent notation. Model calculations retain the original numbers. Graph ticks follow the existing 1, 2, 5 scale helper. The logarithmic K axis uses equally spaced powers of ten.

## Implementation and scope

`chem.js` is DOM-independent and exports CommonJS for tests. In the browser it answers `zsa-fe:request-model` with `event.detail.receive(api)`. `lab.js` creates views with DOM methods. `data.js` configures the unchanged shared i18n module, holds the Lab check questions and answers `zsa:request-data` with them; it also exports CommonJS for tests. The shell uses shared header dialogs, Inter, base and header CSS, i18n and embed scripts, one CSP, and versioned assets.

Reviewed against the supplied ZornScience Style Kit sections 1, 4, 5, 6 and 7. New terminology is recorded in `../SPANISH_TERMS.md`. No shared files, WordPress content, worksheets, or PDFs are changed. The shared shell, model API, scientific notation and graph conventions were checked against Reaction Energy Lab, Equilibrium Constant Lab and Solutions Lab. The home catalog includes the activity in both languages.

See [TESTING.md](TESTING.md) for checks and [REPORT.md](REPORT.md) for the delivery report, numerical notes and screenshots. ZornScience, CC BY-NC-SA 4.0. Local Inter font, SIL OFL 1.1.
