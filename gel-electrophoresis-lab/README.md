# Gel Electrophoresis and Restriction Mapping Lab

Version: 1.0.3

Version 1.0.3: On phones the power supply is a little larger, so its words are too. Keyboard focus stays on the button that starts a run, a stain or a measurement, through the result. No numbers, questions or codes changed.

Version 1.0.2: The top electrode wire sits above the lane labels, where it used to cross them. In Spanish, dashed lines are "discontinua", the Style Kit word.

AP® Biology virtual lab for Unit 6 (Gene Expression and Regulation), 6.8 Biotechnology, also listed under 6.1 DNA and RNA Structure, 6.7 Mutations and the Biology lesson DNA Technology. Four animated benches. Students load a DNA ladder and three PCR samples into an agarose gel, connect the power supply, run the gel for 15, 30 or 45 minutes and stain it; with the wells at the wrong electrode the DNA runs out into the buffer. They measure every band with a ruler, graph the ladder's sizes against distance on a log scale and on base pairs, and read a sample's size from the standard curve. Plasmid X is cut with EcoRI, with BamHI and with both, and students find how many times EcoRI cuts, how long the plasmid is and which map of the BamHI sites fits all three lanes. A DNA fingerprint of three tandem repeat regions compares crime scene evidence with four suspects: one matches, a relative matches at two of the three regions, and the chance of a match by chance is the product of the three regions' frequencies. A claim, evidence and reasoning builder explains whose DNA was at the scene. Master To Do row 245, candidate 3 (gel electrophoresis and restriction mapping lab).

