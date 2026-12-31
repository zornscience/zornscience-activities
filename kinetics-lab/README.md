# Kinetics and Collision Theory Sandbox
Version: 1.4.0

Version 1.4.0 redraws the reaction box as a piece of equipment: a glass cylinder between steel ends, with a heating plate that glows with the temperature, a thermometer from 200 to 600 K, and a steel piston with a rod and handle that moves with the volume. The particles are shaded balls (A and C) and rings (B and D) on a dark background, a reaction flashes brighter, and a catalyst shows as fine gold grains. The box is large on the left from 980 px, with the conditions on its right and the graph under it, and it opens the conditions card on phones. The canvas still shows the same 600 by 400 model box. The model, numbers, settings, wording, questions and completion codes are unchanged.

On phones the particle box and its key open the conditions card, with Temperature and the playback buttons under them. The same canvas is observed while visible, even when the graph is outside the viewport.

Version 1.3.3: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.3.2: a second finger can no longer move or end a drag another finger started.

Version 1.3.1 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Version 1.3.0 adds the two rate factors the lab was missing for Chemistry Unit 8. **How A starts** can now hold A in a solid, as one large piece, medium pieces or small pieces with the same number of particles, so only the A at the surface can be hit (surface area). **Volume** pushes a piston into the box, so the same particles get less space (gas pressure). Both are starting conditions, like the concentration: a change starts a new run and keeps the old one on the graph. Two questions were added after the first four, which keep their numbers. The default is still A mixed with B in the full box, and with it a seeded run is exactly the same as in 1.2.2; the Lab check and its questions are unchanged.

Version 1.2.2 shows the time when half of A had reacted. The line under the buttons was meant to say "Running. Half of A had reacted at 17.9 s.", and the lab worksheet asks students to record it, but the line was only rewritten when a slider or button was used, so during a normal run the time went to screen readers and never appeared on the page. The line now changes at that moment and keeps the time after Pause. Its space is two lines high, so the readouts below it do not move.

Version 1.2.1 makes a run cheaper for the browser. The graph's width is now read once and kept up to date by its ResizeObserver, instead of being read twice right after the readouts change, which made the browser lay out the page again during each graph update. The six readouts are written only when their text changes. A run now waits while the box, the graph and the energy charts are all scrolled fully out of view (it stays playing) and goes on from the same moment when they are back, so the results are unchanged. Measured at a 4x CPU slowdown while running: layouts drop from about 60 to 38 a second, readout text writes from about 410 to 150 a second, and main thread work from about 800 to 570 ms a second; scrolled out of view it drops from about 530 ms a second to almost none. The model, the readouts, the graph, the Lab check and its completion code are unchanged.

