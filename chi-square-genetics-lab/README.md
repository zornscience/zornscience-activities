# Chi-Square Genetics Lab

Version: 1.0.1

AP® Biology virtual lab for Unit 5 (Heredity), 5.4 Non-Mendelian Genetics, also listed under 5.3 Mendelian Genetics and the lessons Null Hypothesis and Chi-Square (Quantitative Skills) and Punnett Squares (Biology). Three animated benches. Students count an F2 ear of corn with purple or yellow, smooth or wrinkled kernels, predict 9:3:3:1 with a Punnett square and test the ear with chi-square by hand. They sort the offspring of a fruit fly test cross (gray or black body, normal or vestigial wings), watch chi-square reject 1:1:1:1, pick out the parental and recombinant types and find the recombination frequency. Two more test crosses (b with cinnabar eyes, cn with vg) give a map of chromosome 2, and a crossover viewer shows why the b to vg distance is short of the sum. A claim, evidence and reasoning builder explains whether the body color and wing genes are linked. Master To Do row 245, candidate 5 (chi-square genetics: dihybrid crosses and linkage).

- The scenes are animated SVG drawings: a light sweeps along the ear's rows while four tallies climb, then the ear turns and the back side is counted; flies leave a vial one by one and land in four dishes whose counters climb; chromosome 2 shows the genes placed with braces for each distance, and the crossover viewer draws the F1 mother's two copies, the crossover points, the egg's mixed copy and the fly it makes. Every value is also in the tables, and with reduced motion each count and sort ends at once.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (CSLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 22, 2026 before building. PhET has no genetics cross or chi-square simulation. Free fly cross simulators exist (MIT's StarGenetics, versions of Virtual FlyLab), but they breed flies and leave the statistics to the student, and none pairs a counted dihybrid ear, chi-square by hand against a curve, a three-point map from test crosses and a crossover viewer with the AP® tasks. The site's Fruit Fly Genetics Lab covers one-gene and sex-linked crosses, and the Hardy-Weinberg Lab uses chi-square for a population, not for a cross. The build passes on three conditions: AP® Biology tasks (9:3:3:1 and 1:1:1:1, expected counts, χ² with degrees of freedom and the critical value, rejecting or not rejecting the null hypothesis, parental and recombinant types, recombination frequency and map units, gene order), data students collect and test themselves, and a completion code paired with lessons 5.4, 5.3, Null Hypothesis and Chi-Square and Punnett Squares.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the corn ear, the fly test crosses, chi-square, the steps worked out with their common mistakes and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-csq:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-csq:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the three animated scenes, the controls, the tables, the bar graphs, the chi-square curves, the Punnett square, the four parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-csq:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-csq-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- Corn ear: an F1 RrSusu plant (purple, smooth) is self-pollinated. R (purple aleurone) and Su (smooth, starchy; su is the sweet corn allele) are on different chromosomes (10 and 4 in real corn), so each kernel is purple with probability 3/4 and smooth with probability 3/4, independently. The ear has 16 rows of 22 to 28 kernels, so N = 16 × kernels per row and 9N/16, 3N/16 and N/16 are whole numbers. An ear is drawn again until χ² against 9:3:3:1 is between 0.4 and 4.5 and the four χ² choices differ, so the feedback always fits the ear.
- Fly crosses: F1 females (b+ vg+ / b vg) are crossed with black, vestigial males. Male fruit flies do not cross over, so each offspring shows the alleles in its mother's egg. An egg crosses over between b and cn with probability 0.09 and between cn and vg with probability 0.095 (the published map has b at 48.5, cn at 57.5 and vg at 67.0); a b to vg recombinant needs an odd number of crossovers, so the expected b to vg frequency is 9 + 9.5 − 2 × 0.09 × 0.095 × 100 = 16.8%, short of 18.5. The model ignores interference. Each cross has 900 to 1100 flies. A run is drawn again until b to vg is 15% to 18%, b to cn 8% to 10%, cn to vg 8.5% to 10.5%, b to vg at least 0.8 below the sum and b to cn and cn to vg differ, so the order, the closest pair and the double crossover question always read one way.
- Chi-square: χ² = Σ (O − E)² ÷ E with degrees of freedom = classes − 1, compared with the critical value at p = 0.05 (7.81 for 3 degrees of freedom). The curve on the page is the chi-square density for 3 degrees of freedom with the top 5% shaded.
- Lab check: a corn test cross ear (RrSusu × rrsusu, 1:1:1:1, χ² 0.4 to 4.5) and a b and purple eyes (pr, at 54.5) test cross with recombination 5% to 7%.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws the ear, the fly crosses and the Lab check crosses from their own streams.

