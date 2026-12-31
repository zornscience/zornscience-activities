# Population Growth Lab

Version: 1.0.3

Version 1.0.3: In part 4, each percent of deer lost is worked out from the whole number of deer beside it. In run 1234, 2 of 50 deer now shows 4%, where it showed 3%. The graph, the questions, the evidence card and Copy my data use the same percents. The numbers of deer did not change, so the worksheet key for run 1234 needs new percents for Island A only.

Version 1.0.2: On phones the graphs' numbers and the names on the displays are larger, and the Spanish close-up caption no longer runs off the drawing. Keyboard focus stays on the button that starts a run, through its result. No numbers, questions or codes changed.

Version 1.0.1: The count in each hemocytometer square sits in the corner nearest the middle of the view, where the round edge used to hide one of the five. In Spanish, dashed lines are "discontinua", the Style Kit word.

AP® Biology virtual lab for Unit 8 (Ecology), 8.4 Effect of Density on Populations, also listed under 8.3 Population Ecology and the Biology lessons Exponential and Logistic Growth and Limiting Factors. Four animated benches. Students grow duckweed on a large pond for 12 days, graph the counts and new fronds per day against the number of fronds, and find the per capita growth rate. They grow yeast in broth with 1% and 2% sugar, count it on a hemocytometer under the microscope every 2 hours, find each flask's carrying capacity and when it grew fastest. They release 12 deer on an island, follow the herd for 40 years through two hard winters, read K and work dN/dt = r_max N(K − N)/K by hand. Three islands with few, more and many deer per km² go through the same winter, and students sort disease, starvation, a hard freeze and a flood into density-dependent and density-independent factors. A claim, evidence and reasoning builder explains why the herd stopped growing while the duckweed kept speeding up. Master To Do row 245, candidate 4 (population growth: exponential vs logistic).

- The scenes are animated SVG drawings: duckweed fronds bud in clumps across the pond as the day counter and a sun arc move, with a close-up of a frond budding; two flasks cloud up on a shaker with rising bubbles while a 24-hour timer turns, and a microscope shows the hemocytometer grid with the 5 counted squares and their counts; the island fills with deer icons, snow falls in the hard winters and a banner names each winter's toll; on the three islands each cause of death in turn paints and fades the deer it kills. Every value is also in the tables, and with reduced motion the scenes are drawn still and each step ends at once.
- Every calculation is a choice check with feedback for each common mistake. Answers are chosen, never typed. The explanation is a claim, evidence and reasoning builder with word banks.

