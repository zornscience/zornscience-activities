# Verification record
Version: 1.4.0

`tests/e2e/kinetics-chamber.spec.js` (1.4.0) checks at phone, Chromebook and laptop sizes in both languages that the box, the Pause button and the Temperature slider share one screen, that the box keeps its 3 by 2 shape inside the frame, that the thermometer, the heating plate and the piston follow the settings, and that high contrast keeps the picture.

## Phone layout

Run `npx playwright test tests/e2e/phone-trials.spec.js -g kinetics-lab` in Chromium. Check 320 x 640, 360 x 640, 390 x 844 and 844 x 390 in English and Spanish. Change Temperature by keyboard and touch. Check that the canvas, slider and output stay in view and that playback advances with the graph off screen.
Date: 2026-12-22
Reviewer: Claude (built and tested 1.0.0)

## Surface area and gas pressure (1.3.0)

- `node --test tests/unit/kinetics-lab.test.js`: at half the volume the same 50 A and 50 B stay inside the piston at the same temperature, [A] is 1.00 M, collisions rise 1.9 to 2.6 times and the share over Ea is within 20% of e^(−Ea/RT); a solid of 10, 50, 85 or 100 A keeps every particle in each form, without overlaps, and the exposed sides counted on the placed particles match the number the page uses; smaller pieces collide more often; the share over Ea on the solid is within 15% of e^(−Ea/RT); A stays in place until it reacts, the moving particles stay at the set temperature, and one large piece takes more than twice as long as small pieces to lose half of A; the text and the CSV.
- A seeded default run gives the same positions, collisions and successes as version 1.2.2 (compared once, run by run, against the 1.2.2 `sim.js`).
- `npx playwright test tests/e2e/kinetics-lab.spec.js`: the menu and the slider by keyboard in English and Spanish, new runs kept on the graph, the [B] names, the questions, the deep links, and layout and axe-core with a solid in a squeezed box.

## Lab check (1.2.0)

