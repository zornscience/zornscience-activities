# Freezing Point Depression Lab: testing

Version: 1.0.5

Run the freezing-point-lab cases in `tests/e2e/phone-labels.spec.js` in English and Spanish at 320, 360, 390 and 844 px.

Run from the repository root: `node --test tests/unit/freezing-point-lab.test.js` and `npx playwright test tests/e2e/freezing-point-lab.spec.js`.

## Unit tests (tests/unit/freezing-point-lab.test.js)

- 4,000 seeds: the moles, offsets and grams; the true drop is i × 1.86 × m and the freezing point read is that value plus the offset, rounded to 0.1 °C; 61 readings every 10 s, each to 0.1 °C, between the bath and room temperature; the liquid cools every reading until the dip; the dip is 0.4 to 1.3 °C below the freezing point (supercooling, after rounding) and the next reading is the freezing point; freezing starts by 360 s; the freezing point is the highest reading after the dip; pure water holds level and a solution never drifts up; the start and dip readings never equal the freezing point, so the hints can tell them apart.
- 4,000 seeds: the freezing points fall in the order water, sugar, salt, calcium chloride; the drop ratios are 1.8 to 2.2 and 2.8 to 3.2 (in fact 2.0 to 2.1 and 3.0 to 3.1); the sugar tube always has the most grams.
- Seeds repeat and normalize; typed numbers (minus sign or Unicode minus, °C, a decimal comma, junk).
- Every check and its named slips: the freezing point (dip, start, sign, assumed zero for pure water, last reading, number), the drop (sign, subtracting from 0, adding, general), particles (each wrong count for each solute), the ratio (flipped, subtracted, rounding, general) and the conclusion.
- Every feedback key the model returns has a message in data.js.
- Every English string reached through t(), rich(), nextButton, the step and short-name lists, the choice lists, the messages, the questions and the page has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit terms appear in the Spanish; ion has no accent, and solución, gráfica and joules are never replaced by disolución, gráfico or julios.
- House rules: strict IIFEs, no innerHTML, Math.random, storage or network calls, no inline styles, scripts or handlers, one version on every `?v=`, and the lab is on the landing page.

## Browser tests (tests/e2e/freezing-point-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish on seed 2222, with mistakes: the locked step, typing 0 for pure water (the thermometer reads 0.2 °C), the dip, the hint after two tries, Enter to check, a missing minus sign, the last reading of a sloping curve, the zoom and the 61-row readings table; a negative drop, subtracting from 0, CaCl2 as 2 particles and a flipped ratio, with focus on the first one to fix; the dissociation equations; wrong conclusions answered with the student's own data (4.45 g, 2.4 °C); checked answers locked once correct (read-only fields, disabled choices); the prediction; write-first sample answers; Copy my data through the clipboard, including an answer revised after its sample answer was shown.
- Keyboard only: the prediction, the tube picker, Start cooling (focus moves to Skip to the end), focus is not taken away while a tube cools, Skip (focus returns to Start), typing and Enter.
- The language switches in place and keeps the run, the work and the Spanish back link; feedback already shown, and the hint after two tries, are drawn again in the new language.
- New run asks first once there is work; Keep this run keeps it; the copy fallback selects the table when the clipboard is missing.
- At 360, 390 and 1366 px in both languages, on every step with and without hints: no sideways scrolling, 44 px targets and axe (WCAG 2.2 AA and best practice).
- Reduced motion cools at once; normal motion animates, Skip to the end works and the tube shows ice crystals once frozen.
- Links: Back to the lesson, a safe `?from=`, an unsafe one ignored, a clean share link, only local requests, and `?embed=1` hides the chrome.

## Latest results (November 30, 2026)

- `node --test tests/unit/freezing-point-lab.test.js`: 10 of 10 pass. Whole unit suite: 954 of 954 pass.
- `npx playwright test tests/e2e/freezing-point-lab.spec.js` on Chrome: 14 of 14 pass.
- With the shared specs that list every activity (about, i18n, activity headers, a11y, labs accessibility) and the Isotope Sorting Lab spec: 534 of 535 pass at 6 workers. The one failure, the virtual-lab-graphing Spanish test in i18n.spec.js, does not touch this lab and passed 3 of 3 when run on its own.