Version 1.2.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `KLC`, registry id 35 in `shared/zsa-codes.js`, an extended id). `?check=1` opens it; without it the Lab check is a closed section below the lab and the lab works as before. Set up the lab (through the `zsa-kt:request-lab` event in `lab.js`; the lab's own ids use `zsa-kn-`, including its Check my answers button `#zsa-kn-check`, so the Lab check uses `zsa-kt-` and mounts in `#zsa-kt-check`) puts the question's temperature, concentration, Ea and catalyst in the lab, clears the earlier runs, and starts a new run paused at time 0 with a fixed seed, so the box and every readout are the same each time. The student then uses the lab's own controls (the Temperature or Activation energy label with End, Home or the Right arrow, and Add a catalyst) and reads the energy text under the charts. No question reads the random box: every number is collision theory's share e^(-Ea/RT) or RT, and `labcheck.js` fills each one from `sim.js` with the lab's own number formats, so no answer is written in the code. The questions are in `data.js` (`check`), in English and Mexican Spanish. The printed Lab check sheet and key are `claude/chem-kinetics-lab-check.pdf` and `claude/chem-kinetics-lab-check-key.pdf`. The rest of the lab, its science and its own four questions are unchanged.

Version 1.1.3 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

A collision theory lab for AP Chemistry (Unit 5, Kinetics). A 2D box holds reactant particles A and B that bounce off each other and the walls. When an A hits a B hard enough, they react: A + B → C + D. Students change the temperature (how fast the particles move), the concentration (how many start in the box), the surface area of A as a solid, the volume (gas pressure) and the activation energy, and can add a catalyst. They watch the collisions per second, the successful collisions per second and the success rate, a live concentration vs. time graph, and two energy charts (an energy profile and the distribution of collision energies with the share above Ea shaded). Earlier runs stay on the graph for comparison, six questions check the main ideas, and a reflection prints with the lab.

## Assumptions and decisions
- Built from a one-paragraph request, not a handoff. Built on the house conventions of the Virtual Titration Simulator and the Physics Graphing Lab: plain JavaScript in strict IIFEs, classic deferred scripts, no globals (the page reaches the model through a `zsa-kn:request-model` event), every element built with `createElement`, `createElementNS` and `textContent`, the shared Content Security Policy, tokens and Inter font, embed mode, and no storage, cookies or outside requests. Nothing in `shared/` changed.
- Named "Kinetics and Collision Theory Sandbox" (with "and", like the other activity names), slug `kinetics-lab`, class prefix `zsa-kn-`.
- Not an engine activity: the sandbox has no round or score. Only the Lab check issues a completion code (`KLC` in `shared/zsa-codes.js`); the sandbox and its own six questions do not.
- Built and browser-tested in Chromium by Claude. Real screen readers, Firefox, Safari and school devices remain untested. See TESTING.md.

## Purpose
Lessons that link here: AP Chemistry Unit 5 (Kinetics): collision theory, the effect of temperature and concentration on rate, activation energy and energy profiles, catalysts, the Maxwell-Boltzmann picture of why temperature matters, and reading rate from a concentration vs. time graph. A Chemistry reaction rates lesson could link here too.

## Installation and local use
From the repository root run `npm run serve` (or `python3 -m http.server 8000`) and open `http://localhost:8000/kinetics-lab/`. No build step or dependencies. Keep `shared/` beside `kinetics-lab/`.

Live URL after merging: https://activities.zornscience.org/kinetics-lab/

Embed mode (`?embed=1`) hides the back link line and the footer and sends `{type: "zsa:resize", activity: "kinetics-lab", height}` to `https://zornscience.org` when framed.

## Links and deep links
| Parameter | Effect |
|---|---|
| `?temp=450` | Temperature: 200 to 600 K in steps of 10 (default 300). |
| `?conc=1` | Concentration of A and of B: 0.10 to 1.00 M in steps of 0.05 (default 0.50). |
| `?ea=4` | Activation energy: 2.0 to 16.0 kJ/mol in steps of 0.5 (default 8.0). |
| `?catalyst=1` | Starts with the catalyst in the box. |
| `?solid=large` | A starts as a solid: `large` (one piece), `medium` (3 by 3) or `small` (2 by 2). Anything else is ignored. |
| `?volume=0.5` | Volume: 0.50 to 1.00 L in steps of 0.05 (default 1.00). |
| `?from=<url>` | Sets "Back to the lesson". Accepted only for `https://zornscience.org/` pages (no other host, http, port or user name), as in the other activities. The default is https://zornscience.org/science/ap-chemistry/ |
| `?embed=1` | Embed mode. |

Values off a slider (out of range or between steps) are ignored. Parameters combine, for example `?temp=500&catalyst=1`.

## Lesson callouts
The lessons are WordPress pages on zornscience.org, not files in this repository, so the links below still need to be added to them.

Heading: **Practice with the Kinetics and Collision Theory Sandbox**

Text: Watch particles collide, change the temperature, the concentration and the activation energy, add a catalyst, and see why only some collisions lead to a reaction.

Button: **Open the Kinetics and Collision Theory Sandbox**

Suggested links (add `&from=` with the lesson's own URL):
- Collision theory: https://activities.zornscience.org/kinetics-lab/
- Temperature and rate: https://activities.zornscience.org/kinetics-lab/?temp=500
- Concentration and rate laws: https://activities.zornscience.org/kinetics-lab/?conc=1
- Activation energy and catalysts: https://activities.zornscience.org/kinetics-lab/?ea=12&catalyst=1
- Surface area: https://activities.zornscience.org/kinetics-lab/?solid=large&temp=500&ea=6 (at these settings half of one large piece is used up in about 25 s, and half of the small pieces in about 6 s; at 300 K and 8.0 kJ/mol a solid takes minutes)
- Gas pressure: https://activities.zornscience.org/kinetics-lab/?volume=0.5

## How it works
- **The particles.** Equal disks (radius 8 in a 600 by 400 box, mass 1) move in straight lines and bounce elastically off the walls and each other, in substeps of at most 1/240 s with a grid so only neighbors are checked. Each particle of A (and of B) stands for 0.01 M, so 0.50 M is 50 A and 50 B. Speeds start from the 2D Maxwell-Boltzmann distribution with no net drift, scaled so the kinetic temperature is exactly the set temperature (the root-mean-square speed is 150 units/s at 300 K). The box is in a water bath: changing the temperature scales every speed at once, and elastic collisions keep it there.
- **Reacting.** Only a collision between an A and a B can react. Its energy is the kinetic energy along the line of centers, ½μv², with μ = m/2 and v the closing speed along the line between the centers, converted to kJ/mol. If it is at least Ea, A and B become C and D (they keep their speeds); otherwise they just bounce. A reaction is drawn as an amber burst, a bounce between A and B as a gray ring. A and C are solid disks and B and D are rings, so the kinds differ by shape as well as color.
- **Collision theory.** Collision energies along the line of centers follow an exponential distribution with mean RT (in 2D as in 3D), so the fraction of collisions with at least Ea is e^(−Ea/RT). The unit tests check that the simulated collisions follow it. Rate = (collisions per second) × e^(−Ea/RT): doubling both concentrations gives about 4 times the collisions; a higher temperature gives slightly more collisions (√T) and a much larger fraction over the barrier.
- **A solid (surface area).** The A are held side by side in one block, or in 3 by 3 or 2 by 2 pieces spread evenly over the box, and do not move. The number of A is the same in all three. A B that hits one bounces off or, with at least Ea, reacts: the C leaves the surface with a random speed for the box's temperature, which uncovers the A behind it. The energy that counts is ½mv² along the line of centers, all from the moving B, and it follows the same exponential distribution with mean RT, so the share over Ea is the same as in the mixed box. What bounces off the solid leaves with a fresh speed for the box's temperature (the solid is at that temperature and trades energy with it); otherwise the fastest B would react first and leave slow ones behind. The line under the menu compares the exposed particle sides with one large piece (50 A: 30, 70 and 102 sides). Collisions rise a little faster than the exposed sides, because corners can be hit from more directions. A solid has no concentration, so the readout, graph, summary and CSV name [B] instead of [A], and the CSV counts the A left in the solid.
- **The volume (gas pressure).** The right wall moves in to 50% to 100% of the box. The particles, their temperature and their speeds are the same, so the pressure is 1/V times that of the full box (Boyle's law) and each particle stands for 0.01/V M. The disks have a size, so at half the volume the collisions rise by a little more than 2 times (about 2.4). The volume can be combined with a solid; then only the B are squeezed.
- **Scaled energies.** Ea runs from 2 to 16 kJ/mol so a box of 200 particles reacts within seconds to minutes. Real activation energies are often 50 to 100 kJ/mol, with billions of collisions per second, but the trends are the same. The note under the title says so.
- **The catalyst** offers a pathway with half the activation energy. It is not drawn as particles and is not used up. The energy profile shows the lower dashed path.
- **Readouts.** Time, [A] = [B], A-B collisions per second, successful collisions per second, the success rate and the reaction rate (M/s), all over the last 5 s.
- **The graph.** [A] = [B] and [C] = [D] against time, logged every 0.25 s, the time axis growing in 30 s steps. A change of temperature, Ea or the catalyst during a run is a dashed line with a label (changes of the same kind less than 1 s apart, such as a dragged slider, share one). New run, or a new concentration, keeps the run on the graph as a gray dashed [A] line labeled "Run n" (up to 3, oldest dropped), listed under the graph with its conditions and the time half of A was used up. A run shorter than 1 s is not kept. Clear earlier runs removes them.
- **Energy charts.** The energy profile shows A + B, the barrier Ea (and the catalyst's lower path), and C + D 10 kJ/mol lower (ΔH is shown only; the box is held at its temperature). The collision energy chart draws e^(−E/RT)/RT from 0 to 20 kJ/mol on a fixed scale, shades the share at or above Ea, and draws this run's measured collision energies as bars in 1 kJ/mol bins. A sentence gives the predicted and measured success percentages.
- **Ending.** A run ends when no A is left or at 10 minutes; Play then starts a new run. Half of A used up is announced and listed.
- **Questions.** Six multiple choice questions on temperature, concentration (rate = k[A][B]), catalysts, why the curve levels off, surface area and gas pressure. Every choice has its own feedback, and each wrong answer suggests a test to run in the box.
- **Reflection, printing and data.** The reflection stays in the tab. Print lab prints a line with the run's conditions and results, the box, the graph, the energy charts, the questions and the whole reflection, without the controls. Download run data (CSV) saves `zornscience-kinetics-data.csv`: time, the four concentrations and the running counts of collisions and successful collisions.

## Decisions for the teacher to confirm
- **Default back link**: the AP Chemistry page, because the Unit 5 kinetics lesson's address was not known. Set the default in `index.html` and `DEFAULT_BACK` in `tests/e2e/kinetics-lab.spec.js` once it is, or give each lesson its own `?from=`.
- **Scaled activation energies** (see above). Change `EA` in `sim.js` to use other values.
- **The catalyst halves Ea.** Change `CATALYST` in `sim.js` for another factor.
- **Starts running** on load, except when the device asks for reduced motion.
- **Completion code**: Only the Lab check issues a completion code. The sandbox and its own six questions do not.

## Files
| File | What it holds |
|---|---|
| `index.html` | Page shell: conditions, the box with its readouts, the graph, the energy charts, the questions, the reflection and the live region. |
| `sim.js` | The model: runs, elastic collisions, reacting, changes during a run, the log, rates, collision theory, the questions, spoken descriptions, number formatting and the CSV. No page code. |
| `data.js` | Every English string with its Mexican Spanish translation, passed to the shared language module. |
| `lab.js` | The page: sliders and the catalyst, the animation loop, drawing the box, the graph with earlier runs, the energy charts, the questions, printing, the download and deep links. |
| `labcheck.js` | The Lab check: fills every number in the `check` questions from `sim.js` and hands them to `../shared/zsa-labcheck.js`. |
| `lab.css` | Layout, colors and print styles, prefixed `zsa-kn-`. |

## Keyboard and screen readers
- Every control is a native button, range slider, menu, radio button or text area. The sliders speak their values in words ("300 kelvin", "0.50 molar, 50 particles each of A and B"). The catalyst is a toggle with `aria-pressed`.
- The box, the graph and both energy charts are images with spoken descriptions: the particle counts and recent collision rates (updated twice a second while running), the concentrations, half-life, changes and earlier runs, the barriers, and the share of collisions over Ea.
- One polite live region announces Play and Pause (with a summary), settled slider values with the share over the barrier, the catalyst, new runs, half of A used up, the end of a run, clearing earlier runs, checked answers and the download.
- Focus moves only when Clear earlier runs hides itself (to New run).

## Layout
- 1100 px and wider: the conditions in a 280 px column, the work beside it.
- 760 px and wider: the box and the graph side by side.
- Narrower: one column. From 600 to 1099 px the conditions are in three columns.
- The graph is drawn at its real width so its labels keep their size on phones.
- No sideways scrolling from 320 px, and every button, slider and box is at least 44 px (a radio button's whole label is the target).

## Changelog
- 1.3.0: A as a solid in one, medium or small pieces (surface area) and a volume slider (gas pressure), with `?solid=` and `?volume=`, two more questions, and the volume and solid in the run list, descriptions, print line and CSV.
- 1.2.0: the Lab check (`?check=1`, prefix `KLC`, registry id 35): `labcheck.js`, the `check` questions in `data.js` in English and Mexican Spanish, and the `zsa-kt:request-lab` setup in `lab.js`.
- 1.1.0: Mexican Spanish with `?lang=es` and the shared EN / ES header links. Every sentence is one full template in `data.js`.
- 1.0.0: first version.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, feedback, graph and chart labels, spoken descriptions, live announcements, the print line and the CSV header row use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. Formulas, numeric values, units and decimal points stay unchanged. The toggle reloads the page, so the current run starts over. The Spanish title is "Simulador de cinética y teoría de colisiones". Reaction rate is "velocidad de reacción" and particle speed is "rapidez". A run is a "corrida". See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.
