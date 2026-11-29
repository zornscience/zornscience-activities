# Isotope Sorting Lab: teacher notes

Open any sample with `https://activities.zornscience.org/isotope-lab/?seed=SEED` (add `&lang=es` for Spanish). The sample number on the page and in Copy my data is the seed. These samples are fixed by the generator as it is in version 1.1.0 (unchanged since 1.0.0); a later version may give a different sample for the same seed.

## The worksheet sample (seed 1234)

The lab worksheet and its answer key use `?seed=1234`: zornium (Zo), 108 atoms.

| Isotope | Mass (amu) | Count | Percent abundance | Decimal | Mass × decimal (amu) |
| --- | --- | --- | --- | --- | --- |
| Zo-82 | 81.935 | 23 | 21.30% | 0.2130 | 17.45 |
| Zo-84 | 83.933 | 57 | 52.78% | 0.5278 | 44.30 |
| Zo-85 | 84.926 | 28 | 25.93% | 0.2593 | 22.02 |
| Total |  | 108 | 100.01% |  | 83.77 |

- Average atomic mass: 83.77 amu (the products keep 4 significant figures; the sum keeps 2 decimal places). The true value for the sample is 83.7649 amu.
- The percents add up to 100.01% because each was rounded. This is a good discussion point.
- Simple average of the three masses: 83.60 amu (the common mistake).
- Periodic table value for zornium: 83.66 amu. The robot's 1,000 atom sample gives 83.62 amu and its 10,000 atom sample 83.66 amu.

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/isotope-lab/?check=1` (add `&lang=es` for Spanish). It always opens seed 2026, vexium (Vx), 98 atoms, so every student sees the same numbers, and a Lab check panel with five questions sits below the bench. Students answer while they work through steps 1 to 5; finishing all five gives a completion code (prefix ISLC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

| # | Question | Answer |
| --- | --- | --- |
| 1 | Which isotope is atom 1? | Vx-65 (it reads 64.949 amu) |
| 2 | How many Vx-66 atoms are in the sample? | 65 |
| 3 | Percent abundance of Vx-64 | 8.16% (8 ÷ 98 × 100) |
| 4 | Average atomic mass of the sample | 65.53 amu |
| 5 | Why is the robot's 10,000 atom average (65.55 amu) closer to the periodic table value (65.55 amu)? | A bigger random sample has percents closer to the natural abundances |

- Seed 2026 is also in the table below. It is not the worksheet sample (1234), so the worksheet key does not answer the Lab check.
- Questions 2 to 5 need the earlier steps done. Set up the lab opens the step if the student has reached it, or says which step to finish first. After 30 atoms sorted by hand, Sort the rest for me is fine for the Lab check.
- The score counts first tries only. Show me appears after two wrong tries and counts as not first-try correct. Start over clears the Lab check answers but not the lab.
- Switching the language mid-check starts the Lab check over (the lab's own work is kept).
- Nothing is saved or sent. The code is the only record, so students should copy it before closing the tab.

## Other samples to try

| Seed | Element | Atoms | Isotopes (amu) | Counts | Answer (amu) | Periodic table (amu) |
| --- | --- | --- | --- | --- | --- | --- |
| 2026 | vexium (Vx) | 98 | 63.951, 64.949, 65.947 | 8, 25, 65 | 65.53 | 65.55 |
| 517 | nebulium (Nq) | 111 | 69.940, 70.941, 72.939 | 16, 17, 78 | 72.20 | 72.26 |
| 77777 | quintium (Qn) | 111 | 49.957, 50.960, 51.962 | 11, 69, 31 | 51.14 | 51.10 |

## Classroom notes

- Without a seed, every student gets a different element and sample, so answers cannot be shared. Use the seed link when you want everyone to match the answer key.
- All atoms look the same on purpose. The balance is the only way to tell the isotopes apart, just as a mass spectrometer is the only way to tell real isotopes apart.
- Sorting about 100 atoms takes a few minutes. After 30 atoms sorted by hand, students can let the lab sort the rest. Copy my data says when they did.
- The count step checks against the true counts, so a student who put atoms in the wrong bin is sent back to fix the sorting.
- The final check allows 0.03 amu for rounding. The sample's true value and the periodic table value are not the same: that difference is sampling, and the robot's bigger samples show it shrinking.
- Real atoms are far too small to weigh one at a time; the "About this model" section says so and points to the mass spectrometer, the next lesson.
- Nothing is graded, saved or sent. Reloading keeps the sample (it is in the address) but clears the student's work. Reflection answers are not saved either, so students should copy their data before closing the tab.