## What students do

| Part | What students do |
| --- | --- |
| 1. Corn ear | Count the ear (both sides). The ratio (9:3:3:1; mistakes: 1:1:1:1, 3:1, 1:2:1), with the Punnett square shown once it is right. The expected purple, smooth count (mistakes: 3/16, 1/4, 1/2). χ² (mistakes: dividing by O, not squaring, not dividing). Degrees of freedom and the critical value (mistakes: 4, 1, 2). The conclusion (do not reject; mistakes: reject because the counts are not exact, the test proves it, linked because purple smooth is most common). |
| 2. Fly cross | Sort the flies. The ratio if the genes assorted independently (1:1:1:1; mistakes: 9:3:3:1, 3:1, all gray). What χ² shows (reject; mistakes: do not reject, sorted wrong, X-linked). The parental types (the two largest groups; mistakes: the recombinants, mixed pairs, none in a test cross). The recombination frequency (mistakes: the parental share, recombinants ÷ parentals, one recombinant group). |
| 3. Gene map | Sort crosses 2 and 3. The closest pair (smallest frequency). The gene in the middle (cn; mistakes: b, vg, cannot tell). Why b to vg is short of the sum (double crossovers look parental; mistakes: sorting, cn blocks crossovers, far genes cross over less), with the crossover viewer. |
| 4. Explain it | A claim, evidence and reasoning builder for "Are the genes for body color and wing shape linked, and how do you know?" beside both chi-square curves and the crosses table, then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: the expected purple, smooth count on a corn test cross ear, its χ², the conclusion, the recombination frequency of a b and purple eyes (pr) test cross, and where pr goes on the map. Set up the lab brings back run 2026 and opens the question's part, without counting, sorting or filling in anything. Finishing all five gives a completion code with the prefix CSLC (registry id 69, for example `CSLC-02R2-SG02-2RR1-150D-F`: 4 of 5 right on the first try, Show me used once, December 22, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title gives the counts. The tables under it give every value in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. The crossover viewer's buttons use `aria-pressed`.
- One polite live region announces each count, sort, viewer choice and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color alone: wrinkled kernels have creases, every kind of kernel and fly is named in words, expected bars are striped, alleles are written out, and with `prefers-reduced-motion` each count and sort ends at once.
- 44 px targets, no sideways scrolling at 320 px (the wide tables scroll inside their own box). Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, the corn counts, the expected counts and χ² once they are checked, the fly counts, their χ² and the b to vg frequency once they are checked, the b to cn and cn to vg frequencies, the gene order once it is checked, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the results and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lessons 5.3 and 5.4 (chi cuadrada, grados de libertad, valor crítico, no se rechaza la hipótesis nula, cruza dihíbrida, cruza de prueba, genes ligados, se distribuyen de forma independiente, entrecruzamiento, tipos parentales, recombinantes, frecuencia de recombinación, unidades de mapa, progenitores, cuadro de Punnett); alas vestigiales and alas normales are the Fruit Fly Genetics Lab's words. The new terms (mazorca, grano, morado, amarillo, liso, rugoso, maíz dulce, cuerpo gris, cuerpo negro, ojos cinabrio, ojos púrpura, doble entrecruzamiento, visor de entrecruzamientos, frasco) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 5.4 Non-Mendelian Genetics, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.1: On phones the ear and the flies fill the scene, with the tallies below the ear and larger words, and starting a count or a sort brings the scene and its button into one view. Keyboard focus stays on the button that starts a count or a sort, through the run and its result. No numbers, questions or codes changed.
- 1.0.0: First version. An F2 corn ear with a 9:3:3:1 chi-square test and a Punnett square, a fruit fly test cross with chi-square rejecting 1:1:1:1 and the recombination frequency, a three-gene map of chromosome 2 with a crossover viewer, the claim, evidence and reasoning builder, Copy my data, the Lab check (CSLC); English and Mexican Spanish.
