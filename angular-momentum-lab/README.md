# Angular Momentum Lab

Version: 1.0.2

Keyboard focus stays on the action as the bench changes. During a run the button stays unavailable and ignores repeated activation. Results use the existing polite announcement in either language. Tab continues to the trial table or the next control.

Version 1.0.1: Graph axis numbers are no longer rounded: a gridline at 1.25 now says 1.25, where it said 1.3.

Physics 1 virtual lab for Unit 6 (Energy and Momentum of Rotating Systems), 6.4 Conservation of Angular Momentum, also listed under 6.3 Angular Momentum and Angular Impulse and 6.1 Rotational Kinetic Energy. Two animated benches. On the wheel bench a string wound on Wheel X's 5.0 cm spool is pulled through a force sensor; a live graph of force against time is drawn as the string is pulled, the shaded area is the impulse, and a tachometer reads the wheel's ω. Students find the angular impulse from the area (a trapezoid), Wheel X's rotational inertia from ΔL = Iω, and again from the slope of ω against angular impulse. On the turntable bench a motor spins a turntable up and lets go; strings running down its hollow axle pull two 0.200 kg masses in along a rail, and before and after bars show Iω staying the same while ½Iω² rises. Then the rail comes off and rings that are not turning are dropped on the spinning turntable: a live graph shows the turntable slowing and the ring speeding up until they turn together, students find the shared ω and the kinetic energy lost, and find a seeded Ring X's rotational inertia from one drop. Master To Do row 244 (angular momentum lab).

- The scenes are animated SVG drawings: the wheel turns with its colored sectors, the string runs out and the force sensor moves, the turntable spins in perspective, the masses slide in on the rail as the pull handle drops, and the ring falls, slides and then turns with the turntable. Every reading is also in the readouts and the tables, and with reduced motion the scenes are drawn still.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (AMLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 22, 2026 before building. The only PhET simulations on angular momentum are Ladybug Revolution (Flash, retired) and Torque (Java), so neither runs on school Chromebooks, and no HTML5 PhET sim covers angular impulse, pulling mass in on a turntable, or a rotational collision. ChemCollective has no physics labs. The build passes on three conditions: AP® Physics 1 tasks (angular impulse from the area under a force graph, I from the slope of ω against angular impulse, conservation of angular momentum with kinetic energy that does not stay the same, and an unknown I from a rotational collision), a topic no HTML5 PhET sim covers, and a completion code paired with the Physics 1 lessons 6.3 and 6.4.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM: the force of each pull against time and its area, the wheel's ω (with each run's small tachometer error, to 3 significant figures), the turntable's I with the masses at any radius, ω after a pull-in, the shared ω after a ring drop and how long the ring slides, the steps worked out with their common mistakes, the least-squares line through the origin, and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-am:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-am:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the two animated scenes, the readouts and controls, the tables, the live graphs of force against time and ω against time after a drop, the graph of ω against angular impulse with its best-fit line, the four parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-am:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-am-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- The axles have no friction and the strings do not stretch.
- Wheel bench: the string pulls at r = 0.050 m. Each pull rises linearly for 0.10 s, holds at F and falls linearly for 0.10 s, so the area under the force graph is F(t_hold + 0.10 s) and the angular impulse is r times that. The pulls are gentle (4.0 N for 0.20 s), medium (6.0 N for 0.30 s), hard (8.0 N for 0.40 s) and long gentle (4.0 N for 0.90 s); the hard and long gentle pulls have the same area, 4.00 N·s. Wheel X's rotational inertia is seeded from 0.0200 to 0.0600 kg·m². From rest, ω = angular impulse ÷ I; the tachometer reads it to 3 significant figures with a reading error fixed for each run and pull, at most 1%. The slope of ω against angular impulse (a line through the origin) is 1 ÷ I. Pulls play 3 times slower than real time.
- Turntable bench, pulling in: I = 0.0300 kg·m² + 2(0.200 kg)R², with R = 5 to 25 cm. The strings pull straight toward the axle, so they make no torque and Iω stays the same: ω₂ = I₁ω₁ ÷ I₂. The spin-up speed is 2.00, 3.00 or 4.00 rad/s. K = ½Iω² = L² ÷ 2I rises by I₁ ÷ I₂; the extra energy is the work done by the hand pulling the strings. The tachometer reads with a reading error fixed for each run and setting, at most 0.5%.
- Turntable bench, ring drops: Ring A is 0.0150 kg·m², Ring B 0.0300 kg·m² and Ring X is seeded from 0.0060 to 0.0360 kg·m²; each lands not turning on the turntable at 4.00, 6.00 or 8.00 rad/s. A 0.10 N·m friction torque acts between them until they turn together at ω = I_T ω₀ ÷ (I_T + I_R); the slide lasts I_T I_R ω₀ ÷ (τ(I_T + I_R)). Angular momentum is conserved and the kinetic energy lost becomes thermal energy.
- The worked answers use the predicted values from rounded inputs; the tachometer readings are shown next to them so students see the small difference.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: Wheel X, Ring X, the Lab check's pull (medium, hard or long gentle), its spin-up speed (2.00 or 4.00 rad/s), where its masses start (20 or 25 cm) and end (5 or 10 cm), and its ring drop speed (4.00 or 8.00 rad/s), then, from their own streams, the tachometer's reading errors.

