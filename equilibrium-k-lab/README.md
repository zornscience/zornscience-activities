# Equilibrium Constant Lab

Version: 1.2.8

Version 1.2.8: typed answers can be written the usual ways. 3.60 x 10^-3, 3.60*10^-3 and 3.60 × 10⁻³ are read like 3.60e-3, and −1,420 (with a typeset minus and a comma for thousands) like -1420. Before, they were marked wrong. A decimal comma (0,0036) is still not accepted, and the feedback now says to use a decimal point. The reader is one shared file, `shared/zsa-number.js`. The questions, answers and tolerances did not change.

Version 1.2.7: the drag hint has its own line below the particle key at every size. On laptops it covered the HI count.

On phones Run and Reset share the vessel and balance panel.

Version 1.2.5: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.2.4: a second finger can no longer move or end a drag another finger started.

Version 1.2.3 drag Run onto the reaction vessel (it glows while you drag; dropping does what the button does; the button, keys and taps still work).

Version 1.2.2 gives Particle view the same scale as the reaction vessel. Before, the vessel said 1 particle = 0.05 M while the drawing below it used 0.10 mol per particle, so one mixture showed two sets of counts. Counts within 0.01 of a whole number are now drawn as whole particles.

Version 1.2.1 works in older school browsers that lack Object.hasOwn (Safari before 15.4, Chrome before 93): its own-key lookups use Object.prototype.hasOwnProperty.call instead. Nothing else changes.

Version 1.2.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `EKLC`, registry id 30 in `shared/zsa-codes.js`). `?check=1` opens it; without it the Lab check is a closed section below the Data table and the lab works as before. Set up the lab uses the Chemistry wording (plain K, RICE) and puts the question's tab, reaction, K, starting mixture and view in the controls through the `zsa-ek:request-lab` event in `lab.js`, which also hands over the readout format; it clears any run, stress, heating or prediction but does not press Run or any stress button. The student then presses Run, Add 0.050 M or Heat +25 K and reads the readout or the last Data table row. `labcheck.js` works every number from the lab's own model (`chem.js`, through `zsa-ek:request-model`) and prints it the way the readout does, so no answer is written in the code. The questions: Q for an N₂O₄ and NO₂ mixture, Q after adding Cl₂ to the PCl₅ equilibrium, [HI] at equilibrium from H₂ and I₂, K after Heat +25 K for N₂O₄, and [B] for A ⇌ B with K = 0.0100. English and Mexican Spanish. The chemistry, tabs and the other modes are unchanged.

Version 1.1.0 adds a lab bench to Explore K and Q vs K, in the dark bench look of the other virtual labs. A sealed reaction vessel shows the displayed mixture as particles (1, 2 or 5 times a power of ten per particle, chosen so the mixture and its equilibrium endpoint hold at most about 48 particles, and kept for the whole run). Each Run step converts particles from reactant to product colors, or back, so the vessel follows the concentration curves and the Data table step by step. At equilibrium, one particle reacts forward while another reacts back, so the counts hold while the reactions continue. Each species has its own mark as well as its color (plain, center dot, ring, bar). Pure solids sit at the bottom as an excess phase and are never counted. A Q vs K balance holds Q on the left pan and K on the right: the heavier side sinks, so the beam tips toward the direction of shift (Q < K tips right, toward products) by up to 16 degrees on a log scale, and levels at Q = K. In Q vs K, the beam stays level with a question mark until the shift is revealed. The vessel and the balance have text alternatives that give the particle counts, the particle size, Q, K and the direction, and a Pause motion button stops the movement. Nothing moves until the student runs or changes the mixture, and motion stops 8 seconds after the last change. With reduced motion the vessel and balance are drawn still, with the same counts and tilt and no Pause motion button. The chemistry, curves, data table, Copy data and Download CSV, tabs and the other modes are unchanged.

Version 1.0.4 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.0.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Open `/equilibrium-k-lab/`. This static activity teaches AP Chemistry Unit 7.1 to 7.8, 7.10, 7.11 and 7.12, plus Chemistry Equilibrium and RICE Tables. No build, account, persistence, tracking, runtime dependency or application network request is required. Scripts, styles, favicon and Inter font load from this repository. Shared files are unchanged.

## Files

