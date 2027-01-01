# Meiosis and Crossing Over Lab

Version: 1.1.0

Version 1.1.0: the lab opens on a large microscope screen. The cells are round and lit, copied chromosomes are two joined rods, and new cells grow in after each trial (not with reduced motion). The words and values in the drawing are larger. On phones the drawing sits right by the trial; from 601 px it stays beside the task; from 980 px the results table sits under it. The key terms are under the task card and the run bar is below the lab. The numbers, questions, data and words did not change.

Drawing labels narrow just enough to fit when the Spanish words are longer. The step buttons use two columns up to 860 px wide.

On phones the drawing follows the active trial and then its result. Focus moves to the worked example or the latest observation, so Tab advances to the next choice. The results table follows the task.

Biology virtual lab for Unit 10, Heredity (lessons Meiosis and Chromosomal Disorders and Karyotypes), placed beside Mitosis Detective (Unit 7, Cell Division); NGSS HS-LS3-2 and HS-LS1-4. Students follow one model cell through meiosis, count the kinds of gametes independent assortment can make, change the distance between two genes to see how often crossing over makes new combinations of alleles, and watch what nondisjunction does to the four gametes.

- Part 1, Halving the chromosomes: the same cell before copying (worked example), after copying, after meiosis I and after meiosis II. The table records the cells, the chromosomes in each cell, the copies of each chromosome and the DNA in each cell.
- Part 2, Independent assortment: 1 pair of chromosomes (worked example), then 2, 3 and 4 pairs. The table records how to count (2 × 2 × ...) and the kinds of gametes.
- Part 3, Crossing over: two genes 10 squares apart (worked example), then 20, 40 and 4. The table records the gametes, out of 100, with the old combinations (AB or ab) and with a new combination (Ab or aB).
- Part 4, Nondisjunction: normal meiosis (worked example), an error in meiosis II, an error in meiosis I, then normal meiosis again. The table records the chromosomes in each gamete and how many of the four have the wrong number.

Row 1 of every part is the worked example, run with a "Run the example trial (Row 1)" button. Each later row changes one thing from the row above, and the prediction compares the part's measured value with the row above (↑ More, → Same, ↓ Fewer). Run stays locked until a prediction is tapped. A wrong prediction is a surprise, never marked wrong. A key terms bar glosses six words (homologous chromosomes, diploid, haploid, gamete, crossing over, nondisjunction) with the word in the other language.

The parts can be opened in any order. Nothing is typed. A Lab check (`?check=1`) gives a completion code (MELC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with a strict CSP; the pictures are SVG built with createElementNS.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded model cell (2 to 4 pairs of chromosomes, the small spread in the Part 3 counts and the pair that fails in Part 4), the rows of each part, every row's measured values and the direction compared with the row above. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-ms:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the key terms bar, the four-part track, the meiosis tracker, the gametes, the chromosome pair, the results tables, the worked examples, the predictions and Copy my data. Answers the Lab check's `zsa-ms:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-ms-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check), `zsa-embed.js`, `zsa-offline.js` and `zsa-about.css`.

## The science

Part 1 follows the Meiosis lesson: the DNA is copied once (2 units become 4, and the chromosome number stays at 2n), meiosis I separates the homologous chromosomes (2 cells with n chromosomes each, still copied) and meiosis II separates the copies (4 haploid cells with n chromosomes and 1 unit of DNA). The cell has 2, 3 or 4 pairs (seeded), so 2n is 4, 6 or 8. The mother's chromosomes are blue and the father's orange, and which one of each pair goes to each cell in meiosis I is drawn at random (seeded) for the picture.

Part 2 is independent assortment: each pair sorts on its own, so p pairs give 2^p kinds of gametes (2, 4, 8, 16). The done text links this to 2^23, more than 8 million, for a human cell.

Part 3 is a teaching model of crossing over: the chromosome is 50 squares long and each meiosis has exactly one crossover at a random square. When it lands between the two genes, two of the four gametes carry a new combination (Ab or aB), so out of 100 gametes about one per square of distance is new (the map unit idea, without the name). The count is the distance plus a seeded −2, 0 or +2 (new combinations come in twos), so 10, 20, 40 and 4 squares always give more, more and fewer. The page says real chromosome pairs have one to three crossovers and some places get more.

Part 4 follows the Chromosomal Disorders and Karyotypes lesson: nondisjunction in meiosis I gives all four gametes the wrong number (two with one extra, two with one fewer); in meiosis II it gives two of the four the wrong number. The about text names trisomy 21.
