# Virtual Titration Simulator
Version: 1.3.13

On phones Add one drop brings the burette, flask and live readings into view together. The phone layout keeps the stopcock controls between the readings and the action.

Version 1.3.12: on laptop and desktop widths the drawn bench stays in view beside the controls while the page scrolls (it is no longer cut off below the fold at 1366 x 768). Nothing else changes.

Version 1.3.11: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.3.10: on a phone the setup folds under one line that says what it is (for example, 25 mL of 0.1 M acetic acid with 0.1 M sodium hydroxide, phenolphthalein) and a Change the setup button, so the bench is on screen at once with a working default. From 760 px wide the setup is open as before. The reading and Tab order are unchanged, and the numbers and Lab check codes are unchanged.

Version 1.3.9: the whole page above the analysis is one dark stage: the setup, a wide bench (picture on the left, readouts, stopcock and buttons on the right) and the curve, in the same dark style. Controls, numbers and Lab check codes are unchanged.

Version 1.3.8: the bench is redrawn on a dark stage: a glass burette with a curved surface and a bright edge, a polished stand with a brass clamp, a glowing flask whose liquid and floor light take the solution's colour, a ring where each drop lands, a green pH display and a stir bar that moves. The controls, the numbers and the drags are unchanged.

Version 1.3.7: a drag follows only the pointer that grabbed it, so a second finger cannot trigger a step. Nothing else changes.

Version 1.3.6 drag the stopcock lever to turn it (it snaps to closed, drop by drop, slow or fast) and drag the flask side to side to swirl it; the buttons and keys still work, and a finger on the lever or flask does not scroll the page.

Version 1.3.5 lets you drag the lab's action buttons onto the equipment (it glows while you drag and dropping does what the button does). Buttons, keys and taps still work, a drag does the step once, and nothing else changes. The previous version listed this change but shipped without the drag code.

Version 1.3.4 lets you drag the lab's action buttons onto the equipment they act on: the equipment glows while you drag and dropping on it does what the button does. The buttons and keys still work, near the top or bottom of the screen a drag scrolls the page, and nothing else changes.

Version 1.3.0 adds a Redox mode: titrate acidified iron(II) sulfate with potassium permanganate. `?mode=redox` opens it, or choose Redox titration in the Mode menu. Permanganate is its own indicator (MnO₄⁻ is purple, Mn²⁺ is nearly colorless), so the mode has no indicator, no pH meter, no pH curve and no CSV. Each drop turns the flask purple and the purple fades while Fe²⁺ remains; at the equivalence volume the next drop has nothing to react with and the first pale pink that lasts is the endpoint. The mole ratio is 5 Fe²⁺ : 1 MnO₄⁻ (MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O) and students find the Fe²⁺ concentration from the buret volume. The concentration is a random unknown by default. A new Swirl the flask button makes each drop mix in sooner. The burette, drops, stopcock, endpoint, answers, key points, reflection and printing are the acid-base code, branched on `mode`; the acid-base mode is unchanged. The mode has its own Lab check, with its own completion code (`TRLC`, registry id 45), so the five TLC questions and every TLC code already earned are untouched. Lab text, Spanish and `SPANISH_TERMS.md` are updated. See "Redox mode" below.

Version 1.2.1 stores the indicator with a recorded endpoint. Changing the indicator clears the endpoint with a visible message instead of pairing it with the wrong indicator in the print summary.

Version 1.2.0 adds a Lab check: five multiple-choice questions answered while using the lab, with feedback on each wrong choice, retries, Show me after two wrong tries, and a completion code (prefix `TLC`, registry id 38 in `shared/zsa-codes.js`, an extended id, so its codes are two characters longer). `?check=1` opens it; without it the Lab check is a closed section below Find the key points and the lab works as before. Set up the lab puts the question's analyte, concentrations, volume, titrant and indicator in the setup and starts the flask over (through the `zsa-ti:request-lab` event in `lab.js`, which also hands over the model, the number format and the Indicator menu labels). In question 5 it fixes the unknown HCl concentration, so every student titrates the same sample; choosing Unknown (find it) in the menu still draws a random one. The student still opens the stopcock, adds drops, records the endpoint, shows the key points and changes the indicator. `labcheck.js` fills every number in the questions from `chem.js` for each setup, so no answer is written in the code, and no question or wrong-choice feedback states an equivalence volume, an equivalence pH, a pKa or the unknown's concentration. The questions are in `data.js` (`check`), in English and Mexican Spanish. There are no printed Lab check sheets for this lab; the questions and the readouts they were checked against are in `claude/titration-check-questions-brief.md`. The rest of the lab, its science and its own Check my answers are unchanged.

