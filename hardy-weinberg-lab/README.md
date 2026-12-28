# Hardy-Weinberg Lab

Version: 1.0.4

Keyboard focus stays on the action as the bench changes. During a run the button stays unavailable and ignores repeated activation. Results use the existing polite announcement in either language. Tab continues to the trial table or the next control.

Version 1.0.3: The gene flow notes say that 10% of the alleles (not plants) come from the red field each generation, which is what the model does. In Spanish, dashed lines are "discontinua", the Style Kit word.

AP® Biology virtual lab for Unit 7 (Natural Selection), 7.5 Hardy-Weinberg Equilibrium, also listed under 7.4 Population Genetics, 7.2 Natural Selection and the Quantitative Skills lesson Null Hypothesis and Chi-Square. Four animated benches. In Meadow X one flower-color gene has two alleles with incomplete dominance (RR red, RW pink, WW white), so every plant's genotype shows; students count a 400-plant quadrat, find p by counting alleles, predict the number of pink plants from 2pq and compare three patches. A garden starts with 100 red and white founders and no pink plants; bees carry pollen at random, beads come out of a gene-pool jar two at a time, and one generation of 1000 seedlings sets the genotypes to p², 2pq and q², where they stay for five generations. A simulator breaks one Hardy-Weinberg condition at a time and graphs p over 30 generations: five small populations of 10, 50 or 500 plants (genetic drift and lost alleles), beetles that eat white flowers (selection), pollen from an all-red field (gene flow) and mesh bags that make flowers pollinate themselves (nonrandom mating, which lowers the pink share but keeps p). Then three fields grown from one seed packet are counted and tested with chi-square, and a claim, evidence and reasoning builder explains why Field B is not in equilibrium. Master To Do row 245, candidate 1 (Hardy-Weinberg and allele frequency lab).

- The scenes are animated SVG drawings: a survey bar sweeps the quadrat row by row while the tally counters climb, a bee carries pollen from the bead jar to the seed tray and the tray fills with flowers, the graph lines grow generation by generation, and a field's rows are counted under its sign and seed packet. Every count is also in the readouts and the tables, and with reduced motion the scenes are drawn still and each count, generation or run ends at once.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (HWLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 21, 2026 before building. PhET has no Hardy-Weinberg simulation (Natural Selection shows bunnies with mutations and selection, not allele counts or genotype frequencies), and ChemCollective has no biology labs. Free Hardy-Weinberg calculators and drift applets graph p but do not have students count genotypes, predict 2pq, watch one generation of random mating set the genotypes, test real counts with chi-square or give a completion code. The build passes on three conditions: AP® Biology tasks (p from allele counts, expected genotypes from p², 2pq and q², the five conditions broken one at a time, a chi-square test with df = 2 and the critical value 5.99, and an explanation of which condition a pattern points to), a visible genotype that lets students count instead of being told, and a completion code paired with lessons 7.5, 7.4, 7.2 and the chi-square lesson.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The genetics, with no DOM: seeded patches of 400 plants from Meadow X's p, the garden's generations (1000 seedlings drawn from the parents' gene pool), drift as Wright-Fisher sampling of 2N alleles, selection, gene flow and self-pollination for a very large population, the three fields with their chi-square, the steps worked out with their common mistakes and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-hw:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-hw:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the four animated scenes, the tallies and controls, the tables, the bar charts of observed and expected counts, the stacked genotype graph, the p graph, the five parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-hw:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-hw-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- One gene, two alleles, incomplete dominance: RR red, RW pink, WW white. p is the frequency of R and q = 1 − p.
- Meadow bench: Meadow X has a seeded p (0.35 to 0.75 in steps of 0.05). Each patch is 400 plants, each with two alleles drawn at random from p, so the counts scatter around p², 2pq and q² as real samples do. p = (2 × RR + RW) ÷ 800.
- Garden bench: 10 to 90 red founders out of 100, the rest white. Each generation is 1000 seedlings, each with two alleles drawn from the parents' gene pool. A generation is redrawn, as Field A is, until its χ² against p², 2pq and q² for the parents' p is at most 4.0, so a class never lands on a rare, lopsided sample; p still moves a little from generation to generation.
- Simulator: every run starts at p = 0.500 with the genotypes at p², 2pq and q². Drift: five populations of 10, 50 or 500 plants, each generation 2N alleles drawn from the last generation's p (Wright-Fisher). A set of five is redrawn until it is typical for its size (the spread of p after 30 generations at least 0.8 with at least one allele lost for 10 plants, 0.3 to 0.75 for 50, at most 0.25 for 500), so the sizes always rank as they do on average. Selection: white plants leave half as many seeds, p' = (p² + pq) ÷ (1 − 0.5q²). Gene flow: 10% of each generation comes from an all-red field, p' = 0.9p + 0.1. Self-pollination: half of the seeds come from selfing, so p stays the same and the pink share H' = 0.5(2pq) + 0.5(H ÷ 2) settles at 1/3 for p = 0.5. These three are worked for a very large population, with no chance.
- Field bench: the seed packet states p = 0.50, 0.60 or 0.70 (seeded). Each field is 200 seedlings. Field A was open to bees and fits Hardy-Weinberg (redrawn until 1.0 ≤ χ² ≤ 4.0). Field B grew under mesh bags, so its flowers pollinated themselves: genotype frequencies p² + Fpq, 2pq(1 − F) and q² + Fpq with a seeded F of 0.3, 0.4 or 0.5 (redrawn until χ² ≥ 9 with fewer pink plants and more red and white plants than expected). Field C was grown by a neighbor and is one of the two kinds, seeded. Expected counts use the packet's p, so df = 3 − 1 = 2 and the critical value at p = 0.05 is 5.99.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: Meadow X's p, the seed packet's p, Field B's F, Field C's kind and F, then the Lab check's patch (south or east, never the worksheet's north) and founders (20, 40, 60 or 80 red, never the worksheet's 30). The patches, the garden, the drift populations and the fields use their own streams.

