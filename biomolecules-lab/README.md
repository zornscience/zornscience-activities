# Biomolecules Food Testing Lab

Version: 1.1.1

The first thing on the page is a large drawing of the bench: five test tubes in front of a light box (over a hot plate and a glass water bath in the sugar test), brown paper hanging in front of a lamp, or a white spot plate with a strip of brown paper for the four foods. The row the student is on has a mint number. A dropper holds the reagent over that tube, and after a run three drops fall and the color of the result comes up (not with reduced motion). The drawing uses the model's own result colors and the row numbers of the table.

The task card starts with the trial: the last result, the prediction and Run. How the test is done, the safety note and the worked example follow. The key terms bar and the run bar sit under the bench. On phones the drawing moves into the task card, above the last result, or next to the Run button when both do not fit on the screen; running a row moves focus to its observation. On a phone held sideways the drawing stays on the screen beside the card.

Biology virtual lab for Unit 5, Molecules of Life (lessons Monomers and Polymers, Carbohydrates, Lipids and Proteins). Students run the four classic food tests on known samples, then use the same tests to find the nutrients in three mystery foods and name each food. Built for grade 9 students who read below grade level and for English learners: every part starts with a worked example, every later row asks for a 1-tap prediction before Run unlocks, and a key terms bar glosses six words with their Spanish (or English).

- Part 1, Sugar test: Benedict's solution in a hot-water bath on water, 1%, 0.5% and 2% glucose and 1% starch.
- Part 2, Starch test: iodine solution on water, 1% glucose, 0.5% and 2% starch and 1% egg white.
- Part 3, Protein test: biuret reagent on water, 5% and 1% egg white, 1% gelatin and 1% glucose.
- Part 4, Fat test: drops on brown paper, held up to the light, of water, vegetable oil, melted butter, 1% glucose and 1% egg white.
- Part 5, Mystery foods: all four tests on milk (the worked example) and three mystery foods drawn from the run number, then the nutrients in each mystery food (toggle buttons) and which food it could be (radio buttons).

In parts 1 to 4, Row 1 is water, the negative control, run with a "Run the example trial (Row 1)" button. Rows 2 to 5 each change only the sample, and the prediction compares the row with the row above it: more of the nutrient, the same, or less (↑ More, → Same, ↓ Less). In part 5 the prediction is whether a food has more positive tests than the row above, the same number, or fewer. A prediction that does not match is called a surprise and points the student back at what is in the tube. There is no claim, evidence and reasoning builder: the data panel feeds the worksheet, which keeps the reading load low.

The parts can be opened in any order. Answers are chosen, never typed. A Lab check (`?check=1`) gives a completion code (BMLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the four tests and their color scales, every sample's level for each test, the rows of each part, the seeded mystery foods, the direction of each row, judging the nutrients and the wrong sets and foods the Lab check uses. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-bm:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-bm:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the key terms bar, the five-part track, the bench drawings (test tube rack, hot-water bath, brown paper, spot plate), the results tables, the worked examples, the predictions, the mystery food checks and Copy my data. Answers the Lab check's `zsa-bm:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-bm-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

| Test | Reagent and method | Negative | Positive |
| --- | --- | --- | --- |
| Sugar (simple, reducing sugars) | 10 drops of Benedict's solution, 2 minutes in a hot-water bath | blue | green, yellow, orange, brick red (more and more sugar) |
| Starch | 3 drops of iodine solution, no heat | yellow-brown | dark blue, blue-black |
| Protein | 10 drops of biuret reagent, no heat | blue | light violet, purple |
| Fat | one drop on brown paper, dried 10 minutes, held up to the light | no spot | see-through spot |

Starch and table sugar do not change Benedict's solution; the starch tube in part 1 stays blue, which the Lab check asks about. Each sample has a level from 0 (none) to 4 for each test, and the fat test has only "no spot" and "see-through spot". The foods match common school food-test results: milk (sugar, protein, fat), apple juice (sugar), potato (starch), nonfat yogurt (sugar, protein), avocado (fat), peanuts (protein, fat), cooked beans (starch, protein), tortilla chips (starch, fat) and banana (sugar, starch). No two mystery foods share a set of nutrients, so the four tests always tell them apart.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws three different mystery foods from the eight. Milk is always the worked example.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below Copy my data: why water is tested, which color shows the most sugar, why starch stays blue in the sugar test, the nutrients in Mystery food A and which food Mystery food B could be. Set up the lab opens the question's part (and mystery food) without running a row or filling in anything. Finishing all five gives a completion code with the prefix BMLC (registry id 53, for example `BMLC-02R2-SG02-2MG1-0N0S-2`: 4 of 5 right on the first try, question 4 shown, December 5, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table in `TEACHERS.md`.

## Accessibility

- The rack, the brown paper and the spot plate are SVG images with a title in words: every row, its sample and its color (or "not tested yet"). The results tables repeat every color with a swatch and the word, and what it means.
- Predictions are toggle buttons (`aria-pressed`) with an arrow and a word; Run stays disabled, with a note saying why, until one is chosen. The key terms are buttons with `aria-expanded`; the Spanish word in the gloss carries `lang="es-MX"` (the English word on a Spanish page carries `lang="en"`).
- The five parts are buttons with `aria-current="step"` and "(done)" in words. Row badges say "(done)", "(now)" or "(next)" to screen readers.
- One polite live region announces each result, prediction, part and check. Feedback is also text with a check mark or a circle arrow and a hidden "Correct." or "Not yet.".
- 44 px targets and no sideways scrolling at 360 px; the tables scroll inside their own regions. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Always visible below the lab. Tab-separated rows that paste into a document, a worksheet or a spreadsheet: activity, run number, every row of every part with its prediction and result (blank until run), the nutrients and food name of each mystery food (blank until checked right), and a link to open the same run. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the rows run, the predictions, the answers and the Lab check. `?lang=es` opens in Spanish. Terms follow the Style Kit glossary and the live Spanish lessons of Unit 5 (carbohidratos, azúcares simples, glucosa, almidón, lípidos, proteínas, clara de huevo, tubo de ensayo, ejemplo resuelto). New terms (reactivo de Benedict, lugol, reactivo de Biuret, papel estraza, mancha translúcida, baño María, rojo ladrillo, café amarillento, azul negro, control negativo, indicador, alimento misterioso, grenetina, totopos, cacahuates and others) are in `SPANISH_TERMS.md` with their sources and in the Style Kit glossary. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to Monomers and Polymers, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. Four food tests on known controls with worked examples and 1-tap predictions, a key terms bar, three seeded mystery foods, Copy my data, the Lab check (BMLC), English and Mexican Spanish.
