# Torque and Rotation Lab

Version: 1.0.3

Only the finger that grabbed the sliding mass moves it, including on the return stroke. Canceling keeps the last whole-centimeter mark and updates the buttons and readings there.

Version 1.0.2: Graph axis numbers are no longer rounded: a gridline at 1.25 now says 1.25, where it said 1.3.

Physics 1 virtual lab for Unit 5 (Torque and Rotational Dynamics), 5.5 Rotational Equilibrium and Newton's First Law in Rotational Form, also listed under 5.4 Rotational Inertia, 5.6 Newton's Second Law in Rotational Form and 6.5 Rolling. Three animated benches. A wooden meter stick on a knife-edge pivot tips toward the side with the larger torque, swings and settles level only when the torques balance, with a bubble level on top; students find a seeded Mass X, then move the pivot to the 30 cm mark and find the mass of the stick itself from the torque of its own weight. A rotor with two sliding masses on its arm is spun by a falling mass whose string runs from a spool over a pulley; a timer stops when the mass reaches a light gate 0.500 m down, and students work out a, α and τ, then find the rotor's rotational inertia from the slope of α against τ. Finally a solid sphere, a solid cylinder, a hoop and Object X (a sealed can) race down a 1.50 m ramp, a speed gate reads each one's speed, and graphs of v² against h show which shape Object X is. Master To Do row 17 (torque balance lab).