- `index.html`: shared header, instruction and Share dialogs, footer, CSP and mode panels.
- `chem.js`: DOM-independent CommonJS model and `zsa-ek:request-model` browser event API.
- `lab.js`: controls, accessible tables and SVGs, URL settings, data exports.
- `bench.js`: the reaction vessel and the Q vs K balance for Explore K and Q vs K (`zsa-ek:request-bench` event).
- `data.js`: complete Mexican Spanish dictionary using shared `zsa-i18n`, and the Lab check questions (`check`, handed over with `zsa:request-data`).
- `labcheck.js`: the Lab check, filled from the model and run by `../shared/zsa-labcheck.js`.
- `lab.css`: scoped responsive layout and visible focus.
- `README.md`, `TESTING.md`: usage, model assumptions and verification.
- `screenshots/`: five modes in English and Spanish.
- `REPORT.md`: delivery file list, examples, terminology, numerical notes, validation and screenshots.
- `../tests/unit/equilibrium-k-lab.test.js`, `../tests/e2e/equilibrium-k-lab.spec.js`, `../tests/unit/equilibrium-k-labcheck.test.js`, `../tests/e2e/equilibrium-k-labcheck.spec.js`.
- `../SPANISH_TERMS.md`: activity terminology additions.

## Lab check

`?check=1` opens the Lab check below the Data table. Each question has a Set up the lab button that sets the tab, reaction, K and starting mixture; the student does the steps in the lab and answers. Wrong choices get feedback and can be retried; Show me appears after two wrong tries. After the fifth question the student gets a completion code to paste into Google Classroom; teachers check it at `/check/`.

Only the Lab check issues a completion code. The Q vs K predictions, the RICE and ICE tables, K Rules and Ksp checks do not.

## URL parameters

Parameters combine with `&`. Invalid or out-of-range values use defaults. Reaction and salt IDs are checked as own properties. Language switching preserves settings and reloads a fresh activity; row answers and run history are never serialized.

| Parameter | Values and default |
| --- | --- |
| `mode` | `explore` (default), `qk`, `ice`, `rules`, `ksp` |
| `rxn` | `hi` (default), `n2o4`, `pcl5`, `co`, `nh3`, `no`, `so3`, `caco3`, `ab`, `xy` |
| `k` | Positive finite K, 1e-30 to 1e30; default is the selected reaction's library K |
| `c0`, `c1`, `c2`, `c3` | Initial values in balanced equation species order, 0 to 1.00 M; atm for `caco3`. Missing values use library defaults. Solids are left out and treated as excess phases. |
| `view` | `curves` (default), `particles`, `k`. Particles support `ab` and `xy`; K magnitude supports `ab`. |
| `salt` | `agcl` (default), `agbr`, `pbi2`, `caf2`, `ag2cro4` |
| `ion` | `nacl`, `nabr`, `nai`, `naf`, `ca_no3_2`, `agno3`, `na2cro4`. A valid supplied source selects common-ion solution; otherwise pure water. |
| `ionc` | Source formula-unit molarity, 0 to 0.50 M (default 0). Only the salt's matching ions enter Ksp. |
| `course` | `chem` gives plain K and RICE with a balanced reaction R row; default AP gives Kc or Kp and ICE. |
| `lang` | `es` for Mexican Spanish; default English |
| `from` | Lesson return URL. Only HTTPS on exactly `zornscience.org`, with no credentials or nondefault port, is accepted. The lesson path follows the selected language, using `/es/` in Spanish. The course-specific fallback follows the same rule. |
| `embed` | `1` enables shared embed behavior, hides site chrome and reports height to the parent. |

Settings update the address bar. The shared Share dialog intentionally supplies a clean activity link with language only, matching the pH lab. It omits experimental settings and answers. Copy the address bar to share a configured lesson preset.

Examples:

- `/equilibrium-k-lab/?mode=qk&rxn=n2o4&c0=0.200&c1=0.0500`
- `/equilibrium-k-lab/?mode=explore&rxn=ab&k=0.0001&view=k&lang=es`
- `/equilibrium-k-lab/?mode=ksp&salt=caf2&ion=ca_no3_2&ionc=0.020`
- `/equilibrium-k-lab/?mode=ice&rxn=n2o4&k=0.0200&course=chem`

## Lesson presets

Append these queries to `/equilibrium-k-lab/`:

