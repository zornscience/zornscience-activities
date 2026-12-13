# Building Elements Lab: testing

Version: 1.0.0

Run from the repository root: `node --test tests/unit/building-elements-lab.test.js tests/unit/building-elements-labcheck.test.js` and `npx playwright test tests/e2e/building-elements-lab.spec.js tests/e2e/building-elements-labcheck.spec.js`.

## Unit tests (tests/unit/building-elements-lab.test.js)

- The elements: 36, hydrogen to krypton, with symbols, names (the same as the Periodic Table activity) and the mass number of the most common isotope.
- The filling order 1s 2s 2p 3s 3p 4s 3d 4p with 1, 1, 3, 1, 3, 1, 5 and 3 boxes. Ground states written out for hydrogen, nitrogen, chlorine, potassium, iron and krypton, and the two exceptions, chromium [Ar] 4s¹ 3d⁵ and copper [Ar] 4s¹ 3d¹⁰. Noble gas notation with [He], [Ne] and [Ar]. For every Z from 1 to 36 the superscripts add up to Z, the diagram holds Z electrons, and the diagram check passes every ground state except the two exceptions. Unpaired electrons: nitrogen 3, oxygen 2, iron 4, chromium 6.
- The diagram check: a right diagram, a pair in 2p with an empty box (Hund's rule), 2p before 2s is full and 3s before 2p is full (Aufbau principle), too few electrons, and 3d before 4s.
- 4,000 seeds: one atom from each pool, protons + neutrons = mass number, chromium and copper never drawn, and every pool member appears.
- In every check the right answer and the three common mistakes are four different labels, and each mistake is the one its feedback names (the wrong count, 3s or 4s or 3d left out with no sublevel overfilled, 2p⁸, 4d for 3d, the core written again, [Ne] or [Kr] as the core).
- The worksheet run (seed 1234) and the other runs match the answer key (`teacher-keys/building-elements-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t(), the page and the Lab check has Mexican Spanish with the same placeholders (element names may change case, since Spanish writes them in lowercase mid-sentence), and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas. Spanish element names match the Periodic Table activity.
- Style Kit terms appear in the Spanish (diagrama de llenado de orbitales, configuración electrónica, principio de Aufbau, estado fundamental), and the new terms are in `SPANISH_TERMS.md`.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to Orbital Filling Diagrams, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/building-elements-labcheck.test.js)

- The Lab check uses run 2026 (nitrogen-14, phosphorus-31, gallium-69), not the worksheet's 1234.
- Every choice label matches the answer key, with the questions and feedback filled in from the run.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish. Labels that are only a configuration are not looked up for Spanish.
- The BELC registry entry (id 60) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and BELC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/building-elements-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish on seed 1234, with mistakes: Check with nothing built, the mass number as the neutrons, the same mass number, an isotope for a new proton, a Hund diagram and an Aufbau diagram (then Show me the diagram), a wrong unpaired count, the [Ne] core locked, Pick one answer, 3s left out and the wrong count for chlorine (then the work), 4d for selenium, [Ne] as the core, chromium on the bench, the results table, report frames and Copy my data with the clipboard.
- Free build: charge and ion, an Aufbau break, a neutral atom that follows the rules, chromium-52 with its measured ground state named as an exception, and back to the lab where it was.
- The language switch keeps the run, the diagram and the answers, and the back link follows.
- New run asks first once there is work, and the copy fallback selects the table.
- Links: back to the lesson, a safe `?from=`, the clean share link, local requests only, and `?embed=1`.
- Layout and axe at 360, 390 and 1366 px in both languages, at the start, a check, a wrong diagram, the report and free build: no sideways scrolling and 44 px targets (the bench buttons and boxes included).

## Browser tests (tests/e2e/building-elements-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, the lab's own checks agree, question 2 is wrong first, and the code decodes to 4 of 5 with Which rule is broken not first-try correct.
- Show me after two wrong tries, Start over, Show me on the configuration, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 8, 2026: all 1,446 unit tests and both browser specs pass in Chromium (21 lab and Lab check tests), with the i18n, About, SEO and offline browser specs.
