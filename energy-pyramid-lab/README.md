# Energy Pyramid and Trophic Cascade Lab

Version: 1.1.0

Version 1.1.0: the lab opens on large outdoor drawings. The pyramid is four steps under an open sky with who lives on each one, the kelp forest has otters floating on the surface, urchins and tall kelp, and the rocky shore shows a living thing in each square. What a trial changes grows in once (not with reduced motion). The words and values in the drawings are larger. On phones the drawing sits right by the trial; from 601 px it stays beside the task; from 980 px the results table sits under it. The key terms are under the task card and the run bar is below the lab. The numbers, questions, data and words did not change.

Drawing labels narrow just enough to fit when the Spanish words are longer. The step buttons use two columns up to 860 px wide.

On phones the drawing follows the active trial and then its result. Focus moves to the worked example or the latest observation, so Tab advances to the next choice. The results table follows the task.

Biology virtual lab for Unit 1, Matter and Energy in Ecosystems (lessons Energy Pyramids and Producers, Consumers, and Food Webs) and Unit 3, Communities and Biodiversity (lesson Predators, Prey, and Keystone Species); NGSS HS-LS2-4 and HS-LS2-6. Students follow energy up a field food chain with the 10 percent rule, change the producers with dry and wet years, then change the top predator in a kelp forest and remove one species at a time from a rocky shore.

- Part 1, Energy pyramid: grass, grasshoppers, mice and snakes, one trophic level per row. The table records the energy stored (kcal), its share of the grass energy and the energy not passed on.
- Part 2, Dry and wet years: the same food chain in a normal year (worked example), a drought year (half the grass energy), a wet year (1.5 times) and a very dry year (a fifth). The table records the grass energy and the energy reaching the mice.
- Part 3, Trophic cascade: a kelp forest with 20 sea otters (worked example), then 0, 6 and 20. The table records the sea urchins and the kelp plants in the study area.
- Part 4, Keystone species: a rocky shore with nothing removed (worked example), then the snails, the sea stars or the seaweed removed. The table records how many were removed, the species left after three years and what took over.

Row 1 of every part is the worked example, run with a "Run the example trial (Row 1)" button. Each later row changes one thing from the row above, and the prediction compares the part's measured value with the row above (↑ More, → Same, ↓ Less or Fewer). Run stays locked until a prediction is tapped. A wrong prediction is a surprise, never marked wrong. A key terms bar glosses six words (trophic level, producer, consumer, energy pyramid, trophic cascade, keystone species) with the word in the other language.

The parts can be opened in any order. Nothing is typed. A Lab check (`?check=1`) gives a completion code (EPLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with a strict CSP; the pictures are SVG built with createElementNS.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded ecosystems (grass energy, the most sea urchins, the species on the shore and how many snails, sea stars and seaweed clumps), the rows of each part, every row's measured values and the direction compared with the row above. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-ep:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the key terms bar, the four-part track, the energy pyramid, the kelp forest, the rocky shore, the results tables, the worked examples, the predictions and Copy my data. Answers the Lab check's `zsa-ep:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-ep-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check), `zsa-embed.js`, `zsa-offline.js` and `zsa-about.css`.

## The science

Energy (parts 1 and 2) follows the Energy Pyramids lesson: the grass stores 6,000 to 15,000 kcal (seeded, in steps of 1,000), and each level stores exactly 10% of the level below, so the grasshoppers, mice and snakes get a tenth, a hundredth and a thousandth. The other 90% is lost as heat from cellular respiration or left in wastes. Real transfer is about 10% on average and ranges from about 5% to 20%; the page says the lab uses exactly 10%. The pyramid is drawn on a log scale (bar width grows with the logarithm of the energy) so the top level stays visible, and every value is also in the table.

The trophic cascade (Part 3) follows the sea otter, sea urchin and kelp example in the Predators, Prey, and Keystone Species lesson. Urchins = the most urchins (40 to 60, seeded) ÷ (1 + otters ÷ 5), rounded; kelp plants = 40 × 12 ÷ (12 + urchins), rounded. With no otters the urchins are at their most and the kelp at its least (an urchin barren); with 20 otters the kelp grows back.

The keystone species (Part 4) follows Paine's sea star experiment in the same lesson: the shore has 14 to 18 species (seeded). Removing the sea stars (2 to 4 in the study area) lets mussels cover the rocks, and the species left drop to about half (the species count divided by 2, rounded up). Removing the many snails (150 to 250) or the seaweed (30 to 60 clumps) takes away only that one species. These numbers are a simple teaching model, said so on the page; real effects vary from place to place.
