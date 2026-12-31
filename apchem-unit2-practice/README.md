# AP Chemistry Unit 2 Practice

Version: 1.2.2

Version 1.2.1: Loads the newest shared practice file, which changed for other sets. No question or answer changed here.

Version 1.2.0: Before Check, an optional "How sure are you?" row (Guessing, Fairly sure, Very sure; in Spanish Estoy adivinando, Algo de seguridad, Mucha seguridad) lets a student rate each answer. The rating is kept in memory for the current set only and is never stored or sent. A wrong answer rated Very sure gets a note to read the steps closely, and a right answer rated Guessing gets a note to read them so it sticks. The results add "How sure you were" (one bar per rating used, with how many of those answers were right) and, when any Very sure answer was wrong, a line saying how many; those questions come first in the review list with a Very sure badge. With no ratings the results are as before. Question ids, answer checking, scoring, the topic bars and every feedback message and explanation are unchanged. This is the first part of the two-tier question work: the second tier (choosing a reason) will be added set by set.

Version 1.1.0: The shared practice engine is rebuilt to match the bench labs. The start screen is a grid of topic cards (real radio inputs, with the CED topic number, an icon, the number of typed and multiple-choice questions and the question count) plus a Mixed review card, in place of the topic menu. A set shows one progress pip per question (current, right, missed; missed pips are also striped), keeps the spoken "Question 3 of 6" for screen readers, and counts a streak of right answers in memory for that set only. Feedback draws a check or a cross, highlights the correct answer and adds a Show the steps panel that numbers the sentences of the existing explanation; it opens by itself after a miss. The unit's diagrams.css figures are unchanged. The results show a score ring, a bar per topic, the missed questions with their steps, and Practice my misses, Try again and Choose a topic. Question ids, answer checking, scoring and every feedback message and explanation are unchanged. The Instructions line about the end of a set names the new buttons. Motion stops with reduced motion; nothing is shown only by motion.

Version 1.0.5 is a patch bump for the shared practice engine (`shared/zsa-practice.js`), which gained an opt-in typed-equation question type used only by Rearranging Equations Practice. This page does not load the equation reader and its questions, scoring and text are unchanged.

Version 1.0.4 loads the shared practice engine after it gained opt-in options for generated question sets. This unit's questions and behavior are unchanged.

Version 1.0.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Original ZornScience practice for AP Chemistry Unit 2. Six questions per topic, 42 total, with multiple choice and numeric entry in every topic. Mixed review uses all 42 questions. Questions and choices are shuffled for each new set, including Try again.

## Files and conventions

- `index.html`: same layout, shared header dialogs, language controls, reference panel, and licensed footer as Unit 1. Includes a small accessible inline SVG potential energy curve.
- `data.js`: original English and Mexican Spanish questions, individual distractor feedback, worked reasoning, exact supplied topic titles, and interface and SVG translations.
- `diagrams.css`: only scoped Unit 2 potential energy curve styles.
- `../shared/zsa-practice-model.js`: numeric checking, precision, units, shuffling, and restricted lesson links.
- `../shared/zsa-practice.js`: the common session, interface text, rendering, scoring, results, and retries.
- `../shared/zsa-practice.css`: the common responsive layout.
- `README.md`: unit content and behavior notes.
- `TESTING.md`: complete worked answer audit and verification.

The practice engine is shared with Units 1 and 3. The question bank and translations are unchanged. See `../shared/README.md` for the page contract and how to add another unit. There are no runtime dependencies, network requests, storage, accounts, or data collection. CSP prevents connections. Answers are discarded on reload. No WordPress or zornscience.org changes.

## Language and routing

English: `/apchem-unit2-practice/`. Spanish: `/apchem-unit2-practice/?lang=es`. Language links retain existing query parameters. A `from=` value is accepted only for the exact `https://zornscience.org` origin, without credentials. Invalid values fall back to the AP Chemistry course link. Spanish links select the `/es/` twin; English selects the English twin. The logo links home. Shared embed support and fresh-activity share URLs are preserved.

## CED coverage

Topic | Questions | Skills
--- | --- | ---
2.1 Types of Chemical Bonds | 6 (5 MC, 1 numeric) | Ionic, polar and nonpolar covalent, metallic and network models; electronegativity difference; bonds within polyatomic ions
2.2 Intramolecular Force and Potential Energy | 6 (3 MC, 3 numeric) | Curve minimum, equilibrium length, dissociation energy, amount of bonds, net force, size and bond order
2.3 Structure of Ionic Solids | 6 (4 MC, 2 numeric) | Coulomb charge and size reasoning, inverse-square force, melting, conduction and brittleness
2.4 Structure of Metals and Alloys | 6 (5 MC, 1 numeric) | Electron sea, conduction, malleability, interstitial and substitutional alloys, hardness
2.5 Lewis Diagrams | 6 (3 MC, 3 numeric) | Valence electron totals, lone and bonding pairs, octet exceptions, preferred connectivity and ion charge
2.6 Resonance and Formal Charge | 6 (3 MC, 3 numeric) | Signed formal charge, resonance bond order, delocalization, charge separation and electronegativity
2.7 VSEPR and Hybridization | 6 (3 MC, 3 numeric) | Electron domains versus pairs, electron and molecular geometry, angles, sp and sp<sup>2</sup> models, sigma and pi bonds

Alignment follows the College Board AP Chemistry Course and Exam Description Unit 2 topic sequence and learning scope. All questions are original practice, not official exam questions. No drawing is required. Counts, numeric entries and explicit structure descriptions test the representation skills. Curve data are identified as a model, rather than experimental values for a named molecule. Hybridization uses the usual localized bonding model.

## Scoring and feedback

Scoring matches Unit 1: one submitted answer per question, with corrections requested for missing or malformed input and missing units before scoring. Every wrong multiple-choice option has its own misconception explanation. Results include per-topic scores and expandable explanations for missed questions.

Numeric answers use exact equality for whole-number counts, signed formal charges and exact ratios. Other answers accept half of the final requested place plus a 10% rounding cushion, calculated from the unrounded value and requested significant figures or decimal places. Scientific notation with `e` is accepted. Correct values with incorrect units receive no point. Correct values and units receive a point even when precision differs; feedback states the precision issue and gives the rounded answer. Trailing integer zeros without a decimal point are nonsignificant. For three significant figures, enter `350.` or `3.50e2` rather than `350`.

Select count for electron and pair counts, no units for bond order and other dimensionless quantities, e for formal charges, and degrees for angles. Spanish shows cantidad, sin unidades and grados. The model accepts signed ASCII entries such as `-1` for formal charge. It also accepts a matching suffix such as `-1 e` or `109.5 grados` when the matching dropdown unit is selected.

ZornScience. CC BY-NC-SA 4.0.

## Question wording fixes, December 31, 2026

In version 1.2.2. Questions 2.2-1 to 2.2-3 write the well depth as −350. kJ/mol. The questions ask for three significant figures, and a copied "350" got a significant figures note. No keyed answer changed.
