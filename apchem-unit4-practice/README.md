# AP Chemistry Unit 4 Practice

Version: 1.3.2

Version 1.3.2: Loads the newest shared practice file, which changed for other sets. No question or answer changed here.

Version 1.3.1: the Reference panel now lists hydrogen as 1.008, the AP periodic table value the worked solutions use (it still said 1.01). No question or answer changes.

Version 1.3.0: Twelve multiple-choice questions now have a second tier, a reason step, the same one AP Chemistry Unit 3 has. After the student picks an answer and selects Check, the answer locks with no verdict yet and "Why? Pick the reason for your answer." shows four reasons (in Spanish "¿Por qué? Elige la razón de tu respuesta."). One is right; the other three are well-documented mixed-up ideas about conservation of mass, energy in reactions, ions in solution, limiting reactants, mole ratios, acids and bases, and redox, and some of them lead to the right answer, so a right answer for a wrong reason is caught. The second Check gives the usual verdict and feedback plus the reason's own feedback and the correct reason. The point still comes from the answer alone, so scores and topic bars mean what they did. The results add "Answer and reason", and right answers with a wrong reason are listed last in the review with a "Wrong reason" badge; Practice my misses asks them again. The reasons are kept in memory for the current set only and are never stored or sent. The questions are 4.1-3, 4.1-4, 4.1-5, 4.2-1, 4.2-5, 4.3-1, 4.5-1, 4.7-1, 4.7-2, 4.8-3, 4.9-1 and 4.9-4; their ids, answers, choices, feedback and explanations are unchanged. The Instructions add one line about the step.

Version 1.0.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.0.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Original bilingual ZornScience practice for College Board CED Unit 4, Chemical Reactions. Each of nine topics has six questions, 54 total: 36 multiple choice and 18 numeric entry. Every topic uses both formats. Mixed review includes all 54. Every wrong choice has its own explanation. These are aligned original practice questions, not official College Board exam items.

## Shared engine contract

Follows “Add Unit 4 with two runtime files” in `../shared/README.md`. The only runtime scripts/content owned by the unit are `index.html` and `data.js`. The optional scoped `diagrams.css` handles the particle SVG. Unit 1's page supplies the markup template, header dialogs, language controls, reference layout and licensed footer. The page loads shared base, practice, optional diagram and header styles, then deferred embed, i18n, data, practice model, practice controller and header scripts in that order. All version strings are 1.0.0.

The strict IIFE exports `{topics, questions, units, copy}` for Node tests and registers the existing data/i18n events in the browser. No shared engine files, other unit banks, WordPress files or zornscience.org pages are changed. No registry entry or build step. No runtime dependencies, accounts, data collection, storage or network requests. CSP blocks connections; state stays in the tab and disappears on reload.

## Content and misconception map

Topic | MC | Numeric | Coverage and common misconceptions
--- | --- | --- | ---
4.1 Introduction for Reactions | 5 | 1 | Evidence of a reaction, boiling bubbles versus new substances, mass and atom conservation, energy release, coefficient ratios
4.2 Net Ionic Equations | 5 | 1 | Net ionic, complete ionic and molecular equations, spectator ions, solubility, strong versus weak electrolytes, no net reaction
4.3 Representations of Reactions | 4 | 2 | Particle models described in words, atom conservation, limiting reactant, leftover particles, precipitation pictures
4.4 Physical and Chemical Changes | 5 | 1 | Molecular identity, intermolecular attractions versus covalent bonds, crushing, dissolving molecular sugar, electrolysis
4.5 Stoichiometry | 1 | 5 | Mole ratio orientation, mass-to-mass, limiting reactant, theoretical yield, actual yield and percent yield
4.6 Introduction to Titration | 2 | 4 | Buret, titrant and analyte, equivalence versus endpoint, molarity and volume, non-1:1 coefficients, delivered volume, overshoot error
4.7 Types of Chemical Reactions | 5 | 1 | Precipitation, acid-base and redox, gas evolution without redox, combustion and oxidation numbers
4.8 Introduction to Acid-Base Reactions | 5 | 1 | Brønsted-Lowry acids/bases, conjugate pairs, proton transfer, strength versus concentration, neutralization
4.9 Oxidation-Reduction (Redox) Reactions | 4 | 2 | Oxidation numbers, oxidation/reduction, oxidizing/reducing agents, balanced half-reaction, electrons transferred

The 4.3-1 inline SVG shows the initial particle model, with different sizes and fill patterns for H and O. Its title, description, labels and model caption are translated. The prompt gives all counts in words, so interpreting a picture is not required. The engine's `data-zsa-practice-visual="particles"` flag shows it only for that question. Model counts are exact. The models assume complete reaction and omit solvent where stated. Acid-base and redox are analyzed separately; bubbles alone do not establish redox.

