# Osmosis at Equilibrium Lab: teacher notes

Open any run with `https://activities.zornscience.org/osmosis-equilibrium-lab/?seed=SEED` (add `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. These runs are fixed by the generator as it is in version 1.0.0; a later version may give different numbers for the same seed.

## The worksheet run (seed 2222)

Inside the cell: 0.3 M sugar. Each row is one time window: in, out, net (in − out), cell volume after the window (units). The volume starts at 100 units.

| Window | Less sugar outside (0.1 M) | Same sugar outside (0.3 M) | More sugar outside (0.5 M) |
| --- | --- | --- | --- |
| 1 | 24, 21, +3, 103 | 20, 19, +1, 101 | 23, 26, −3, 97 |
| 2 | 25, 23, +2, 105 | 23, 23, 0, 101 | 20, 22, −2, 95 |
| 3 | 25, 21, +4, 109 | 23, 24, −1, 100 | 19, 22, −3, 92 |
| 4 | 25, 22, +3, 112 | 18, 17, +1, 101 | 18, 22, −4, 88 |
| 5 | 25, 21, +4, 116 | 19, 19, 0, 101 | 17, 20, −3, 85 |
| 6 | 21, 17, +4, 120 | 19, 20, −1, 100 | 21, 25, −4, 81 |
| Total | 145, 125, +20, 120 | 122, 122, 0, 100 | 118, 137, −19, 81 |

- Step 2 compares windows 2 and 5 of the same sugar outside: 23 in and 23 out, then 19 in and 19 out, net 0 in both. Fewer molecules crossed in window 5, which tempts the "osmosis is slowing down" answer; the feedback says the number of crossings goes up and down by chance.
- In the same sugar outside, single windows wobble (+1, −1), so the cell reads 101 units for a while. The total net is exactly 0 and the cell ends at 100 units.
- Hand check: 24 + 25 + 25 + 25 + 25 + 21 = 145 and 21 + 23 + 21 + 22 + 21 + 17 = 125, so the net is +20 and the volume 100 + 20 = 120 units.

## Other runs to try

| Seed | Less sugar: in, out, net, volume | Same sugar: in, out | Same sugar: windows compared | More sugar: in, out, net, volume |
| --- | --- | --- | --- | --- |
| 1234 | 131, 119, +12, 112 | 122, 122 | 3 and 6 | 118, 139, −21, 79 |
| 4321 | 141, 121, +20, 120 | 116, 116 | 2 and 3 | 117, 133, −16, 84 |
| 5000 | 141, 123, +18, 118 | 120, 120 | 1 and 3 | 119, 135, −16, 84 |

## Classroom notes

- The key idea is that osmosis is the net movement of water: water molecules never stop crossing. Students who predict "stays the same size" for the same sugar outside often still believe water stopped; step 2 is where that comes out.
- Without a seed, every student gets different counts, so answers cannot be copied. Use the seed link when you want everyone to match the answer key; the pattern (net in, 0, net out) is the same in every run.
- The counts are a small sample, not real numbers of molecules ("About this model" says so). The sugar is shown as sugar so the solutions match the potato core lab, which uses sucrose.
- The model leaves out cell walls and bursting. A good extension question: what would a plant cell wall do in the less-sugar solution?
- Follow up with the potato core lab (Osmosis: Potato Cores in Sucrose Solutions), where students find the isotonic point from mass changes. The end of step 3 links to it.
- Nothing is graded, saved or sent. Reloading keeps the run (it is in the address) but clears the student's work, so students should copy their data before closing the tab.
