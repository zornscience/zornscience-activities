# Equilibrium Sandbox

Version: 1.5.4

On phones, the controls follow the vessel and state, with the detailed measurements and graph below. Both systems have taller sliders and larger graph labels.

Version 1.5.3 makes the drag controls work with a finger: the dragged controls no longer start a page scroll, and dragging near the top or bottom of the screen scrolls the page so a far target can be reached. Nothing else changes.

Version 1.5.2 puts the lab on the dark glowing stage with the vessel first and the conditions in a compact panel under it. You can drag either end of the vessel to change its volume, and drag the add and remove buttons onto the vessel. The sliders and buttons still work, and the model, the questions and the Lab check are unchanged.

Version 1.5.1: The time axis is no longer rounded: a mark at 7.5 s now says 7.5, where it said 8. Downloaded numbers have 6 significant digits, where they had up to 17.

Version 1.5.0 adds a second reaction system, ions in water: Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺, the reaction in the Le Châtelier's Principle lesson. The Reaction system menu switches between it and the gas system, which stays the default and is unchanged. Students add Fe(NO₃)₃, KSCN (a common ion), AgNO₃ (Ag⁺ removes SCN⁻ as solid AgSCN) or KNO₃ (ions that take no part), or change the temperature, and compare a start tube with the tube now, a particle view, the concentrations, Kc and Qc, both rates and a live graph. `?system=ions` opens it. The Lab check keeps its five gas questions; Set up the lab goes back to the gas system. New `EQLC` codes carry version 1.5. Files: `ions.js` (screen) and `ions` in `model.js`.

Version 1.4.2 makes the running lab much lighter. Every quarter second the lab used to rebuild the four tiles, the vessel with up to 120 molecules and the whole graph from text. Now the tiles are made once and only changed text is written, the vessel is drawn again only when the volume or the number of molecules shown changes, and the graph keeps its parts and the text of each point, adding new points to the end of each line and working out x or y again only when an axis grows. The graph and readouts look exactly as before. While the vessel and the graph are both scrolled fully out of view the clock keeps running and recording (so the graph, the CSV and the 3600 point limit are unchanged), but nothing is drawn until one of them is back, and the molecules' drift animation pauses while the vessel is out of view. Because the vessel is no longer rebuilt four times a second, the molecules now show the gentle 2 px drift that `lab.css` always described, instead of restarting it every quarter second. Measured at a 4x CPU slowdown, script time per second drops from about 27 to 4 ms at equilibrium and from about 68 to 35 ms with 3000 points recorded, and out of view the page drops from about 440 to 20 ms of main thread work a second. The model, readouts, Lab check and completion code are unchanged.

Version 1.4.1 starts the run paused when the visitor's device asks for reduced motion, with a Play button and a note (Reproducir in Spanish); Advance 1 s still steps the model. Reset experiment stays paused too. Set up the lab for the Lab check still pauses the run as before.

Version 1.4.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `EQLC`, registry id 26 in `shared/zsa-codes.js`). `?check=1` opens it; without it the Lab check is a closed section below the explanation panel and the lab works as before. Set up the lab puts the lab in its starting equilibrium (as Reset experiment does), chooses N₂O₄ in the Add or remove substance menu and pauses the run (the Pause button reads Resume), so the readouts do not drift. The student then presses + 0.10 mol, or clicks the Volume or Temperature slider and presses Home or End, and reads the Kc tile, the pressure tile or the Reverse rate number. The `zsa-eq2:request-lab` event in `lab.js` hands the check the model, the starting state, the button step, the slider limits, the pressure formula and the readout formats that the tiles and rate numbers use, and `labcheck.js` fills every number in the questions from them, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish. The printed Lab check sheet and key are `claude/chem-equilibrium-lab-check.pdf` and `claude/chem-equilibrium-lab-check-key.pdf`. The rest of the lab and its science are unchanged.

