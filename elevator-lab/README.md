# Elevator Scale Lab

Version: 1.1.0

Version 1.1.0 draws the elevator large: a cutaway of the car with the rider standing on a bathroom scale whose digits are easy to read. The drawing is the first thing on the page, the ride choices sit beside it (under it on a phone), and the shaft wall slides past for a moment after a ride. The physics, numbers, questions and words are the same as in 1.0.0.

Physics virtual lab for Unit 2 (Forces and Newton's Laws): Newton's Second Law, Net Force, Free-Body Diagrams and Mass and Weight, also listed under Physics 1 Topic 2.6 (Gravitational Force), whose Apparent Weight section uses the same elevator. A rider of mass 50.0 kg stands on a bathroom scale in an elevator. Students choose a ride with two independent choices (the direction the elevator moves; whether it speeds up, keeps a steady speed or slows down), predict whether the scale reads more than, the same as or less than at rest, then ride. Each ride shows the signed velocity and acceleration, the two forces on the rider and the scale reading in newtons. Two rides at a time are pinned to a comparison table, first with the same direction and different accelerations, then with opposite directions and the same acceleration, and students pick which quantity explains the change. A transfer case reverses the direction of the first comparison's ride.

- The scale reads the normal force, F_N = m(g + a). It follows the acceleration, never the direction of the velocity. The weight, mg = 490 N, never changes.
- The common idea this targets (Trowbridge and McDermott, 1981): that a moving elevator, or one moving down, must change the reading, and that velocity and acceleration point the same way.
- Answers are chosen, never typed. Every ride, comparison and the transfer case gets explanatory feedback at once.

English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0. There is no Lab check yet; one with a completion code can be added later in the same way as the other labs.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The physics, with no DOM: the six rides, their signed velocity and acceleration, the normal force, net force and scale reading, the worked equation, the prediction and comparison checks and the transfer case. No random numbers, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-ev:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish. Reaches the page through the `zsa-ev:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The ride choices, the prediction, the drawing of the elevator, the velocity, acceleration and force cards, the comparison table, the two comparisons, the transfer case, the summary and Copy my data. |
| `lab.css` | Styles, prefixed `zsa-ev-` (from the Photoelectric Effect Lab). |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check and the in-place language switch), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

- m = 50.0 kg and g = 9.8 m/s², as in the on-level Physics lessons, so the weight is mg = 490 N. Up is positive.
- A ride that speeds up or slows down has an acceleration of 2.0 m/s²; the velocity shown is the value in the middle of the ride, 3.0 m/s. The sign of a is + when the elevator speeds up going up or slows down going down, and − when it slows down going up or speeds up going down.
- F_net = F_N − F_g = ma, so F_N = m(g + a): 590 N when a = +2.0 m/s², 490 N when a = 0 and 390 N when a = −2.0 m/s². The net force is +100 N, 0 N or −100 N.
- a is always much smaller than g, so the rider stays on the floor and the scale always reads F_N. The model leaves out the jerk between parts of a ride and the time a real scale takes to settle.

| Ride | v | a | Scale reading |
| --- | --- | --- | --- |
| Going up, speeding up | +3.0 m/s | +2.0 m/s² | 590 N |
| Going up, steady speed | +3.0 m/s | 0 m/s² | 490 N |
| Going up, slowing down | +3.0 m/s | −2.0 m/s² | 390 N |
| Going down, speeding up | −3.0 m/s | −2.0 m/s² | 390 N |
| Going down, steady speed | −3.0 m/s | 0 m/s² | 490 N |
| Going down, slowing down | −3.0 m/s | +2.0 m/s² | 590 N |

## What students do

1. Choose a direction (Going up, Going down) and a change in speed (Speeds up, Steady speed, Slows down), predict more than, the same as or less than 490 N, and ride. The ride shows v, a, the free-body diagram with F_N and F_g drawn to scale, F_net = ma, the reading, the worked line F_N = m(g + a) and whether the prediction matched, with the reason. Changing either choice clears the ride, so every ride has its own prediction.
2. Comparison 1: pin two rides with the same direction and different accelerations (suggested: going up while speeding up, then at a steady speed) and choose which quantity explains the difference: the direction of the velocity, the acceleration or the rider's mass. Each wrong choice gets its own feedback, and the student tries again.
3. Comparison 2: clear the table and pin two rides with opposite directions and the same acceleration (suggested: going up while slowing down, then going down while speeding up), and choose which quantity sets the reading.
4. Transfer: predict the reading going down while slowing down at the lobby (590 N, 490 N or 390 N), then set up that ride to check it. A summary says the scale reads the normal force, introduces the words apparent weight, and offers Copy my data.

## Accessibility

- The elevator drawing is an SVG image whose title tells the ride, which way the velocity and the acceleration point and the reading. The cards and the comparison table say the same in text, with F_N, F_g and F_net written with real subscripts.
- The velocity arrow is solid and the acceleration arrow dashed, each with its letter, so color is never the only cue. The choice buttons use `aria-pressed`.
- The only motion is the shaft wall sliding past the car for 2.4 seconds after a ride: down when the car goes up, starting slowly when it speeds up and ending slowly when it slows down. With `prefers-reduced-motion` it stays still.
- Forced colors use system colors for the car, rider, scale and arrows, and leave the shading out.
- One polite live region announces each choice, ride, pin and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". Nothing moves focus on first load; after a right answer, focus moves to the next part's heading.
- 44 px targets, no sideways scrolling at 360 px. Contrast meets WCAG AA.

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, rider mass, weight, the reading at rest, each ride done (v, a, reading and the prediction), the two comparison answers and the transfer case. Rows not yet done show a blank. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the rides and answers. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary and the live Spanish lessons (velocidad, rapidez, aceleración, fuerza normal, peso, fuerza neta, diagrama de cuerpo libre, báscula, peso aparente). Velocity and speed stay apart: "speeds up" is aumenta su rapidez. The scale's number is the lectura de la báscula, and peso aparente appears only in the summary. New wording is in `SPANISH_TERMS.md`. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Newton's Second Law, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the rides or answers.

## Changelog

- 1.1.0: New drawing of the elevator, rider and scale, and a layout that keeps the drawing beside the ride choices. No change to the physics, numbers, questions or words.
- 1.0.0: First version. Six rides with predictions, the arrow cards and free-body diagram, two comparisons, the transfer case, Copy my data; English and Mexican Spanish.
