# Virtual Microscope and Cell Structure Lab

Version: 1.1.0

Version 1.1.0: the lab opens on a large microscope beside what you see through it. The lens in use points at the slide, the focus knob on the drawing turns with the slider, and the words that used to be small print in the picture (slide, magnification, field width, scale bar, focus) are under it. Part 4 is a large cell. On phones the drawing sits right by the trial; from 601 px it stays beside the task; from 980 px the results table sits under it. The run bar and the key terms are below the lab. The numbers, questions, data and words did not change.

Drawing labels narrow just enough to fit when the Spanish words are longer. The step buttons use two columns up to 860 px wide.

On phones the drawing follows the current trial. The example and recorded rows focus their observation. Placing a slide keeps the knob with the view. The table follows the task.

Biology virtual lab for Unit 6, Cells and Homeostasis (lessons Cell Theory, Prokaryotic and Eukaryotic Cells and Organelles; NGSS HS-LS1-1 and HS-LS1-2). Students use a virtual school light microscope (40x, 100x and 400x) on four slides, then stop one organelle in a model of a pancreas cell.

- Part 1, Magnification: onion skin at 40x, 100x and 400x. The table records the field width and about how many onion cells fit across it.
- Part 2, Cell size: onion skin, cheek cells, Elodea leaf and yogurt bacteria at 400x. The table records the length of one cell and how many fit across the 450 µm field.
- Part 3, Cell parts: cheek cells, onion skin, Elodea leaf and yogurt bacteria at 400x. The table records a nucleus, a cell wall and chloroplasts (yes or no) and how many of the three were found.
- Part 4, Broken organelle: a cell model with nothing stopped (worked example), then the lysosomes, the mitochondria and the Golgi apparatus stopped. The table records ATP, the protein sent out per hour and what builds up.

Row 1 of every part is the worked example, run with a "Run the example trial (Row 1)" button. Each later row changes one thing from the row above, and the prediction compares the part's measured value with the row above (↑ More or Bigger, → Same, ↓ Fewer, Smaller or Less). Run stays locked until a prediction is tapped. A wrong prediction is a surprise, never marked wrong. In parts 1 to 3, Run is "Place the slide": the slide appears out of focus and the row is recorded when the student turns the focus knob (a slider) until the cells are sharp. A key terms bar glosses six words (magnification, field of view, nucleus, cell wall, chloroplast, prokaryotic) with the word in the other language.

The parts can be opened in any order. Nothing is typed. A Lab check (`?check=1`) gives a completion code (VMLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with a strict CSP; the pictures are SVG built with createElementNS.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded slides (cell lengths), the healthy protein output, the focus target of every microscope row, the rows of each part, every row's measured values and the direction compared with the row above. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-vm:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the key terms bar, the four-part track, the microscope view and focus knob, the cell model, the results tables, the worked examples, the predictions and Copy my data. Answers the Lab check's `zsa-vm:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-vm-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check), `zsa-embed.js`, `zsa-offline.js` and `zsa-about.css`.

## The science

| Slide | Kind of cell | Stain | Nucleus | Cell wall | Chloroplasts | Length in this lab |
| --- | --- | --- | --- | --- | --- | --- |
| Onion skin | plant | iodine | yes | yes | no (it grows underground) | 200 to 250 µm |
| Cheek cells | animal | methylene blue | yes | no | no | 50 to 70 µm |
| Elodea leaf | plant | none | yes | yes | yes | 80 to 110 µm |
| Yogurt bacteria | prokaryotic | crystal violet | no | yes | no | 2 to 4 µm |

Field of view: 4,500 µm at 40x, 1,800 µm at 100x and 450 µm at 400x, the usual values for a school microscope with an 18 mm field number (field width = field number ÷ objective magnification). Cells across the field = field width ÷ cell length, rounded. At 400x the bacteria are specks too small to see inside, so Part 3 says their parts come from stronger microscopes.

The cell model follows the Organelles lesson (Example 1, a pancreas cell secreting a digestive enzyme; Example 3, a mitochondria poison). Healthy output is 40 to 50 packages of protein per hour. Lysosomes stopped: the same output, wastes build up. Mitochondria stopped: ATP low, a tenth of the output. Golgi apparatus stopped: nothing leaves, protein stays in the ER. These numbers are a simple model, said so on the page.
