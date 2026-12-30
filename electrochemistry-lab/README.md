# Electrochemistry Cell Builder

Version: 1.5.6

Phone layouts keep playback, status and the same cell drawing together. Solution captions have larger type.

Version 1.5.5: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.5.4: a second finger can no longer move or end a drag another finger started.

Version 1.5.3 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.5.2 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Version 1.5.1 makes the view controls easier to tap: the Show particles and Show explanations checkboxes and the Speed select are now at least 44 px tall (they were 25 px and 36 px). Styles only; the science, scoring and completion code are unchanged.

Version 1.5.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `ELLC`, registry id 25 in `shared/zsa-codes.js`). `?check=1` opens it; without it the Lab check is a closed section below the cell and the lab works as before. Set up the lab chooses the question's example, cell type and power supply (through the `zsa-ec:request-lab` event in `lab.js`, which also hands over the model and the voltmeter, status line and beaker label formats) and clears the particle sample; it never runs the cell, so the student still reads the voltmeter, the beaker labels, the status line or the electron flow line, or presses Step once. `labcheck.js` fills every number in the questions from `model.js` for each setup, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish. The printed Lab check sheet and key are `claude/chem-electrochemistry-lab-check.pdf` and `claude/chem-electrochemistry-lab-check-key.pdf`. The rest of the lab and its science are unchanged.

Version 1.4.3 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.4.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.4.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Static, private-data-free AP Chemistry lab at `/electrochemistry-lab/`. No runtime dependencies, network requests, storage or accounts. Only the Lab check issues a completion code; the cell builder and its particle sample do not. Shared font, embedding helper and branded Instructions/Share header are retained. The promotional banner, standalone reaction panel and prediction section remain removed.

## Learning outcomes

Students identify oxidation at the anode and reduction at the cathode, connect microscopic electron/ion transfer to electrode mass changes, calculate standard potentials from reduction potentials, explain why a bridge maintains electrical neutrality, and distinguish spontaneous galvanic reactions from power-driven reverse reactions. Swapping the half-cells changes spatial orientation without changing chemistry.

## Design decisions

The initial Zn/Cu example is assembled and paused. Example choices change one metal at a time; students can also clear the bench and build using drag/drop or keyboard/touch Place buttons. Focus is preserved when solution/placement controls redraw. Actionable messages explain incomplete circuits and mismatched solutions. Slow playback, ion/explanation switches and Step once reduce visual load. Instructions offer short observation/comparison prompts rather than a compulsory quiz. The optional calculation drawer connects E° to reduction potentials beside the instrument.

The meter is a separate negligible-current branch across the electrodes. Electron markers follow the main load or DC-supply circuit, not the meter branch. The display gives calculated standard reaction potential (including its negative sign in powered mode), not a solved terminal voltage under load. The supply voltage is shown separately. Resistor and source symbols are schematic; resistance/current are not calculated.

## Particle model

Each Step once advances one balanced reaction event. The least common multiple of electron counts determines atoms dissolved/deposited. Zn/Ag transfers 2 electrons while losing 1 Zn atom and depositing 2 Ag atoms. Twelve events form a finite illustrative sample; run stops at its end. The tracked cathode-ion pool begins with enough ions for the sample; dissolution adds tracked ions at the anode. Neutral atoms build up along the cathode; notches mark anode atom loss. These tracked particles are a small window into standard-state reservoirs, not the entire solution or its concentration. Moving markers show pathways, not particle inventories, reaction rate or elapsed chemical time.

K⁺ moves toward the cathode and NO₃⁻ toward the anode; neither electrons nor metal ions are shown crossing the salt bridge. The motion and count views are complementary: motion is qualitative, while event counts conserve charge and metal atoms. The model exports corresponding ion-transfer counts for verification. Animation speed changes presentation only. Pause freezes motion/events; Step once works without animation. Hidden tabs pause automatically. Reduced-motion preference freezes traveling markers while retaining explicit stepping and event counts.

## Assumptions and publication

25 °C, unit ion activities (approximately 1 M), fixed standard potential and ideal external power source. Only selected metal/metal-ion couples are included; competing aqueous reactions, resistance and overpotential are excluded. Electrolytic mode reverses the selected reaction and runs only with applied voltage strictly above |E°|, up to 10 V. Standard-state identical half-cells read 0 V but cannot run. Mismatched solutions are not simulated.

Publish with the existing GitHub Pages site. Canonical URL: `https://activities.zornscience.org/electrochemistry-lab/`. Append `?embed=1` for supported embedding; the shared resize helper handles layout. No external libraries are requested by the activity.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, status and feedback messages, half-cell labels, SVG labels, title and description, sample counts, accessible labels and the share title, description and link use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. Event messages have one template for each singular/plural combination of atoms lost and deposited. In Spanish the share link carries `?lang=es`. Formulas, symbols, charges, numbers, units and decimal points stay unchanged; the multimeter terminal label COM stays as printed on real meters. The language links reload the page, so a sample in progress starts over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.
