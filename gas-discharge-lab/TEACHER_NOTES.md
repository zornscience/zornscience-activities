# Gas Discharge Tube Lab: teacher notes

Open any run with `https://activities.zornscience.org/gas-discharge-lab/?seed=SEED` (add `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. These runs are fixed by the generator as it is in version 1.0.0; a later version may give different unknown tubes for the same seed.

## The known gases (the same in every run)

| Gas | Glow | Bright lines (nm) |
| --- | --- | --- |
| Hydrogen (H) | pink-purple | 410, 434, 486, 656 |
| Helium (He) | pale pinkish orange | 447, 471, 492, 502, 588, 668 |
| Neon (Ne) | bright red-orange | 540, 585, 594, 607, 614, 633, 640, 651, 693 |
| Mercury (Hg) | pale blue-violet | 405, 436, 546, 577, 579 |
| Sodium (Na) | yellow-orange | 589 (a close pair, read as one line) |

Hydrogen's lines are the drops to n = 2: 656 nm from n = 3 (red, the smallest drop), 486 nm from n = 4, 434 nm from n = 5 and 410 nm from n = 6 (violet, the biggest drop).

## The worksheet run (seed 1234)

The lab worksheet and its answer key use `?seed=1234`.

| Tube | Lines (nm) | Answer |
| --- | --- | --- |
| Unknown A | 410, 434, 486, 656 | Hydrogen |
| Unknown B | 540, 585, 589, 594, 607, 614, 633, 640, 651, 693 | Neon and sodium |

Part 3 uses the brightest line of Unknown A, 656 nm: λ = 6.56 × 10⁻⁷ m, ν = c ÷ λ = 4.57 × 10¹⁴ s⁻¹ and E = hν = 3.03 × 10⁻¹⁹ J. Each step uses the rounded result of the step before, as in the lesson's worked examples.

The explanation the builder accepts (seed 1234): Unknown B contains neon. It also contains sodium. Unknown B has 10 bright lines. Each one matches a line of these two gases, and none of their lines is missing. Each element has its own energy levels. An electron that drops to a lower level gives off a photon whose energy equals the energy gap between the two levels. So each element gives off its own set of wavelengths.

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/gas-discharge-lab/?check=1` (add `&lang=es` for Spanish). It always opens run 2026, so every student sees the same unknown tubes, and a Lab check panel with five questions sits below the bench. Set up the lab opens the part, gas or tube each question needs and turns the power supply off; it never records a line or fills in an answer. Finishing all five gives a completion code (prefix GDLC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

Run 2026: Unknown A is neon (540, 585, 594, 607, 614, 633, 640, 651, 693 nm) and Unknown B is hydrogen and mercury (405, 410, 434, 436, 486, 546, 577, 579, 656 nm).

| # | Question | Setup | Answer |
| --- | --- | --- | --- |
| 1 | Why neon glows red-orange | Part 1, neon | Most of its bright lines are orange and red, so together they look red-orange |
| 2 | Identify Unknown A | Part 2, Unknown A | Neon |
| 3 | Identify Unknown B | Part 2, Unknown B | Hydrogen and mercury |
| 4 | Energy of a photon | Part 3 | 3.10 × 10⁻¹⁹ J (640 nm: λ = 6.40 × 10⁻⁷ m, ν = 4.68 × 10¹⁴ s⁻¹) |
| 5 | The biggest drop | Part 3 | 410 nm, violet, from n = 6 |

- Run 2026 is not the worksheet run (1234), so the worksheet key does not answer the Lab check.
- The score counts first tries only. Show me appears after two wrong tries and counts as not first-try correct. Start over clears the Lab check answers but not the lab.
- Switching the language keeps the Lab check answers and the lines already recorded.
- Nothing is saved or sent. The code is the only record, so students should copy it before closing the tab.

## Other runs to try

Every run has the same five known gases. Unknown A is one of them, and Unknown B is two of the other four, so all 30 combinations occur.

| Seed | Unknown A | Unknown B | Brightest line of A | Energy of one photon |
| --- | --- | --- | --- | --- |
| 1234 | Hydrogen | Neon and sodium | 656 nm | 3.03 × 10⁻¹⁹ J |
| 2026 | Neon | Hydrogen and mercury | 640 nm | 3.10 × 10⁻¹⁹ J |
| 1 | Mercury | Hydrogen and helium | 546 nm | 3.64 × 10⁻¹⁹ J |
| 4 | Sodium | Hydrogen and neon | 589 nm | 3.37 × 10⁻¹⁹ J |
| 12 | Helium | Hydrogen and neon | 588 nm | 3.38 × 10⁻¹⁹ J |

## Classroom notes

- Without a seed, every student gets different unknown tubes, so answers cannot be shared. Use the seed link when you want everyone to match the answer key.
- The lab follows the lesson Emission Spectra: the same lines for hydrogen, helium, mercury and sodium, c = λν and E = hν with c = 2.998 × 10⁸ m/s and h = 6.626 × 10⁻³⁴ J·s, and every answer to 3 significant figures.
- A good discussion point: helium's brightest line (588 nm) and sodium's (589 nm) are only 1 nm apart. One line alone cannot tell them apart, but the whole pattern can. Part 1 ends with this question, and one missing line rules a gas out in Part 2.
- Neon really has dozens of visible lines. The lab keeps nine strong ones at least 5 nm apart (from the NIST Handbook of Basic Atomic Spectroscopic Data, rounded), so they can be read on a 400 to 700 nm scale. "About this model" tells students that neon has many more lines than the nine shown.
- Real discharge tubes run on several thousand volts and get hot. The lab says that only the teacher changes the tubes and turns the power supply on, and that the tubes are not touched until they cool.
- Nothing is graded, saved or sent. Reloading keeps the run (it is in the address) but clears the recorded lines and answers, so students should copy their data before closing the tab.
