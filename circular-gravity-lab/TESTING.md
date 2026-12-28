# Circular Motion and Gravity Lab: testing

Version: 1.0.3

## Focus through results

Run `npx playwright test tests/e2e/result-focus.spec.js -g circular-gravity-lab`. In English and Spanish, start each action with Enter. Verify the result announcement, the focused button and the following Tab stop with motion on and reduced. Tab away while the first action runs and check that the result does not pull focus back.

Run from the repository root: `node --test tests/unit/circular-gravity-lab.test.js tests/unit/circular-gravity-labcheck.test.js` and `npx playwright test tests/e2e/circular-gravity-lab.spec.js tests/e2e/circular-gravity-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/circular-gravity-lab.test.js)

- The whirl: T = 2π√(Mr ÷ m_h g) within the light gate's 0.5% error plus rounding for every hanging mass and radius over many seeds, v, a_c and the tension worked out from the rounded period, Ma_c = m_h g, and the best-fit slope of m_h g against a_c giving Puck X's mass.
- The loop: the cart goes over the top from 2.5R = 75 cm up and leaves the track below it at cos θ = 2(h − R) ÷ 3R, v and N at the top within the speed gate's 0.5% and the force sensor's 1.0% errors, and the best-fit slope of N against v² giving m ÷ R.
- The orbit: T = 2π√(r³ ÷ GM) within the timer's 0.5% error plus rounding, the same period for the 100 kg and 1000 kg satellites, every orbit above the surface, and the best-fit slope of T² against r³ giving 4π² ÷ GM.
- Each step's four choices differ at the worksheet's settings, and so do the four slope readings.
- Fairness over thousands of seeds: Puck X, Cart X, Planet X and the Lab check settings come from their lists, the Lab check never uses the worksheet's hanging mass, radius, height or orbit, and each value turns up about equally often.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/circular-gravity-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms (mesa de aire, Disco X, sensor de fuerza, cámara rápida, fuerza centrífuga, ingrávido and the rest) appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives (puck, período, lazo vertical, bucle, time-lapse, fotopuerta) do not.
- House rules and page wiring: no dashes and no Object.hasOwn in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to 2.9, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/circular-gravity-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice, no unfilled slot and no subscript marks, in English and Spanish.
- Over thousands of seeds every question has four different labels.
- The CGLC registry entry (id 64) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and CGLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/circular-gravity-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts in English and in Spanish on seed 1234, with mistakes: Record before a whirl, a repeated trial, v as r ÷ T, a_c without the square, the wrong radius prediction, 1 ÷ slope as the mass, Record before a loop run, v from all of h, N ÷ g as the mass, 2R as the lowest start, the slope taken as the mass, Record before an orbit, v with T in hours, the wrong heavy satellite and radius predictions, no 4π², an outward force in each picture, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: the puck whirls, the cart runs the loop (and leaves the track from 70 cm), the satellite orbits, the readouts and the drawing's title report the model's readings, and slow motion.
- A new run asks first once there is work, and the language switches in place keeping the trials and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages, every part with its questions showing: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/circular-gravity-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab chooses the question's settings, the lab's readouts agree, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 21, 2026: all unit tests and both browser specs pass in Chromium.
