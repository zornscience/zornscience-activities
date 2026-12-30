# Equipotential & Electric Field Mapping

Version: 1.3.2

On phones the selected charge slider, grid and voltmeter share the bench. Only the pointer that started a drag can move or release it.

Version 1.3.1: In Spanish, dashed lines are "discontinua", the Style Kit word.

Version 1.3.0 adds a Lab check: `?check=1` (add `&lang=es` for Spanish) opens five multiple-choice questions under the lab, each with Set up the lab, feedback on every wrong choice, Show me after two wrong tries, and a completion code (`ELC`, registry id 18) that the teacher checker reads. Set up the lab loads the question's starting setup and puts the probe where the question starts; the student moves the probe with the arrow keys. Every number in the questions comes from `model.js` (`FieldModel.sample`, `preset` and the new `format`, which the readouts now use too) through `labcheck.js`; `data.js` holds the questions and their Mexican Spanish, and `../shared/zsa-labcheck.js` runs them. The questions match the printable Lab check sheet (`phys-equipotential-lab-check.pdf` and its key). Without `?check=1` the lab looks and works as before.

Version 1.2.3 improves keyboard and screen reader access. The two charge buttons are named from the text they show ("Positive +0.10 nC, add charge"), in English and Spanish. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.2.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.2.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

An offline-capable, buildless point-charge sandbox with ZornScience branding. Open `index.html` through a static server. Published at https://activities.zornscience.org/equipotential-lab/.

Drag up to twelve signed charges, move the virtual voltmeter probe, change charge magnitude, select presets, and toggle equipotentials, field vectors, and a potential color map. Keyboard arrow keys move focused charges and probe; Shift increases the step. Delete removes a focused charge. No student observations or data are collected or stored. Share links open a fresh lab.

`model.js` computes the three-dimensional Coulomb potential and field in a plane, with charge in nC and position in cm. The meter reference is infinity. Readouts are suppressed within 1.2 cm of point charges. This is not a numerical solution of finite conductive paper with fixed-voltage electrodes. Contours use triangular interpolation on a 0.4 cm mesh. The field arrow length scale is compressed, and color intensity is clamped for readability.

`lab.js` handles rendering and interaction. `instructions.js` and `share.js` preserve the reference Metals Lab header behavior. Styling is local; shared resources are unchanged.

Version 1.1.0 adds optional predict, explore, reveal sequences targeting distance scaling, equipotential geometry and zero-potential versus zero-field misconceptions. Each sequence resets a known configuration and hides visual explanations until requested. Editing the charge arrangement returns to free exploration. A live dashed contour passes through the probe's current voltage; a gold local field arrow indicates the direction of decreasing potential. Neither overlay records measurements. Field-map caching avoids recalculating the entire contour map during ordinary probe movement. Larger targets, tap placement, keyboard controls, text readouts and optional layers support accessible exploration.

## Mexican Spanish

Version 1.2.0 adds Mexican Spanish. Use `?lang=es` or the shared EN / ES header links; English is the fallback. All student text, the instructions, the four explorations and their explanations, control labels, voltmeter and field readouts, spoken labels for the charges and the probe, status messages, the model note and the share title, description and status messages come from `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. The opening instruction, which holds a bold section name, is rebuilt in Spanish from one template around that name. In Spanish the share link carries `?lang=es`. Symbols, formulas, units, numbers and decimal points stay unchanged, and the meter markings (V DC, COM, V Ω, OL) stay as printed on a real meter. The language links reload the page, so a charge arrangement starts over. See `../SPANISH_TERMS.md` for choices beyond the Style Kit glossary.