Version 1.1.4 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.1.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.1.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

A titration lab for AP Chemistry (Unit 8, Acids and Bases). Students choose an analyte, a titrant and an indicator, add titrant with a stopcock (closed, drop by drop, slow or fast stream) or one drop at a time, and watch the flask's color, the pH meter and a live pH curve. They record the endpoint, read the equivalence volume and the pKa (or the equivalence pH) from their own curve, check those answers, and then show the key points to connect the steep slope to the equivalence point and the half-equivalence point to the pKa.

## Assumptions and decisions
- Built from a one-paragraph request, not a handoff. Built on the house conventions of the Physics Graphing Lab: plain JavaScript in strict IIFEs, classic deferred scripts, no globals (the page reaches the model through a `zsa-ti:request-model` event), every element built with `createElement`, `createElementNS` and `textContent`, the shared Content Security Policy, tokens and Inter font, embed mode, and no storage, cookies or outside requests. Nothing in `shared/` changed.
- Not an engine activity. Only the Lab check issues a completion code (`TLC`); the open titrations, Check my answers and the key points do not.
- Built and browser-tested in Chromium by Claude. Real screen readers, Firefox, Safari and school devices remain untested. See TESTING.md.

## Purpose
Lessons that link here: AP Chemistry Unit 8 (Acids and Bases): acid-base titrations, weak acid and base equilibria, buffers (the flat region around the half-equivalence point) and indicator choice. The Chemistry acids and bases unit could link here with a strong acid and strong base (`?analyte=hcl`).

## Installation and local use
From the repository root run `npm run serve` (or `python3 -m http.server 8000`) and open `http://localhost:8000/titration-lab/`. No build step or dependencies. Keep `shared/` beside `titration-lab/`.

Live URL after merging: https://activities.zornscience.org/titration-lab/

Embed mode (`?embed=1`) hides the back link line and the footer and sends `{type: "zsa:resize", activity: "titration-lab", height}` to `https://zornscience.org` when framed.

## Links and deep links
| Parameter | Effect |
|---|---|
| `?analyte=ammonia` | Analyte: `hcl`, `acetic` (the default), `formic`, `hypochlorous`, `naoh`, `ammonia` or `methylamine`. |
| `?titrant=hcl` | Titrant: `naoh` or `ammonia` for an acid analyte, `hcl` or `acetic` for a base. A titrant that does not suit the analyte is ignored (the first one is used). |
| `?ca=0.2`, `?ct=0.05` | Analyte and titrant concentrations: `0.05`, `0.1` (default) or `0.2` M. `?ca=unknown` hides the analyte concentration and draws one from 0.080 to 0.180 M. |
| `?va=10` | Analyte volume: `10`, `20` or `25` (default) mL. |
| `?indicator=methylred` | `phenolphthalein` (default), `bromothymol`, `methylred`, `methylorange` or `none`. |
| `?from=<url>` | Sets "Back to the lesson". Accepted only for `https://zornscience.org/` pages (no other host, http, port or user name), as in the other activities. The default is https://zornscience.org/science/ap-chemistry/ |
| `?mode=redox` | Redox mode (iron(II) with permanganate). In it `?ca=0.05`, `0.1` or `unknown` (the default), `?ct=0.01` or `0.02` (default) and `?va=10`, `20` or `25` (default) apply, and `?check=1` opens the redox Lab check. The acid-base parameters above are ignored. |
| `?embed=1` | Embed mode. |

Unknown values are ignored. Parameters combine, for example `?analyte=hypochlorous&indicator=bromothymol`.

