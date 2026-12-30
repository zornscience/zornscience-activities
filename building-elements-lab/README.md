# Building Elements Lab

Version: 2.0.1

On phones, using the particle buttons brings the atom and its counts into view. In phone landscape the tray sits alongside the atom. The collection keeps its ten columns with larger atomic numbers on narrow screens.

Chemistry virtual lab for Unit 2 (Quantum), Orbital Filling Diagrams, also listed under Models of the Atom, Shorthand Notation, Noble Gas Notation and Ions and Exceptions. The page opens on Free build, a sandbox in the style of a PhET simulation: a glowing atom, protons, neutrons and electrons to drag in or add with buttons, the orbital filling diagram as an energy ladder (1s at the bottom, 4p at the top), and a periodic table to krypton that lights up each element the student builds. Challenges holds the lab itself: students build a nucleus, fill three orbital filling diagrams one electron at a time, write the full electron configuration and the noble gas notation, and explain chromium's exception, one short step at a time for up to 3 stars each. Master To Do row 193 (guide learning event: build elements from protons, neutrons and electrons and see the configuration).

- Why build it: PhET Build an Atom (HTML5, also in Spanish) covers protons, neutrons, electrons, isotopes and ions, but only to neon and with Bohr shells, not orbital boxes. The Periodic Table activity lists configurations but has students fill nothing. This lab is the Z = 1 to 36 orbital box trainer for Unit 2, with a completion code.
- Every diagram is checked against the rules, with feedback that names the rule: the Aufbau principle (an electron in a higher sublevel while a lower one has room) and Hund's rule (a pair while a box in the same sublevel is empty). Tapping a box cycles empty, ↑, ↑↓, so a box never holds more than 2 electrons with the same spin (the Pauli exclusion principle is built in, and asked about in the Lab check).
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The report uses claim, evidence and reasoning sentence frames for the worksheet.
- Free build: any atom from hydrogen to krypton. An added electron finds its own box, or the student taps a box to place it; one status line says whether the atom is neutral and in its ground state, an ion, or which rule it breaks. Removing electrons takes 4s before 3d, so iron gives Fe²⁺ as [Ar] 3d⁶. It opens on carbon-12.
- The game layer is light on purpose: 3 stars for a right answer on the first try, 2 on the second, 1 after that or after Show me, a count of first-try answers in a row, and the element collection. No timers, no lives, no leaderboard and nothing locked. Stars are not in the completion code.

A Lab check (`?check=1`) gives a completion code (BELC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the 36 elements (symbol, name, mass number of the most common isotope), the filling order, ground states (with the chromium and copper exceptions), the diagram check, configurations and noble gas notation with real superscripts, the seeded run generator and the common mistakes for each check. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-be:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-be:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `scene.js` | The picture of the atom on a canvas: the packed nucleus, a soft glow for each sublevel in the general shape of its orbitals, one spark for each electron, and the sparks for a right answer. It holds no science and no words; its scatter comes from the model's seeded generator. Reaches `lab.js` through the `zsa-be:request-scene` event. |
| `lab.js` | The two modes, the run bar and progress track, the stage (element tile, particle tray with drag, tap and hold, energy ladder, configuration line, status), the element collection, the challenges with their checks and stars, the results table, the report frames and Copy my data. Answers the Lab check's `zsa-be:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-be-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

- Protons set the element (atomic number). Mass number = protons + neutrons. A neutral atom has as many electrons as protons. The isotope shown for each atom is its most common one.
- Filling order: 1s 2s 2p 3s 3p 4s 3d 4p. An s sublevel has 1 orbital (box), p has 3 and d has 5, and each holds 2 electrons with opposite spins.
- Aufbau principle: fill the lowest energy sublevel first. Hund's rule: in a sublevel, one electron in each box before any pairs. Pauli exclusion principle: at most 2 electrons in a box, with opposite spins.
- Exceptions: chromium is [Ar] 4s¹ 3d⁵ and copper is [Ar] 4s¹ 3d¹⁰ (measured ground states). Neither is ever a run's atom to fill; chromium is shown on the bench in Part 4. In Free build the filling order's prediction for either one gets a note to move one electron from 4s to 3d, and only the measured state counts as built.
- Noble gas notation uses the noble gas just before the atom: [He] for lithium to neon, [Ne] for sodium to argon, [Ar] for potassium to krypton.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one, and the page writes it into the address while Challenges is open) draws three atoms, always in the same order:

| Atom | Drawn from | Filled in for the student |
| --- | --- | --- |
| first | boron to fluorine (Z 5 to 9) | nothing |
| second | aluminum to chlorine, potassium and calcium (Z 13 to 17, 19, 20) | the [Ne] core, in gray, locked |
| third | scandium to bromine without chromium and copper (Z 21 to 23, 25 to 28, 30 to 35) | the [Ar] core, in gray, locked |

