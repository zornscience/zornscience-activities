# Osmosis at Equilibrium Lab: testing

Version: 1.1.0

Run from the repository root: `node --test tests/unit/osmosis-equilibrium-lab.test.js` and `npx playwright test tests/e2e/osmosis-equilibrium-lab.spec.js`.

## Drawing (tests/e2e/osmosis-equilibrium-bench.spec.js)

- In all three solutions the drops in each channel equal the counts in and out, the sugar outside follows the solution and the cell follows the volume.
- At phone, Chromebook and laptop sizes in both languages nothing in the drawing is cut off and its writing is large enough.
- High contrast (light and dark) keeps the membrane, the water and the words.

## Unit tests (tests/unit/osmosis-equilibrium-lab.test.js)

- 5,000 seeds: six windows per solution; every window has 17 to 27 crossings each way, with the smaller count (the random base) 17 to 23, so water always crosses both ways; net = in − out and the volume adds up from 100 units; less sugar outside nets +2 to +4 every window (+12 to +24 in all), more sugar outside −2 to −4; at equal concentrations single windows wobble by at most 2 but the total net is exactly 0 and the cell ends at 100 units; the outcomes are swell, same and shrink; the compared pair is two net 0 windows in time order with more crossings in the earlier one; the right evidence totals never equal the less-sugar totals.
- Every net step (2, 3, 4) and every wobble (−2 to +2) turns up.
- Seed 2222 window by window, added up by hand (the teacher notes table), and the totals and pairs for seeds 1234, 4321 and 5000.
- Seeds repeat and normalize; the signed numbers use the Unicode minus sign; the three solutions and their concentrations.
- The prediction, explanation and CER checks, including blanks and the first wrong pick in each section.
- Every feedback key the model can return has a message, and every message is reachable.
- Every English string in `lab.js` (through t() or w()), the messages and the page has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit and lesson terms appear in the Spanish (ósmosis, movimiento neto de agua, equilibrio dinámico, hipotónica, isotónica, hipertónica and others); solución is never disolución.
- The English never says water stops, except in the answer choices and word bank options that are wrong and in feedback that says it did not stop.
- House rules: strict IIFEs, no innerHTML, Math.random, storage, cookies or network calls, no inline styles, scripts or handlers, version 1.0.0 on every `?v=`, and the lab is on the landing page.

## Browser tests (tests/e2e/osmosis-equilibrium-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- The whole lab in English and in Spanish on seed 2222: no focus on first load; the locked step; Next window before a prediction; the first window's readout and image label; the prediction locks; focus stays on Next window, then moves to the comparison; a wrong prediction for less sugar; the equal and higher solutions; step 2's two windows with their counts and the dynamic equilibrium box; a blank check, "water stopped" and "slowing down" answered with the counts; the right answer locks the choices; step 3 blanks, the wrong solution's totals answered with the right ones; the potato lab link keeps the language; Copy my data through the clipboard.
- Keyboard only: the solution picker, arrow keys in the prediction, Enter and Space on Next window, Show all windows.
- The language switches in place and keeps the run, the choice and its feedback, and the Spanish back link.
- New run asks first once there is work; Keep this run keeps it; the copy fallback selects the table when the clipboard is missing.
- At 360, 390 and 1366 px in both languages, at each stage: no sideways scrolling, 44 px targets and axe (WCAG 2.2 AA and best practice).
- Links: Back to the lesson, a safe `?from=`, an unsafe one ignored, a seed written into the address, a clean share link, only local requests, and `?embed=1` hides the chrome.

The shared specs (labs-a11y, i18n, about, activity headers) pick up this lab on their own.

## Latest results (December 12, 2026)

- `node --test tests/unit/osmosis-equilibrium-lab.test.js`: 10 of 10 pass. Whole unit suite: see the pull request.
- The browser tests were written for GitHub Actions and were not run where the lab was built (no browser there). A Node script with a small fake DOM ran `lab.js` through the whole flow in both languages with no errors and no missing Spanish.

## Phone actions

Run `npx playwright test tests/e2e/phone-drawings.spec.js -g osmosis-equilibrium-lab` from the repository root. The tests use English and Mexican Spanish at 320 x 640, 360 x 640, 390 x 844 and 844 x 390. They check viewport bounds and hit testing after keyboard and touch actions.

Press Next window before and after making a prediction. Tap to advance, then show all windows. Check both drawings, the counts and the focused comparison heading.