## Redox mode
- **The chemistry.** Fe²⁺ in the flask (25 °C, acidified with sulfuric acid), MnO₄⁻ in the burette: MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O. Moles are in mmol (M × mL). The equivalence volume is (ca × va ÷ 5) ÷ ct, and every setup the menus allow fits the 50 mL burette: Fe²⁺ 0.050 or 0.100 M or an unknown from 0.040 to 0.100 M (to the nearest 0.001 M), flask 10, 20 or 25 mL, KMnO₄ 0.0100 or 0.0200 M.
- **The color.** Before equivalence all of each drop reacts, so the flask is colorless, then pale yellow (Fe³⁺) from 10% of the way. After equivalence the unreacted MnO₄⁻ is ct × (v − veq) ÷ (va + v). A pale pink shows and lasts from 1 × 10⁻⁵ M, pink from 5 × 10⁻⁵ M, purple from 3 × 10⁻⁴ M. One 0.0200 M drop (0.05 mL) past equivalence is about 2 × 10⁻⁵ M, a pale pink, so the endpoint is within a drop of the equivalence point (`redoxEndpoint`).
- **The fade.** Each drop adds a flash of purple (1 = fresh) that fades exponentially while Fe²⁺ remains: time constant 0.5 s swirled, 1.8 s left alone, up to 5 times longer near the endpoint (less Fe²⁺ to react with). Past equivalence the excess only mixes in, so it fades at the plain rate and leaves the pink. A fast stream saturates the flash, so students see why to go drop by drop near the end. Not modeled: the slow first drops of a real titration (Mn²⁺ catalyzes the reaction), the 30 second wait that a real procedure uses to call the endpoint (the pink here never fades), and the faint brown of MnO₂ from too little acid.
- **What changes on the page.** The pH readout, the pH meter and probe on the drawing, the stir bar, the indicator menu, the curve card and the CSV button are hidden; Swirl the flask, a note about the acid and the redox texts appear; the burette is purple. Section numbers close up (3. Analyze, 4. Make sense of it).
- **Analysis.** Record endpoint, then four answers, all checked by `redoxCheck` in `chem.js`: the volume at the endpoint (2% or 0.20 mL), the mmol of MnO₄⁻ added (3%), the mmol of Fe²⁺ (3%, the 5 to 1 step) and, with an unknown, the concentration (3%). Hints give the method, not the answer. Show key points lists the balanced equation, the equivalence volume, the moles on each side, the concentration (unknown only), how far the endpoint is from equivalence and an explanation.
- **Lab check** (`?mode=redox&check=1`): five questions, in `data.js` (`redoxCheck`): the volume at the endpoint (the 5 to 1 ratio), why the purple fades, the first lasting pale pink, the moles of iron(II) and the unknown's concentration (questions 4 and 5 use one fixed unknown, 0.0720 M, so every student has the same answers). Numbers come from the model through `labcheck.js` (`redoxValues`), so none is written in the code. The code prefix is `TRLC`; its stats are volume, fade, endpoint, moles and unknown. Only one of the two Lab check sections shows at a time, the one for the current mode.

## Lesson callouts
The lessons are WordPress pages on zornscience.org, not files in this repository, so the links below still need to be added to them.

Heading: **Practice with the Virtual Titration Simulator**

Text: Titrate a strong or weak acid or base drop by drop, watch the pH curve form, and find the equivalence point and the pKa from your own data.

Button: **Open the Virtual Titration Simulator**

