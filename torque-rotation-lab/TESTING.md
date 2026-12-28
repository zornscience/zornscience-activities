# Torque and Rotation Lab: testing

Version: 1.0.3

## Touch regression checks

Run `npx playwright test tests/e2e/physics-touch.spec.js -g torque-rotation-lab` in Chromium. The tests use browser touch input in English and Mexican Spanish with a fixed seed. Check the outward and return strokes, a second finger moving and lifting, cancellation and a fresh grab. A swipe on the drawing away from the equipment must scroll. Compare the reading with the existing keyboard and tap controls.

Run from the repository root: `node --test tests/unit/torque-rotation-lab.test.js tests/unit/torque-rotation-labcheck.test.js` and `npx playwright test tests/e2e/torque-rotation-lab.spec.js tests/e2e/torque-rotation-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/torque-rotation-lab.test.js)

- The balance: every Mass X levels setup A on a whole mark with (100 g)(p − 50) = X(30 cm), every stick levels setup B with (200 g)(30 − p) = M(20 cm), the stick tips the right way one mark either side, and each answer's four choices differ. The torque of Mass X worked out with g written out.
- The rotor: a = mgr² ÷ (I + mr²) for every hanging mass and radius over 300 seeds, the fall time within the timer's 0.5% error plus rounding, a, α and τ from the rounded values, τ ÷ α within 2% of I, longer falls as the masses move out, and the best-fit slope of α against τ giving I within 2%.
- The ramp: v² = 2gh ÷ (1 + β) within the speed gate's 1% error over 1,000 seeds, the sphere ahead of the cylinder ahead of the hoop at every height, and four heights always naming Object X's shape from its slope.
- Fairness over 4,000 seeds: Mass X (never 100 g), the stick, the core, Object X and the Lab check settings come from their lists, the Lab check radius is never part 2's 15 cm, and each Mass X and each shape turns up about equally often.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/torque-rotation-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms (pivote, carrete, masa colgante, esfera hueca, nivel de burbuja and the rest) appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives (torque, husillo, nivel de mano, cilindro macizo) do not.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to 5.5, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/torque-rotation-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- Over 2,000 seeds every question has four different labels, and Object X's single speed reading always names its shape.
- The TQLC registry entry (id 62) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and TQLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/torque-rotation-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts in English and in Spanish on seed 1234, with mistakes: Record before the stick is level, overshooting the mark, a repeated balance, distances swapped, g left out, setup B with the 50 cm lever arm, Record before a release, a repeated trial, a without the square, grams instead of kilograms, the wrong prediction, the slope taken as I, Record before a race, a repeated height, the order and energy-share mistakes, the wrong Object X, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: the stick swings, the timer counts while the mass falls, the readout and the drawing's title report the model's time, and the race runs to the speed gate.
- The scene titles for both setups, the rotor and the ramp.
- A new run asks first once there is work, and the language switches in place keeping the trials and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages, every part with its questions showing: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/torque-rotation-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab chooses the question's settings, the lab's readouts agree, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, Show me on α, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 21, 2026: all unit tests and both browser specs pass in Chromium.
