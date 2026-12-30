# Work and Energy Lab

Version: 1.0.3

On phones both Launch the cart buttons bring the launch bench and speed gate into view. The bench button keeps focus through the motion and the result.

Version 1.0.2: Graph axis numbers are no longer rounded: a gridline at 1.25 now says 1.25, where it said 1.3.

Physics 1 virtual lab for Unit 3 (Work, Energy and Power), 3.4 Conservation of Energy, also listed under 3.1 Translational Kinetic Energy, 3.2 Work, 3.3 Potential Energy and 3.5 Power. Three animated benches, each with live energy bars. A spring launcher pushes a cart along a level track past a speed gate; students find the cart's kinetic energy and the spring constant, then find k again from the slope of v² against x². A 0.500 kg block slides down a smooth ramp, across a strip of sandpaper and up a second ramp, and a marker shows how high it climbs; students find the thermal energy, the friction force and its work, then μ from the slope of h against d. Motor X lifts loads past two light gates on a tower while a graph of U_g against time grows; students find the speed and the power, then Motor X's power from the slope of v against 1/m. Then four energy bar charts (the launch with two different systems, the hill run and the lift) and a claim, evidence and reasoning builder on why the block does not climb back to its starting height. Master To Do row 244, candidate 2 (work and energy lab).