| Lesson | Query |
| --- | --- |
| Chemistry Equilibrium | `?mode=explore&rxn=nh3&course=chem` |
| Chemistry RICE Tables | `?mode=ice&rxn=n2o4&k=0.0200&course=chem` |
| 7.1 | `?mode=explore&rxn=n2o4` |
| 7.2 | `?mode=explore&rxn=ab` |
| 7.3 | `?mode=explore&rxn=nh3` |
| 7.4 | `?mode=ice&rxn=hi` |
| 7.5 | `?mode=explore&rxn=ab&view=k` |
| 7.6 | `?mode=rules` |
| 7.7 | `?mode=ice&rxn=hi&k=49.0` |
| 7.8 | `?mode=explore&rxn=xy&view=particles` |
| 7.10 | `?mode=qk&rxn=hi&k=50.0` |
| 7.11 | `?mode=ksp&salt=pbi2` |
| 7.12 | `?mode=ksp&salt=agcl&ion=nacl&ionc=0.10` |

## Model and rounding

Mass action uses products over reactants, stoichiometric exponents, and omits pure solids and liquids. K is dimensionless. Concentrations are ideal molarity; Kp uses partial pressures in atm. Each run and ICE answer uses 200 bisection iterations on reaction extent within nonnegative physical concentration bounds. Excess pure phases are reservoirs, so solid inventory does not bound the heterogeneous example. An all-zero closed mixture has undefined Q and cannot move.

The illustrative elementary-step forward and reverse rate products use `kf = K/(1+K)` and `kr = 1/(1+K)`. They become equal at equilibrium. These are illustrative formal rate products for teaching, not measured rate laws for the listed overall reactions. Curves use an exponential relaxation in reaction extent, conserving stoichiometry, with the exact equilibrium endpoint at step 80. The time scale has no real-time calibration. Reduced motion renders the full run immediately.

Q vs K applies stresses to the latest displayed mixture. Volume changes all participating concentrations together. Temperature changes K with the van 't Hoff relation while the instantaneous concentrations and Q stay fixed. N₂O₄ uses +57.2 kJ/mol. SO₃ is labeled exothermic but has no temperature calculation, because the supplied library gives no numeric ΔH. K otherwise stays fixed at a given temperature. Temperature is bounded to 200 to 500 K in the controls.

ICE/RICE initial values and supplied equilibrium values belong to each guided problem. The HI K-given problem honors the HI `k` preset. Other problem types carry their own lesson constants and data. All rows use text inputs. I accepts numbers; C and E accept either numeric answers or linear expressions such as `-x`, `+2x`, `0.100 - x` and `0.050 + 2x`. The parser accepts hyphens, real minus signs and U+2013, spaces, a leading plus, implicit coefficient 1, and optional multiplication signs. It rejects nonlinear operations, function calls and code. No dynamic code execution is used.

The model checks the constant term and coefficient separately. C follows stoichiometry in the predicted direction; E is I + C. Student x is nonnegative, including when the reaction shifts left. Correct rows unlock the next row. Moles problems require conversion first. Hints appear only on request. After E, Solve for x shows the supplied equilibrium relation, the HI square-root step, the separate small-x calculation and 5% check, or the exact-equilibrium method. Checking x reveals the numeric equilibrium row and its K entry. Numeric C/E answers remain valid. Internal calculations never use a rounded student x. The lesson rule remains: "For each reactant held constant, (|coefficient × x| ÷ starting concentration) × 100 should be less than 5%." The displayed percentage is the largest among those reactants. Equality at 5% fails. This forward shortcut assumes that products start at zero and that all reactant concentrations in the equilibrium expression start above zero.

In Particle view each particle has the same value as in the vessel. Fractional particles scale by area, with a labeled minimum visible size for tiny fractions. Tiny nonzero product concentrations remain in the numerical alternative. Ksp solves the complete common-ion polynomial numerically, including ions contributed by dissolution. Alongside that exact result, a separate shortcut freezes the supplied common-ion concentrations, solves for s, and reports the largest neglected ion change as a percent of its initial concentration. A failed 5% check leaves the exact result authoritative. The dissolution table shows signed C entries and symbolic E entries above their numeric concentrations. Common-ion inputs retain two or three significant figures, including trailing zeros such as 0.050. Pure-water and selected-solution values are in the data table. Different ion ratios require comparing s rather than ranking Ksp.

