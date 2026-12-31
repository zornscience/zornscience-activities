# Percent Error and Percent Change Practice

Version: 1.2.2

Generated practice for the Quantitative Skills lesson [Percent Error and Percent Change](https://zornscience.org/science/quantitative-skills/ratios-and-percents/percent-error-and-percent-change/). Every set has new numbers. Three skills: percent error, percent change, and setups and signs. A skill gives 8 questions; Mixed review gives 12, four of each. English: `/qs-percent-error-and-percent-change-practice/`. Mexican Spanish: `/qs-percent-error-and-percent-change-practice/?lang=es`.

## Rules (from the lesson)

- Percent error = |measured − accepted| ÷ accepted × 100. The accepted value (the true value scientists agree on) always goes on the bottom. The absolute value makes it positive; it is never negative.
- Percent change = (new − original) ÷ original × 100. Always new minus original, with the original on the bottom. Keep the sign: positive is an increase (written +35%), negative is a decrease (−25.0%).
- Significant figures follow the difference, as every example in the lesson does: the subtraction keeps the fewest decimal places, then the division keeps the fewest significant figures (98.6 °C against 100.0 °C is 1.4%; 1.60 to 4.30 m/s is 168.75%, or +169%). The lesson does not state this rule, so each question names the number of significant figures and they are scored as advice.

## Generators

Key | Skill | Problem | Answer
--- | --- | --- | ---
`ec` | Percent error | A measured physical constant: the boiling point of water, g, the density of aluminum or copper, the speed of sound, the specific heat of water | The percent error, within 12%
`es` | Percent error | A lab standard or a molar mass: a balance and a standard mass, a standard rod, the molar mass of carbon dioxide or butane | The percent error
`ci` | Percent change | An increase in a plant's height, a gas's volume, a cart's speed, a pendulum's period, a sample's mass, a spring's length or a solution's concentration | A positive percent change, typed with or without +
`cd` | Percent change | A decrease in the same quantities | A negative percent change; without the − it is wrong
`sb` | Setups and signs | Percent error or percent change numbers | Choice: the right setup; the wrong value on the bottom, no subtraction or the wrong order, and a missing or extra absolute value are the wrong choices
`sm` | Setups and signs | A percent change such as −12% for a mass, volume or length | Choice: what it means (down by 12% of the original); the wrong direction, 12 g, and "the new value is 12% of the original" are the wrong choices
`sd` | Setups and signs | An original and a new value | Choice: the sign and the direction; the opposite sign, the opposite direction and "needs an accepted value" are the wrong choices

Both values in a question have the same decimal places, as one instrument reads them, and the difference always shows at least two significant figures. A question's id is its generator key and parameters (`ec|boil|98.6|100.0`), so `bank.rebuild(id)` makes the same question again; the browser tests use it.

## Checking answers

Answers are judged by `M.judge` in `../shared/zsa-practice-model.js` with exact fractions, so ties round half up. A percent may be typed as 4.1, 4.1%, 4.1 percent or 4.1 por ciento; an increase as 35 or +35; a decrease as -25.0 or −25.0. A decrease typed without its negative sign is marked wrong.

Significant figures are advice: the line under each question says how many to keep, and the right value with a different number of figures is marked correct, with a note.

Specific feedback for the lesson's warnings:

- Percent error: the measured value on the bottom, skipping the subtraction (104%), forgetting × 100, and a negative sign.
- Percent change: the new value on the bottom, the subtraction in the wrong order or the sign dropped, skipping the subtraction, and forgetting × 100.

## Interface and Spanish

Runs on the shared question-set engine (`../shared/zsa-practice.js`) with the generated-bank options described in `../shared/README.md`. Native controls only: the skill cards (radio buttons), answer radio buttons, one text field and buttons, so Tab, arrow keys, Enter and Space work as usual; question and results headings take focus, feedback is announced, and the language links and dialogs follow the shared header. Spanish follows the Style Kit glossary: error porcentual for percent error (the same term as the live lesson), cambio porcentual, valor aceptado, valor medido, valor absoluto, nuevo, original, aumento, disminución. New wording is in `../SPANISH_TERMS.md`.

## Changelog

1.2.2: In "Which calculation gives the percent change?", an increase no longer lists |new − original| ÷ original × 100 as a wrong choice, because it gives the right number when the value goes up. It lists new ÷ original × 100 instead. Decreases are unchanged.
1.2.1: In Spanish, percent error is now error porcentual, the same words as the Spanish lesson (it said porcentaje de error).

1.2.0: Before Check, an optional "How sure are you?" row (Guessing, Fairly sure, Very sure; in Spanish Estoy adivinando, Algo de seguridad, Mucha seguridad) lets a student rate each answer. The rating is kept in memory for the current set only and is never stored or sent. A wrong answer rated Very sure gets a note to read the steps closely, and a right answer rated Guessing gets a note to read them so it sticks. The results add "How sure you were" (one bar per rating used, with how many of those answers were right) and, when any Very sure answer was wrong, a line saying how many; those questions come first in the review list with a Very sure badge. With no ratings the results are as before. Question ids, answer checking, scoring, the skill bars and every feedback message and explanation are unchanged. This is the first part of the two-tier question work: the second tier (choosing a reason) will be added set by set.

1.1.0: The shared practice engine is rebuilt to match the bench labs. The start screen is a grid of skill cards (real radio inputs, with an icon, a line about the question kinds and the question count) plus a Mixed review card, in place of the topic menu. A set shows one progress pip per question (current, right, missed; missed pips are also striped), keeps the spoken "Question 3 of 8" for screen readers, and counts a streak of right answers in memory for that set only. Feedback draws a check or a cross, highlights the correct answer and adds a Show the steps panel that numbers the sentences of the existing explanation; it opens by itself after a miss. The results show a score ring, a bar per skill, the missed questions with their steps, and Practice my misses, New numbers and Choose a skill. Question ids, `bank.rebuild(id)`, answer checking, scoring and every feedback message and explanation are unchanged. The Instructions line about the end of a set names the new buttons. Motion stops with reduced motion; nothing is shown only by motion.

1.0.1: Patch bump for the shared practice engine (`shared/zsa-practice.js`), which gained an opt-in typed-equation question type used only by Rearranging Equations Practice. This page does not load the equation reader and its questions, scoring and text are unchanged.

1.0.0: Seven generators in three skills, advisory significant figures that follow the difference, a scored sign for percent change, specific feedback for common mistakes, rules reference, About/SEO/sitemap and directory entries, English and Mexican Spanish.

ZornScience. CC BY-NC-SA 4.0.
