# Iodine Clock Lab · v1.2.6

Self-contained simulation of the supplied U8.A1 Summative Lab Iodine Clock handout. Uses existing shared ZornScience branding, local font, logo, embed support, and a copy of the equilibrium lab's share behavior. No student data entry, storage, accounts, network requests or export. Only the Lab check (`?check=1`) has answer choices and issues a completion code, kept in memory on the page.

## Investigations

- Concentration: 2.0, 4.0, and 8.0 mL stock presets, plus 1.0-12.0 mL in 0.1 mL increments. DI water keeps Solution A at 16.0 mL.
- Temperature: 4.0 mL stock + 12.0 mL water (0.025 M Solution A); condition A at 5, 22, or 45 °C. Bath conditioning is accelerated.
- Challenge: find a recipe with a blue endpoint at 20.0 ± 1.0 simulated seconds.

Students measure stock, add water, condition A when applicable, and add 6.4 mL of Solution B. The stopwatch begins at first contact during pouring, includes pouring time, and stops at the endpoint. Pause and 4× playback do not change the target simulated time. New trial and mode changes cancel in-flight animations. Hidden tabs pause an already-running reaction. Reduced-motion users get shortened preparation and no glassware movement.

## Scientific limits

The handout supplies reagent stocks and volumes but no experimental clock times or exact Solution B recipe. This activity therefore uses an explicitly illustrative model, not empirical calibration. At 22 °C, 4.0 mL of stock produces a 32 s delay; delay varies inversely with iodate concentration and follows an Arrhenius factor with Ea = 45 kJ/mol. Solution B starts at 22 °C. Equal heat capacities and densities give an initial volume-weighted mixed temperature; no heat exchange is modeled after mixing. The concentration display gives nominal model values for Solution A before adding B. It includes guard digits for calculations and does not report measured precision. The final mixture concentration is smaller by 16/22.4. With a fixed endpoint threshold, 1/t in s⁻¹ is a relative clock rate. A concentration-based reaction rate has units such as mol/(L·s). The displayed thermometer follows Solution A during conditioning and the mixture after mixing; the Solution A metric retains the pre-mixing value.

The 2% starch and 0.20 M sodium metabisulfite in the handout describe stocks used for Solution B, not asserted final concentrations. Blue indicates iodine persisting after bisulfite depletion and complexing with starch. No fabricated measured data are represented as real observations.

## Files

`index.html`, `data.js`, `lab.css`, `lab.js`, `labcheck.js`, `model.js`, and `share.js`. `data.js` holds every English string and its Mexican Spanish translation, and the Lab check questions, and answers `zsa:request-data` with them. `lab.js` answers the Lab check's `zsa-ic:request-lab` event with the model, its number formats and a setup. `labcheck.js` fills every slot in the questions from the model and hands them to `../shared/zsa-labcheck.js` (with `../shared/zsa-codes.js` and `../shared/zsa-labcheck.css`). Reuses `../shared/zsa-base.css`, `../shared/zsa-embed.js`, `../shared/zsa-i18n.js`, and the equilibrium lab header stylesheet. No shared files are changed. Deploy by committing the activity folder and homepage link to the existing GitHub Pages `main` branch.

## Lab check (`?check=1`)

`?check=1` opens the Lab check below the bench; without it the section is there but closed. Five multiple-choice questions, each with feedback for every wrong choice (a common mistake), retry, Show me after two tries, and after the last question the first-try score and an IOLC completion code (registry id 27) that teachers read at activities.zornscience.org/check/. Set up the lab clicks the question's investigation tab (which starts a new trial), sets the playback to 1× and sets the stock volume or presses the bath; it never starts a run. The student then chooses 4× speed, presses the lab's own buttons and reads the lab. The clock has no random values and the stopwatch always ends on `clockTime(volume, temperature)`, at either playback speed.

| # | Id (code stat) | Setup | Right answer, from `model.js` | Wrong choices |
| --- | --- | --- | --- | --- |
| 1 | `dilution` Diluting the stock | Concentration, 2.0 mL | [KIO₃] in Solution A 0.0125 M | 0.1000 M (the stock), 0.0089 M (after B), 0.0143 M (divided by the water) |
| 2 | `half` Less iodate, longer wait | Concentration, 2.0 mL | stopwatch 64.00 s | 32.00 s (4.0 mL), 16.00 s (faster), 128.00 s (inverse square) |
| 3 | `warm` A warm bath | Temperature, Warm bath 45 °C | stopwatch 12.17 s | 32.00 s (room), 6.50 s (doubling every 10 °C, no mixing), 84.15 s (warmer taken as slower) |
| 4 | `ice` An ice bath and mixing | Temperature, Ice bath 5 °C | thermometer after adding B 9.9 °C | 5.0 °C (Solution A only), 13.5 °C (simple average), 17.1 °C (volumes swapped) |
| 5 | `challenge` Beat the 20-second clock | Challenge, 8.0 mL | status line "4.00 s early" | 4.00 s late, 16.00 s early (the stopwatch), 12.00 s early (the 4.0 mL time) |

Every number comes from `model.js` (`concentration`, `mixtureTemperature`, `clockTime`) through `labcheck.js`, printed with the lab's own formats, so no answer is written in the page. The page language is set at load (the EN / ES links reload the page), so the check is built once in that language. Example code: `IOLC-03EV-SG00-2K0H-VT9` (4 of 5 first try, question 2 wrong first, November 29, 2026). The student sheet and key are `claude/chem-iodine-clock-lab-check.pdf` and `claude/chem-iodine-clock-lab-check-key.pdf`.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback, and switching language reloads the page with a fresh trial. All student text, status messages, bench labels, the SVG title and description, the instructions, the model details and the share text use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. The share link carries `?lang=es` in Spanish. Formulas, numeric values, units and decimal points stay unchanged. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.

## Changelog

- 1.2.0: The Lab check (`?check=1`, IOLC completion code, English and Mexican Spanish).
- 1.1.1: The Spanish instructions call the playback speed "ritmo de reproducción", matching the Physics labs, so velocidad keeps its rate meaning.
- 1.1.0: Mexican Spanish with `?lang=es` and the shared EN / ES header links.

Version: 1.2.6

On phones the preparation action sits beside the bench and its result. Keyboard focus stays on the action as it changes from measuring stock to adding water.

Version 1.2.5: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.2.4: a second finger can no longer move or end a drag another finger started.

Version 1.2.3 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.2.2 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Version 1.2.1 fixes the bench animations' first frame. Its timestamp can be a little earlier than the moment the animation starts, so the progress came out slightly below zero and the graduated cylinder's liquid got a negative height (a console error, and an intermittent failure of `tests/e2e/iodine-clock-labcheck.spec.js`). The progress is now clamped at zero. Nothing else changes; completion codes still record version 1.2.

Version 1.2.0 adds the Lab check. With `?check=1` a five-question Lab check opens below the bench (diluting the stock, half the iodate, a warm bath, an ice bath and mixing, the 20-second challenge) and gives a completion code (IOLC, registry id 27). Without `?check=1` it is a closed Lab check section and the rest of the lab is unchanged. See "Lab check" above.

Version 1.1.4 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.