## What students do

Free build has no steps. Challenges has 11 steps in four parts, always in this order; after a right answer the page shows the stars and the reason, and Next opens the next step.

| Part | What students do |
| --- | --- |
| 1. Build the nucleus | Build the first atom's most common isotope by dragging particles in or with the + and − buttons, for example nitrogen-14 (feedback for the wrong number of protons, the mass number used as the neutrons, and the wrong neutrons). Then two checks: one more neutron (an isotope; mistakes: a new element, an ion, the same mass number) and one more proton (the next element; mistakes: an isotope, an ion, one step back). |
| 2. Fill the orbitals | Fill the first atom's diagram, then count its unpaired electrons. Fill the second atom's diagram on top of the [Ne] core. |
| 3. Write the configuration | Choose the second atom's full configuration (mistakes: the wrong number of electrons, 3s left out or 3d before 4s, 2p overfilled). Fill the third atom's diagram on top of the [Ar] core and choose its full configuration (mistakes: the wrong number of electrons, 4s or 3d left out, 4d written for 3d). |
| 4. Noble gas notation and exceptions | Choose the third atom's noble gas notation (mistakes: the core written out again after [Ar], [Ne] as the core, [Kr] as the core). Explain why chromium is [Ar] 4s¹ 3d⁵ (mistakes: 4s higher than 3d, an ion, Hund's rule read as every box full). Then the results table, claim, evidence and reasoning frames, Copy my data and Try a new run. |

After two wrong tries at a check, the work is shown step by step; after two wrong diagrams, Show me the diagram fills it in. The procedure runs in order; Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 (nitrogen, phosphorus and gallium) and a Lab check panel with five questions below the bench: one more neutron, which rule a classmate's diagram breaks, phosphorus's full configuration, gallium's noble gas notation and chromium's exception. Set up the lab brings back run 2026 without filling in anything. Finishing all five gives a completion code with the prefix BELC (registry id 60, for example `BELC-03EV-SG02-2N81-0W0R-T`: 4 of 5 right on the first try, question 2 shown, December 8, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The atom is a canvas with a text name that gives the protons, neutrons, element, mass number and electrons. The element tile and the facts list (atomic number, mass number, electrons, charge, isotope) say the same in text.
- Every orbital box is a button whose name gives its sublevel, its number and its electrons ("2p box 2: 1 electron, spin up"); the [Ne] and [Ar] core boxes say "(filled in for you)" and are disabled. The configuration line writes the diagram out in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Free build and Challenges are two buttons with `aria-pressed`.
- One polite live region announces each change and each check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.". After a redraw, focus stays on the same control; after a right answer it moves to Next.
- Dragging is never the only way: the − and + buttons and the orbital boxes do everything a drag does (WCAG 2.5.7).
- With reduced motion the atom is drawn once for each change and nothing moves.
- Nothing relies on color: protons and neutrons are also counted in words, and core boxes are also named as filled in.
- 44 px targets (on a phone the periodic table's tiles are 46 px tall and at least 28 px wide, so its columns fit), no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, the student's nucleus (isotope, protons and neutrons), the first atom's unpaired electrons, the configurations of the three atoms, the third atom's noble gas notation, and a link to open the same run. A row stays blank until the student finishes that step. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the progress and the Lab check answers. `?lang=es` opens in Spanish. Element names match the Periodic Table activity. Terms follow the Style Kit glossary (configuración electrónica, diagrama de orbitales, subnivel, notación de gas noble, regla de Hund, principio de exclusión de Pauli, principio de Aufbau, isótopo, número de masa, número atómico); the lab's new terms are in `SPANISH_TERMS.md` with their sources. Configurations stay as written. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Orbital Filling Diagrams, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. `?seed=`, `?check=1` and `?mode=challenges` open Challenges; any other link opens Free build, and `?mode=free` opens Free build with a seed waiting in Challenges. The address keeps `?seed=` in Challenges only.

## Changelog

- 2.0.0: A new look and layout for teenagers, simple enough to start without instructions. The page opens on Free build with a glowing atom, draggable particles, an energy ladder and a periodic table to fill in. The lab is now Challenges: one step at a time, with stars and a Next button. The runs, the questions, the answer keys and the Lab check are the same as in 1.0.0, so earlier worksheets, seed links and codes still work.
- 1.0.0: First version. Nucleus builder, isotopes and the next element, orbital filling diagrams for three seeded atoms with Aufbau and Hund feedback, configurations, noble gas notation, chromium's exception, free build, claim, evidence and reasoning frames, Copy my data, the Lab check (BELC); English and Mexican Spanish.
