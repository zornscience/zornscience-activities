# Metals, Nonmetals & Metalloids Lab

Version: 1.2.5

On phones the inspection light slider has a 44 px touch target. The equipment caption can wrap above the drawing at a readable size.

Version 1.2.4: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Redrawn on a dark glass stage like Titration; on phones the unknowns and tests are one row each so the bench shows first.

Version 1.2.2 grab the drawn equipment: slide the lamp, pull the pestle down onto the solid, lower or lift the probes, lower the pipette over the tube and carry the tube to the waste beaker; each does what its button does, the buttons and keys still work, and a finger on the equipment does not scroll the page.

Version 1.2.1 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

## Lab check (1.2.0)

Open **Lab check** below the bench, above "About this simulation", for five questions a student answers while using the lab: Color and luster of Unknown C; Conductivity of Unknown C; Pressing Unknown C; Unknown A in hydrochloric acid; and Open circuit or no current. It is closed by default and outside the controls. Link straight to it with `?check=1`; it also works with `?lang=es` and `embed=1` (for example `?check=1&lang=es&embed=1`). Without `?check=1` the lab looks and works as it did; the check does nothing to the lab until a student presses "Set up the lab". The question content is built only when the section is opened.

Each question's "Set up the lab" button picks the question's unknown and station and starts them fresh, exactly as pressing their buttons does (a pending press or pour is cancelled, and an acid mixture still in the tube is dropped, so the sample buttons unlock): Unknown C at Appearance, Conductivity and Malleability, then Unknown A at Reaction with HCl and Conductivity. The student then presses the lab's own buttons and reads the bench note, the tester, the status line or the temperature. Question 4 runs the full five simulated minutes (about 15 seconds; a hidden tab stops the clock). A wrong pick shows that choice's own feedback, two misses offer Show me, and Previous, Next and Start over move through the questions. The score is the number right on the first try.

When all five are done, the section shows the score in words ("4 of 5 right on the first try.") and an `MLC` completion code, for example `MLC-0378-SG02-2F0H-P11` (4 of 5, one Show me). It is registry id 22, setting `Lab check`, slug `metals-lab`, in `../shared/zsa-codes.js`; the teacher checker shows the score and a 0 or 1 for each question. The printed Lab check sheet and key are `claude/chem-metals-lab-check.pdf` and `claude/chem-metals-lab-check-key.pdf`.

Files: the readouts the bench shows now live in one place, `model.js`: each unknown's color and luster words, its status line after a press, its tester reading, the status lines while pressing and before a press, the open-circuit reading, and the acid temperature (22.0 °C, plus 2.6 °C for Unknown A after its 35 s delay) with its readout format. `lab.js` reads them from `model.js` (through a `zsa-mt:request-model` event; the text and behavior are unchanged) and answers a `zsa-mt:request-lab` event on the activity root with the model, `setup({sample, station})` and `format.temperature`. `data.js` holds the question data and every English sentence with its Mexican Spanish. `labcheck.js` fills every word and number from the model in the page language, so the page source does not mark the right choice, then starts the shared runner (`../shared/zsa-labcheck.js`, with `../shared/zsa-codes.js` and `../shared/zsa-labcheck.css`). `model.js`, `data.js` and `labcheck.js` export for Node, so `tests/unit/metals-lab-labcheck.test.js` runs without a page. The mount is `#zsa-mt-check`.

Decisions:
- **Prefix `MLC`, registry id 22**, from the Lab check brief (`claude/metals-check-questions-brief.md`).
- **The questions quote the lab's own words.** The button names, the badge, the tester readings and the status lines come from the lab's strings through the page language, so a Spanish question names exactly what the Spanish bench shows.
- **Question 1's first feedback names the badge** (UNKNOWN C), because the bench note does not name the unknown.
- The Spanish is in the `es` table but has not been proofread by a native speaker.

Version 1.2.0 adds the Lab check above. The science, the stations and every observation are unchanged.

