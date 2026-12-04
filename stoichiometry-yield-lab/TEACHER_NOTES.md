# Stoichiometry Yield Lab: teacher notes

Open any run with `https://activities.zornscience.org/stoichiometry-yield-lab/?seed=SEED&metal=METAL` (`al` for aluminum foil or `fe` for iron filings; add `&error=wet` for the drying error and `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. These runs are fixed by the generator as it is in version 1.0.0; a later version may give different masses for the same seed. The error never changes the masses of a seed, and in every run one metal is limiting and the other is in excess.

## The worksheet run (seed 1234)

The lab worksheet and its answer key use `?seed=1234`. Moles are to three significant figures.

| Run | CuCl₂ (g) | Metal (g) | Dry filter paper (g) | Readings after drying (g) | Constant mass | Limiting reactant | Copper from CuCl₂ (mol) | Copper from metal (mol) | Theoretical yield (g) | Actual yield (g) | Percent yield |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Aluminum foil | 2.704 | 0.281 | 0.995 | 1.985, 1.892, 1.892 | dryings 2 and 3 | aluminum | 0.0201 | 0.0156 | 0.993 | 0.897 | 90.3% |
| Iron filings | 2.091 | 1.545 | 0.974 | 2.055, 1.915, 1.901, 1.901 | dryings 3 and 4 | copper(II) chloride | 0.0156 | 0.0277 | 0.988 | 0.927 | 93.8% |
| Aluminum foil, drying error | 2.704 | 0.281 | 0.995 | 2.093 | (one short drying) | aluminum | 0.0201 | 0.0156 | 0.993 | 1.098 | 110.6% |
| Iron filings, drying error | 2.091 | 1.545 | 0.974 | 2.114 | (one short drying) | copper(II) chloride | 0.0156 | 0.0277 | 0.988 | 1.140 | 115.3% |

- What students see at seed 1234: with aluminum all the foil is gone and the solution is still blue-green, but paler (aluminum is limiting; 0.604 g of copper(II) chloride is left over). With iron, gray iron filings are left and the solution is pale green (copper(II) chloride is limiting; 0.676 g of iron is left over and is dissolved with hydrochloric acid before filtering).
- Moles: aluminum 0.281 g ÷ 26.98 g/mol = 0.0104 mol, × 3/2 = 0.0156 mol Cu; copper(II) chloride 2.704 g ÷ 134.45 g/mol = 0.0201 mol. Iron 1.545 g ÷ 55.85 g/mol = 0.0277 mol; copper(II) chloride 2.091 g ÷ 134.45 g/mol = 0.0156 mol.
- The theoretical yield choices are the right one and the common mistakes. Aluminum: 0.993 g (right), 1.278 g (the copper from the excess reactant), 2.100 g (134.45 g/mol in place of 63.55) and 0.281 g (the mass of the limiting reactant). Iron: 0.988, 1.758, 2.091 and 0.869 g (55.85 g/mol, the molar mass of iron).
- The percent yield choices, aluminum: 90.3% (right), 110.7% (theoretical ÷ actual), 190.6% (paper left in), 70.2% (divided by the copper the excess could make) and 319.2% (divided by the mass of aluminum). Iron: 93.8%, 106.6%, 192.3%, 52.7% and 44.3%.
- Readings after constant mass can still differ by 0.001 g, like a real balance. A student who dries one more time is not wrong; any two readings in a row within 0.002 g count.

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/stoichiometry-yield-lab/?check=1` (add `&lang=es` for Spanish). It always opens run 2026, so every student sees the same masses, and a Lab check panel with five questions sits below the bench. Set up the lab switches to the metal and error each question needs; it never fills in an answer. Finishing all five gives a completion code (prefix SYLC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

| # | Question | Setup | Answer |
| --- | --- | --- | --- |
| 1 | Find the limiting reactant | Aluminum foil | Aluminum: 0.221 g ÷ 26.98 g/mol × 3/2 = 0.0123 mol Cu, less than the 0.0172 mol from 2.308 g of copper(II) chloride |
| 2 | Theoretical yield | Aluminum foil | 0.781 g (0.0123 mol × 63.55 g/mol) |
| 3 | Evidence in the beaker | Iron filings | Gray iron is left and the solution is pale green, so copper(II) chloride is limiting and iron is in excess (0.0217 mol Cu from CuCl₂, 0.0344 mol from iron) |
| 4 | Percent yield at constant mass | Iron filings | 91.5% (2.063 g − 0.800 g = 1.263 g; 1.263 g ÷ 1.381 g × 100%) |
| 5 | Over 100% | Aluminum foil, drying error | The copper was still wet (110.4%; dried to constant mass the same run gives 91.1%) |

- Run 2026 is not the worksheet run (1234), so the worksheet key does not answer the Lab check.
- Question 1 has a "right reactant, wrong reason" choice (aluminum because its mass is smaller). It counts as wrong, and its feedback says why.
- The score counts first tries only. Show me appears after two wrong tries and counts as not first-try correct. Start over clears the Lab check answers but not the lab.
- Switching the language keeps the Lab check answers and the lab's progress.
- Nothing is saved or sent. The code is the only record, so students should copy it before closing the tab.

## Other runs to try

| Seed | Metal | CuCl₂ (g) | Metal (g) | Limiting reactant | Theoretical yield (g) | Percent yield at constant mass | Drying error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026 | aluminum foil | 2.308 | 0.221 | aluminum | 0.781 | 91.1% | 110.4% |
| 2026 | iron filings | 2.921 | 1.920 | copper(II) chloride | 1.381 | 91.5% | 109.4% |
| 517 | aluminum foil | 2.832 | 0.628 | copper(II) chloride | 1.339 | 94.2% | 112.5% |
| 517 | iron filings | 2.747 | 0.658 | iron | 0.749 | 94.7% | 111.3% |

## Classroom notes

- Without a seed, every student gets different masses, so answers cannot be shared. Use the seed link when you want everyone to match the answer key.
- Have students predict the limiting reactant from the masses before they look at the beaker, then use the beaker as evidence. Leftover metal means the metal is in excess; a blue-green color that is gone means the copper(II) chloride ran out.
- The aluminum mass is always much smaller than the copper(II) chloride mass, but aluminum is not always limiting. Seed 517 is a good counterexample to "the smaller mass is limiting".
- The drying error shows why constant mass matters: water left in the copper makes the percent yield over 100%. Students choose the reason in the lab and explain it in their own words on the worksheet, then turn the error off and compare.
- The model uses anhydrous copper(II) chloride (134.45 g/mol). If your school's bottle is the dihydrate, CuCl₂·2H₂O, use 170.49 g/mol in a hands-on version. "About this model" says so.
- Real aluminum also makes a little hydrogen in the copper(II) chloride solution (the fizzing). The model leaves it out. In a hands-on version this makes aluminum-limited yields a little lower.
- Reacting, filtering and drying take a second or two here. With reduced motion turned on, each action finishes at once.
- Nothing is graded, saved or sent. Reloading keeps the run (it is in the address) but clears the progress, so students should copy their data before closing the tab.
