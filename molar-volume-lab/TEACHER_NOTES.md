# Molar Volume of Hydrogen Lab: teacher notes

Open any run with `https://activities.zornscience.org/molar-volume-lab/?seed=SEED` (add `&error=bubble` for the air bubble error and `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. These runs are fixed by the generator as it is in version 1.0.0; a later version may give different numbers for the same seed. The mass, temperature and barometer of a seed are the same with and without the error.

## The worksheet run (seed 1234)

The lab worksheet and its answer key use `?seed=1234`.

| Run | Mg (g) | Gas read (mL) | Water (°C) | Barometer (mmHg) | Water vapor (mmHg) | Mol H₂ | Dry H₂ (mmHg) | T (K) | Volume at STP (mL) | Molar volume (L/mol) | Percent error |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Normal | 0.0308 | 32.3 | 23 | 756 | 21.1 | 0.00127 | 734.9 | 296 | 28.8 | 22.7 | 1.3% |
| Air bubble error | 0.0308 | 34.3 | 23 | 756 | 21.1 | 0.00127 | 734.9 | 296 | 30.6 | 24.1 | 7.6% |

- The error run left 2.0 mL of air in the tube, read as hydrogen.
- The choices in the lab are the right value and three common mistakes, smallest first. At seed 1234 (normal run):
  - Moles: 0.00127 mol (right), 0.0152 mol (divided by 2.02 g/mol for H₂), 0.749 mol (multiplied by 24.31 g/mol), 0.00254 mol (doubled for the 2 in 2 HCl).
  - Pressure: 734.9 mmHg (right), 756.0 mmHg (barometer alone), 777.1 mmHg (added the vapor), 738.9 mmHg (760 − vapor).
  - Volume at STP: 28.8 mL (right), 29.6 mL (barometer instead of the dry hydrogen), 370.7 mL (temperature in °C), 33.9 mL (temperature ratio upside down).
  - Molar volume: 22.7 L/mol (right), 25.4 L/mol (room volume), 22677 L/mol (left in mL), 0.0441 L/mol (moles ÷ liters).
- Every answer is worked out from the values as shown in the step before (moles to three significant figures, pressure and volume at STP to 0.1), so students who carry the rounded values get the lab's answer: 0.0288 L ÷ 0.00127 mol = 22.7 L/mol.

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/molar-volume-lab/?check=1` (add `&lang=es` for Spanish). It always opens run 2026, so every student sees the same numbers, and a Lab check panel with five questions sits below the bench. Set up the lab turns the air bubble error on or off; it never fills in an answer. Finishing all five gives a completion code (prefix MVLC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

Run 2026: magnesium 0.0355 g, gas 36.8 mL, water 21 °C, barometer 750 mmHg, water vapor 18.7 mmHg.

| # | Question | Setup | Answer | Wrong choices |
| --- | --- | --- | --- | --- |
| 1 | Moles of hydrogen | Normal run | 0.00146 mol (0.0355 g ÷ 24.31 g/mol) | 0.0176, 0.863, 0.00292 mol |
| 2 | Pressure of the dry hydrogen | Normal run | 731.3 mmHg (750 − 18.7) | 750.0, 768.7, 741.3 mmHg |
| 3 | Volume at STP | Normal run | 32.9 mL (36.8 × 731.3/760 × 273/294) | 33.7, 460.3, 38.1 mL |
| 4 | Molar volume | Normal run | 22.5 L/mol (0.0329 L ÷ 0.00146 mol) | 25.2, 22534, 0.0444 L/mol |
| 5 | An air bubble | Air bubble error (molar volume about 23.8 L/mol) | An air bubble was left in the tube, so the gas read was more than just hydrogen | Some magnesium did not react; you subtracted the water vapor pressure; hydrogen has a bigger molar volume |

- Run 2026 is not the worksheet run (1234), so the worksheet key does not answer the Lab check.
- The score counts first tries only. Show me appears after two wrong tries and counts as not first-try correct. Start over clears the Lab check answers but not the lab.
- Switching the language keeps the Lab check answers and the lab's progress.
- Nothing is saved or sent. The code is the only record, so students should copy it before closing the tab.

## Other runs to try

| Seed | Mg (g) | Gas (mL) | Water (°C) | Barometer (mmHg) | Molar volume (L/mol) | Error run (L/mol) |
| --- | --- | --- | --- | --- | --- | --- |
| 2026 | 0.0355 | 36.8 | 21 | 750 | 22.5 | 23.8 |
| 7 | 0.0301 | 30.6 | 19 | 758 | 22.5 | |
| 42 | 0.0372 | 38.5 | 22 | 755 | 22.5 | |
| 99 | 0.0331 | 35.0 | 24 | 747 | 22.6 | |

## Classroom notes

- Without a seed, every student gets different numbers, so answers cannot be shared. Use the seed link when you want everyone to match the answer key.
- On-level Chemistry has no gas laws unit, so the page gives the correction to STP as a formula in words. The point for 1-Step Conversions is the last step: liters at STP ÷ moles gives about 22.4 L/mol, which is the conversion factor the lesson uses. The water vapor and barometer steps show where that number comes from in a real lab. AP Chemistry classes can do the correction with PV = nRT instead and should get the same answer.
- Students often skip lining up the water levels. The lab does it as its own step and explains why: only then is the gas at the pressure of the room.
- The air bubble error raises the molar volume to 23.0 to 25.4 L/mol over 20,000 runs, clearly high but not absurd. Students choose the reason in the lab and explain it in their own words on the worksheet. Real class results also come out high when the levels are not matched or bubbles stay stuck to the glass, and low when magnesium is lost or hydrogen leaks; these make good extension questions.
- The procedure uses 6 M hydrochloric acid, which is corrosive. The lab says to wear goggles; say the same before a hands-on version.
- Waiting and reacting take a few seconds here. With reduced motion turned on, each action finishes at once.
- Nothing is graded, saved or sent. Reloading keeps the run (it is in the address) but clears the progress, so students should copy their data before closing the tab.
