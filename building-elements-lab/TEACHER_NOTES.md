# Building Elements Lab: teacher notes

Open any run with `https://activities.zornscience.org/building-elements-lab/?seed=SEED` (add `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. These runs are fixed by the generator as it is in version 1.0.0; a later version may give different atoms for the same seed. Part 4's chromium question is the same in every run.

## The worksheet run (seed 1234)

The lab worksheet and its answer key use `?seed=1234`: boron, chlorine and selenium.

| Part | Step | Answer |
| --- | --- | --- |
| 1 | Build the nucleus | Boron-11: 5 protons, 6 neutrons |
| 1 | One more neutron | Boron-12, an isotope of boron (wrong: carbon-12, a different element; a boron ion with a 1− charge; boron-11, neutrons do not change the mass number) |
| 1 | One more proton | Carbon, because it now has 6 protons (wrong: still boron, a heavier isotope; beryllium, one step back; still boron, but now an ion) |
| 2 | Boron's diagram | 1s ↑↓, 2s ↑↓, 2p ↑ (two empty boxes) |
| 2 | Unpaired electrons in boron | 1 |
| 2 | Chlorine's diagram | [Ne] core given; 3s ↑↓, 3p ↑↓ ↑↓ ↑ |
| 3 | Chlorine's configuration | 1s² 2s² 2p⁶ 3s² 3p⁵ (wrong: 3p⁴, 16 electrons; 2p⁶ 3p⁷, 3s left out; 2p⁸ 3p⁵, 2p overfilled) |
| 3 | Selenium's diagram | [Ar] core given; 4s ↑↓, 3d five pairs, 4p ↑↓ ↑ ↑ |
| 3 | Selenium's configuration | 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁴ (wrong: 4p³, 33 electrons; 4s² 4p⁴, 3d left out; 4d¹⁰ for 3d¹⁰) |
| 4 | Selenium's noble gas notation | [Ar] 4s² 3d¹⁰ 4p⁴ (wrong: [Ar] 3s² 3p⁶ 4s² 3d¹⁰ 4p⁴, the core written again; [Ne] 4s² 3d¹⁰ 4p⁴; [Kr] 4s² 3d¹⁰ 4p⁴) |
| 4 | Why chromium is [Ar] 4s¹ 3d⁵ | A half-filled 3d sublevel, with one electron in each of its 5 boxes, is extra stable, and 4s and 3d are very close in energy (wrong: 4s is higher than 3d so it always fills last; chromium lost a 4s electron, so it is an ion; Hund's rule says every box must be full) |

- Selenium has 34 protons and 46 neutrons (selenium-80); chlorine-35 has 17 protons and 18 neutrons. They are on the bench and in the results table.
- The choice checks show their choices in a fixed order, so the answer key letters match for every student on the same seed.
- A diagram is checked when the student presses Check the diagram. Wrong diagrams get feedback that names the rule: an electron in a higher sublevel while a lower one has room (Aufbau principle), a pair while a box in the same sublevel is empty (Hund's rule), or the wrong number of electrons. Show me the diagram appears after two wrong tries.

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/building-elements-lab/?check=1` (add `&lang=es` for Spanish). It always opens run 2026 (nitrogen, phosphorus and gallium), so every student sees the same atoms, and a Lab check panel with five questions sits below the bench. Set up the lab brings back run 2026 if another run or free build is showing; it never fills in an answer. Finishing all five gives a completion code (prefix BELC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

Run 2026: nitrogen-14 (7 protons, 7 neutrons), phosphorus-31 (15 protons, 16 neutrons), gallium-69 (31 protons, 38 neutrons).

| # | Question | Answer | Wrong choices |
| --- | --- | --- | --- |
| 1 | One more neutron on nitrogen-14 | Nitrogen-15, an isotope of nitrogen | Oxygen-15, a different element; a nitrogen ion with a 1− charge; nitrogen-14 (no change in mass number) |
| 2 | Which rule nitrogen drawn as 1s [↑↓], 2s [↑↓], 2p [↑↓] [↑] [ ] breaks | Hund's rule (right: 2p [↑] [↑] [↑]) | The Pauli exclusion principle; the Aufbau principle; none, it is correct |
| 3 | Phosphorus's full configuration | 1s² 2s² 2p⁶ 3s² 3p³ | 1s² 2s² 2p⁶ 3s² 3p² (14 electrons); 1s² 2s² 2p⁶ 3p⁵ (3s left out); 1s² 2s² 2p⁸ 3p³ (2p overfilled) |
| 4 | Gallium's noble gas notation | [Ar] 4s² 3d¹⁰ 4p¹ | [Ar] 3s² 3p⁶ 4s² 3d¹⁰ 4p¹; [Ne] 4s² 3d¹⁰ 4p¹; [Kr] 4s² 3d¹⁰ 4p¹ |
| 5 | Why chromium is [Ar] 4s¹ 3d⁵ | A half-filled 3d sublevel is extra stable, and 4s and 3d are very close in energy | 4s is higher than 3d; chromium is an ion; Hund's rule says every box must be full |

- Run 2026 is not the worksheet run (1234), so the worksheet key does not answer the Lab check.
- The Lab check shuffles its choices each time a question is shown; the lab's own checks do not.
- The score counts first tries only. Show me appears after two wrong tries and counts as not first-try correct. Start over clears the Lab check answers but not the lab.
- Switching the language keeps the Lab check answers and the lab's progress.
- Nothing is saved or sent. The code is the only record, so students should copy it before closing the tab.

## Other runs to try

| Seed | First atom | Second atom | Third atom |
| --- | --- | --- | --- |
| 2026 | nitrogen-14 | phosphorus-31 | gallium-69 |
| 7 | boron-11 | aluminum-27 | bromine-79 |
| 42 | oxygen-16 | sulfur-32 | selenium-80 |
| 99 | carbon-12 | potassium-39 | zinc-64 |

Seed 99 is a good one for 4s before 3d: potassium is 1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹, and one wrong choice puts its last electron in 3d.

## Classroom notes

- Without a seed, every student gets different atoms, so answers cannot be shared. Use the seed link when you want everyone to match the answer key.
- The point for Orbital Filling Diagrams is that the three rules decide the diagram. The bench never lets a box hold two electrons with the same spin, so students meet the Pauli exclusion principle in the box cycle (empty, ↑, ↑↓) and in Lab check question 2, while the diagram check catches Aufbau and Hund mistakes.
- The second and third atoms start with their [Ne] or [Ar] core filled in and locked, in gray. That is the noble gas notation in picture form: the core is the noble gas, and the student fills only what comes after it.
- Free build (the button in the run bar) lets students try any atom and any arrangement: ions (more or fewer electrons than protons), excited states that break the Aufbau principle, and chromium's and copper's measured ground states, which the status line names as exceptions.
- Isotopes: each atom is shown as its most common isotope (for example chlorine-35, not the average atomic mass 35.45). A good extension: build chlorine-37 in free build and compare.
- Nothing is graded, saved or sent. Reloading keeps the run (it is in the address) but clears the progress, so students should copy their data before closing the tab.
