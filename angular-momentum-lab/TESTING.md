# Angular Momentum Lab: testing

Version: 1.0.2

## Focus through results

Run `npx playwright test tests/e2e/result-focus.spec.js -g angular-momentum-lab`. In English and Spanish, start each action with Enter. Verify the result announcement, the focused button and the following Tab stop with motion on and reduced. Tab away while the first action runs and check that the result does not pull focus back.

Run from the repository root: `node --test tests/unit/angular-momentum-lab.test.js tests/unit/angular-momentum-labcheck.test.js` and `npx playwright test tests/e2e/angular-momentum-lab.spec.js tests/e2e/angular-momentum-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/angular-momentum-lab.test.js)

- The wheel: every pull's area under the force graph is F(t_hold + 0.10 s), the angular impulse is r times that, the hard and long gentle pulls have the same area, ω from rest is angular impulse ÷ I within the tachometer's 1% plus rounding for every Wheel X over 2,000 seeds, and the best-fit slope through the origin gives I. Each step's four choices differ.
- The turntable: I = 0.0300 kg·m² + 2mR² for every radius, Iω stays the same when the masses move in or out within the tachometer's 0.5% plus rounding over 300 seeds, ½Iω² changes by I before ÷ I after, and each step's choices differ.
- The ring drop: L = I_T ω₀ is shared, ω = I_T ω₀ ÷ (I_T + I_R), kinetic energy is lost, the ring slides for I_T I_R ω₀ ÷ (τ(I_T + I_R)) and the turntable and ring meet at the same ω; Ring X worked back from one drop lands within 8% of its true I, over 2,000 seeds.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/angular-momentum-lab.md`, kept out of this repository; skipped without it).
- Fairness over 2,000 seeds: Wheel X, Ring X and the Lab check settings come from their lists and turn up about equally often; seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms (tornamesa, carrete, tacómetro, eje hueco, manija para jalar, giro inicial and the rest) appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives (torque, cantidad de movimiento angular, plato giratorio, plataforma giratoria, tu maestro) do not.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to 6.4, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/angular-momentum-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- Over 3,000 seeds every question has four different labels. (The gentle pull is left out of the Lab check: with the heaviest Wheel X it reads 1.00 rad/s, and then dividing by ω and by ω² give the same label.)
- The AMLC registry entry (id 70) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and AMLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/angular-momentum-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts in English and in Spanish on seed 1234, with mistakes: Record before a pull, a repeated pull, half base times height, the diameter, dividing by ω², the wrong prediction, the slope taken as I, Record before the masses move, a repeated trial, the masses alone, ω scaled with R, the wrong energy change, energy taken for angular momentum, Record before a drop, a repeated drop, kinetic energy for L, no energy lost, the total I for Ring X, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: the pull button reads Pulling while the force graph draws, then the tachometer reads the model's ω; the masses move in and the ring drops to the model's readings.
- The scene titles and readouts for the wheel, the turntable and the ring.
- A new run asks first once there is work, and the language switches in place keeping the pulls and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages, every part with its questions showing: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/angular-momentum-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab chooses the question's settings and keeps a reading already made with them, the lab's readouts agree, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, Show me on the masses question, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 22, 2026: all unit tests and both browser specs pass in Chromium.
