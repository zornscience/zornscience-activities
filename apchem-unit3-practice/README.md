# AP Chemistry Unit 3 Practice

Version: 1.3.3

Version 1.3.2: Loads the newest shared practice file, which changed for other sets. No question or answer changed here.

Version 1.3.1: the Reference panel now lists hydrogen as 1.008, the AP periodic table value the worked solutions use (it still said 1.01). No question or answer changes.

Version 1.3.0: Twelve multiple-choice questions now have a second tier, a reason step. After the student picks an answer and selects Check, the answer locks with no verdict yet and "Why? Pick the reason for your answer." shows four reasons (in Spanish "¿Por qué? Elige la razón de tu respuesta."). One is right; the other three are well-documented mixed-up ideas about particles, gases and solutions, and some of them lead to the right answer, so a right answer for a wrong reason is caught. The second Check gives the usual verdict and feedback plus the reason's own feedback and the correct reason. The point still comes from the answer alone, so scores and topic bars mean what they did. The results add "Answer and reason" (how many reason questions had both right, and how many had a right answer with a wrong reason); those questions are listed last in the review with a "Wrong reason" badge and Practice my misses asks them again. The reasons are kept in memory for the current set only and are never stored or sent. The questions are 3.1-5, 3.3-3, 3.3-4, 3.4-6, 3.5-1, 3.5-2, 3.6-1, 3.6-3, 3.7-6, 3.8-4, 3.10-5 and 3.12-5; their ids, answers, choices, feedback and explanations are unchanged. The Instructions add one line about the step.

Version 1.2.0: Before Check, an optional "How sure are you?" row (Guessing, Fairly sure, Very sure; in Spanish Estoy adivinando, Algo de seguridad, Mucha seguridad) lets a student rate each answer. The rating is kept in memory for the current set only and is never stored or sent. A wrong answer rated Very sure gets a note to read the steps closely, and a right answer rated Guessing gets a note to read them so it sticks. The results add "How sure you were" (one bar per rating used, with how many of those answers were right) and, when any Very sure answer was wrong, a line saying how many; those questions come first in the review list with a Very sure badge. With no ratings the results are as before. Question ids, answer checking, scoring, the topic bars and every feedback message and explanation are unchanged. This is the first part of the two-tier question work: the second tier (choosing a reason) will be added set by set.

Version 1.1.0: The shared practice engine is rebuilt to match the bench labs. The start screen is a grid of topic cards (real radio inputs, with the CED topic number, an icon, the number of typed and multiple-choice questions and the question count) plus a Mixed review card, in place of the topic menu. A set shows one progress pip per question (current, right, missed; missed pips are also striped), keeps the spoken "Question 3 of 6" for screen readers, and counts a streak of right answers in memory for that set only. Feedback draws a check or a cross, highlights the correct answer and adds a Show the steps panel that numbers the sentences of the existing explanation; it opens by itself after a miss. The unit's diagrams.css figures are unchanged. The results show a score ring, a bar per topic, the missed questions with their steps, and Practice my misses, Try again and Choose a topic. Question ids, answer checking, scoring and every feedback message and explanation are unchanged. The Instructions line about the end of a set names the new buttons. Motion stops with reduced motion; nothing is shown only by motion.

Version 1.0.5 is a patch bump for the shared practice engine (`shared/zsa-practice.js`), which gained an opt-in typed-equation question type used only by Rearranging Equations Practice. This page does not load the equation reader and its questions, scoring and text are unchanged.

Version 1.0.4 loads the shared practice engine after it gained opt-in options for generated question sets. This unit's questions and behavior are unchanged.

Version 1.0.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Original bilingual ZornScience practice for AP Chemistry CED Unit 3. Thirteen topics contain six original questions each, 78 total: 51 multiple-choice and 27 numeric entry. Every topic has both formats. Mixed review includes all 78. All wrong choices have individual misconception feedback. Twelve multiple-choice questions on well-documented mixed-up ideas also ask for a reason (see Version 1.3.0 and "Reason step" below). Every answer was worked before question authoring and recorded in `TESTING.md`.

## Files and shared practice engine

- `index.html`: unit page, accessible inline SVG, reference panel, header dialogs, language controls, and footer.
- `data.js`: bilingual questions, topic titles, units, explanations, authored translations, and the 12 reason sets (`reasons(id, [...])`, key first).
- `diagrams.css`: only scoped Unit 3 SVG styles.
- `README.md` and `TESTING.md`: unit documentation and the complete worked answer audit.

The common model, session, interface text, rendering, scoring, results, retries, and responsive layout live in `../shared/zsa-practice-model.js`, `../shared/zsa-practice.js`, and `../shared/zsa-practice.css`. See `../shared/README.md` for the page contract and how to add another unit. Only authored `<sub>` and `<sup>` notation becomes markup. SVGs stay inline in the unit page with their accessible labels and descriptions.

The topic helper uses the complete ID before the question separator so topics 3.10 through 3.13 stay distinct. Units must match the requested output unit. Automatic conversion of an alternative unit is not performed.

