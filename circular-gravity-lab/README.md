# Circular Motion and Gravity Lab

Version: 1.0.3

Keyboard focus stays on the action as the bench changes. During a run the button stays unavailable and ignores repeated activation. Results use the existing polite announcement in either language. Tab continues to the trial table or the next control.

Version 1.0.2: Graph axis numbers are no longer rounded: a gridline at 1.25 now says 1.25, where it said 1. The v and F_net labels have a dark outline, so they stand out on the pale air table.

Physics 1 virtual lab for Unit 2 (Force and Translational Dynamics), 2.9 Circular Motion, also listed under 2.6 Gravitational Force and 6.6 Motion of Orbiting Satellites. Three animated benches. Puck X whirls on an air table, held on its circle by a string that runs through a hole in the center to a hanging mass; a light gate times each revolution, and students find the puck's speed, its centripetal acceleration and its mass, then find the mass again from the slope of the tension, m_h g, against a_c. Cart X runs down a ramp and around a vertical loop of radius 0.300 m; a speed gate and a force sensor at the top read v and N, students find v from energy and the cart's mass from N + mg = mv² ÷ R, see the cart leave the track when it starts below 2.5R, and find the mass again from the slope of N against v². A satellite circles Planet X at six orbit radii; a time-lapse timer reads the period, students find the satellite's speed and Planet X's mass, see that a 1000 kg satellite has the same period as a 100 kg one, and find Planet X's mass from the slope of T² against r³ (Kepler's third law). Then force pictures for four situations (a string that breaks, the top and the bottom of the loop, and a satellite) and a claim, evidence and reasoning builder on why a satellite's period does not depend on its mass. Master To Do row 244, candidate 3 (circular motion and gravity lab).

- The scenes are animated SVG drawings: the puck circles the air table with its velocity and net force arrows while the hanging mass hangs still, the cart rolls down the ramp and around the loop with its normal force and weight arrows (or flies off the track as a projectile), and the satellite circles Planet X over a starfield with its velocity and gravity arrows while the timer counts in time-lapse. Every reading is also in the readouts and the tables, and with reduced motion the scenes are drawn still and each trial ends at once.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (CGLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 21, 2026 before building. PhET's Gravity and Orbits (HTML5) shows orbits with velocity and gravity arrows and lets the masses change, and Ladybug Revolution shows velocity and acceleration on a turning disk, but neither measures a centripetal force, finds a mass from a graph, puts a cart through a vertical loop with a normal force reading, or gives a completion code. ChemCollective has no physics labs. The build passes on three conditions: AP® Physics 1 tasks (a mass from the slope of m_h g against a_c, a mass from the slope of N against v² at the top of a loop, the lowest start height 2.5R, a planet's mass from the slope of T² against r³, and the net force toward the center in four situations), measurements no free sim offers (the tension, the normal force at the top of a loop, a period from a light gate), and a completion code paired with the Physics 1 lessons 2.9, 2.6 and 6.6. phet.colorado.edu is blocked from the build environment, so the PhET listings were read from search results.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM: the puck's period from the hanging mass and radius, whether the cart makes it over the top of the loop (and where it leaves the track if not) with its speed and normal force at the top, the satellite's period at each orbit radius (each with its run's small reading error, to 3 significant figures), the steps worked out from the rounded readings with their common mistakes, the least-squares line and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-cg:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-cg:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the three animated scenes, the readouts and controls, the tables, the graphs of m_h g against a_c, N against v² and T² against r³ with their best-fit lines, the force pictures, the five parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-cg:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-cg-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- g = 9.8 m/s² and G = 6.67 × 10⁻¹¹ N·m²/kg², as on the equation sheet. The air table, the string's hole, the ramp and the loop have no friction, and the string does not stretch.
- Whirl bench: Puck X (seeded: 150 to 400 g in steps of 50 g) circles at r = 20 to 60 cm, held by a string to a hanging mass of 50 to 250 g. The hanging mass hangs still, so the tension is m_h g and it is the net force on the puck: m_h g = Mv² ÷ r, so T = 2π√(Mr ÷ m_h g). The light gate reads T to 3 significant figures with a reading error fixed for each run, hanging mass and radius, at most 0.5%. From T: v = 2πr ÷ T, a_c = v² ÷ r and M = m_h g ÷ a_c, each from the rounded value before; the slope of m_h g against a_c is M.
- Loop bench: Cart X (seeded: 200 to 500 g in steps of 50 g) is let go from rest at h = 60 to 120 cm on a smooth ramp into a loop of radius R = 0.300 m. Energy gives v² = 2g(h − 2R) at the top, and the net force there, N + mg = mv² ÷ R, gives N = m(v² ÷ R − g). From h = 2.5R = 75 cm up the cart stays on the track. Below that the normal force reaches zero before the top, where cos θ = 2(h − R) ÷ 3R measured from the top, and the cart leaves the track as a projectile. The speed gate reads v with a reading error at most 0.5% and the force sensor reads N with one at most 1.0%, both fixed for each run and height, to 3 significant figures. The slope of N against v² is m ÷ R, and the line meets N = 0 at v² = gR.
- Orbit bench: Planet X (seeded: 3.0 to 9.0 × 10²⁴ kg in steps of 1.0 × 10²⁴ kg, radius 6.0 × 10⁶ m) holds a 100 kg or 1000 kg satellite in a circular orbit of r = 1.0 to 4.0 × 10⁷ m. GMm ÷ r² = mv² ÷ r, so the satellite's mass cancels and T = 2π√(r³ ÷ GM). The timer reads T in hours to 3 significant figures with a reading error fixed for each run and radius, at most 0.5%, and the same for both satellites. From T: v = 2πr ÷ T and M = v²r ÷ G; the slope of T² against r³ is 4π² ÷ GM. The orbit plays in time-lapse, 1 s for 4 h (1 s for 0.8 h in slow motion).

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: Puck X, Cart X, Planet X, then the Lab check's hanging mass (50, 150, 200 or 250 g, never part 1's 100 g), its radius (20, 30, 50 or 60 cm, never 40 cm), its release height (110 or 120 cm, never 100 cm) and its orbit radius (1.5, 2.5 or 3.0 × 10⁷ m, never 2.0), and then, from their own streams, the light gate's, the speed gate's and force sensor's, and the timer's reading errors.