Suggested links (add `&from=` with the lesson's own URL):
- Strong acid and strong base titrations: https://activities.zornscience.org/titration-lab/?analyte=hcl
- Weak acid titrations and pKa: https://activities.zornscience.org/titration-lab/?analyte=acetic
- Weak base titrations: https://activities.zornscience.org/titration-lab/?analyte=ammonia&indicator=methylred
- Choosing an indicator: https://activities.zornscience.org/titration-lab/?analyte=acetic&indicator=methylorange
- Finding an unknown concentration: https://activities.zornscience.org/titration-lab/?ca=unknown

## How it works
- **The chemistry.** Monoprotic acids and bases at 25 °C, Kw = 1.0 × 10⁻¹⁴, concentrations used for activities. The pH after any volume comes from the charge balance [H⁺] + [BH⁺] = [OH⁻] + [A⁻], with A⁻ the acid's anion (all of it for a strong acid) and BH⁺ the base's cation (Na⁺ for NaOH), solved by bisection on log [H⁺]. No 5% approximation is made, so the curve is right at the start, at the half-equivalence point (which for formic acid sits slightly off its pKa) and at equivalence. Volumes add.

| Species | Kind | Constant (25 °C) |
|---|---|---|
| Hydrochloric acid, HCl | strong acid | |
| Acetic acid, HC₂H₃O₂ | weak acid | Ka = 1.8 × 10⁻⁵ (pKa 4.74) |
| Formic acid, HCOOH | weak acid | Ka = 1.8 × 10⁻⁴ (pKa 3.74) |
| Hypochlorous acid, HOCl | weak acid | Ka = 3.0 × 10⁻⁸ (pKa 7.52) |
| Sodium hydroxide, NaOH | strong base | |
| Ammonia, NH₃ | weak base | Kb = 1.8 × 10⁻⁵ (pKa of NH₄⁺ 9.26) |
| Methylamine, CH₃NH₂ | weak base | Kb = 4.4 × 10⁻⁴ (pKa of CH₃NH₃⁺ 10.64) |

- **Titrants.** NaOH or NH₃ for an acid analyte; HCl or acetic acid for a base. A weak titrant with a weak analyte is allowed on purpose: the curve shows why that titration is avoided.
- **The burette.** 50.00 mL, read to 0.01 mL. One drop is 0.05 mL. Drop by drop delivers 3 drops a second (0.15 mL/s), a slow stream 0.5 mL/s and a fast stream 2 mL/s, in real time (at most 0.1 s per frame, so a stalled tab does not jump ahead). An empty burette closes the stopcock; Refill burette sets the reading back to 0.00 mL and the total keeps counting. There is one animation loop at most.
- **The pH meter and the curve.** The meter logs a reading every 0.10 mL while the stopcock is open, one for every single drop, and one when the stopcock closes. The curve joins the logged readings (dots) to the current reading, so a fast stream through the steep part leaves fewer readings there, as with a real probe. The volume axis runs to 50 mL and grows in 50 mL steps. The indicator's range is shaded; pH 7 is dashed.
- **Indicators.** Phenolphthalein (pH 8.2 to 10.0, colorless to pink), bromothymol blue (6.0 to 7.6, yellow to blue), methyl red (4.4 to 6.2, red to yellow), methyl orange (3.1 to 4.4, red to yellow), or none. The fraction in the base form is 1 / (1 + 10^(pKin − pH)) with pKin at the middle of the range (about 0.1 and 0.9 at its ends). The flask's color blends the acid, middle and base colors, and is also named in words ("pale pink") on screen and to screen readers, so color is never the only cue. Changing the indicator keeps the data.
- **Analysis.** Record endpoint marks the current volume on the graph. Check my answers asks for the equivalence volume (correct within 2% or 0.20 mL), then for a weak analyte the pKa from the half-equivalence point (within 0.15 of the pH there or of the table pKa) or for a strong analyte the pH at equivalence (within 0.3), and with an unknown the concentration (within 3%). Wrong answers get a hint about the method, not the answer.
- **Key points.** Show key points marks the equivalence point and, for a weak analyte, the half-equivalence point with "pH = pKa", and lists them with the starting pH, the unknown concentration, how far the recorded endpoint is from equivalence, a verdict on the indicator (its color change mid-point within 2 drops or 0.5% of the equivalence volume is "a good choice"; otherwise how far before or after, or that it changes at the start or never finishes) and an explanation of the curve's shape.
- **Start over** empties the flask with the same solutions (the same unknown sample, for a second trial). Changing the analyte, a concentration, the volume or the titrant starts a new titration (and a new unknown).
- **Reflection, printing and data.** The reflection stays in the tab. Print lab prints a line with the setup and the endpoint, the bench, the curve, the analysis and the whole reflection, without the controls. Download titration data (CSV) saves `zornscience-titration-data.csv`: titrant added (mL) and pH for every logged reading.

## Decisions for the teacher to confirm
- **Default back link**: the AP Chemistry page, because the Unit 8 titration lesson's address was not known. Set the default in `index.html` and `DEFAULT_BACK` in `tests/e2e/titration-lab.spec.js` once it is, or give each lesson its own `?from=`.
- **Show key points is always available**, so a student can check the picture before finishing. Hiding it until an answer is checked would push more students to work it out first.
- **Weak titrant with weak analyte** is allowed (see above). Remove `ammonia` and `acetic` from `TITRANTS` in `chem.js` to offer only strong titrants.
- **Completion code** from the Lab check only (`?check=1`). The Lab check's unknown in question 5 is fixed at the same concentration for every student.

## Files
| File | What it holds |
|---|---|
| `index.html` | Page shell: setup, bench with stopcock and readouts, the graph, analysis, reflection and the live region. |
| `data.js` | Every English string and its Mexican Spanish translation, for the shared language module. |
| `chem.js` | The species, pH from the charge balance, equivalence and half-equivalence points, indicator colors and verdicts, the analysis checks, insight text, spoken descriptions, number formatting and the CSV. No page code. |
| `lab.js` | The page: the apparatus drawing, the stopcock and animation loop, the curve, the endpoint, questions and key points, printing, the download and deep links. |
| `lab.css` | Layout, apparatus and graph colors and print styles, prefixed `zsa-ti-`. |
| `labcheck.js` | The Lab checks: fills the questions in `data.js` (`check` and `redoxCheck`) from `chem.js` and hands them to `../shared/zsa-labcheck.js`. |

## Keyboard and screen readers
- Every control is a native button, select, number box or text area. The stopcock is a group of four buttons with `aria-pressed`; Show key points is a toggle with `aria-pressed`.
- The apparatus and the graph are images with spoken descriptions: the burette reading, stopcock, flask volume, color and pH; and the graph's scale, number of readings, their range, the steepest stretch and, once shown, the key points.
- One polite live region announces each single drop (volume, pH, color), color changes while the stopcock is open, closing the stopcock, an empty burette, refilling, setup changes, the endpoint, checked answers, key points and the download.
- Focus never moves on its own.

## Layout
- 1100 px and wider: the setup in a 280 px column, the work beside it.
- 760 px and wider: the bench and the curve side by side.
- Narrower: one column. From 600 to 1099 px the setup is in three columns.
- The graph is drawn at its real width so its labels keep their size on phones; key point labels stay inside the plot.
- No sideways scrolling from 320 px, and every button, select and box is at least 44 px.

## Changelog
- 1.3.3: Shows the reading labels in ordinary letters. Capital-letter styling turned pH into PH, which is not how the symbol is written.
- 1.3.2: Changing a setup control (volume, concentration, analyte, titrant or indicator) now counts as work at risk, so the EN / ES links ask before reloading and dropping it. Shared Lab check: copying only part of the completion code no longer counts as copied, and a panel rebuilt in place removes its old language guard.
- 1.3.1: Wording fixes from Codex review 2. Strong base titrated with strong acid: Show key points now says the curve falls near equivalence (it said rises). Lab check question 3: the pH 7 distractor feedback now explains why this pair (ammonia with HCl) is below 7, instead of saying pH 7 happens only for strong pairs (acetic acid with ammonia is also 7 in this model). Redox: the explanations say the first lasting pale pink comes within a drop or two of equivalence, not always with the next drop (with 0.0100 M KMnO₄ it can take two), and Show key points gives the endpoint volume. Record endpoint keeps the reading and adds a note for a drop still fading and for a settled pink or purple past the endpoint. The model, scoring and completion codes are unchanged.
- 1.3.0: Redox mode (`?mode=redox`): iron(II) titrated with permanganate, a flash of purple that fades, the first lasting pale pink, the 5 to 1 ratio, a Swirl the flask button, a Mode menu, and its own Lab check (`TRLC`, registry id 45). New `chem.js` functions `redoxEquivalence`, `redoxExcess`, `redoxEndpoint`, `redoxFadeTime`, `redoxFade`, `redoxColor`, `redoxKeyPoints`, `redoxQuestions`, `redoxCheck`, `redoxInsight` and `redoxReaction`. The acid-base mode is unchanged.
- 1.2.0: Lab check with five questions and a `TLC` completion code (registry id 38), opened with `?check=1`. `lab.js` answers a new `zsa-ti:request-lab` event; new `labcheck.js`; the shared runner loaded on the page.
- 1.1.0: Mexican Spanish with `?lang=es` and the shared EN / ES header links. Every sentence is one full template in `data.js`.
- 1.0.0: first version.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the fallback. All student text, feedback, the apparatus and graph labels, spoken descriptions, live region messages, the print summary and the CSV header row use the activity's `data.js`, and every sentence is one full template with placeholders, so Spanish keeps its own word order. Titration is "titulación", never "valoración". Color names are feminine because they always describe the solution (la solución se volvió rosa). The noscript message is bilingual, since it shows before any script runs. Formulas, numeric values, units and decimal points stay unchanged, and the CSV file name stays `zornscience-titration-data.csv`. The toggle reloads the page, so a titration in progress starts over. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.