- The scenes are animated SVG drawings: the spring uncoils and the cart rolls through the speed gate, the block slides, rubs over the sandpaper and rocks back and forth until it stops, and Motor X's spool turns as the load rises to the stop switch while the timer counts. The energy bars move with each scene. Every reading is also in the readouts and the tables, and with reduced motion the scenes are drawn still and each trial ends at once.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The bar charts are set with − and + buttons. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (WELC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 21, 2026 before building. PhET's Energy Skate Park (HTML5) shows kinetic, potential and thermal energy with bar charts and friction on a track, and Masses and Springs shows spring energy, but neither has a spring launcher, a choice of system (spring inside or outside), a measured coefficient of friction from heights, power or a motor, or a completion code. ChemCollective has no physics labs. The build passes on three conditions: AP® Physics 1 tasks (the spring constant from the slope of v² against x², μ from the slope of h against d, power from the slope of v against 1/m, and energy bar charts for two choices of system), a topic PhET's sims do not cover (power), and a completion code paired with the Physics 1 lessons 3.1 to 3.5. phet.colorado.edu is blocked from the build environment, so the PhET listings were read from search results.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM: the cart's speed from the spring, the block's highest point after the sandpaper, the load's time between the light gates (each with its run's small reading error, to 3 significant figures or 0.1 cm), the steps worked out from the rounded readings with their common mistakes, the bar chart squares, the least-squares line and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-we:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-we:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the three animated scenes with their energy bars, the readouts and controls, the tables, the graphs of v² against x², h against d and v against 1/m with their best-fit lines, the bar chart builder, the five parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-we:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-we-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- g = 9.8 m/s², as on the equation sheet. The track and the ramps have no friction except the sandpaper, and the string does not stretch.
- Launch bench: a cart of 250, 500 or 750 g against a spring launcher (k seeded: 150, 180, 200, 220, 250, 280 or 320 N/m) pushed in x = 2 to 10 cm. All of ½kx² becomes ½mv², so v = x√(k ÷ m). The speed gate reads v to 3 significant figures with a reading error fixed for each run, cart and push, at most 1.0%. From v: K = ½mv² and k = 2K ÷ x², each from the rounded value before; the slope of v² against x² is k ÷ m.
- Hill bench: a 0.500 kg block let go from rest at H = 20, 30, 40 or 50 cm slides over a sandpaper strip d = 0 to 40 cm long on the level track (μ seeded: 0.15 to 0.35 in steps of 0.05) and climbs to h = H − μd on the second ramp. The marker shows h to 0.1 cm with a reading error fixed for each run, height and strip, at most 0.2 cm, and never above H. From h: ΔE_th = mg(H − h), f = ΔE_th ÷ d and the work done by friction, −f·d. The slope of h against d at one H is −μ. The block's mass cancels, so a heavier block of the same wood reaches the same height.
- Lift bench: Motor X (seeded: 3.0 to 6.0 W in steps of 0.5 W) lifts a load of 0.200 to 1.000 kg. After a short start below gate 1 it rises at a steady speed v = P ÷ mg. The light gates are 0.800 m apart and the timer reads to 3 significant figures with a reading error fixed for each run and load, at most 0.5%. From t: v = d ÷ t and P = mgv; the slope of v against 1/m is P ÷ g.
- Bar charts count energy in squares. Charts A and B are the same launch (4 squares) with the spring inside the system (U_s turns into K, no external work) and outside it (the spring's push is +4 squares of external work). Chart C is the student's own 40 cm, 30 cm hill run at 5 cm a square (U_g turns into U_g and ΔE_th; either whole number of squares next to h is accepted when the chart balances). Chart D is the lift with Motor X outside the system (K stays the same, Motor X's work becomes U_g).

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: the spring, the sandpaper's μ, Motor X's power, then the Lab check's cart (250 or 750 g, never part 1's 500 g), its push (4, 6 or 10 cm, never 8 cm), its release height (30 or 50 cm, never 40 cm), its strip (10, 20 or 40 cm, never 30 cm) and its load (0.2, 0.6, 0.8 or 1.0 kg, never 0.4 kg), and then, from their own streams, the speed gate's, the marker's and the timer's reading errors.

## What students do

| Part | What students do |
| --- | --- |
| 1. Launch | Choose a cart and a push, launch and record trials (up to 15). From the 500 g, 8 cm launch: K = ½mv² (mistakes: no ½, v not squared, grams) and k = 2K ÷ x² (mistakes: no 2, x not squared, centimeters). Predictions for twice the push (twice the speed) and for a 250 g and a 750 g cart with the same push (equal kinetic energies). Then three or more pushes of the 500 g cart give a graph of v² against x² and k = m × slope (mistakes: the slope itself, slope ÷ m, ½m × slope). |
| 2. Hills | Choose a release height and a sandpaper strip, let the block go and record trials. From the 40 cm, 30 cm slide: the thermal energy mg(H − h) (mistakes: mgH, mgh, centimeters), the friction force ΔE_th ÷ d (mistakes: times d, d in centimeters, the weight) and the work done by friction (mistakes: positive, zero, −mgH). A prediction for a 1.00 kg block (the same height). Then three or more strips at H = 40 cm give a graph of h against d and μ = −slope (mistakes: × g, 1 ÷ slope, × m). |
| 3. Lift | Choose a load, turn on Motor X and record trials. From the 0.400 kg lift: v = d ÷ t (mistakes: t ÷ d, 2d ÷ t, the gate's height ÷ t) and P = mgv (mistakes: no g, the work mgd, mg ÷ v). A prediction for a 0.800 kg load (half the speed) and what the slope of U_g against time means (the power). Then three or more loads give a graph of v against 1/m and P = g × slope (mistakes: the slope itself, slope ÷ g, slope × 0.800 m). |
| 4. Bar charts | Four energy bar charts set with − and + and checked one at a time, each with feedback that names the bar that is off and why (a spring inside or outside the system, the sign of external work, the bars not balancing). |
| 5. Explain it | A claim, evidence and reasoning builder for "Why doesn't the block climb back to its starting height?", then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: the spring constant from one launch, the thermal energy and μ from one slide over the sandpaper, Motor X's power from one lift, and the work the spring does on the cart alone. Set up the lab brings back run 2026, opens the question's part and chooses the cart and push, the release height and strip, or the load, without launching, sliding, lifting, recording or filling in anything. Finishing all five gives a completion code with the prefix WELC (registry id 63, for example `WELC-02R2-SG02-2RG1-0Z0G-V`: 4 of 5 right on the first try, Show me used once, December 21, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title says the cart, the push and the speed, the release height, the strip and where the marker stopped, or the load and the timer reading. The readouts under it give the same in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Cart, push, height, strip, load and chart buttons use `aria-pressed`. The bar chart bars are set with − and + buttons.
- One polite live region announces each change, trial and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color or motion: the graphs use a different marker shape for each series, each energy bar has its symbol under it, and with `prefers-reduced-motion` the scenes are still and each launch, slide or lift ends at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, each launch, k from the slope, each slide, μ from the slope, each lift (with v once part 3's first step is right), P from the slope, the four bar charts, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the trials and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lessons 3.1 to 3.5 (energía cinética, trabajo, energía potencial gravitacional, energía potencial elástica, constante del resorte, energía térmica, fricción cinética, potencia, gráfica de barras de energía, carrito). The subscript th is written tér in Spanish (ΔE_tér). The new terms (lanzador de resorte, tira de lija, bloque, marcador, altura de salida, interruptor de fin de carrera (Fin de carrera on the drawing), torre, cuadro) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 3.4 Conservation of Energy, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.1: Display fixes: the hill height label, the timer and graph on the lift bench, the bar chart balance line, and the Lab check power question now agree with the lab (5.00 W). The README says up to 15 launch trials, as the code does.
- 1.0.0: First version. A spring launcher with K, k and the slope of v² against x², a block sliding over sandpaper with ΔE_th, f, friction's work and μ from the slope of h against d, Motor X lifting loads with v, P and the slope of v against 1/m, four energy bar charts with a choice of system, the claim, evidence and reasoning builder, Copy my data, the Lab check (WELC); English and Mexican Spanish.