A Lab check (`?check=1`) gives a completion code (PGLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Build gate (Style Kit section 7)

Checked December 22, 2026 before building. PhET has no population growth simulation. The free ones online (HHMI BioInteractive's population dynamics spreadsheets, NetLogo models, the Concord Consortium's) either plot a curve from typed parameters with no data to collect, or model one population at a time, and none pairs exponential growth, logistic growth with a hemocytometer count, carrying capacity in a herd and density-dependent factors with the AP® tasks. The site's Population Sampling Lab estimates population size, not growth. The build passes on three conditions: AP® Biology tasks (per capita growth rate, dN/dt = r_max N and dN/dt = r_max N(K − N)/K by hand, reading K from data, growth fastest near K/2, density-dependent and density-independent factors and negative feedback), data students collect and graph themselves, and a completion code paired with lessons 8.4, 8.3, Exponential and Logistic Growth and Limiting Factors.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the duckweed pond, the yeast flasks and their hemocytometer counts, the island herd and its winters, the three islands and their causes of death, the steps worked out with their common mistakes and the seeded run generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-pop:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-pop:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, the four animated scenes, the controls, the tables, the graphs with their axis switches, the five parts with their checks, the claim, evidence and reasoning builder and Copy my data. Answers the Lab check's `zsa-pop:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-pop-` (`zsa-pg-` is the Physics Graphing Lab). |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css`, `zsa-header.css` and `zsa-header.js`, `zsa-i18n.js`, `zsa-labkit.js`, `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css`, `zsa-embed.js` and `zsa-about.css`.

## The science

- Duckweed: the pond is large with plenty of light and nutrients, so every frond buds at the same per capita rate however many fronds there are. Each day N grows by N × r × (1 ± 8%), rounded to whole fronds (at least 1), where r = 2^(1/T) − 1 for a doubling time T of 2, 3 or 4 days. The pond starts with 4 or 5 fronds (T = 2), 10, 12 or 14 (T = 3) or 20, 24 or 28 (T = 4). The counts make a J-shaped curve, and new fronds per day against N is a straight line through 0 with slope r. Each frond floats beside the frond that budded it, so the duckweed grows in clumps.
- Yeast: N(t) = K ÷ (1 + (K − N0) ÷ N0 × e^(−rt)), with N0 = 2 million cells per mL, r of 0.40, 0.45, 0.50 or 0.55 per hour in both flasks, and K of 100 to 180 million cells per mL in 1% sugar and twice that in 2% sugar. Every 2 hours a drop is diluted 1 in 1, 10 or 100 so the 5 counted squares hold about 30 to 300 cells, and millions of cells per mL = (cells in 5 squares ÷ 5) × dilution × 0.25, since one square holds 0.000004 mL. Each count scatters by up to 4%. Real yeast also slows as alcohol builds up, and its count can fall once the sugar runs out; the model note says so.
- Island deer: K of 300 to 500 and r_max of 0.35, 0.40 or 0.45 per year. Each year N grows by r_max N(K − N)/K (± 15%) and drifts by up to 3% of N. Two hard winters, one in years 23 to 26 and one in years 33 to 36, each kill 30% to 45% of the herd. A run is drawn again until the herd has reached 85% of K before each winter and grows at least 10 deer a year faster after the first winter than just before it, so step 3's answer always shows in the table.
- Three islands of 10 km² hold 4 to 6, 14 to 18 and 30 to 40 deer per km². Disease takes d0 + kd × density percent and starvation ks × density² percent (at least 1%), so both rise with crowding; the hard freeze (10% to 18%) and the flood (4% to 8%) take the same share on every island, give or take 1 point. Each share is turned into whole deer, and the percent shown is that count out of the island's deer, so on a small herd it can sit a point or two from the share drawn. Wolves, in the Lab check, take w0 + kw × density percent. The numbers are made up to show the pattern clearly, and the model note says so.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws the pond, the flasks, each flask's counts, the island and the three islands from their own streams.

## What students do

| Part | What students do |
| --- | --- |
| 1. Duckweed | Grow the pond a day at a time or to day 12. The graph's shape (J; mistakes: straight line, S, rises then slows). The per capita rate from days 6 and 7 (mistakes: the ratio, the raw gain, dividing by the later count). What a straight line through 0 on new fronds per day against N shows (the same per capita rate; mistakes: the same number each day, running out of space, slower budding when crowded). |
| 2. Yeast | Grow the flasks 2 hours at a time or to 24 hours, with the microscope on either flask. K for the 1% flask (mistakes: half, the 2% flask's K, the fastest growth). What doubling the sugar changed (K about doubled, early growth the same). When the 2% flask grew fastest (mistakes: the start, the end, later). |
| 3. Island deer | Run the island 1 or 10 years at a time or to year 40. K (mistakes: half, twice, the largest yearly gain). dN/dt at N = K/5 by hand (mistakes: no (K − N)/K, N/K, no N). The herd's growth the year after the first hard winter compared with the year before (faster; mistakes: slower, the same, stopped). |
| 4. Crowding | Run the winter on the three islands. Which causes took a larger share on the crowded islands (disease and starvation). What kind of factor the flood is (density-independent; mistakes: it killed the most deer on C, a flood is living, not limiting). How density-dependent factors hold a population near K (deaths rise until they balance births; mistakes: same share, small populations only, raise births). |
| 5. Explain it | A claim, evidence and reasoning builder for "Why did the island's deer stop growing near K, while the duckweed kept growing faster?" beside the herd graph and the three islands' table, then a summary, Copy my data and Try a new run. |

The parts can be opened in any order. Try a new run asks first once anything is done.

## Lab check

`?check=1` opens run 2026 and a Lab check panel with five questions below the bench: the pond's doubling time, new fronds per day at 500 fronds with dN/dt = r_max N, a hemocytometer count from the 2% sugar flask, dN/dt for a herd above K, and what kind of factor wolves are from their share on each island. Set up the lab brings back run 2026 and opens the question's part, without growing, running or filling in anything. Finishing all five gives a completion code with the prefix PGLC (registry id 68, for example `PGLC-02R2-SG02-2RR1-140C-D`: 4 of 5 right on the first try, Show me used once, December 22, 2026) to paste into Google Classroom. The answers are kept out of this public repository (`TEACHER_NOTES.md` says how teachers can get them), and the teacher code table is in `TEACHERS.md`.

## Accessibility

- Each scene is an SVG image whose title gives the day, hour or year and the counts. The tables under it give every value in text.
- The progress track is a list with `aria-current="step"` and "(done)" in words. Graph axis and microscope buttons use `aria-pressed`.
- One polite live region announces each day, sample, year, winter and check. Feedback is also text with ✓ or ↻ and a hidden "Correct." or "Not yet.".
- Nothing relies on color alone: the two flasks are circles and squares on the graphs, the four causes of death have four marker shapes, and with `prefers-reduced-motion` the scenes are still and each step ends at once.
- 44 px targets, no sideways scrolling at 320 px (the wide tables scroll inside their own box). Contrast meets WCAG AA (axe in both languages).

## Copy my data

Tab-separated rows: activity, run number, the duckweed counts, the per capita rate once it is checked, each flask's counts, K for the 1% flask and the fastest growth once they are checked, the herd by year, K for the island and dN/dt once they are checked, each island's percent lost to each cause, the claim, evidence and reasoning, and a link to open the same run. Nothing is filled in before the student checks it.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `?lang=es` opens in Spanish and the EN / ES links switch in place, keeping the run, the results and the Lab check answers. Terms follow the Style Kit glossary and the live Spanish lessons 8.3 and 8.4 (capacidad de carga, crecimiento exponencial y logístico, curva en forma de J y de S, tasa de crecimiento per cápita, factores dependientes e independientes de la densidad, retroalimentación negativa, aglomerada, heladas fuertes, inundaciones, venados, manada, caldo); lenteja de agua is the site's word for duckweed. The new terms (fronda, hemocitómetro (cámara de Neubauer), dilución 1 en 10, matraz, agitador, inanición, invierno crudo, tiempo de duplicación, Aglomeración) are in the Style Kit glossary and in `SPANISH_TERMS.md` with their sources. Numbers keep the decimal point.

## Links and embedding

Back to the lesson goes to 8.4 Effect of Density on Populations, or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link, never the run or answers. The address keeps `?seed=`.

## Changelog

- 1.0.0: First version. A duckweed pond with exponential growth, two yeast flasks with logistic growth and hemocytometer counts, an island herd with two hard winters and the logistic equation by hand, three crowded islands with density-dependent and density-independent causes of death, the claim, evidence and reasoning builder, Copy my data, the Lab check (PGLC); English and Mexican Spanish.