- The scenes are animated SVG drawings: the stick swings and the bubble drifts, the rotor and its dial turn, the string unwinds, the pulley turns, the hanging mass falls, the timer counts, and the four objects roll and spin down the ramp. Every reading is also in the readouts and the tables, and with reduced motion the scenes are drawn still.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (TQLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 21, 2026 before building. PhET's Balancing Act (HTML5) covers a plank balanced with masses on either side of a center pivot, but not an off-center pivot or the plank's own mass. PhET's Torque sim (a rotating platform with τ = Iα) still needs Java, so many school Chromebooks cannot run it, and PhET has no rolling race. ChemCollective has no physics labs. The build passes on three conditions: AP® Physics 1 tasks (the stick's mass from an off-center pivot, I from the slope of α against τ, and β from the slope of v² against h), a topic PhET's HTML5 sims do not cover (τ = Iα and rolling energy), and a completion code paired with the Physics 1 lessons 5.5, 5.6 and 6.5. phet.colorado.edu is blocked from the build environment, so the PhET listings were read from search results.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM: the net torque on the stick and where each mass balances it, the rotor's acceleration, fall time (with each run's small timer error, to 3 significant figures) and the steps worked out from the rounded time, each object's speed at the bottom of the ramp (with each run's small speed gate error), the least-squares line, the worked answers with their common mistakes, and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-tq:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-tq:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the three animated scenes, the readouts and controls, the tables, the graphs of α against τ and v² against h with their best-fit lines, the four parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-tq:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-tq-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- g = 9.8 m/s², as on the equation sheet. The pivot, the rotor's axle and the pulley have no friction, and the string does not stretch.
- Balance bench, setup A: pivot at the 50 cm mark, Mass X at the 20 cm mark (30 cm from the pivot) and a 100 g slider on the right. Mass X is 60 to 160 g in steps of 10 g, never 100 g, so the stick levels at a whole mark: (100 g)(p − 50) = X(30 cm). The stick's own weight acts at the pivot and makes no torque.
- Balance bench, setup B: pivot at the 30 cm mark and a 200 g slider on the left. The stick (100 to 160 g) has its weight at the 50 cm mark, 20 cm from the pivot: (200 g)(30 − p) = M(20 cm).
- Spin bench: spool radius r = 0.030 m, hanging mass 20 to 100 g, two 100 g sliding masses at R = 5, 10, 15 or 20 cm, and a seeded core I₀ from 1.6 to 3.2 × 10⁻³ kg·m², so I = I₀ + 2MR². The mass falls with a = mgr² ÷ (I + mr²). The timer reads the 0.500 m fall to 3 significant figures with a reading error fixed for each run and setting, at most 0.5%. From t: a = 2h ÷ t², α = a ÷ r and τ = m(g − a)r, each to 3 significant figures from the rounded value before, and the slope of α against τ is 1 ÷ I.
- Ramp bench: rolling without slipping from rest, mgh = ½mv² + ½Iω² with I = βmR² and ω = v ÷ R, so v² = 2gh ÷ (1 + β), whatever the mass and radius. β is 2/5 (solid sphere), 1/2 (solid cylinder), 2/3 (hollow sphere, only ever Object X) or 1 (hoop). The speed gate reads v to 3 significant figures with a reading error fixed for each run, object and height, at most 1.0%; Object X has its own readings. Four heights always give a slope of v² against h that names Object X's shape (checked over 1,000 seeds in the unit tests).
- Rotational inertias are in kg·m² with a power of ten.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: Mass X, the stick's mass, the rotor's core I₀, Object X, the Lab check's hanging mass (40, 60 or 80 g), its radius (10 or 20 cm, never part 2's 15 cm) and its ramp height (20 to 50 cm), and then, from their own streams, the timer's and the speed gate's reading errors.

## What students do

| Part | What students do |
| --- | --- |
| 1. Balance | Slide the 100 g mass (buttons or drag) until the stick is level and record it. Mass X (mistakes: distances swapped, marks used as distances, equal masses), its torque about the pivot (mistakes: centimeters, no g, the 20 cm mark as the lever arm) and why the stick's weight can be left out in setup A (mistakes: the stick is light, it cancels, only hanging masses make torques). Then setup B with the pivot at 30 cm: the mass of the meter stick (mistakes: 50 cm as its lever arm, 30 cm as its lever arm, distances swapped). |
| 2. Spin | Choose a hanging mass and a radius, release the mass and record trials (up to 20). From the 60 g, 15 cm trial: a = 2h ÷ t² (mistakes: h ÷ t², no square, upside down), α = a ÷ r (mistakes: times r, the diameter, α = a) and τ = m(g − a)r (mistakes: the tension in newtons, the diameter, grams). A prediction for moving the masses out to 20 cm (mistakes: less time, the same, exactly 4/3 as long). Then three or more hanging masses at 15 cm give a graph of α against τ and I = 1 ÷ slope (mistakes: the slope itself, the sliding masses only, mr² of the hanging mass). |
| 3. Roll | Race the four objects at 10 to 60 cm and record the speeds at four or more heights. The finishing order (mistakes: reversed, a tie, cylinder first), a heavier and bigger sphere (mistakes: faster, slower, twice as fast), the hoop's share of its energy in spin (mistakes: none, all, one third), then Object X from the slope of its line of v² against h. |
| 4. Explain it | A claim, evidence and reasoning builder for "Why does the hoop reach the bottom last?", then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: Mass X from setup A, the mass of the meter stick from setup B, the rotor's angular acceleration and its rotational inertia from one release, and Object X from its speed at one ramp height. Set up the lab brings back run 2026, opens the question's part and chooses the setup, the hanging mass and radius, or the ramp height, without releasing, racing, recording or filling in anything. Finishing all five gives a completion code with the prefix TQLC (registry id 62, for example `TQLC-02R2-SG02-2RG1-0Y06-J`: 4 of 5 right on the first try, question 4 shown, December 21, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title says where the masses hang and whether the stick is level, the hanging mass, the radius and the fall time, or the ramp height, the finishing order and the speeds. The readouts under it give the same in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Setup, mass, radius and height buttons use `aria-pressed`. The slider on the stick can be dragged, and the ±1 cm and ±5 cm buttons do the same from the keyboard.
- One polite live region announces each change, trial and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color or motion: the graphs use a different marker shape for each series, and with `prefers-reduced-motion` the scenes are still, a released mass lands at once and a race finishes at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, where each setup balanced, Mass X and the stick's mass, each spin trial (with a, α and τ once part 2's steps are right), I from the slope, each ramp height with the four speeds, Object X's slope and shape, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the trials and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lessons 5.3 Torca, 5.4 Inercia rotacional, 5.5, 5.6 and 6.5 Rodamiento (torca, brazo de palanca, pivote, inercia rotacional, aceleración angular, rodar sin deslizar, esfera sólida, aro, regla de un metro); the new terms (carrete, masa colgante, masas móviles, esfera hueca, cilindro sólido, nivel de burbuja, tope, rotor, Masa X, Objeto X, lata sellada) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 5.5 Rotational Equilibrium and Newton's First Law in Rotational Form, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.1: Display fixes: the rotor arm now shows at its start angle, and the ramp height label and object names no longer clip or overlap.
- 1.0.0: First version. A meter stick balance for Mass X and the stick's own mass, a rotor spun by a falling mass with a, α, τ and I from the slope of α against τ, a rolling race with v² against h and a seeded Object X, the claim, evidence and reasoning builder, Copy my data, the Lab check (TQLC); English and Mexican Spanish.
