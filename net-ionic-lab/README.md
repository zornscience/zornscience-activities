# Net Ionic Reactions Lab v1.1.0

Standalone observation simulation based on the ten mixtures in U3.A4 Net Ionic Summative Lab. Uses the existing ZornScience shared design tokens, logo and embed script. No data entry, tracking or external requests. Only the Lab check issues a completion code, and it is kept in the browser; nothing is sent.

Select a mixture, mix reagents, observe, and watch a precipitate settle automatically or reveal the net ionic equation. Reset cancels the animation. Reduced motion shows the result immediately. Native dialogs support keyboard dismissal.

Solutions use the concentrations specified in the source lab: 1 M sodium chloride and sodium hydroxide, all other solutions 0.1 M. Equal 10 mL portions, room temperature; zinc is a small strip. Visual times and textures are illustrative rather than measured kinetics. The source pre-lab questions are outside the simulation scope.

Validation: JavaScript syntax check; Chromium interaction checks for all ten mixtures, resets, five settling states, dialogs and mobile overflow. Existing shared code is unchanged.

Version: 1.2.6

Version 1.2.6 makes the Instructions and Share windows readable: their text was light on white and is dark on white again. Look only; the model and questions are unchanged.

In forced colors the beaker outline, graduations and labels use system colors. The original observation names the result only after mixing. Check the 20 mL mark against the surface as the solid settles.

Version 1.2.4: a second finger can no longer move or end a drag another finger started.

Version 1.2.3 makes the drag controls work with a finger: the dragged controls no longer start a page scroll, and dragging near the top or bottom of the screen scrolls the page so a far target can be reached. Nothing else changes.

Version 1.2.2 puts the lab on the dark game stage. Drag either reagent bottle (or the Mix reagents button) into the beaker to mix; the button and its keys still work, and the observations, equations and Lab check are unchanged.


Version 1.2.1 waits out the five seconds before a precipitate settles with a single timer instead of an animation loop that ran 60 times a second and did nothing, then animates the settling as before. Reset cancels the timer as well as the animation. What the student sees and when is unchanged; the page is idle during the wait (about 26 ms of main thread work a second at a 4x CPU slowdown before, almost none now).

Version 1.2.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `NLC`, registry id 24 in `shared/zsa-codes.js`). `?check=1` opens it; without it the Lab check is a closed section below the bench and the lab works as before. The reagents and the ten mixtures moved unchanged from `lab.js` to `model.js`, which hands them to `lab.js` with one event (no globals). Set up the lab selects the question's mixture through the `zsa-ni:request-lab` event in `lab.js` (which also hands over the model and the lab's own text format) and leaves the beaker empty; the student still presses Mix reagents, waits for Mixed and opens Reveal the chemistry. `labcheck.js` fills every equation and explanation in the questions from `model.js`, printed as the lab prints them in the page language, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish. The printed Lab check sheet and key are `claude/chem-net-ionic-lab-check.pdf` and `claude/chem-net-ionic-lab-check-key.pdf`. The rest of the lab and its science are unchanged.

Version 1.1.3 improves keyboard and screen reader access. Section headings are now level 2 (they jumped from the page's heading 1 to level 3), with the same look. The reaction numbers and the small section labels are darker to reach 4.5:1 contrast. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

The beaker starts empty. Both solutions pour sequentially in 10 mL portions, with volume-driven liquid height, mouth-connected streams, bottle tilt and horizontal liquid surfaces. The zinc trial adds 10 mL lead nitrate before lowering the metal strip. Reduced motion uses static sequential additions. Reset and switching trials cancel pending frames.

Precipitates begin settling five seconds after mixing completes, then animate downward over 3.5 seconds. Zinc and soluble mixtures do not settle. Reduced motion shows the settled state after the same delay. Reset and trial changes cancel the pending settling animation.

The compact bench crops unused SVG margins and caps its desktop height relative to the viewport, keeping the observation panel visible on standard laptop displays. Small screens retain proportional apparatus sizing.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, mixture names, phase and status messages, observations, the chemistry explanations, SVG labels, accessible labels, the instructions dialog and the share title and link use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. Instruction steps that name a control in bold are rebuilt from one Spanish template each. In Spanish the share link and email carry `?lang=es`. Formulas, charges, state symbols, numeric values, units and decimal points stay unchanged. The language links reload the page, so a mixture in progress starts over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.
