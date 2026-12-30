# Building Elements Lab: testing

Version: 2.0.1

Run the building-elements-lab cases in `tests/e2e/phone-focus.spec.js` in English and Spanish at 320, 360, 390 and 844 px. Use Add a proton in Challenges and Free build. Check the atom, tray and counts together, then check that the collection numbers are separate from the symbols.

Run from the repository root: `node --test tests/unit/building-elements-lab.test.js tests/unit/building-elements-labcheck.test.js` and `npx playwright test tests/e2e/building-elements-lab.spec.js tests/e2e/building-elements-labcheck.spec.js`.

## Unit tests (tests/unit/building-elements-lab.test.js)

- The elements: 36, hydrogen to krypton, with symbols, names (the same as the Periodic Table activity) and the mass number of the most common isotope.
- The filling order 1s 2s 2p 3s 3p 4s 3d 4p with 1, 1, 3, 1, 3, 1, 5 and 3 boxes. Ground states written out for hydrogen, nitrogen, chlorine, potassium, iron and krypton, and the two exceptions, chromium [Ar] 4s¹ 3d⁵ and copper [Ar] 4s¹ 3d¹⁰. Noble gas notation with [He], [Ne] and [Ar]. For every Z from 1 to 36 the superscripts add up to Z, the diagram holds Z electrons, and the diagram check passes every ground state except the two exceptions. Unpaired electrons: nitrogen 3, oxygen 2, iron 4, chromium 6.
- Free build's electron buttons: for every Z from 1 to 36, adding electrons one at a time ends in the ground state (chromium and copper included). Written-out ions: Na⁺, Ca²⁺, Fe²⁺, Fe³⁺, Cu⁺ and Zn²⁺ (4s before 3d), and Cl⁻.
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

- The challenges in English and in Spanish on seed 1234, with mistakes, the stars for each and the total: Check with nothing built, the mass number as the neutrons, the same mass number, an isotope for a new proton, a Hund diagram and an Aufbau diagram (then Show me the diagram), a wrong unpaired count, the [Ne] core locked, Pick one answer, 3s left out and the wrong count for chlorine (then the work), 4d for selenium, [Ne] as the core, chromium on the bench, the results table, report frames and Copy my data with the clipboard.
- Free build: opens on carbon-12 with no seed in the address, ions in both directions, a new element lighting its tile, an Aufbau break, a tile that brings its nucleus, iron losing 4s first, chromium-52 with the predicted and the measured state, and both modes keeping their place.
- Dragging with a mouse and motion on: a proton, a neutron and an electron onto the atom, an electron into a box, a drop outside that does nothing, a tap, and holding + (letting go adds nothing more). In Challenges an electron goes only into a box.
- The language switch keeps the run, the diagram and the answers, and the back link follows.
- New run asks first once there is work, and the copy fallback selects the table.
- Links: back to the lesson, a safe `?from=`, the clean share link, local requests only, and `?embed=1`.
- Layout and axe at 360, 390 and 1366 px in both languages, at the start, a check, a right answer, a wrong diagram, the report, free build and a broken rule: no sideways scrolling and 44 px targets (the bench buttons and boxes included).

## Browser tests (tests/e2e/building-elements-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, the lab's own checks agree, question 2 is wrong first, and the code decodes to 4 of 5 with Which rule is broken not first-try correct.
- Show me after two wrong tries, Start over, Show me on the configuration, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 22, 2026 (2.0.0): the lab and Lab check unit tests pass, and all 23 lab and Lab check browser tests pass in Chromium, with the site-wide checks that cover this lab (house rules, site build, focus, axe at laptop and phone sizes, offline in English and Spanish, landing page). Not yet tried on a real phone or in Safari.
