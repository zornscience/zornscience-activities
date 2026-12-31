# Initial Rates Lab: testing

Version: 1.1.6

Also check 360 x 640. Shift+Tab through the rate laws, the summaries and the two case buttons. The flask must leave the focused control clear.

Run from the repository root: `node --test tests/unit/initial-rates-lab.test.js` and `npx playwright test tests/e2e/initial-rates-lab.spec.js`. The shared browser tests in `tests/e2e/labs-a11y.spec.js` and `tests/e2e/i18n.spec.js` include the lab too.

## Keyboard focus on short screens

Run `npx playwright test tests/e2e/chem-short-focus.spec.js` in Chromium.
At 320 x 192 and 844 x 390 in English and Spanish, use Tab and Shift+Tab.
Each focused control must fit in the viewport and be unobstructed at its center and near all four edges.
The Spanish data table box can be taller than a 192 px screen. It must then fill the screen with nothing on top of it.
Check both case buttons, the first rate law radio button and the check button. The flask must not cover them.

## Unit tests (tests/unit/initial-rates-lab.test.js)

- Case 1, written out by hand: trials 1 and 2 fit both laws with k = 2.0 × 10⁻² s⁻¹; each plan's prediction under each law; only double both fails to tell the laws apart; which concentration each plan holds constant.
- Case 2, written out by hand for all six laws: the rate of every plan, the orders from the ratios, k and its three wrong choices with their units, all different. k is checked a second way, as rate ÷ concentration term from each trial.
- The number formats: 2 significant figures with a real minus sign, concentrations to 3 decimal places.
- Seeds repeat and normalize; over 6,000 seeds each case 1 law comes up about half the time and each case 2 law about a sixth. The seeds in the answer key (`teacher-keys/initial-rates-lab.md`, kept out of this repository; skipped without it) give the laws listed there. The model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), and the page's static text and labels, has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary and new terms appear in the Spanish and in `SPANISH_TERMS.md`.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, no innerHTML, the back link to 5.2 Introduction to Rate Law, and the lab is on the landing page, in the SEO list and in the About registry.

## Browser tests (tests/e2e/initial-rates-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- Both cases in English and in Spanish on seeds 7 and 2, with mistakes: one law only, a plan that changes both concentrations, a wrong prediction, a wrong claim, a refused plan in case 2, a wrong order and the wrong units for k.
- The held-constant cell says so in words, and exponents are real superscripts.
- New reactions asks first once there is work, and the language switches in place keeping the trials and the back link.
- Layout and axe at 360, 390 and 1366 px in both languages, both cases: no sideways scrolling and 44 px targets.

## Latest results

- Unit tests: see the pull request. The browser tests run in GitHub Actions.
