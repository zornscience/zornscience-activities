# Virtual Microscope and Cell Structure Lab: teacher notes

Open any run with `https://activities.zornscience.org/microscope-lab/?seed=SEED` (add `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. Each run sets the cell length on each slide (onion 200 to 250 µm, cheek 50 to 70 µm, Elodea 80 to 110 µm, bacteria 2 to 4 µm), the healthy cell's protein output (40 to 50 packages per hour) and where each microscope row comes into focus. These runs are fixed by the generator as it is in version 1.0.0.

## The rows and the right predictions (the same in every run)

| Part | Row 1 (worked example) | Row 2 | Row 3 | Row 4 | Compared value |
| --- | --- | --- | --- | --- | --- |
| 1. Magnification | Onion skin at 40x | Onion skin at 100x | Onion skin at 400x | | onion cells across the field |
| 2. Cell size | Onion skin | Cheek cells | Elodea leaf | Yogurt bacteria | length of one cell |
| 3. Cell parts | Cheek cells | Onion skin | Elodea leaf | Yogurt bacteria | parts found (nucleus, cell wall, chloroplasts) |
| 4. Broken organelle | Nothing stopped | Lysosomes stopped | Mitochondria stopped | Golgi apparatus stopped | protein sent out per hour |

The prediction for each row compares it with the row above. Right answers: part 1 ↓ Fewer, ↓ Fewer; part 2 ↓ Smaller, ↑ Bigger, ↓ Smaller; part 3 ↑ More, ↑ More, ↓ Fewer; part 4 → Same, ↓ Less, ↓ Less. A wrong prediction is never marked wrong: the lab calls it a surprise and points at the picture and the table. Expect many students to predict ↑ More cells at higher magnification in part 1, and ↓ Less protein with the lysosomes stopped in part 4.

Parts found: cheek 1 (nucleus), onion 2 (nucleus, cell wall), Elodea 3 (nucleus, cell wall, chloroplasts), bacteria 1 (cell wall, no nucleus). Part 4: ATP is low only with the mitochondria stopped; wastes and old parts build up with the lysosomes stopped; protein is stuck in the ER with the Golgi apparatus stopped.

## The worksheet run (seed 1234)

The lab worksheet and its answer key use `?seed=1234`. Onion cell 200 µm, cheek cell 65 µm, Elodea cell 110 µm, bacterium 4 µm; healthy output 40 packages per hour.

| Part | Row 1 | Row 2 | Row 3 | Row 4 |
| --- | --- | --- | --- | --- |
| 1. Field width (µm) | 4,500 | 1,800 | 450 | |
| 1. Onion cells across (about) | 23 | 9 | 2 | |
| 2. Length of one cell (µm) | 200 | 65 | 110 | 4 |
| 2. Cells across the field (about) | 2 | 7 | 4 | 113 |
| 3. Parts found | 1 | 2 | 3 | 1 |
| 4. Protein sent out (per hour) | 40 | 40 | 4 | 0 |

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/microscope-lab/?check=1` (add `&lang=es` for Spanish). It always opens run 2026, so every student gets the same slides, and a Lab check panel with five questions sits below Copy my data. Set up the lab opens the part each question needs; it never runs a row or fills in an answer. Finishing all five gives a completion code (prefix VMLC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

Run 2026: onion cell 220 µm, cheek cell 55 µm, Elodea cell 100 µm, bacterium 3 µm; healthy output 40 packages per hour.

1. Fewer cells at higher power (part 1): about 8 onion cells fit across the field at 100x. Wrong choices: 20 (40x), 2 (400x) and 1800 (the field width in µm).
2. Bacteria across a cheek cell (part 2): 55 ÷ 3 is about 18. Wrong choices: 165 (multiplied), 52 (subtracted) and 55 (the cheek cell's length).
3. Find the prokaryote (part 3): the yogurt bacteria, the only cells with no nucleus.
4. Plant or animal (part 3): the Elodea cell has a cell wall and chloroplasts. Wrong choices: it has a nucleus, it is bigger than a cheek cell, it has no nucleus.
5. Mitochondria stopped (part 4): 4 packages per hour. Wrong choices: 40 (healthy), 0 (Golgi apparatus stopped) and 20 (half).

## Other runs to try

| Seed | Onion, cheek, Elodea, bacteria (µm) | Part 1 cells across, Rows 1 to 3 | Part 2 cells across, Rows 1 to 4 | Part 4 protein, Rows 1 to 4 |
| --- | --- | --- | --- | --- |
| 1234 | 200, 65, 110, 4 | 23, 9, 2 | 2, 7, 4, 113 | 40, 40, 4, 0 |
| 2026 | 220, 55, 100, 3 | 20, 8, 2 | 2, 8, 5, 150 | 40, 40, 4, 0 |
| 1 | 230, 50, 95, 4 | 20, 8, 2 | 2, 9, 5, 113 | 50, 50, 5, 0 |
| 4 | 250, 55, 85, 2 | 18, 7, 2 | 2, 8, 5, 225 | 42, 42, 4, 0 |
| 5 | 240, 65, 85, 3 | 19, 8, 2 | 2, 7, 5, 150 | 40, 40, 4, 0 |

## Classroom notes

- Pair it with lesson 6.2 Prokaryotic and Eukaryotic Cells (the magnification formula and Example 2, Classify the Cell) and lesson 6.3 Organelles (Examples 1 and 3) for Part 4.
- The focus knob also works with the keyboard: Page Up and Page Down move it in big steps, the arrow keys in small ones.
- If you have real microscopes, run Part 1 first on the real onion slide, then use the lab for the slides you do not have (Elodea, bacteria) and for Part 4.
