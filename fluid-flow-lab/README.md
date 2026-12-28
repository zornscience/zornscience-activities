# Fluid Flow Lab

Version: 1.0.1

Keyboard focus stays on the action as the bench changes. During a run the button stays unavailable and ignores repeated activation. Results use the existing polite announcement in either language. Tab continues to the trial table or the next control.

Physics 1 virtual lab for Unit 8 (Fluids), 8.4 Fluids and Conservation Laws, also listed under 8.2 Pressure. A pump pushes water through a clear pipe 4.0 cm across with a narrow section in the middle (4.0, 3.0 or 2.0 cm, or a seeded Pipe X) and out into a tank. Animated tracer specks speed up in the narrow section, a pulse of dye is timed by two pairs of light gates 20.0 cm apart, and two open standpipes show the pressure in the wide pipe and in the narrow section. Then an open tank with a small hole 0.50 m above the floor shoots a jet onto a floor ruler while a float valve holds the depth. Students test continuity (A₁v₁ = A₂v₂), Bernoulli's equation (P₁ − P₂ = ρgΔh = ½ρ(v₂² − v₁²)) and Torricelli's theorem (v = √(2gh)), find the size of Pipe X from two gate times, and find g from the slope of v² against h. Master To Do row 17 (pipe flow, continuity and Bernoulli lab with the Torricelli drain linearization).

- The scenes are animated SVG drawings: the specks, the dye cloud, the gate lights and timers, the pump's impeller, the jet and its droplets move with the numbers. Every reading is also in the readouts and the tables, and with reduced motion the scenes are drawn still.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (FFLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 21, 2026 before building. PhET's Fluid Pressure and Flow covers pipe flow and a water tower, but it is listed without an HTML5 label (it still needs Java), so many school Chromebooks cannot run it; PhET's HTML5 fluid sims (Under Pressure, Buoyancy) cover static pressure and buoyancy, not flow. ChemCollective has no fluid flow lab. The build passes on two conditions: AP® Physics 1 tasks (continuity, Bernoulli and the Torricelli linearization with g from a slope) and a completion code paired with the Physics 1 lesson 8.4. phet.colorado.edu is blocked from the build environment, so the PhET listing was read from search results.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM: what the pipe bench shows for a flow rate and narrow section (speeds, gate times to 3 significant figures, speeds from the rounded times, standpipe heights to 0.1 cm), the tank's exit speed with each run's small reading error, the least-squares line, the worked answers with their common mistakes, and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-ff:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-ff:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the two animated scenes, the readouts and controls, the trial tables, the graph of v or v² against h with its best-fit line, the four parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-ff:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-ff-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- Constants as on the lesson: ρ = 1000 kg/m³ for water and g = 9.8 m/s². The water is an ideal fluid (no friction, no turbulence).
- Pipe bench: Q from 0.20 to 0.60 L/s. v = Q ÷ A with A = πd² ÷ 4. Each gate time is 0.200 m ÷ v to 3 significant figures, and each measured speed is 0.200 m ÷ t to 3 significant figures from that rounded time. The outlet tank holds the wide pipe's standpipe at 40.0 cm; the narrow section's standpipe is lower by Δh = (v₂² − v₁²) ÷ 2g, read to 0.1 cm.
- Pipe X is 1.8, 2.2, 2.4, 2.6, 2.8, 3.2 or 3.4 cm (never one of the known sizes). d₂ = d₁√(v₁ ÷ v₂) from the two measured speeds recovers it to 0.1 cm at every flow rate (checked in the unit tests).
- Tank bench: depths 10 to 80 cm above the hole. v = √(2gh) times a reading error fixed for each run and depth, at most 1.0%, to 3 significant figures. The jet follows x = vt, y = ½gt² and lands x = v√(2y₀ ÷ g) from the tank. Over 20,000 seeds the best-fit slope of v² against h stays within 3.1% of 2g.
- Pressures are in Pa, plain below 1000 Pa and with a power of ten from 1000 Pa, as in the lesson.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: Pipe X, the Lab check's flow rate for the 3.0 cm section (0.30 to 0.60 L/s), its flow rate for the 2.0 cm section (0.30, 0.40 or 0.60 L/s, never part 2's 0.50), its tank depth (20, 30, 40, 60 or 70 cm; at 50 cm two of the mistakes give the same number) and then, from their own stream, the speed gate's reading errors.

## What students do

| Part | What students do |
| --- | --- |
| 1. Flow and pipe size | Choose a flow rate and a narrow section, release the dye and record trials (up to 14). Three trials with two sections at the same flow rate unlock two questions: what halving the diameter does to the speed (mistakes: 2 times, slower, no change) and what doubling the flow rate does (mistakes: only the narrow speed, 4 times, no change). Then Pipe X: v₁ and v₂ from the gate times (mistakes: t ÷ d, centimeters, 1 ÷ t) and its diameter (mistakes: no square root, ratio upside down, ratio squared). |
| 2. Speed and pressure | At 0.50 L/s with the 2.0 cm section: which standpipe is lower and why, P₁ − P₂ = ρgΔh (mistakes: Δh in cm, g left out, ρgh₂), Bernoulli from the dye speeds (mistakes: (v₂ − v₁)², no ½, ½ρv₂² alone) and a prediction for doubling the flow (mistakes: 2 times, the same, half). |
| 3. Water leaving a tank | Record the exit speed at five or more depths, switch between the graphs of v and v² against h, pick the straight one, find g from the slope of the best-fit line (mistakes: the slope itself, its square root, twice it), then predict for 4 times the depth (mistakes: 4, 16, the same) and for vegetable oil (mistakes: faster, slower, the hole's size). |
| 4. Explain it | A claim, evidence and reasoning builder for "Why does the water stand lower in the standpipe over the narrow section?", then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. The hole closes when the part changes. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: the speed in the 3.0 cm section by continuity, the size of Pipe X, the pressure difference from the standpipes, Torricelli's exit speed at one depth and the slope Torricelli predicts for v² against h. Set up the lab brings back run 2026, opens the question's part and sets the pump or the tank, with the hole closed, without filling in anything. Finishing all five gives a completion code with the prefix FFLC (registry id 61, for example `FFLC-0378-SG02-2RG1-0X0N-P`: 4 of 5 right on the first try, question 3 shown, December 21, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title says the flow rate, the narrow section, the standpipe heights and the gate times, or the depth, the exit speed and where the jet lands. The readouts under it give the same in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Flow rate, section, depth and graph buttons use `aria-pressed`.
- One polite live region announces each change, trial and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color or motion: with `prefers-reduced-motion` the scenes are still and a released dye pulse finishes at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, each pipe trial, the size of Pipe X, P₁ − P₂ from the standpipes and from Bernoulli's equation, each tank depth with v, v² and where the jet lands, the best-fit line, g from the slope, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the trials and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lesson 8.4 Los fluidos y las leyes de conservación (gasto, ecuación de continuidad, ecuación de Bernoulli, teorema de Torricelli, tubería, sección angosta, rapidez, orificio); the new terms (tubo manométrico, fotocompuerta, chorro, válvula de flotador, partículas trazadoras, sensor de rapidez, Tubería X) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 8.4 Fluids and Conservation Laws, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. Continuity with dye and light gates, the size of a seeded Pipe X, standpipes and Bernoulli's equation, Torricelli's theorem with graphs of v and v² against h and g from the slope, the claim, evidence and reasoning builder, Copy my data, the Lab check (FFLC); English and Mexican Spanish.