- The scenes are animated SVG drawings: bubbles rise at both electrodes and the purple and teal loading dyes move down the gel while the power supply's timer counts the run; the stained gel glows on a blue light, with leader lines from each ladder band to its size; a measure line sweeps the gel beside a millimeter ruler and marks each band; Plasmid X is drawn as a circle that gains its cut sites once the map is right; and the fingerprint gel has guide lines from each band of the evidence across every lane. Every value is also in the tables, and with reduced motion the scenes are drawn still and each run, stain or measurement ends at once.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (GELC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 22, 2026 before building. PhET has no gel electrophoresis simulation. The free gel simulations online (the University of Utah's Learn.Genetics gel, the DNA Learning Center's) run one gel with fixed samples and no data to analyze, and none pairs a standard curve, a restriction map and a fingerprint with the AP® tasks. The site had no biotechnology lab. The build passes on three conditions: AP® Biology tasks (why DNA moves toward the positive electrode, sorting by length, a standard curve on a log scale, mapping cut sites from fragment sizes, and comparing DNA profiles with the product rule), data students collect and graph themselves in the spirit of the AP® Biology investigation on restriction enzyme analysis, and a completion code paired with lessons 6.8, 6.1, 6.7 and DNA Technology.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the distance each fragment moves for its size and the run time, the ladder, the three samples, the least-squares standard curve, Plasmid X with its EcoRI and BamHI sites and digests, the three tandem repeat regions with the evidence and four suspects, the steps worked out with their common mistakes and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-ge:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-ge:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the four animated scenes, the controls, the tables, the standard curve graph with its axis switch, the plasmid map, the five parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-ge:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-ge-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- A 1% agarose gel at 100 V, 60 mm from the wells to the far end. A fragment of n base pairs moves at a steady speed, so after t minutes it has moved d = s × (a − log10 n) × t ÷ 45 mm, with s (20 to 24 mm for each tenfold change in size) and a (4.45 to 4.55) seeded. Over the ladder's range, log10 n falls in a straight line as d rises, which is why the standard curve is drawn with size on a log scale. A distance is read to the nearest 0.5 mm, with up to 0.4 mm of scatter from where the middle of the band seems to be.
- The ladder has 10 bands: 10000, 8000, 6000, 4000, 3000, 2000, 1500, 1000, 500 and 250 bp. The three samples are drawn from 400 to 7000 bp, none within 12% of a ladder band, so reading the curve and rounding to the nearest band give different sizes. The standard curve is the least-squares line of log10 size against distance for the ladder.
- With the wells at the positive (red) electrode, the DNA leaves the wells the wrong way and is lost in the buffer; the gel must be poured again.
- Plasmid X is a circle of 4000 to 7000 bp (in steps of 500). EcoRI cuts it once (the map's 0) and BamHI twice. A circle cut at k sites gives k pieces, and the pieces add up to the plasmid's length. The double digest places the BamHI sites. A map and its mirror image give the same gel, so maps are read clockwise from EcoRI with the nearer BamHI site first. The plasmid is redrawn until every piece of the double digest is at least 500 bp, the pieces in each lane differ by at least 30% so they never run together, and the four maps to choose from give four different gels.
- The fingerprint has three tandem repeat regions, each with three lengths in this population: 3000, 2300 or 1800 bp; 1400, 1100 or 850 bp; and 650, 500 or 380 bp. Each person has two copies of each region, one from each parent, so one or two bands per region; two copies of the same length run together as one bright band. The evidence has the same length on both copies at exactly one region. Exactly one of four suspects matches at every region, one (a relative) matches at two of the three, and the other two differ at two or more. Each region's pattern is found in 1 in 8, 10, 12, 15, 20 or 25 people (seeded), and the chance that an unrelated person matches at all three is their product.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws s and a; the three samples, Plasmid X, the fingerprint and the three regions' frequencies each come from their own stream, and so does each band's reading scatter. The samples are redrawn until the four choices for Sample A and Sample B, and for the 15-minute question, are all different.

## What students do

| Part | What students do |
| --- | --- |
| 1. Run a gel | Choose where the wells sit and the run time, run the gel and stain it. Why the DNA moved toward the red (+) electrode (phosphate groups; mistakes: positive bases, buffer flow, the dye pulls it). Which sample holds the shortest DNA (the one that moved farthest). Why short fragments move farther (the gel's pores; mistakes: more charge, gravity, heat). |
| 2. Standard curve | Measure the 45-minute gel. On which graph the ladder's points are a straight line (size on a log scale). Sample B's size from the curve (mistakes: the nearest ladder band, measuring from the far end, ten times the size). |
| 3. Restriction map | Digest and run Plasmid X. How many times EcoRI cuts (once; mistakes: not at all, twice, 4 times). The plasmid's length (mistakes: all lanes added, only the larger BamHI piece, half). Which map of the BamHI sites fits all three lanes (mistakes: a map that fits the BamHI lane but not the double digest, one BamHI site, band sizes taken as positions). |
| 4. Fingerprint | Run the fingerprint gel, with guide lines on or off. Whose DNA matches (mistakes: the relative, the others). What a match at two of three regions shows (ruled out; mistakes: probably the source, a two in three chance, nothing yet). The chance of a match by chance (the product; mistakes: the sum, the rarest region alone, two regions only). |
| 5. Explain it | A claim, evidence and reasoning builder for "Whose DNA was at the crime scene, and how do you know?" beside the fingerprint gel, then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: how far the fastest sample moves in a 15-minute run, Sample A's size from the standard curve, how long the BamHI piece that holds the EcoRI site is, whose DNA matches the evidence, and what the evidence's bright band shows. Set up the lab brings back run 2026, opens the question's part and, for the 15-minute question, pours a fresh gel set to 15 minutes, without running, staining, measuring or filling in anything. Finishing all five gives a completion code with the prefix GELC (registry id 67, for example `GELC-02R2-SG02-2RR1-1304-M`: 4 of 5 right on the first try, Show me used once, December 22, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title lists the lanes and, once the gel is stained or measured, each band's distance or size. The tables under it give the same in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Electrode, run time, axis and guide line buttons use `aria-pressed`.
- One polite live region announces each run, stain, measurement, digest and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color alone: each electrode is marked − or + as well as black or red, every lane is labeled, bright bands are also marked "(bright)" in the table, and with `prefers-reduced-motion` the scenes are still and each run, stain or measurement ends at once.
- 44 px targets, no sideways scrolling at 320 px. Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, each sample's distance on the stained gel, the ladder and sample distances at 45 minutes, Sample B's size once it is checked, each digest's bands, the plasmid map once it is checked, the evidence's and each suspect's bands, the chance of a match by chance once it is checked, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the results and the Lab check answers. Terms follow the Style Kit glossary (electroforesis en gel, escalera de ADN (marcador de peso molecular), solución amortiguadora, enzima de restricción, plásmido, repeticiones cortas en tándem and perfil de ADN for the DNA fingerprint) and the live Spanish lesson 6.8 (pozos). In Spanish the ladder lane is labeled M (marcador) instead of L. The new terms (pozo, colorante de carga, fuente de poder, cámara de electroforesis, curva estándar, mapa de restricción, digestión doble, sospechoso, escena del crimen, pb, tiñe el gel) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 6.8 Biotechnology, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.1: The restriction map's "Clockwise from EcoRI at 0" note wraps at 22 characters, so the Spanish note fits inside the plasmid panel (it ran past the bottom edge).
- 1.0.0: First version. A gel run with the electrodes and the run time to choose, a ruler and a standard curve with a log or base pair axis, a restriction map of Plasmid X from three digests, a DNA fingerprint of three tandem repeat regions with the product rule, the claim, evidence and reasoning builder, Copy my data, the Lab check (GELC); English and Mexican Spanish.
