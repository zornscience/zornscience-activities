# Mixture Sorting Lab: testing

Version: 1.1.0

`tests/e2e/mixture-sorting-bench.spec.js` (1.1.0) checks at phone, Chromebook and laptop sizes in both languages that each test shares one screen with its caption and buttons, that nothing in the picture is cut off, that each picture shows what its caption says (the heap, the solid on the paper, the beam), and that high contrast keeps the shapes.

Run from the repository root: `node --test tests/unit/mixture-sorting-lab.test.js` and `npx playwright test tests/e2e/mixture-sorting-lab.spec.js`.

## Unit tests (tests/unit/mixture-sorting-lab.test.js)

- 4,000 seeds: six unknowns in letters A to F, two of each kind, always milk, sand and chalk, exactly one of boiled starch or gelatin; every unknown's results match its kind (solution: no, no, no; colloid: no, no, yes; suspension: yes, yes, yes) and the sorting rule gives its kind; all six possible sets turn up and the letters are shuffled.
- Looks alone can fool you (every run has a clear colloid, a colored solution, a suspension that looks like milk); suspensions settle within the 10 minutes and nothing else settles; the milk with vinegar tests and sorts as a suspension.
- Seeds repeat and normalize, and seed 2222 gives the worksheet run (A sand, B gelatin, C milk, D copper(II) sulfate, E salt water, F chalk).
- Every check and its named slip: each wrong observation for each test, each wrong kind for each kind, each wrong coagulation explanation, and an empty choice.
- The feedback messages in data.js are exactly the keys the model can return.
- Every English string reached through t(), the step, test label, size and choice lists, the samples, the messages, the questions and the page has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit and live-lesson terms appear in the Spanish; ion has no accent, and solución and gráfica are never replaced by disolución or gráfico.
- House rules: strict IIFEs, no innerHTML, Math.random, storage or network calls, no inline styles, scripts or handlers, one version on every `?v=`, and the lab is on the landing page.

## Browser tests (tests/e2e/mixture-sorting-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish on seed 2222, with mistakes: the locked step; a result cannot be recorded before its test runs; the caption and the picture's title say the same thing; the gelatin's beam and the chalk's settling recorded wrong, with focus on the first one to fix and correct answers locked; the gelatin sorted as a solution and the chalk as a colloid, each note named by its unknown; the guesses from looks scored; coagulation with a wrong kind and a wrong explanation, then right, with the choices locked; write-first sample answers with the run's letters; Copy my data through the clipboard, including an answer revised after its sample answer was shown.
- A guess cleared after step 2 shows as ____ in the reveal; a starch run (seed 300) shows the starch as clear and its reflection names it.
- Keyboard only: the guesses, the unknown picker, each test button (focus stays on it) and a recorded result.
- The language switches in place and keeps the run, the work, the feedback already shown and the Spanish back link.
- New run asks first once there is work; Keep this run keeps it; the copy fallback selects the table when the clipboard is missing.
- At 360, 390 and 1366 px in both languages, on every step with and without notes: no sideways scrolling, 44 px targets and axe (WCAG 2.2 AA and best practice).
- Reduced motion settles at once; normal motion shows the time-lapse with Skip to 10 minutes (focused while it runs).
- Links: Back to the lesson, a safe `?from=`, an unsafe one ignored, a clean share link, only local requests, and `?embed=1` hides the chrome.

## Latest results (November 30, 2026)

- `node --test tests/unit/mixture-sorting-lab.test.js`: 8 of 8 pass.
- `npx playwright test tests/e2e/mixture-sorting-lab.spec.js` on Chrome: 14 of 14 pass.
- Whole unit suite: 962 of 962 pass.
- With this lab, the Freezing Point Depression Lab and the shared specs that list every activity (about, i18n, activity headers, a11y, labs accessibility): 543 of 543 pass. The landing page now has 87 cards, 84 with Spanish.
