# Chemical Bonding Lab

Version: 1.3.8

Version 1.3.8 makes the Instructions and Share windows readable: their text was light on white and is dark on white again. Look only; the model and questions are unchanged.

On phones the inspection light slider has a 44 px touch target. The equipment caption can wrap above the drawing at a readable size.

Version 1.3.6 lets the student act on the drawing at the water, cyclohexane and melting stations: a glowing outline marks the equipment, and tapping it (or dragging the step button to it) does the step. The buttons and keys still work. The science is unchanged.

Version 1.3.5 makes the drag controls work with a finger: the dragged controls no longer start a page scroll, and dragging near the top or bottom of the screen scrolls the page so a far target can be reached. Nothing else changes.

Version 1.3.4 lets you drag the glowing step button onto the glowing equipment it belongs to at the water, cyclohexane and melting stations (the button still works on its own). The tests, the answers and the Lab check are unchanged.

Version 1.3.3 puts the whole lab on the dark glowing stage used by the other redesigned labs and adds direct dragging at two more stations: drag the conductivity probes down onto the solid, and drag the pestle or scoopula down to press (the buttons still work, and the bench takes Enter, Space and the arrow keys). The tests, the answers and the Lab check are unchanged.

Version 1.3.2 lets you drag across the bench in the Appearance station to move the inspection light (the slider stays for keyboards). Nothing else changes; Lab check codes are unchanged.

Version 1.3.2 takes Unknown 5 (the network covalent solid, SiO2) back out, because the Chemistry course does not cover network covalent solids. It returns the lab and the Lab check to the four unknowns of 1.2.0 (tin, sodium iodide, lactose, iodine). That also removes the Read melting points readout that 1.3.0 added with it. The Lab check question 3 (`melt`) is the 1.2.0 question again; its id, title and position never changed, so the CHLC registry entry and every existing completion code stay valid.

Version 1.2.0 adds the Lab check. With `?check=1` a five-question Lab check opens below the bench, one question per test (solid conductivity, in water, melting, in cyclohexane, malleability), and gives a completion code (CHLC, registry id 23). Without `?check=1` it is a closed Lab check section and the rest of the lab is unchanged. The samples table and the hot plate temperatures moved from `lab.js` into a new `model.js`, so the lab and the check read one copy; nothing on screen changes. See "Lab check" below.

Version 1.1.4 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Version 1.1.1 keeps each sample's icon and caption inside its button on screens narrower than 360 px, in every language: the four samples form a 2 x 2 grid there. Layout at 360 px and wider is unchanged.

A static, browser-local simulation of the six tests in the supplied U3 & U4 Summative Lab: Chemical Bonding. Students operate equipment and compare four anonymous solids. Open investigation has no student response fields, data tables, scores or saved observations. Only the Lab check (`?check=1`) has answer choices and issues a completion code, kept in memory on the page. There are no accounts, storage, or network requests. The only text fields are the read-only activity sharing link and the Lab check's read-only completion code.

The compact header, Inter typeface, ZornScience logo, navy apparatus scene, glass and steel finishes, and green controls follow the Metals, Nonmetals & Metalloids lab. Instructions and Share open keyboard-accessible native dialogs. Supports small screens, reduced motion, and the site's shared embedding helper.

## Teacher reference and assumptions

The source worksheet does not specify the identities or order of the actual unknowns. This simulation uses its pre-lab reference substances as representative samples, with Unknown 1 metallic to follow the specified mortar and pestle procedure. This assignment must not be treated as the answer key to actual classroom unknowns.

| Unknown | Representative | Behavior |
| --- | --- | --- |
| 1 | Tin, Sn | Metallic luster; very high solid conductivity; water and cyclohexane insoluble; liquid above about 232 °C; malleable |
| 2 | Sodium iodide, NaI | White crystals; no solid conductivity; soluble in water with high liquid conductivity; insoluble in cyclohexane; brittle; remains solid at the plate limit of 300 °C (reference melting point 661 °C) |
| 3 | Lactose, C12H22O11 | Pale granules; no solid conductivity; soluble in water without appreciable conductivity; insoluble in cyclohexane; brittle; softens and decomposes near the worksheet's 203 °C reference |
| 4 | Iodine, I2 | Dark reflective crystals; no solid conductivity; slightly water soluble with yellow-brown liquid and residual solid; violet cyclohexane solution; brittle; sublimation on warming, melting about 114 °C, vaporization near 184 °C |

Conductivity is qualitative: none, low, medium, high, very high. This set yields none/high/very high; intermediate categories are not artificially assigned. The water probe measures only the liquid above any residual solid, so an insoluble metal does not make the liquid conductive. Small iodine hydrolysis effects and instrument noise are omitted. Solvent endpoints are illustrative, not measured kinetic curves. Molecular melting concerns intermolecular attractions rather than breaking covalent bonds within molecules.