All lesson answers and Q readouts use three significant figures; Ksp answers use two. Values below 0.001 M or at least 10,000 use a real multiplication sign and superscript powers, for example 1.8 × 10⁻¹⁰. Decimal notation preserves significant trailing zeros. K expressions use superscript exponents and adjacent factors, such as Kc = [HI]² / [H₂][I₂]. Kp species use subscript elements; an empty denominator gives only the pressure term. Legends pair color swatches with solid line or dashed line. Concentration axes use 1, 2 or 5 times a power of ten for their step; the logarithmic Q/K line uses round decade ticks and the same number formatter.

Copy data follows the displayed precision. CSV retains the full JavaScript number precision for run concentrations, Q, rates, numeric ICE results and solubility. Unsolved symbolic rows remain symbolic in the export, so exporting does not reveal an unrequested x. Q comparisons use unrounded values with a relative log tolerance of 1e-6; when two rounded labels match but the direction is not equilibrium, a note explains the comparison.

Numerical differences from the supplied values:

- H₂/I₂ exact x is 0.1555555556 M, giving 0.0444444444 M and 0.3111111111 M, consistent with the requested rounding. K from the supplied HI equilibrium data is 49.37910884, displayed as 49.4.
- The 7.10 HI mixture uses 0.707 M as supplied: initial Q = 49.9849 and after added H₂ Q = 24.99245, equivalent to 50.0 and 25.0 at three significant figures. The Q readout uses three significant figures; comparisons retain full precision and explain any direction hidden by rounding. Initial Q is very slightly below K, rather than exactly equal, because 0.707 is rounded.
- CaF₂ in 0.020 M calcium nitrate gives exact s = 2.149426618e-5 M, displayed as 2.1 × 10⁻⁵ M at two significant figures. The common-ion shortcut gives 2.2 × 10⁻⁵ M because it neglects s in 0.020 + s. The supplied 2.2e-5 M differs at the rounding boundary; it is not forced into the calculation.
- PbI₂ in pure water gives 1.348099750e-3 M; AgCl gives 1.341640786e-5 M. Both round to the requested two-significant-figure lesson values.
- NO shortcut [NO] = 0.001264911 M and percent = 0.316227766%, displayed as 0.00126 M at the requested three significant figures and 0.32%. Both methods round to the original lesson's 0.0013 M at two significant figures.
- CaF₂ Ksp reconstructed from rounded s = 2.1e-4 M is 3.7044e-11, rounding to 3.7e-11.

## Spanish terminology added

The activity section in `SPANISH_TERMS.md` records every new activity-specific term: constante de equilibrio; cociente de reacción (Q); tabla ICE (inicial, cambio, equilibrio); tabla RICE; producto de solubilidad (Ksp); solubilidad molar; efecto del ion común; ion común; desplazamiento a la derecha; desplazamiento a la izquierda; se favorecen los productos; se favorecen los reactivos; reacción directa; reacción inversa; magnitud de K; aproximación de x pequeña; verificación del 5%; extensión de reacción; bisección; unidad fórmula; presión parcial; coeficiente neto; reacción objetivo; escala logarítmica; sólido: se omite; partículas parciales; reloj de relajación; constante transformada; molaridad; exotérmica; velocidad de reacción directa; velocidad de reacción inversa; perturbación. These include the requested glossary terms for a self-contained activity record.

Reviewed against the attached ZornScience Style Kit v1.8 (November 2, 2026), sections 1, 4, 5, 6 and 7. Spanish reaction rates use velocidad de reacción, headings use noun phrases, and lesson/home links follow the selected language. This work is limited to the repository activity, tests and glossary; no PDFs or WordPress pages were changed. The shared shell was checked against both `/ph-buffer-lab/` and `/solutions-lab/` after updating the branch to the latest main.

## Algebra and common-ion screenshots

| View | English | Mexican Spanish |
| --- | --- | --- |
| ICE/RICE after symbolic E, before solving x | [English](screenshots/ice-mid-problem-en.png) | [Español](screenshots/ice-mid-problem-es.png) |
| CaF₂ with 0.020 M calcium nitrate | [English](screenshots/ksp-common-ion-en.png) | [Español](screenshots/ksp-common-ion-es.png) |

The additional Spanish terms are expresión lineal, término constante, coeficiente de x, resolución de x, paso de la raíz cuadrada, notación científica, línea continua and línea discontinua. They are recorded in SPANISH_TERMS.md. The requested Equilibrium Constant Lab version remains 1.0.1.