- `node --test tests/unit/kinetics-labcheck.test.js`: every choice in the five questions from collision theory in `sim.js` with the lab's own formats (the brief's values: 20%, 45%, 9.0%, 3.33 kJ/mol and 16%), checked against e^(-Ea/RT) worked in the test and against the energy text the model prints for each final state; four different values and labels, feedback for each wrong choice and no unfilled slot in English and Spanish; no text that answers the lab's own four questions; the shared Lab check labels word for word; the `KLC` entry (id 35, extended) with all 32 first-try patterns and Show me counts through the teacher checker; the `zsa-kt:request-lab` setup (paused, fixed seed 1, earlier runs cleared); the script order and the one `#zsa-kt-check` mount, with `#zsa-kn-check` untouched.
- `npx playwright test tests/e2e/kinetics-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish with the lab's own controls (the slider labels with End, Home and the Right arrow, and Add a catalyst), the energy text and the collision energy chart showing each right answer, and a valid completion code; each setup 20 times after letting the box run for different lengths of time, with identical text, outputs and readouts and the lab paused; Show me, Start over and the teacher checker; the lab without `?check=1`; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and Spanish strings missing from `data.js`.

PASS means the check was run on version 1.0.0 as committed and passed. Browser checks use Playwright with Chromium.

| Check | Status | Evidence |
|---|---|---|
| Collision theory values | PASS | `tests/unit/kinetics-lab.test.js`: RT, e^(−Ea/RT) (4.0% at 8 kJ/mol and 300 K), the catalyst halving Ea, collision energy units, the 150 units/s rms speed at 300 K, particle counts. |
| Starting a run | PASS | At three settings: the right counts of A and B, no overlaps, every disk in the box, kinetic temperature exactly T, zero net momentum, the first log entry; the same seed repeats a run exactly. |
| Energy and walls | PASS | 20 s at 1.00 M and 400 K: the temperature stays 400 K, every disk stays in the box, more than 1000 collisions and no reactions with a huge barrier. |
| Collision energies | PASS | 60 s at 1.00 M at 300 K and 500 K (over 5000 collisions each): the share at or above 2, 4, 6 and 8 kJ/mol within 15% of e^(−Ea/RT), and the binned mean within 6% of the exponential's. |
| Successful collisions | PASS | The success rate within 20% of e^(−Ea/RT) at 300 K with and without the catalyst, at 500 K and at 200 K (4 seeds each). |
| Rate law | PASS | Over the first second (24 seeds): doubling both concentrations gives 3 to 5.5 times the successful collisions (about 4 expected); 500 K against 300 K and the catalyst within 30% of collision theory's ratios. |
| Changes during a run | PASS | Changes before the start set the starting conditions without marks; speeds scale by √(T ratio); marks of the same kind within 1 s merge; no change, no mark; the run's text notes changes. |
| Log, end and rates | PASS | Entries every 0.25 s with A + C constant; with no barrier every collision reacts and the run ends with half of A noted; a slow run stops at 10 minutes; rates count only the last 5 s; events match the counts. |
| Questions, text and CSV | PASS | One right answer per question, feedback for right, wrong and blank answers; number and percent formatting; settings, box, graph and energy text; the CSV. |
| Defaults in the page | PASS | `tests/e2e/kinetics-lab.spec.js`: slider values, outputs and spoken values, the catalyst toggle, running status, readouts, the box, graph, energy profile and collision energy descriptions, four questions. |
| Half time on screen (1.2.2) | PASS | `tests/e2e/kinetics-lab.spec.js`, in English and Mexican Spanish: with no control touched, the line under the buttons gives the half time while the run goes on and after Pause, it is the time the list of runs then shows, a new run clears it, and the readouts do not move. |
| Fake clock, pause, one loop | PASS | 3 s of fake time gives 2.8 to 3.1 s in the sim; Pause stops time and announces a summary whose numbers match the readouts, the energy sentence, the graph and box descriptions; Play resumes; 12 quick Play and Pause clicks then 1 s gives 1 s and at most 70 animation callbacks. |
| Sliders, catalyst, marks | PASS | Temperature by arrow keys to 400 K (value, spoken value, energy sentence, settled announcement, graph mark); Ea by Home to 2.0 (mark, profile); the catalyst adds and removes the lower path and the old Ea line, announces the new share and marks the graph. |
| New runs and comparisons | PASS | A new concentration (after the value settles) starts run 2 with 100 A and B and keeps run 1 on the graph and in the list; at most 3 earlier runs; Clear earlier runs empties them and moves focus to New run. |
| End of a run | PASS | At 600 K, 0.10 M and Ea 2.0, all of A reacts; the status, announcement and half-life; Play starts a new run and keeps the old one. |
| Questions in the page | PASS | Blank, wrong and right answers with numbered feedback, check marks and announcements. |
| CSV and printing | PASS | The downloaded file's header, first rows and length; print media shows the conditions line, a 30-line reflection in full, the box and the graph, and hides the controls; Print lab calls the print dialog. |
| Reduced motion | PASS | Starts paused with a note, time stays at 0, Play runs it. |
| Layout | PASS | Running with the catalyst, an earlier run and checked answers: no sideways scrolling, every visible button, slider, box and radio label at least 44 px, at 320x568, 360x640, 390x664, 768x1024, 1024x768, 1280x617, 1366x657, 1920x960 and 683x329 (1366x657 at 200% zoom). |
| axe-core | PASS | Zero violations (WCAG 2.0 to 2.2 A and AA plus best practices) at 1366x657 running and after a comparison and checked answers, and at 390x664. |
| Deep links, back link, embed, network, storage | PASS | All parameters; off-slider and unknown values ignored; the default back link; `?from=` accepted for a zornscience.org page and rejected for 8 other values; `?embed=1` hides the back link and footer; only local files load, each with `?v=1.0.0`; no storage or cookies. |
| Landing page | PASS | The landing page links to the sandbox. |
| Console and CSP | PASS | Every browser test fails on any console error or warning, page error or CSP violation. |
| Repeatability | PASS | The browser tests ran 3 times in a row without a failure. |
| House rules | PASS | `tests/unit/static.test.js` with the rest of the site. |
| Visual check | PASS | Screenshots at 1366 and 390 px while running with the catalyst and an earlier run, reviewed by eye: particles, bursts, graph, marks, energy charts and labels. |

## Spanish verification

`tests/e2e/i18n.spec.js` opens the sandbox with `?lang=es`, checks text and accessible attributes for leftover English, and exercises running, pausing, a new run with an earlier run kept, the catalyst, the questions with blank, wrong and right answers, the instructions and the share panel (the share link carries `?lang=es`), with full-sentence templates. The unit tests still pass on the English model text, and the English page text was compared with version 1.0.1 through the same states and is identical apart from the EN / ES header links, which the language toggle intentionally adds.

## Not tested
Real screen readers (NVDA, VoiceOver, ChromeVox), Firefox, Safari, Chromebooks and phones (frame rate on slow devices included), printing to paper (print media was emulated), and the live site. The model was checked against collision theory, not against measured rate data.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