## Operation

Appearance uses a movable light. Conductivity uses two direct-contact probes. The foil boat compares all four at once, heats at about 20 °C per real second to 300 °C, then requires switching off, lifting with tongs, cooling, and disposal. Lactose browning persists during cooling. Vaporized iodine is not restored on cooling. Water preparation uses a balance (0.10 g), a graduated cylinder (50.0 mL), a beaker, glass stirring rod, and rinsable conductivity probe. Cyclohexane uses a 5.0 mL cylinder, spatula-tip solid, test tube, and coffee stirrer, with a five-minute observation at 30x speed and an optional clock advance. Malleability uses a porcelain mortar/pestle for Unknown 1 and a scoopula for the others.

Changing station or unknown discards the current illustrative test and cancels its animation. Reset repeats with fresh portions. No lab report or worksheet instructions are implemented as input forms.

## Files

| File | Role |
| --- | --- |
| `model.js` | The four samples (appearance, tester and meter words, water and cyclohexane results, pressing) and the hot plate temperatures (plate 300 °C; tin melts 232 °C, lactose browns 203 °C, iodine melts 114 °C and vaporizes 184 °C, sublimation from 80 °C), with `state(n, peak)` for what a portion has done. No DOM. Reaches `lab.js` through the `zsa-bd:request-model` event and Node through `module.exports`. |
| `data.js` | Every student string, English keys with their Mexican Spanish, and the Lab check questions. Answers `zsa:request-data` with the localized check. |
| `lab.js` | The bench, the six stations and the dialogs. Answers the Lab check's `zsa-bd:request-lab` event with the model and a setup. |
| `labcheck.js` | The Lab check: fills every slot in the questions from the model and hands them to `../shared/zsa-labcheck.js`. |

## Lab check (`?check=1`)

`?check=1` opens the Lab check below the bench; without it the section is there but closed. Five multiple-choice questions, each with feedback for every wrong choice (a common mistake), retry, Show me after two tries, and after the last question the first-try score and a CHLC completion code that teachers read at activities.zornscience.org/check/. Set up the lab selects the question's unknown and station with a fresh portion, as the lab's own buttons do; it never starts a test. The student then follows the question and reads the tester or the At the bench line.

| # | Id (code stat) | Setup | Right answer, from `model.js` | Wrong choices |
| --- | --- | --- | --- | --- |
| 1 | `solid` Solid conductivity | Unknown 2, Solid conductivity | NONE (`samples[2].solid`) | HIGH (its water reading), VERY HIGH (the metal), OPEN (probes lifted) |
| 2 | `water` Dissolving and conducting | Unknown 3, In water | dissolves completely, conductivity NONE | dissolves with HIGH (Unknown 2), stays at the bottom, only a small part dissolves (Unknown 4) |
| 3 | `melt` Melting at 300 °C | Melting behavior | Unknown 2, the only one `state(n, 300)` leaves solid | Unknowns 1 (melts 232 °C), 3 (browns 203 °C), 4 (melts 114 °C, vaporizes) |
| 4 | `solvent` Like dissolves like | Unknown 4, In cyclohexane | dissolves, violet liquid | stays and clear (Unknowns 2 and 3), dissolves and clear, stays with yellow-brown liquid (its water result) |
| 5 | `press` Malleable or brittle | Unknown 1, Malleability | flattens into a thin piece | fractures (Unknown 2), crumbles (Unknown 3), nothing happens |

The tester and meter words, the water results, which unknown is still solid and every temperature come from `model.js` through `labcheck.js`, so no answer is written in the page. The explanations after each answer name the bonding and, for Unknowns 3 and 4, the representative substance, as the printed answer key does. The page language is set at load (the EN / ES links reload the page), so the check is built once in that language. Example code: `CHLC-03EV-SG00-2K0H-QYJ` (4 of 5 first try, question 2 wrong first, November 29, 2026). The student sheet and key are `claude/chem-chemical-bonding-lab-check.pdf` and `claude/chem-chemical-bonding-lab-check-key.pdf`.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, station and equipment labels, observations, button labels, SVG labels and the scene title and description, accessible labels, the instructions, the model note and the share dialog use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. Each conductivity reading (very high, high, none) has its own full sentence. In Spanish the share link carries `?lang=es` and the All activities link keeps its relative form with `?lang=es`. Formulas, numeric values, units and decimal points stay unchanged. The language links reload the page, so a test in progress starts over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.

## Publishing

Serve this directory at `/chemical-bonding-lab/` using the repository's existing root-based GitHub Pages configuration and CNAME. The root activity catalog includes a link. No build or external dependency is required.

CC BY-NC-SA 4.0, consistent with the repository.
