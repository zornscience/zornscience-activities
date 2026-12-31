# AP Chemistry Unit 1 Practice

Version: 1.2.4

Version 1.2.3: Loads the newest shared practice file, which changed for other sets. No question or answer changed here.

Version 1.2.2: the Reference panel now lists hydrogen as 1.008, the AP periodic table value the worked solutions use (it still said 1.01). No question or answer changes.

Version 1.2.1: Molar masses that contain hydrogen now use the AP periodic table's 1.008, as the Style Kit asks for AP Chemistry (it was 1.01). Four answers change in the last digit: NH3 17.03 g/mol, CH4 16.04 g/mol, glucose 180.16 g/mol and C3H6O3 90.08 g/mol. The worked steps for H2O and CH2O now show 2(1.008); their totals are unchanged. Question ids, correct choices and scoring are unchanged.

Version 1.2.0: Before Check, an optional "How sure are you?" row (Guessing, Fairly sure, Very sure; in Spanish Estoy adivinando, Algo de seguridad, Mucha seguridad) lets a student rate each answer. The rating is kept in memory for the current set only and is never stored or sent. A wrong answer rated Very sure gets a note to read the steps closely, and a right answer rated Guessing gets a note to read them so it sticks. The results add "How sure you were" (one bar per rating used, with how many of those answers were right) and, when any Very sure answer was wrong, a line saying how many; those questions come first in the review list with a Very sure badge. With no ratings the results are as before. Question ids, answer checking, scoring, the topic bars and every feedback message and explanation are unchanged. This is the first part of the two-tier question work: the second tier (choosing a reason) will be added set by set.

Version 1.1.0: The shared practice engine is rebuilt to match the bench labs. The start screen is a grid of topic cards (real radio inputs, with the CED topic number, an icon, the number of typed and multiple-choice questions and the question count) plus a Mixed review card, in place of the topic menu. A set shows one progress pip per question (current, right, missed; missed pips are also striped), keeps the spoken "Question 3 of 6" for screen readers, and counts a streak of right answers in memory for that set only. Feedback draws a check or a cross, highlights the correct answer and adds a Show the steps panel that numbers the sentences of the existing explanation; it opens by itself after a miss. The unit's diagrams.css figures are unchanged. The results show a score ring, a bar per topic, the missed questions with their steps, and Practice my misses, Try again and Choose a topic. Question ids, answer checking, scoring and every feedback message and explanation are unchanged. The Instructions line about the end of a set names the new buttons. Motion stops with reduced motion; nothing is shown only by motion.

Version 1.0.5 is a patch bump for the shared practice engine (`shared/zsa-practice.js`), which gained an opt-in typed-equation question type used only by Rearranging Equations Practice. This page does not load the equation reader and its questions, scoring and text are unchanged.

Version 1.0.4 loads the shared practice engine after it gained opt-in options for generated question sets. This unit's questions and behavior are unchanged.

Version 1.0.3 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.2 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Original ZornScience practice for students catching up on AP Chemistry Unit 1. Six questions per topic, 48 total. Each topic mixes multiple choice with numeric entry. Mixed review uses all 48 questions. Questions and choices are shuffled for each new set, including Try again.

## Files and conventions

- `index.html`: activity, shared header dialogs, language controls, reference, and licensed footer.
- `data.js`: original English and Mexican Spanish questions, choice-specific feedback, worked reasoning, exact official topic titles, and interface translations.
- `../shared/zsa-practice-model.js`: numeric checking, precision, units, shuffling, and validated lesson links.
- `../shared/zsa-practice.js`: tab-only session, interface text, accessible rendering, scoring, results, and retries.
- `../shared/zsa-practice.css`: the common responsive layout.
- `README.md`: unit content and behavior notes.
- `TESTING.md`: verification and numerical answer audit.

Matches the structures and shared chrome of Stoichiometry Coach and Polyatomic Ion Trainer, plus Periodic Table's restricted lesson backlink. The practice engine is shared with Units 2 and 3. See `../shared/README.md` for the page contract and how to add another unit. No runtime dependencies, network requests, storage, account, or data collection. CSP prevents connections. All work is discarded on reload.

## Language and routing

English: `/apchem-unit1-practice/`. Spanish: `/apchem-unit1-practice/?lang=es`. Language links retain existing URL parameters. A `from=` value is accepted only for the exact `https://zornscience.org` origin, with no credentials. Spanish sends lesson links to the `/es/` twin; English uses the English twin. Invalid values use the AP Chemistry course link. The logo always links home. Shared embed support is preserved.

## CED coverage

Topic | Questions | Skills
--- | --- | ---
1.1 Moles and Molar Mass | 6 (3 MC, 3 numeric) | Mass, mole and particle conversions; molar mass; formula-unit ratios
1.2 Mass Spectra of Elements | 6 (3 MC, 3 numeric) | Isotopes; peak intensities; relative abundance; weighted atomic mass
1.3 Elemental Composition of Pure Substances | 6 (3 MC, 3 numeric) | Elemental mass percent; empirical and molecular formulas; fixed composition
1.4 Composition of Mixtures | 6 (3 MC, 3 numeric) | Component masses and moles; variable composition; dilution by mass
1.5 Atomic Structure and Electron Configuration | 6 (3 MC, 3 numeric) | Atomic and ionic electron counts; ground states; Hund and Pauli rules; orbital capacity
1.6 Photoelectron Spectroscopy | 6 (4 MC, 2 numeric) | Integrated peak areas and binding energy; subshell assignments; nuclear attraction
1.7 Periodic Trends | 6 (4 MC, 2 numeric) | Atomic and ionic radii; effective nuclear charge; ionization exceptions and successive energies
1.8 Valence Electrons and Ionic Compounds | 6 (4 MC, 2 numeric) | Common ions; charge neutrality; formula units and ionic lattices

Alignment uses the College Board AP Chemistry Course and Exam Description topic sequence and learning scope. These are original practice questions, not official exam questions. Synthetic isotope data are identified as model data. Simplified PES questions explicitly assume integrated area is proportional to electron count.

## Scoring and feedback

One submitted answer per question. Empty or malformed input and a missing unit prompt correction before scoring. Incorrect choices receive feedback for that specific misconception plus the correct answer and reasoning. Results include per-topic scores and expandable explanations for missed questions.

Numeric answers accept half of the last requested place, with a 10% cushion for rounding, and exact equality for integer counts and ratios. Tolerance is calculated from the unrounded result and the requested significant figures or decimal places, so the displayed rounded answer always qualifies. All masses use the reference values rounded to two decimal places. Scientific notation with `e` is accepted. A correct value with a wrong unit earns no point, with explicit unit feedback. Correct values and units earn a point even if the requested significant figures or decimal places are wrong; the feedback states the precision issue and displays the properly rounded answer. Integer trailing zeros without a decimal point are treated as nonsignificant; use a decimal point or scientific notation to state precision explicitly.

ZornScience. CC BY-NC-SA 4.0.

## Question wording fixes, December 31, 2026

In version 1.2.4. Question 1.1-3 names the unit to choose (atoms), because the unit list also has "count" and that choice was marked wrong. No keyed answer changed.
