# Cosmology Model checks

Version: 1.0.1

Run `npx playwright test tests/e2e/phone-instruments.spec.js -g cosmology-model` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Choose No dark energy by touch and a second starting point by keyboard. Confirm the plot, selected button and explanation stay in view.

- `node --test tests/unit/cosmology-model.test.js` (13 tests): Runge-Kutta against closed-form universes (matter only, a = (1 + 1.5 H0 t)^(2/3) with age 2 / (3 H0); dark energy only, a = exp(H0 t) with no age), the starting points' ages, ΩΛ moving the age as the paper says, a turning point near a = 1.25 for too much matter, a past that never reaches a = 0, steps of 0.01 and smaller agreeing and the two biggest off, the shape of space and the no-dark-energy comparison, reading a between points, typed numbers (point or comma, bad ones named), English and Spanish strings (every string has Spanish with the same placeholders, mil millones, no dashes, Style Kit terms), the page wired like the other tools, and no clock, randomness or storage in the model.
- `npx playwright test tests/e2e/cosmology-model.spec.js`: the page on first load (lead sentence, graph label, table, notes), the starting points and typed numbers (errors named, the last good run kept), the comparison, the time slider, the step size check, a Big Crunch and a universe with no Big Bang, Spanish with `?lang=es` (also switched in place without losing the numbers), embed mode, privacy (local files only, nothing stored, the address never changes), layout from 320 px, and axe-core at laptop and phone sizes.
- Shared checks that cover it: `tests/unit/static.test.js` (house rules, one CSP, only the expected outside links), `tests/e2e/about.spec.js`, `tests/e2e/seo.spec.js`, `tests/e2e/activity-headers.spec.js`, `tests/unit/locales.test.js`, `tests/unit/offline.test.js` and the landing page tests.

Not automated: real screen readers, Safari and Firefox, school Chromebooks, and the zornscience.org pages that embed it.
