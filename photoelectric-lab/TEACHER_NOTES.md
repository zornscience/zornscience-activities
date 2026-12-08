# Photoelectric Effect Lab: teacher notes

Open any run with `https://activities.zornscience.org/photoelectric-lab/?seed=SEED` (add `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. These runs are fixed by the generator as it is in version 1.0.0; a later version may give different numbers for the same seed. Part 1 (potassium) is the same in every run; Metal X and the part 3 wavelengths change.

## The worksheet run (seed 1234)

The lab worksheet and its answer key use `?seed=1234`. Metal X is cesium, part 3 uses 410 nm and the long wavelength is 690 nm.

Part 1, potassium (threshold 541 nm):

| Light | Electrons per second | Electron speed |
| --- | --- | --- |
| Bright red, 650 nm, brightness 5 | 0 | no electrons |
| Dim violet, 400 nm, brightness 1 | 200 | low |
| Bright violet, 400 nm, brightness 5 | 1000 | low |

- Red light frees no electrons however bright; dim violet does. Brightness changes how many electrons come out each second, never their speed.

Part 2, Metal X:

| Step | Answer | Wrong choices |
| --- | --- | --- |
| Threshold wavelength | 579 nm (electrons at 579 nm, none at 580 nm) | |
| 579 nm in meters | 5.79 × 10⁻⁷ m | 5.79 × 10⁻⁹, 5.79 × 10⁻¹¹, 5.79 × 10¹¹ m |
| ν₀ = c ÷ λ | 5.18 × 10¹⁴ s⁻¹ | 1.93 × 10⁻¹⁵ (λ ÷ c), 1.74 × 10² (c × λ), 5.18 × 10⁵ s⁻¹ (λ in nm) |
| Metal X | Cesium | any other metal in the table |

Part 3, 410 nm on cesium:

| Step | Answer | Wrong choices |
| --- | --- | --- |
| 410 nm in meters | 4.10 × 10⁻⁷ m | 4.10 × 10⁻⁹, 4.10 × 10⁻¹¹, 4.10 × 10¹¹ m |
| ν = c ÷ λ | 7.31 × 10¹⁴ s⁻¹ | 1.37 × 10⁻¹⁵, 1.23 × 10², 7.31 × 10⁵ s⁻¹ |
| hν | 4.84 × 10⁻¹⁹ J | 9.06 × 10⁻⁴⁹ (h ÷ ν), 2.72 × 10⁻⁴⁰ (h × λ), 4.84 × 10⁻²⁸ J (from nm) |
| KE = h(ν − ν₀) | 1.41 × 10⁻¹⁹ J (ν − ν₀ = 2.13 × 10¹⁴ s⁻¹) | 4.84 × 10⁻¹⁹ (hν alone), 8.28 × 10⁻¹⁹ (h(ν + ν₀)), −1.41 × 10⁻¹⁹ J (h(ν₀ − ν)) |
| 690 nm at brightness 5 | No electrons: ν = 4.34 × 10¹⁴ s⁻¹ is below ν₀ | a few electrons; after a while; negative kinetic energy |

- hν − hν₀ worked with each term rounded first (4.84 × 10⁻¹⁹ J − 3.43 × 10⁻¹⁹ J) gives the same 1.41 × 10⁻¹⁹ J. Every part 3 wavelength the generator picks is chosen so that both methods agree.

Part 4: the claim (light at 690 nm, even at full brightness, frees no electrons from Metal X), the evidence (690 nm is 4.34 × 10¹⁴ s⁻¹, below the threshold frequency of Metal X, 5.18 × 10¹⁴ s⁻¹; a brighter lamp gave more electrons, each at the same speed) and the reasoning (light comes in photons; one photon can free one electron; its energy depends on its frequency; a brighter lamp only adds more photons, each too weak).

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/photoelectric-lab/?check=1` (add `&lang=es` for Spanish). It always opens run 2026, so every student has the same Metal X, and a Lab check panel with five questions sits below the bench. Set up the lab brings back run 2026 if another run is showing and opens the question's part with the lamp off; it never fills in an answer. Finishing all five gives a completion code (prefix PELC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

Run 2026: Metal X is sodium (threshold 525 nm), part 3 uses 340 nm and the long wavelength is 610 nm.

| # | Question | Answer | Wrong choices |
| --- | --- | --- | --- |
| 1 | A brighter lamp (violet light on potassium, brightness 1 to 5) | More electrons each second, each with the same kinetic energy | each one faster; more and faster; nothing changes |
| 2 | Threshold frequency of Metal X | 5.71 × 10¹⁴ s⁻¹ (λ = 5.25 × 10⁻⁷ m) | 1.75 × 10⁻¹⁵, 1.57 × 10², 5.71 × 10⁵ s⁻¹ |
| 3 | Identify Metal X | Sodium | Cesium (5.18 × 10¹⁴), Barium (6.09 × 10¹⁴), Calcium (6.94 × 10¹⁴ s⁻¹) |
| 4 | Kinetic energy at 340 nm | 2.06 × 10⁻¹⁹ J (ν = 8.82 × 10¹⁴ s⁻¹, ν − ν₀ = 3.11 × 10¹⁴ s⁻¹) | 5.84 × 10⁻¹⁹, 9.63 × 10⁻¹⁹, −2.06 × 10⁻¹⁹ J |
| 5 | Bright light at 610 nm | No electrons: 4.91 × 10¹⁴ s⁻¹ is below ν₀ | a few electrons; after a while; very slow electrons |

- Run 2026 is not the worksheet run (1234), so the worksheet key does not answer the Lab check.
- The score counts first tries only. Show me appears after two wrong tries and counts as not first-try correct. Start over clears the Lab check answers but not the lab.
- Switching the language keeps the Lab check answers and the lab's progress.
- Nothing is saved or sent. The code is the only record, so students should copy it before closing the tab.

## Other runs to try

| Seed | Metal X | Threshold | Part 3 wavelength | KE | Long wavelength |
| --- | --- | --- | --- | --- | --- |
| 1234 | Cesium | 579 nm | 410 nm | 1.41 × 10⁻¹⁹ J | 690 nm |
| 2026 | Sodium | 525 nm | 340 nm | 2.06 × 10⁻¹⁹ J | 610 nm |
| 4 | Calcium | 432 nm | 310 nm | 1.81 × 10⁻¹⁹ J | 480 nm |
| 42 | Barium | 492 nm | 350 nm | 1.64 × 10⁻¹⁹ J | 600 nm |

## Classroom notes

- Without a seed, every student gets a different Metal X, so answers cannot be shared. Use the seed link when you want everyone to match the answer key.
- The point of part 1 is the puzzle that waves could not explain: bright red light frees nothing, while dim violet light frees electrons at once, and brightness changes only how many.
- The counter is to scale only for brightness: 200 electrons per second per brightness level. In a real phototube the number also depends on the wavelength and the metal, as the About this model notes say.
- Magnesium and zinc are in the table but are never Metal X: their thresholds are in the ultraviolet (339 and 286 nm), which classroom lamps rarely reach.
- A real ultraviolet lamp can burn eyes and skin. The lab says so; say the same before any hands-on demonstration.
- Nothing is graded, saved or sent. Reloading keeps the run (it is in the address) but clears the progress, so students should copy their data before closing the tab.