Version 1.3.3 improves keyboard and screen reader access. Section headings are now level 2 (they jumped from the page's heading 1 to level 3), with the same look. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.3.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.3.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Standalone static lab at `equilibrium-lab/`. No runtime dependencies, accounts, tracking, storage or outside requests. Supports `?embed=1` via the existing embed helper.

## Equilibrium
N₂O₄(g) ⇌ 2 NO₂(g), ΔH° = +57.2 kJ/mol. Initial amounts: 2 mol N₂O₄ and 0.2 mol NO₂, equilibrated in 5 L at 298 K. Kc(298 K) = 0.150. The model computes equilibrium by atom-conserving reaction extent and uses an illustrative reversible elementary-step rate law to show ongoing forward and reverse reactions. It does not claim experimental kinetics. Kc varies via constant-enthalpy van ’t Hoff; pressure uses the ideal gas law. Substance removal is clamped at zero. Changes remain available while paused. Graph contains up to 3,600 samples; reset to start another run.


## Ion system (1.5.0)
Start: 100 mL made from 0.20 mmol Fe³⁺ and 0.15 mmol SCN⁻, at equilibrium at 298 K. Kc = 140 at 298 K and ΔH° = −6 kJ/mol are rounded from published values (K₁ = 114 at 25 °C and ionic strength 1.28, ΔH° = −1.6 kcal/mol; calorimetry in 1 M perchlorate, Analytical Sciences 1992, 8, 521, about −6 kJ/mol). Kc between 278 K and 348 K follows van 't Hoff, so it changes only from 167 to 99. Each press adds 0.05 mmol of a solid salt, at most ten of each, with no change in volume. AgSCN (Ksp about 1.0 × 10⁻¹²) forms completely and at once. Higher thiocyanate complexes, FeOH²⁺ and ionic strength effects are left out. The rates are illustrative (0.25 Kc[Fe³⁺][SCN⁻] and 0.25[FeSCN²⁺]) and the tube color is an illustration.

The branded header provides a keyboard-accessible Instructions dialog and Share panel (copy, email, and native sharing when supported). Share links always open this lab with default conditions, without student data. CSV export and print retain their original behavior.

Only the Lab check issues a completion code. Free exploration, the graph and the CSV do not.

Visual presentation: an instrument bench, labeled apparatus, numeric readout tiles and responsive controls. Illustrations are schematic; models are idealized and timing is accelerated.

## Learning design
- Outcomes: distinguish immediate concentration changes from reaction shifts; use Qc/Kc; distinguish changes in Kc from composition changes; explain equal, ongoing reaction rates.
- Students use their worksheet for predictions and explanations. The activity provides free exploration, one-second stepping, a concentration graph and dynamic reaction rates; it contains no guided investigation, answer fields or guided evidence table.
- Illustrative rates: forward = 0.25 Kc [N₂O₄], reverse = 0.25 [NO₂]², expressed in mol/(L·simulated s). The chosen constants are not experimental; the elementary-step assumption is explicit. Adaptive, amount-limited substeps conserve atoms and avoid negative amounts.
- CSV includes temperature, volume, Kc, Qc and both rates.

The activity opens directly into the experiment, without an introductory banner or a direct link to the other chemistry lab. The common All activities link remains available.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, the instructions dialog, the share panel and share text, state and explanation messages, rate notes, graph axis text and SVG titles, accessible labels, the CSV header row and the printed page use the activity's `data.js`. Every sentence is one full template with placeholders, so Spanish keeps its own word order. Formulas, numeric values, units and decimal points stay unchanged. In Spanish the share link carries `?lang=es`. The EN / ES links reload the page, so a running experiment starts fresh. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.

## Changelog
- 1.4.1: Reduced motion. With prefers-reduced-motion on, the run starts and resets paused, the button reads Play, and the explanation says why. Nothing changes without that setting.
- 1.4.0: Lab check (`?check=1`, prefix `EQLC`, registry id 26) with English and Mexican Spanish questions, and the `zsa-eq2:request-lab` event in `lab.js`.
- 1.3.0: Mexican Spanish with `?lang=es` and the shared EN / ES header links. Every sentence is one full template in `data.js`.