## What students do

| Part | What students do |
| --- | --- |
| 1. Meadow | Count the north patch. p from allele counts (mistakes: the red share p², dividing by 400, plants with an R), then the expected number of pink plants, 2pq × 400 (mistakes: pq, the frequency 2pq without × 400, p² + 2pq). Count the south and east patches and compare p (nearly the same; the samples differ a little by chance). |
| 2. Garden | With 30 red founders: p among the founders (mistakes: half, q, 1), a prediction of the pink share of the first generation, 2pq = 0.42 (mistakes: 0 because the founders have no pink, pq, 0.50), then five generations and what happens after the first (p and the shares stay about the same). |
| 3. Break it | Drift at 10, 50 and 500 plants: which size spread the most and how many populations of 10 lost an allele. Beetles: p rises steadily. Red pollen: p moves toward 1. Self-pollination: p stays, the pink share falls. |
| 4. Chi-square | Count Field A: expected counts from the packet's p (mistakes: equal thirds, no heterozygotes, pq), χ² (mistakes: no square, percents, no division by e), df = 2 (mistakes: 1, 3, N − 1) and the conclusion (fail to reject; mistakes: reject, prove, evolving). Count Field B: χ² and the conclusion with the condition most likely broken (reject, too few pink plants as when flowers pollinate themselves; mistakes: beetles, fail to reject, red pollen). |
| 5. Explain it | A claim, evidence and reasoning builder for "Is Field B in Hardy-Weinberg equilibrium, and why not?", then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: p in another patch of Meadow X, the expected pink plants there, the pink share of the first generation from another founder mix, χ² for Field C and the conclusion about Field C. Set up the lab brings back run 2026, opens the question's part and chooses the patch, the founders or Field C, without counting, making a generation or filling in anything. Finishing all five gives a completion code with the prefix HWLC (registry id 65, for example `HWLC-02R2-SG02-2RG1-110P-7`: 4 of 5 right on the first try, Show me used once, December 21, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title gives the patch or field and its counts, the garden's generation with its counts and p, or the condition and p after 30 generations. The readouts under it give the same in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Patch, founder, condition, size and field buttons use `aria-pressed`.
- One polite live region announces each change, count and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color alone: every flower and bar is labeled RR, RW or WW, the observed and expected bars are solid and striped, the five drift lines have different dash patterns, and with `prefers-reduced-motion` the scenes are still and each count, generation or run ends at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, each patch's counts (with p once step 1 is right), each garden generation, each simulator run, each field's counts (with χ² once it is checked), the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the counts and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lessons 7.4 and 7.5 of AP® Biology and the chi-square lesson (equilibrio de Hardy-Weinberg, frecuencia alélica, acervo génico, homocigoto, heterocigoto, deriva génica, flujo génico, apareamiento no aleatorio, chi cuadrada, grados de libertad, valor crítico, hipótesis nula). The new terms (autopolinización, plántula, sobre de semillas, bolsa de malla, plantas fundadoras, parcela, barra de conteo, Pradera X) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 7.5 Hardy-Weinberg Equilibrium, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.2: Spanish uses pradera for meadow (Pradera X), the Style Kit glossary term, instead of prado. Nothing else changed.
- 1.0.1: Display and wording fixes: p and q in part 1 always add to 1.000, Field C shows a dot with a note instead of a "?" in the last column, and smoother Spanish in the part 2 feedback.
- 1.0.0: First version. Meadow X patches with p from allele counts and 2pq, the garden reaching equilibrium in one generation, the simulator for drift, selection, gene flow and self-pollination, three fields tested with chi-square, the claim, evidence and reasoning builder, Copy my data, the Lab check (HWLC); English and Mexican Spanish.
