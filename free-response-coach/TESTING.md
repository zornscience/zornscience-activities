# Free-Response Coach checks

Version: 1.0.0

- `node --test tests/unit/free-response-coach.test.js`: the data files match the text files; every point has a skill, an earning answer, a near miss and a reason, in both languages with the same shape; points per question; every figure in the questions exists and draws in both languages without a broken number; the numbers in the calculations, worked out again from the data in each question; the order of the samples is mixed; the doubts, score, skills, clock and copied text; no storage, network or cookies in the scripts; every screen string has Mexican Spanish with the same placeholders and none is unused.
- `npx playwright test tests/e2e/free-response-coach.spec.js`: You be the scorer; the course switch; a whole question typed, scored, fixed, copied and tried again; the check before an empty answer earns a point; paper mode; the drawing pad; the timer with a faked clock; the address (`q`, `course`, `from`, browser Back keeps the work); privacy; Spanish, also switched in place without losing the work; keyboard only; phone width, 44 px targets and axe-core on every screen.
- Shared checks that cover it: `tests/unit/static.test.js`, `tests/unit/home.test.js`, `tests/unit/locales.test.js`, `tests/unit/offline.test.js`, `tests/e2e/about.spec.js`, `tests/e2e/seo.spec.js`, `tests/e2e/activity-headers.spec.js`.

By hand: the science, the rubric and both sample answers of every point were read again in English and Spanish.

Not automated: real screen readers, Safari and Firefox, school Chromebooks, a stylus, and paper from a real printer.