## What students do

| Part | What students do |
| --- | --- |
| 1. Whirl | Choose a hanging mass and a radius, start the puck and record trials (up to 25). From the 100 g, 40 cm whirl: v = 2πr ÷ T (mistakes: r ÷ T, πr ÷ T, 2πrT), a_c = v² ÷ r (mistakes: v ÷ r, v²r, v²) and M = m_h g ÷ a_c (mistakes: no g, times a_c, grams). A prediction for twice the radius (√2 times the period). Then three or more whirls give a graph of m_h g against a_c and M = slope (mistakes: 1 ÷ slope, × g, ÷ g). |
| 2. Loop | Choose a release height, let Cart X go and record trials; from 60 or 70 cm it leaves the track. From the 100 cm run: v at the top from energy (mistakes: √(2gh), h − R, no 2) and m = N ÷ (v² ÷ R − g) (mistakes: + g, gravity left out, N ÷ g). The lowest start height (2.5R = 75 cm; mistakes: 2R, 3R, R). Then three or more heights that make it over give a graph of N against v² and m = R × slope (mistakes: the slope itself, ÷ R, × Rg). |
| 3. Orbit | Choose a satellite and an orbit radius, put it in orbit and record trials. From the 100 kg satellite at 2.0 × 10⁷ m: v = 2πr ÷ T (mistakes: T in hours, r ÷ T, 4πr ÷ T) and M = v²r ÷ G (mistakes: vr ÷ G, v²r² ÷ G, v² ÷ Gr). The 1000 kg satellite's period (the same) and a prediction for 4 times the radius (8 times the period). Then three or more radii give a graph of T² against r³ and M = 4π² ÷ (G × slope) (mistakes: no 4π², no G, flipped). |
| 4. Forces | Four pictures, each with a question and its arrows once it is right: the path of a puck whose string breaks (straight along the tangent), the forces toward the center at the top of the loop (N and mg), N against mg at the bottom (N is bigger), and what gravity does to a satellite (turns its velocity without changing its speed). Each wrong answer names the misconception (an outward force, N equal to mg, a weightless satellite). |
| 5. Explain it | A claim, evidence and reasoning builder for "Why doesn't a satellite's period depend on its mass?", then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: Puck X's mass from one whirl, Cart X's speed at the top from energy and its mass from one loop run, Planet X's mass from one orbit, and the period at twice that orbit radius. Set up the lab brings back run 2026, opens the question's part and chooses the hanging mass and radius, the release height, or the orbit radius and satellite, without starting, letting go, putting anything in orbit, recording or filling in anything. Finishing all five gives a completion code with the prefix CGLC (registry id 64, for example `CGLC-02R2-SG02-2RG1-100A-V`: 4 of 5 right on the first try, Show me used once, December 21, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title says the puck's hanging mass, radius and period, the cart's start height with its speed and normal force at the top (or where it left the track), or the satellite, orbit radius and period. The readouts under it give the same in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Hanging mass, radius, height, orbit, satellite and picture buttons use `aria-pressed`.
- One polite live region announces each change, trial and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color or motion: each force arrow has its symbol beside it, the orbit graph uses a different marker shape for each satellite, and with `prefers-reduced-motion` the scenes are still and each whirl, loop run or orbit ends at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, each whirl, Puck X's mass from the slope, each loop run, Cart X's mass from the slope, each orbit, Planet X's mass from the slope, the answer to each force picture, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the trials and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lessons 2.6, 2.9 and 6.6 (movimiento circular, aceleración centrípeta, fuerza centrípeta, periodo, tensión, fuerza normal, fuerza gravitacional, órbita, satélite, tercera ley de Kepler, fotocompuerta, sensor de rapidez, cronómetro, masa colgante, carrito, rizo). The new terms (mesa de aire, disco (Disco X), sensor de fuerza, salirse de la pista, cámara rápida, Planeta X, Carrito X, fuerza centrífuga, ingrávido) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 2.9 Circular Motion, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.1: Display fixes: tidier Puck X key and F_net label on the whirl bench, clearer rulers, the loop height label off the ramp line, a longer mg arrow, and parentheses around the period in the orbit step 1 feedback.
- 1.0.0: First version. Puck X on an air table with v, a_c, M and the slope of m_h g against a_c, Cart X around a vertical loop with v from energy, m from N + mg = mv² ÷ R, the 2.5R start and the slope of N against v², a satellite around Planet X with v, M, the satellite's mass cancelling and the slope of T² against r³, four force pictures, the claim, evidence and reasoning builder, Copy my data, the Lab check (CGLC); English and Mexican Spanish.
