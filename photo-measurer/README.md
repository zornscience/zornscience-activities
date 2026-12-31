# Photo Measurer

Version: 1.0.0

A lab tool for measuring a photo of real lab work. It has two modes that share one photo stage.

- **Rf values.** Students tap the start line, the solvent front and each spot on a chromatography strip. The Rf value shows up at once, and a chart lines up every strip from 0 (start) to 1 (front). An optional ruler gives the distances in centimeters.
- **Color and concentration.** Students tap a blank, the known solutions and an unknown in one photo. The tool draws a calibration line and estimates the unknown's concentration, with a likely range. A photo check names what is wrong with the photo (uneven light, glare, an edge or shadow in a circle, a solution too dark for the camera, a line that is not straight), and the tool holds back its answer when the known solutions do not make a straight line.

Four sample photos let students try it with no photo at hand. The food coloring strips are a real photo by Nick Zorn from the ZornScience Lab Notes. The marker ink, copper(II) sulfate and red drink pictures were made on a computer by `photos/make_photos.py`, with known answers, and the page says so.

A student's own photo is opened from the file picker, dropped on the page or pasted. It is read into the page with a FileReader and never leaves the device: there is no upload, no storage and no network call. Taps, mouse and keyboard all work: every mark is also a button that the arrow keys move, and a magnifier shows the pixels under the finger.

No score, no Lab check and no completion code. English and Mexican Spanish. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## How far to trust the color mode

It is an estimate, and the page says so. The method is color strength = −log₁₀[(solution ÷ its white paper) ÷ (blank ÷ its white paper)], in linear light, for the color channel that changes most steadily. Published classroom work uses the same idea (see Sources).

Simulated photos through model cameras (`tests/unit/photo-measurer.test.js` repeats a smaller set) showed three things that shaped the tool:

1. With a good photo, answers for a red dye, permanganate and copper(II) were within about 5% half the time and within about 10% nine times out of ten.
2. Uneven light is the trap. With light that changes 15% across the photo and no correction, the typical answer was off by about 15% to 30%, and some by much more, while R² stayed above 0.99. R² cannot warn about it, so a square of white paper is read beside every circle, always. With the squares the error went back to a few percent. In a student's own photo the squares look for the nearest white paper above or below the containers by themselves, until the student moves them.
3. A strong, pure dye can push one color channel to black. Those readings are left out, and below R² = 0.95 no answer is given. A strong yellow dye got no answer in almost half of the trials, and a typical error of about 10% in the rest.

It has not been tested on photos of real solutions with known concentrations. That is the first thing to do before relying on it in a graded lab.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The measuring, with no DOM: Rf along the start to front line, the ruler scale, color sampling in linear light, the calibration line with its likely range, the photo checks, color names, zooming, number formats and the copied or downloaded table. Runs in Node (`module.exports`) and in the page through the `zsa-pm:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, passed to the shared `zsa-i18n.js`. |
| `lab.js` | The page: opening photos, the photo canvas with its marks, taps, drags, pinches and keys, the magnifier, both charts, the photo check, the table, and Copy data, Download CSV and Download marked photo. |
| `lab.css` | Styles, prefixed `zsa-pm-`. |
| `photos/make_photos.py` | Makes the three computer pictures and `truth.json` (what went into each one, used by the tests). Needs Python 3 with Pillow and numpy. |

## Addresses

`?mode=color` opens the color mode, `?lang=es` opens Spanish, and `?from=` sets the back link (zornscience.org pages only). `?embed=1` hides the page's own header links.

## Build gate (Style Kit section 7)

Checked December 30, 2026 before building. PhET's Beer's Law Lab has a simulated colorimeter but does not measure a photo, and no PhET chromatography simulation turned up. ChemCollective has no photo tool. Browser tools for thin layer chromatography photos do exist (Chemotion's TLC tools from KIT are one), made for research labs. The build passes because one page does both jobs at a high school level, in English and Spanish, with practice photos, keyboard use and a check that says when a photo cannot be trusted. The listings were read from search results.

## Sources

- Smartphone protein colorimetry in high school and college classes: J. Chem. Educ., DOI 10.1021/acs.jchemed.6b00676 (PMC8412147). Four of eight high school groups were within 10%.
- A review of smartphone colorimetry (PMC12332677): use the channel of the complementary color, S = −log(I ÷ I₀), and put the standards and the sample in the same picture.
