# Mission Planner: testing

Version: 1.0.0

Run from the repository root: `node --test tests/unit/mission-planner.test.js` and `npx playwright test tests/e2e/mission-planner.spec.js`.

## Unit tests (tests/unit/mission-planner.test.js)

- Values on NASA's fact sheets: escape speeds of Earth, the Moon and Mars, g, the Moon's speed and period, and the years of Earth and Mars. Low Earth orbit at 7.73 km/s and 90.4 minutes.
- Energy and angular momentum along whole flights around Earth, and Jacobi's constant along whole Moon flights.
- Orbit: which burns fall, orbit, make a circle and escape, with one orbit worked out by hand.
- Moon: aiming at the Moon misses, leading it works in about three days, the free return ends at the top of the air after about nine days, and the brake sorts into let go, caught and crash. The speed after the burn is close to Apollo 11's.
- Mars: calendar dates, Earth's closest and farthest points, the oppositions of 2027 and 2029, the Kepler orbit against a step by step integration, two windows between 2027 and 2031 about 26 months apart, and the real window of July 2020.
- Every goal can be earned with values on the sliders.
- Every string has Mexican Spanish with the same placeholders and numbers, and nothing is left over. No en or em dashes. No text that says there is no gravity in orbit.
- Page wiring: one version, `connect-src 'none'`, the landing page, the SEO list and About this activity.

## Browser tests (tests/e2e/mission-planner.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All three missions and all nine patches in English and in Spanish, with misses first, the hint, the brake, coasting, the flight log and the clipboard.
- With motion on: the flight plays, the numbers change, and Skip to the result ends it. With reduced motion the result comes at once.
- The keyboard alone, and focus after a flight.
- The language switches in place and keeps the flights and patches.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px and on a phone on its side, in both languages: no sideways scrolling and 44 px targets. After a flight the report is in sight.

## Latest results

December 30, 2026: all unit tests pass (Node 22). All three missions were played by hand in Chrome at 1366 x 768 and in 390 x 760 and 360 x 640 frames, in English and Spanish. The browser tests run on the pull request. Not checked: a real phone, a real Chromebook and a screen reader.
