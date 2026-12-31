# Virtual Flame Test Lab

Version: 1.2.6

Version 1.2.6 makes the hint in the Instructions window readable: it is a darker gray on white. Look only; the model and questions are unchanged.

Version 1.2.5 stops the row of symbols under the flame from giving away the unknown. Testing the unknown used to lift the symbol of its salt. Now a symbol lifts only while its own known sample is in the flame. The flame, its color text, the Lab check and its codes are unchanged.

Version 1.2.4 uses the system palette in forced colors for the burner, hose, flame, wire loop and bottles. The chamber caption can wrap above the drawing. A selected bottle has a double border. Testing an unknown does not lift a matching symbol in forced colors. After a test the drawing uses the translated flame observation as its accessible description. Clear flame and New investigation remove the description. The usual colors and artwork are unchanged.

Version 1.2.3 lets you drag a bottle into the flame (a short press-and-hold on touch screens). The chamber glows when a bottle is over it, sparks burst in the sample's color, and a row of color chips under the flame fills in as you test each salt. Tapping still works. Salts, flame colors, the Lab check and its codes are unchanged.

Version 1.2.2 says "prueba de la llama" in Spanish, the Style Kit glossary term, instead of "prueba de llama" (title, About text and the Explain card). Nothing else changed.

Version 1.2.1 removes a second Inter `@font-face` rule from `lab.css`. It had no `font-display`, so it overrode the shared rule in `shared/zsa-base.css` for regular-weight text and the browser could hide that text for up to 3 seconds while the font loaded. The shared rule (same font file, `font-display: swap`) now applies everywhere; screenshots are identical.

Version 1.2.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `FLLC`, registry id 33 in `shared/zsa-codes.js`, an extended id, so its codes are two characters longer than those of ids 1 to 31). `?check=1` opens it; without it the Lab check is a closed section below the sample tray and the lab works as before. Set up the lab starts a fresh investigation (no tested marks, the clean blue flame) and fixes the Unknown sample to the same salt for every student, through the `zsa-ft:request-lab` event in `lab.js`, which also hands over the model and the readouts as the page prints them (the flame readout, the bottle text and the tray counter). The student then clicks the bottles and reads the flame readout and the tray counter. New investigation still picks a random unknown. The eight salts moved from `lab.js` to `model.js`, the only copy. `labcheck.js` fills every choice from `model.js` and those readouts, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish. No wrong-choice feedback or question names the Lab check's unknown; only the explanation after a right answer or Show me does. The printed Lab check sheet and key are `claude/chem-flame-test-lab-check.pdf` and `claude/chem-flame-test-lab-check-key.pdf`. The rest of the lab and its science are unchanged.

Version 1.1.3 improves keyboard and screen reader access. The sample buttons are named from the text they show (for example "Test Lithium LiCl", "Prueba Litio LiCl"), so speech control users can say what they see; the symbol on each bottle is now drawn by CSS. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Standalone static lab at `flame-test-lab/`. No runtime dependencies, accounts, tracking, storage or outside requests. Supports `?embed=1` via the existing embed helper.

## Flame tests
Eight known metal chlorides (LiCl, NaCl, KCl, CaCl₂, SrCl₂, BaCl₂, CuCl₂, CsCl) and one unknown sample chosen at random from them. Clicking or tapping a bottle places its sample in the Bunsen burner flame and shows an idealized flame color with a written observation. The tray counts how many known samples have been tested. Clear flame returns to the clean blue flame, and New investigation picks a new unknown and clears the tested marks.

The branded header provides a keyboard-accessible Instructions dialog and Share panel (copy, email, and native sharing when supported). Share links always open a fresh investigation, without the unknown or tested samples.

Only the Lab check issues a completion code, and only the Lab check fixes the unknown sample. Open investigations do not.

## Files
| File | What it holds |
|---|---|
| `index.html` | Page shell: header, workbench, sample tray, footer and instructions dialog. |
| `data.js` | Every English string and its Mexican Spanish translation, for the shared language module, and the Lab check questions (`check`). |
| `model.js` | The eight known salts: name, formula, flame color and flame readout text. |
| `lab.js` | The flame display, the tray and the readout, and the `zsa-ft:request-lab` event for the Lab check. |
| `labcheck.js` | The Lab check (`?check=1`): fills the questions from the model and hands them to `../shared/zsa-labcheck.js`. |
| `instructions.js` | The Instructions dialog. |
| `share.js` | The Share panel. |
| `lab.css` | Layout, colors and the burner illustration. |

## Changelog
- 1.2.0: Lab check (`?check=1`, prefix `FLLC`, registry id 33) with a fixed unknown; the salts move to `model.js`.
- 1.1.0: Mexican Spanish with `?lang=es` and the shared EN / ES header links. Every sentence is one full template in `data.js`.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, observations, accessible labels, the instructions and share text use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. Formulas, symbols and numbers stay unchanged. In Spanish the share link carries `?lang=es`. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.