## Reason step

Each reason set is four `{text, why}` pairs in English and Mexican Spanish with the key first (`answer: 0`; the engine shuffles). The key states the science; each wrong reason is a common mixed-up idea and its `why` says what is wrong with it. The mixed-up ideas come from the chemistry misconception research of November 29, 2026 (breaking bonds releases energy; coefficients read as mass ratios, about 40% of 16 to 17 year olds; adding reactant amounts on limiting reactant problems; any compound with H gives H<sup>+</sup> and any with OH gives OH<sup>−</sup>, 29% of grade 9 students) and from the unit's own wrong-choice feedback (gases have no mass, the smaller count is always limiting, subscripts in the mole ratio, Ca<sup>+</sup> and CO<sub>3</sub><sup>−</sup> charges, any reaction that makes water is acid-base, oxidation needs oxygen, reduction means losing electrons, spectator ions in the net equation). The wording is original; no concept-inventory item is used. The other 24 multiple-choice questions stay one-tier because their answers already state the reason ("A physical change because the chemical composition stays the same", "Zn changes from 0 to +2 and Cu changes from +2 to 0") or name parts rather than make a claim to explain, so all of 4.4 and 4.6 stay one-tier.

## Language, scoring and keyboard

English: `/apchem-unit4-practice/`. Spanish: `/apchem-unit4-practice/?lang=es`. Language links retain other query parameters. `from=` is accepted only for the exact `https://zornscience.org` origin without credentials and selects the correct language twin. Other inputs fall back to the AP Chemistry course. Share links open a fresh set. The logo links home. Embed mode uses the existing shared support.

One scored submission per question. Missing or malformed values and missing units request correction before scoring. Correct value plus correct unit earns one point; precision feedback is advisory. The bank supplies the existing half-final-place tolerance with a 10% cushion, computed from unrounded values. Exact counts and oxidation numbers require equality. Numeric input accepts scientific notation and compatible optional unit suffixes, including mol/L for M. Units do not convert automatically. Use count for modeled particles, bonds or electrons, no units for oxidation numbers, and % for percent yield. The same two-decimal masses as Units 1 to 3 and short solubility rules are shown in the reference panel.

Tab moves through native controls; arrow keys operate radios and selects. New questions focus their heading, checked answers focus Next question, results focus their heading and topic switching returns focus to the selector. The feedback is a polite live region and validation is an alert. Results include topic scores and expandable missed-question explanations. Try again reshuffles questions and choices.

## Changelog

1.2.0: Before Check, an optional "How sure are you?" row (Guessing, Fairly sure, Very sure; in Spanish Estoy adivinando, Algo de seguridad, Mucha seguridad) lets a student rate each answer. The rating is kept in memory for the current set only and is never stored or sent. A wrong answer rated Very sure gets a note to read the steps closely, and a right answer rated Guessing gets a note to read them so it sticks. The results add "How sure you were" (one bar per rating used, with how many of those answers were right) and, when any Very sure answer was wrong, a line saying how many; those questions come first in the review list with a Very sure badge. With no ratings the results are as before. Question ids, answer checking, scoring, the topic bars and every feedback message and explanation are unchanged. This is the first part of the two-tier question work: the second tier (choosing a reason) will be added set by set.

1.1.0: The shared practice engine is rebuilt to match the bench labs. The start screen is a grid of topic cards (real radio inputs, with the CED topic number, an icon, the number of typed and multiple-choice questions and the question count) plus a Mixed review card, in place of the topic menu. A set shows one progress pip per question (current, right, missed; missed pips are also striped), keeps the spoken "Question 3 of 6" for screen readers, and counts a streak of right answers in memory for that set only. Feedback draws a check or a cross, highlights the correct answer and adds a Show the steps panel that numbers the sentences of the existing explanation; it opens by itself after a miss. The unit's diagrams.css figures are unchanged. The results show a score ring, a bar per topic, the missed questions with their steps, and Practice my misses, Try again and Choose a topic. Question ids, answer checking, scoring and every feedback message and explanation are unchanged. The Instructions line about the end of a set names the new buttons. Motion stops with reduced motion; nothing is shown only by motion.

1.0.4: Patch bump for the shared practice engine (`shared/zsa-practice.js`), which gained an opt-in typed-equation question type used only by Rearranging Equations Practice. This page does not load the equation reader and its questions, scoring and text are unchanged.

1.0.3: Version bump for the shared practice engine, which gains opt-in options for generated question sets. This unit's questions and behavior are unchanged.

1.0.0: Added 54 original questions and complete Mexican Spanish translations using the existing shared practice engine, worked answer audit, reference rules, particle model and directory entry.

ZornScience. CC BY-NC-SA 4.0.