Version 1.1.4 improves keyboard and screen reader access. Section headings are now level 2 (they jumped from the page's heading 1 to level 3), with the same look. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Version 1.1.1 fixes sideways scrolling on screens narrower than 360 px, in every language: the samples stack their icon and caption, and the four tests take one column. Layout at 360 px and wider is unchanged.

Standalone, buildless simulation of the four tests in the supplied Unit 1 lab. The PDF's pre-lab questions, graded prompts, data tables, and post-lab response fields are deliberately excluded. Header branding, Instructions dialog, canonical Share link, email, device sharing, clipboard fallback, and embed behavior follow the Equilibrium Sandbox. Homepage route: `/metals-lab/`.

## Teacher / model reference

The source activity names no specific unknown elements. Representative fixed materials are **A: aluminum (metal), B: sulfur (nonmetal), C: silicon (metalloid)**; identities are not disclosed on the student bench. Aluminum is lustrous, malleable, a strong conductor, and reacts after an initial surface-oxide delay with dilute HCl. Sulfur is yellow, dull, brittle, insulating, and shows no visible reaction here. Silicon is lustrous and brittle with weak semiconductor conduction and no visible reaction with dilute HCl in this observation window.

The sensitive conductivity tester displays qualitative responses, not measured resistance. Real silicon conductivity depends substantially on doping, purity, and contacts. Do not generalize these three examples into universal classification rules. Aluminum kinetics, warming (22 to 24.6 °C), delay, and shrinking solid are illustrative. Reaction products are dissolved aluminum chloride and hydrogen, not a precipitate. No sample generates a new precipitate or solution color change. Gas bubbles are animated only for A after the initial delay.

## Interaction

Choose A/B/C, then a station. Appearance uses a moveable inspection lamp. The mortar flattens A or fractures B/C. The probes can contact the solid and be lifted. Acid must be added before solid: 3 mL of 0.65 M HCl, then a fresh solid, then five simulated minutes at 20×. Pause/resume is available; hidden tabs stop the clock. After observation, pour the mixture into HCl Waste before changing samples/stations. A fresh tube starts empty. Station/sample switches cancel pending nonchemical animations and use a fresh portion. No persistence, logging, outside requests, or student data entry; only the Lab check issues a completion code (and grades its own five questions).

Equipment is original shaded SVG artwork with glass, metal and porcelain gradients, solid facets, shadows, liquid, pipette drops, probe contact, pestle motion, bubbles, and a waste-pour animation. Reduced motion suppresses equipment motion and shows stationary gas bubbles; all observations remain available in text. All SVG visibility uses actual attributes, not HTML-only properties.

## Validation

`node --check metals-lab/lab.js`, `node --test tests/unit/metals-lab-labcheck.test.js` and `npx playwright test tests/e2e/metals-lab.spec.js tests/e2e/metals-lab-labcheck.spec.js`.

The browser checks investigate all three samples, enforce acid → solid → observation → waste, verify pause, protect acid mixtures from sample switches, verify strong/none/weak current, cancel stale animations, check instructions and share focus, run axe, and check a 390px mobile viewport. Shared files are unchanged.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, observations, bench status lines, SVG labels, title and description, meter readings, accessible labels and the share title, description and link use the activity's `data.js`, and every sentence is one full template with placeholders (for example the sample letter), so Spanish keeps its own word order. In Spanish the share link carries `?lang=es`. Formulas, concentrations, volumes, temperatures and decimal points stay unchanged. Spanish-only CSS (`:lang(es)`) lets the longer labels fit the tester panel, the waste beaker label and narrow screens. The language links reload the page, so a test in progress starts over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.

## Changelog

- 1.2.0: Lab check with five questions and an `MLC` completion code (registry id 22), opened with `?check=1`. New `model.js` with the bench's readouts, shared by `lab.js` and the check; `lab.js` answers a new `zsa-mt:request-lab` event; new `labcheck.js`; the shared runner loaded on the page.
