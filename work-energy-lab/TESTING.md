# Work and Energy Lab: testing

Version: 1.0.3

Run the work-energy-lab cases in `tests/e2e/phone-actions-results.spec.js` in English and Spanish at 320, 360, 390 and 844 px. Launch from both places, including a 10 cm push and the longer sub-1 m/s reading. Check focus after the speed appears and Tab to the trial table with motion on and reduced.

Run from the repository root: `node --test tests/unit/work-energy-lab.test.js tests/unit/work-energy-labcheck.test.js` and `npx playwright test tests/e2e/work-energy-lab.spec.js tests/e2e/work-energy-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/work-energy-lab.test.js)

- The launch: v = x√(k ÷ m) within the speed gate's 1% error plus rounding for every cart and push over many seeds, K and k worked out from the rounded speed, and the best-fit slope of v² against x² giving k ÷ m.
- The hill: h = H − μd within the marker's 0.2 cm error, never above H, the thermal energy, friction force and work from the rounded h, and the best-fit slope of h against d giving −μ.
- The lift: t = d ÷ (P ÷ mg) within the timer's 0.5% error plus rounding, v and P from the rounded time, and the best-fit slope of v against 1/m giving P ÷ g.
- Each step's four choices differ at the worksheet's settings.
- Fairness over thousands of seeds: the spring, μ, Motor X and the Lab check settings come from their lists, the Lab check never uses the worksheet's cart, push, height, strip or load, and each value turns up about equally often.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/work-energy-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. Spanish writes ΔE_tér where the English has ΔE_th. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms (lanzador de resorte, tira de lija, bloque, marcador, altura de salida, interruptor de fin de carrera and the rest) appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives (muelle, papel de lija, fotopuerta, energía calorífica, interruptor de paro, constante elástica) do not.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to 3.4, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/work-energy-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- Over thousands of seeds every question has four different labels.
- The WELC registry entry (id 63) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and WELC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/work-energy-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts in English and in Spanish on seed 1234, with mistakes: Record before a launch, a repeated trial, K without the ½, k in centimeters, the wrong predictions, the slope taken as k, Record before a slide, the thermal energy as mgH, the weight as the friction force, friction's work as positive, a heavier block climbing lower, 1 ÷ slope as μ, Record before a lift, v as 2d ÷ t, P without g, the wrong load prediction and slope meaning, the slope taken as P, chart A with a bar missing, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: the cart launches, the block slides and the load rises, the readouts and the drawing's title report the model's readings, and slow motion.
- The scene titles for each bench, including the marker at H with no sandpaper.
- A new run asks first once there is work, and the language switches in place keeping the trials and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages, every part with its questions showing: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/work-energy-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab chooses the question's settings, the lab's readouts agree, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, Show me on the power, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 21, 2026: all unit tests and both browser specs pass in Chromium.