No runtime dependencies, storage, accounts, data collection or network requests. State stays in the tab and is discarded on reload. CSP blocks connections. All scripts and assets are local. No WordPress or zornscience.org changes.

## Reason step

Each reason set is four `{text, why}` pairs in English and Mexican Spanish with the key first (`answer: 0`; the engine shuffles). The key states the science; each wrong reason is a common mixed-up idea and its `why` says what is wrong with it. The mixed-up ideas come from the research brief of December 1, 2026 (Topic 6: boiling breaks bonds inside molecules, particles swell when heated, gas particles repel each other, dissolved or diluted solute disappears) and from the unit's own wrong-choice feedback (heavier always boils higher, more H atoms means more hydrogen bonds, heat always raises temperature, every particle speeds up equally, heat always helps things dissolve, a longer wave carries more energy). The wording is original; no concept-inventory item is used. Questions whose choices already contain the reason ("He, because its atoms have less mass") or ask "Why" in the question are left as one-tier questions.

## Language and routing

English: `/apchem-unit3-practice/`. Spanish: `/apchem-unit3-practice/?lang=es`. Language links retain other query parameters. A `from=` backlink is accepted only for the exact `https://zornscience.org` origin without credentials. Invalid inputs fall back to the AP Chemistry course. Spanish selects the `/es/` twin and English selects the English twin. The logo links home. Shared embed support and fresh-activity share links are preserved.

## CED coverage

Topic | MC | Numeric | Skills
--- | --- | --- | ---
3.1 Intermolecular and Interparticle Forces | 5 | 1 | Dispersion, dipole-dipole, hydrogen bonding, ion-dipole, boiling order, vaporization energy
3.2 Properties of Solids | 5 | 1 | Molecular, network, ionic and metallic properties; graphite exception; formula units
3.3 Solids, Liquids, and Gases | 4 | 2 | Word-based particle models, spacing, compressibility, phase change energy, density, conservation
3.4 Ideal Gas Law | 2 | 4 | PV = nRT, partial pressures, mole fraction, gas collected over water, kelvin ratios
3.5 Kinetic Molecular Theory | 4 | 2 | Equal average kinetic energy, mass and speed, Maxwell-Boltzmann curves, ideal assumptions, molar energy
3.6 Deviation from Ideal Gas Law | 5 | 1 | High pressure, low temperature, attractions versus excluded volume, comparative forces, pressure ratios
3.7 Solutions and Mixtures | 3 | 3 | Molarity, mass-to-moles, dilution, homogeneous mixtures, final solution volume
3.8 Representations of Solutions | 4 | 2 | Word-based ion and molecular models, hydration orientation, charge balance, ion counts and concentrations
3.9 Separation of Solutions and Mixtures | 4 | 2 | Chromatography, phases, retention factor, distillation, filtration, solvent evaporation
3.10 Solubility | 5 | 1 | Like dissolves like, miscibility, interaction balance, gas pressure and temperature, saturation mass ratios
3.11 Spectroscopy and the Electromagnetic Spectrum | 5 | 1 | Rotational, vibrational and electronic transitions, frequency order, allowed gaps, infrared wavelength
3.12 Properties of Photons | 2 | 4 | E = hν, c = λν, energy per photon versus per mole, inverse wavelength, universal h
3.13 Beer-Lambert Law | 3 | 3 | A = εbc, molarity from absorbance, calibration slope and intercept, path length, blank, matching conditions

The inline Maxwell-Boltzmann SVG is labeled as a schematic model, with a translated accessible title, description, labels and caption. Its full meaning is also stated in the question. Topics 3.3 and 3.8 use complete particle descriptions in words, so neither depends on interpreting a drawing. Synthetic complete-dissociation models explicitly identify their assumptions. Questions are original aligned practice, not official College Board exam items.

## Scoring and reference

One submitted answer per question, one point for a correct value with correct units. Missing or malformed input and missing units request correction before scoring. Precision feedback does not remove a point. Nonexact tolerance is half the final requested place plus a 10% rounding cushion, calculated from the unrounded answer and requested significant figures or decimal places. Discrete model particle counts are exact. Scientific notation using `e` is accepted, including very small photon energies. Trailing integer zeros without a decimal point are nonsignificant, matching Unit 2. Results show per-topic scores and expandable explanations for missed questions. Try again reshuffles both questions and choices.

The reference panel shows both requested R values, pressure equivalences, h, c, the Avogadro constant, the two-decimal atomic masses from Unit 1, and core equations. Gas law calculations use kelvin. Select count for particle counts and no units for mole fraction, ratios, absorbance and Rf. Spanish shows cantidad and sin unidades. Concentration uses M (mol/L); a matching typed mol/L suffix with M selected is accepted.

ZornScience. CC BY-NC-SA 4.0.

## Question wording fixes, December 31, 2026

In version 1.3.3. Questions 3.1-6, 3.4-2 and 3.5-5 name the unit of the answer (kJ, atm, J/mol). The checker does not convert units, so a right answer in another unit was marked wrong. Question 3.4-2 also gives R = 0.08206 L·atm/(mol·K), because 0.0821 rounds to 2.55 atm instead of 2.54 atm. No keyed answer changed.
