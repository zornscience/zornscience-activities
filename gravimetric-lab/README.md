Version: 1.2.6

Version 1.2.6 makes the Instructions and Share windows readable: their text was light on white and is dark on white again. Look only; the model and questions are unchanged.

On phones the existing bench and balance reading sit beside the current action. The busy button keeps keyboard focus and ignores repeat presses. On completion focus follows the result if the student stayed on the button.

Version 1.2.4 redraws the glassware: the beaker, Büchner flask and funnel with a rubber stopper, reagent bottle, graduated cylinder and desiccator now have thick glass, highlights, liquid surfaces that appear only while the liquid is there, and blue desiccant beads. Steps, readings and the Lab check are unchanged.

Version 1.2.3 makes the apparatus move: the flame flickers, the solutions shimmer and the instrument lights pulse (all switched off for people who prefer reduced motion). It also puts the bench first and full width, with the step and its one big button in a bar under it (the long chemistry note opens on hover or focus), and bubbles rise in the beaker while it holds the solution.

Version 1.2.2 gives the bench a dark, glowing look like the other redesigned labs. Each step now lights up the piece of equipment it uses; drag the step button onto it (or just click the button, or use the keyboard). The steps, masses, Lab check and its codes are unchanged.

Version 1.2.1 changes one Spanish term: the clay triangle is now "triángulo de porcelana", as in the Crucible Oxide Lab and in Mexican school catalogs (it was "triángulo de arcilla"). It appears in the equipment list and the drying step. The science, the Lab check and its codes are unchanged.

Version 1.2.0 adds the Lab check: five questions a student answers while doing the lab, with feedback on each wrong choice, Show me and a `GRLC` completion code. It is closed by default; `?check=1` opens it (see Lab check below). The lab's numbers now live in one file, `model.js`, which `lab.js` reads; the procedure, the balance readings and every string a student sees outside the Lab check are unchanged.

Version 1.1.3 improves keyboard and screen reader access. Section headings are now level 2 (they jumped from the page's heading 1 to level 3), with the same look. The phase names in the step bar are darker to reach 4.5:1 contrast. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Realistic illustrated bench simulation of U6.A2 gravimetric analysis. No data-entry fields, persistence, or network requests. The simulation starts with sodium carbonate, identified as sample A. Uses the existing shared ZornScience branding and header controls. Heat, cool, precipitate, settle, filter, wash, and dry to constant mass. Model assumes quantitative recovery; residual moisture adds 0.032 g to the first precipitate weighing.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, step titles, instructions, action buttons, observations, SVG labels, title and description, accessible labels, the result and the share title, description and link use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. In Spanish the share link carries `?lang=es`. Formulas, numeric values, units and decimal points stay unchanged. The language links reload the page, so a procedure in progress starts over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.

## Lab check (1.2.0)

Open **Lab check** below the bench and the control card, above "About this simulation", for five questions a student answers while doing the lab: Mass by difference; Constant mass; Mass of the precipitate; Moles from the mole ratio; and Identify the unknown. It is closed by default. Link straight to it with `?check=1`; it also works with `?lang=es` (for example `?check=1&lang=es`). Without `?check=1` the lab looks and runs as before: the check does nothing to the lab until a student presses "Set up the lab". The printed Lab check sheet and key are `claude/chem-gravimetric-lab-check.pdf` and `claude/chem-gravimetric-lab-check-key.pdf`.

Each question's "Set up the lab" button starts the procedure over with the question's unknown and runs the steps already done, so the bench looks as it would after them. Question 1 starts at step 1 with Unknown A (sodium carbonate): the 3rd press of the action button weighs the empty crucible (18.642 g) and the 7th the crucible + carbonate (20.642 g). Questions 2 to 4 start with Unknown A after 19 steps, at Cool & weigh paper + solid: the next three presses read 2.519, 2.487 and 2.487 g. Question 5 starts the same way with Unknown B (potassium carbonate): 2.078, 2.046 and 2.046 g. Students should not press Reveal the unknown for question 5. A wrong pick shows that choice's own feedback, two misses offer Show me, and Previous, Next and Start over move through the questions. The score is the number right on the first try.

When all five are done, the section shows the score in words ("4 of 5 right on the first try.") and a `GRLC` completion code, for example `GRLC-01SP-SG02-2F0H-NWC` (4 of 5, one Show me). It is registry id 21, setting `Lab check`, slug `gravimetric-lab`, in `../shared/zsa-codes.js`; the teacher checker shows the score and a 0 or 1 for each question. The prefix is `GRLC` because `GLC` is the Gas Laws and KMT Lab check.

Files: `model.js` holds the lab's numbers (empty crucible 18.642 g, 2 g sample, filter paper 0.598 g, 0.032 g of residual water on the first precipitate weighing, CaCO₃ 100.09 g/mol and the three carbonate molar masses) and `readings(unknown)`, the masses the balance shows. `lab.js` asks for it with a `zsa-gv:request-model` event and answers a `zsa-gv:request-lab` event on the activity root with `model`, `setup({unknown, step})` and `format` (`g3`, the balance's three decimals; `mol5`; `mm2`). There are no globals. `data.js` holds the question data and every English sentence with its Mexican Spanish. `labcheck.js` fills every number from `model.readings()`, rounding each reading to what the balance shows first, so the page source does not mark the right choice, then starts the shared runner (`../shared/zsa-labcheck.js`, with `../shared/zsa-codes.js` and `../shared/zsa-labcheck.css`). The mount is `#zsa-gv-check`.
