# Calorimetry & Enthalpy Lab

Version: 1.5.3

In forced colors the probe, ticks, cup, insulation, liquid and temperature plot use the system palette. The sample leader stays clear of the label.

Version 1.5.2 puts the lab on the dark glowing stage, moves the settings into a compact panel under the cup (the graph sits beside the cup on wide screens), and lets you drag the metal sample, the hot water or the acid beaker into the cup to start the run (the start button, and Enter or Space on the apparatus, do the same). The model, the questions and the Lab check are unchanged.

Version 1.5.1: The time axis is no longer rounded: a mark at 7.5 s now says 7.5, where it said 8. Downloaded temperatures have 3 decimals, as in the table.

Version 1.5.0 adds a third experiment, Hot water in cold water, and a Calorimeter menu for building and comparing cup designs: perfect insulation (the default, and the only calorimeter before), two foam cups, one foam cup, a paper cup or a glass beaker, each real cup with or without a lid. With a real cup the final reading includes heat traded with the cup and a 22 °C room. The student's calculation is checked against their own data, and the worked solution shows the percent error and a table of where the heat went, which adds up to 0. The comparison table has a new last column, the change from perfect insulation. The metal and acid-base experiments with perfect insulation, the Lab check questions and its settings are unchanged; new `CALC` codes carry version 1.5. Deep links: `?experiment=metal|acid|mix`, `?cup=ideal|foam2|foam1|paper|glass` and `?lid=0`.

Version 1.4.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `CALC`, registry id 20 in `shared/zsa-codes.js`). `?check=1` opens it; without it the Lab check is a closed section below the energy balance and the lab works as before. Set up the lab puts the question's settings in the controls (through the `zsa-cal:request-lab` event in `lab.js`, which also hands over the model and the thermometer and table number formats) and resets the run; the student still presses Place metal & start (or Mix solutions & start) and Go to final reading, then reads the thermometer or the Measured temperatures table. `labcheck.js` fills every number in the questions from `model.js` for each setup, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish. The printed Lab check sheet and key are `claude/chem-calorimetry-lab-check.pdf` and `claude/chem-calorimetry-lab-check-key.pdf`. The rest of the lab, its science and its own Check calculation are unchanged.

Version 1.3.3 improves keyboard and screen reader access. Section headings are now level 2 (they jumped from the page's heading 1 to level 3), with the same look. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.3.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.3.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Standalone static lab at `calorimetry-lab/`. No runtime dependencies, accounts, tracking, storage or outside requests. Supports `?embed=1` via the existing embed helper.

## Calorimetry
Copper, aluminum or iron in water, or strong HCl/NaOH neutralization. Insulated system, negligible cup heat capacity; solution density 1 g/mL and specific heat 4.184 J/(g·°C). Neutralization enthalpy −57.3 kJ/mol of water formed. Final temperatures follow energy conservation; exponential traces are illustrative and reach final values at 40 simulated seconds. Settings are held fixed during a run. Reset cancels a run; pause and final-reading controls allow inspection. Editing conditions after completion resets the trace while preserving the last four comparison rows. Download current lab data as CSV or print the selected lab.


### Real cups (1.5.0)
`calorimeter()` in `model.js`. The cup starts at the temperature of the water or solution in it and shares heat with the contents; then the contents and cup cool or warm toward a 22 °C room by Newton's law of cooling. The 40 simulated seconds stand for 5 minutes in the cup. Heat capacities (J/°C): two foam cups 6, one foam cup 3, paper cup 10, glass beaker 75. Heat flow to the room (W/°C): side 0.08, 0.12, 0.20 and 0.22, plus 0.04 through a lid or 0.12 through an open top. These are round estimates chosen for a cup of 100 to 200 g, not measurements, and the page says so: the ranking (foam, paper, glass; lid better than no lid) is the point, not the exact loss. If the room moves more heat than the experiment does, the lab says that the data cannot give a good answer.

The branded header provides a keyboard-accessible Instructions dialog and Share panel (copy, email, and native sharing when supported). Share links always open this lab with default conditions, without student data. CSV export and print retain their original behavior.

Only the Lab check issues a completion code. The open investigations, the calculation check and the comparison table do not.

Visual presentation: an instrument bench, labeled apparatus, numeric readout tiles and responsive controls. Illustrations are schematic; models are idealized and timing is accelerated.

## Learning design
- Outcomes: explain heat-flow direction; apply q = mcΔT with material-specific initial temperatures; infer positive specific heat; use limiting moles and the reaction/solution sign difference for ΔH.
- Final measurements precede the worked answer. Optional answer checking accepts 2% rounding tolerance and targets sign and unit misconceptions. Students can reveal the solution without a lockout.
- Metal temperature is limited to 5 to 95 °C in this liquid-water model. A cooler sample reverses heat flow. Equal starting temperatures provide no information for determining specific heat; this case is explained instead of dividing by zero.
- Four completed trials remain in a comparison table for one-variable investigations. Notes and trials clear on reload, with no storage or outside requests. Live screen-reader messages announce run phases, not every animation frame.

The activity opens directly into the experiment, without an introductory banner or a direct link to the other chemistry lab. The common All activities link remains available.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, feedback, SVG labels and titles, graph text, accessible labels, the CSV header row and the share title, description and link use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. In Spanish the share link carries `?lang=es`. Formulas, numeric values, units and decimal points stay unchanged. The language links reload the page, so a run in progress starts over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.
