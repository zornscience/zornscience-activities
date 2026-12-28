# Fluid Flow Lab: testing

Version: 1.0.1

## Focus through results

Run `npx playwright test tests/e2e/result-focus.spec.js -g fluid-flow-lab`. In English and Spanish, start each action with Enter. Verify the result announcement, the focused button and the following Tab stop with motion on and reduced. Tab away while the first action runs and check that the result does not pull focus back.

Run from the repository root: `node --test tests/unit/fluid-flow-lab.test.js tests/unit/fluid-flow-labcheck.test.js` and `npx playwright test tests/e2e/fluid-flow-lab.spec.js tests/e2e/fluid-flow-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/fluid-flow-lab.test.js)

- The physics: Q = Av for every flow rate and narrow section, speeds 4 times larger at half the diameter, gate times to 3 significant figures and speeds from the rounded times, standpipe heights from Bernoulli's equation to 0.1 cm, and ρgΔh against ½ρ(v₂² − v₁²) within the rounding.
- The tank: v = √(2gh) times each run's reading error (at most 1.0%) to 3 significant figures, the landing distance x = v√(2y₀ ÷ g), and the least-squares line.
- Fairness over 20,000 seeds: the best-fit slope of v² against h stays within 3.1% of 2g; Pipe X, the Lab check flow rates and depth come from their lists; the 2.0 cm Lab check flow rate is never part 2's 0.50 L/s; every question's four choices are different.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/fluid-flow-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The new terms (tubo manométrico, fotocompuerta, sensor de rapidez and the rest) appear in the Spanish and in `SPANISH_TERMS.md`.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to 8.4 Fluids and Conservation Laws, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/fluid-flow-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- The FFLC registry entry (id 61) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and FFLC is a new prefix that no other code starts with or is started by (FLC and FLLC are other labs).
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/fluid-flow-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts in English and in Spanish on seed 1234, with mistakes: Record before the dye, a repeated trial, the three preset trials, a wrong then right answer on halving the diameter, Pipe X at 0.40 L/s with its speeds hidden until worked out, 20.0 cm instead of 0.200 m, the diameter without the square root, a squeezed-flow pressure answer, Δh in centimeters, (v₂ − v₁)², Record with the hole closed, five depths and a repeated depth, both graphs, the slope taken as g, the oil question, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: the tracer specks move, the dye button waits while the dye crosses the gates, the timers finish at the model's times and the drawing's title reports them; the tank's jet.
- The scene titles for the pipe, Pipe X and the tank, and changing parts closes the hole.
- A new run asks first once there is work, and the language switches in place keeping the trials and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages, every part with its questions showing: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/fluid-flow-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab chooses the question's settings, the lab's readouts agree, questions 1 and 3 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, Show me on the exit speed, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 21, 2026: all unit tests and both browser specs pass in Chromium.
