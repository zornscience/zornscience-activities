# Properties of Liquids Lab: testing

Version: 1.1.0

## Phone actions

Run `npx playwright test tests/e2e/phone-actions.spec.js -g liquid-properties-lab`. Check the active control and the resulting observation at 320, 360 and 390 px and in phone landscape in English and Mexican Spanish. Test Enter and taps with reduced motion. Rotate during the first animated step in embed mode and verify focus and the result without manually scrolling.

Run from the repository root: `node --test tests/unit/liquid-properties-lab.test.js tests/unit/liquid-properties-labcheck.test.js` and `npx playwright test tests/e2e/liquid-properties-lab.spec.js tests/e2e/liquid-properties-labcheck.spec.js`.

## Bench drawing (tests/e2e/liquid-properties-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages, after trials in the first four parts: the drawing, its meter, the button and the result are on the screen, its writing is large enough, nothing is cut off, and there is no sideways scrolling.
- The water dome is the tallest and the oil the flattest, the dot on the graph is at the probe's last temperature, and only mineral oil makes a second layer.
- High contrast (light and dark) keeps the penny, the graph and the two layers.

## Unit tests (tests/unit/liquid-properties-lab.test.js)

- 4,000 seeds: the room temperature, every drop count and every temperature drop are in their ranges, in tenths of a degree; water always holds the most drops and mineral oil the fewest; acetone always cools the probe the most of the four and mineral oil the least; methanol is always fastest and 1-butanol slowest in the series.
- The cooling curve starts and ends near room temperature, reaches its lowest point at the time in the model and never goes below it; mineral oil barely moves.
- The molecule facts: formulas, polarity, strongest IMF, electrons (from the formula) and boiling points, with the alcohols one CH₂ (8 electrons) apart. Mixing: acetone and isopropyl alcohol make one layer, mineral oil two.
- The penny: the dome grows with each drop and spills only after the last drop the penny holds.
- The worksheet run (seed 1234) and run 2026 match the answer key (`teacher-keys/liquid-properties-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t() or marked with w() in `lab.js`, every static string in the page and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit and lesson terms appear in the Spanish (FIM, puentes de hidrógeno, fuerzas de dispersión de London, lo semejante disuelve a lo semejante), and the new terms are in `SPANISH_TERMS.md`.
- Page wiring: one version on every `?v=`, the Lab check after the lab, both lessons in About this activity, the back link, no typed answers, the landing page card and count, the SEO entry and the LPLC registry entry.

## Unit tests (tests/unit/liquid-properties-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and its numbers and right answers agree with the run's own order and the molecule facts.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- The LPLC registry entry (id 49, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `LPLC-0378-SG02-2M01-0H0B-B` is pinned, and LPLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only opens a part and liquid; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/liquid-properties-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts start to finish in English and in Spanish on seed 1234, with mistakes: a wrong answer in each check and a wrong blank in each builder; the numbers reach the tables, the live region, the evidence sentences and Copy my data (with the clipboard).
- Evidence waits for the trials, and the reasoning note names the first wrong blank.
- Normal motion: the button waits and says Running. Please wait., and the probe reading and clock end at the lab values.
- New run asks first once there is work; the language switches in place and keeps the run and the trials; the back link follows the language.
- Links: back to the lesson, a safe `?from=`, and an unsafe one ignored.
- Layout and axe at 360, 390 and 1366 px in both languages, at parts 1, 2, 3 and 5: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/liquid-properties-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab opens the right part and liquid and keeps focus, question 3 is wrong first, and the code decodes to 4 of 5 with the mixing question not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the check in place and keeps its answers and the lab's trials. Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results (December 3, 2026)

- Unit: the full suite (`npm run test:unit`) after the card counts were updated, 1,205 tests, all passing; the 16 new tests pass.
- Browser: the 21 new tests pass in Chromium; the landing page, i18n, About, activity header, lab accessibility, SEO, offline, codes and Lab check specs (659 tests) pass with the new lab.
