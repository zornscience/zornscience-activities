# Water Potential and Transpiration Lab: testing

Version: 1.0.1

Run `npx playwright test tests/e2e/phone-observations.spec.js -g water-potential-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Soak the bags and check the scene, selected mass and button together. Test focus during and after a soak, including reduced motion. Tab to the table and check the graph labels.

Run from the repository root: `node --test tests/unit/water-potential-lab.test.js tests/unit/water-potential-labcheck.test.js` and `npx playwright test tests/e2e/water-potential-lab.spec.js tests/e2e/water-potential-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/water-potential-lab.test.js)

- ΨS = −iCRT worked by hand, and each set of choices (kelvin, minus sign, ionization constant) has four different values.
- The bags: A loses water, B gains water, C hardly changes, D gains water although its beaker has the higher molarity, and every mass change follows 0.12 g per bar within the weighing scatter.
- The cells: the share plasmolyzed never falls as the salt rises, 0 M has none, no slide is at 50%, 0.30 M is past half, a cell is plasmolyzed exactly when its sap is weaker than the slide, the 50% point is interpolated as in the test and sits near the onion's mean, and ΨP = −ΨS.
- The potometer: readings rise from 0 to the 30-minute value, stay under 1.0 mL, follow each condition's factor, and the conditions rank fan > lamp > room air > jelly on the upper surfaces > plastic bag and jelly on the lower surfaces.
- The peels: the count matches the density × 0.16, the stomata do not overlap and stay inside the field, and the lower surface always has more.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/water-potential-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives do not.
- House rules and page wiring: no dashes and no Object.hasOwn in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, AP only as AP®, the back link to 2.7, and the lab is on the landing page, in the SEO list, in the About list and in the code registry.

## Unit tests (tests/unit/water-potential-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- The right answers agree with run 2026 worked out in the test, and every choice label matches the answer key.
- Each question has four choices, one right, with different labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- Over thousands of seeds every question has four different labels.
- The WPLC registry entry (id 66) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and WPLC is a new prefix that no other code starts with or is started by.
- The adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/water-potential-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts in English and in Spanish on seed 1234, with mistakes: T in °C, i = 1 for NaCl, out of Bag D by molarity, the slide below the 50% point, ΨP = 0, no ÷ area, the lamp as the biggest change, the bag blocking light, a raw stomata count, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: a soak, a count, a potometer run and a peel count run to the end, and the readouts and the drawing's title report the model's values; slow motion.
- A new run asks first once there is work, and the language switches in place keeping the results and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/water-potential-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab chooses the question's bag, slide, condition or surface, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 21, 2026: see the pull request for the run.