## What students do

| Part | What students do |
| --- | --- |
| 1. Wheel | Choose a pull and pull the string, watching the force graph draw itself, and record pulls. From the medium pull: the area under the force graph (mistakes: the whole pull at full force, the hold only, half base times height), the angular impulse (mistakes: the diameter, dividing by r, the force's impulse) and Wheel X's I (mistakes: upside down, multiplying, dividing by ω²). A prediction for the long gentle and hard pulls (same area, same ω). Then three or more pulls give a graph of ω against angular impulse and I = 1 ÷ slope (mistakes: the slope itself, the slope times or divided by r). |
| 2. Pull in | Choose the spin-up speed and where the masses start and end, pull the strings and record trials (up to 20). From the 3.00 rad/s, 25 cm to 5 cm trial: I before (mistakes: masses only, one mass, R not squared), ω after (mistakes: upside down, ω scaled with R, no change), K after (mistakes: no change, down by I₁ ÷ I₂, up by its square) and where the extra energy came from (mistakes: angular momentum turned into energy, the motor, friction). |
| 3. Drop a ring | Choose a ring and a spin-up speed, drop the ring and record drops. From Ring A at 6.00 rad/s: L before (mistakes: both I values, the kinetic energy, the ring's I), the shared ω (mistakes: dividing by the ring's I, half, no change) and the kinetic energy lost (mistakes: none, all, K after). Then Ring X's I from its drop at 6.00 rad/s (mistakes: upside down, dividing by ω₀, the total I). |
| 4. Explain it | A claim, evidence and reasoning builder for "What stays the same when the masses are pulled in?", then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: the angular impulse of one pull and Wheel X's I from it, ω predicted after one pull-in and the factor the kinetic energy changes by, and Ring X's I from one drop. Set up the lab brings back run 2026, opens the question's part and chooses the pull, the turntable's settings or the ring and its speed, without pulling, dropping, recording or filling in anything. A pull, trial or drop already made with those settings stays, so questions 2 and 4 can use the reading from questions 1 and 3. Finishing all five gives a completion code with the prefix AMLC (registry id 70, for example `AMLC-02R2-SG02-2RR1-160C-H`: 4 of 5 right on the first try, question 4 shown, December 22, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title says the pull and the tachometer's reading, where the masses are, or which ring was dropped and the shared ω. The readouts under it give the same in text, and each graph has a text description under it.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Pull, speed, radius and ring buttons use `aria-pressed`.
- One polite live region announces each change, trial and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color or motion: the drop graph uses a solid line for the turntable and a dashed line for the ring, and with `prefers-reduced-motion` the scenes are still and a pull, pull-in or drop finishes at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, each pull (with its area and angular impulse once part 1's steps are right), Wheel X's I from the medium pull and from the slope, each pull-in trial, each ring drop, Ring X's I, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the trials and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lessons 6.1, 6.3 and 6.4 (momento angular, impulso angular, torca, inercia rotacional, velocidad angular, brazo de palanca, patinadora artística, recoger los brazos, colisión rotacional, energía térmica, tornamesa, carrete, sensor de fuerza, riel, jalón); the new terms (tacómetro, eje hueco, manija para jalar, anillo, Rueda X, Anillo X, giro inicial) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 6.4 Conservation of Angular Momentum, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. A wheel spun by a measured pull with angular impulse from the area under a live force graph and I from the slope of ω against angular impulse, a turntable whose masses are pulled in with before and after bars for Iω and ½Iω², ring drops with a live ω against time graph and a seeded Ring X, the claim, evidence and reasoning builder, Copy my data, the Lab check (AMLC); English and Mexican Spanish.
