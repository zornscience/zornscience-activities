# Uncertainty Calculator checks

Version: 1.0.0

Run `node --test tests/unit/uncertainty-calculator.test.js` and `npx playwright test tests/e2e/uncertainty-calculator.spec.js`.

Unit tests: six worked lab examples with the hand calculation beside each; ten formulas against partial derivatives worked out by hand; the adding rule against every corner of the ranges; the square rule against 200,000 simulated labs with a separate random number generator; zero, missing and negative uncertainty; a measured zero; a bottom that could be zero; a measurement used twice; very large and very small numbers; mixed units; rounding; typed numbers; order of operations; text that tries to run code; every lab's challenge solved with the listed tools; and Spanish for every text.

Browser tests: every lab and its link, typing, the round handles by mouse and keyboard, Find my ±, both rules, the 300 labs, build your own, errors, copying, switching to Spanish with the readings kept, embedding, high contrast, reduced motion, and layout, target size and axe at 320, 360, 390, 768 and 1366 px in both languages.

`tests/e2e/labs-a11y.spec.js` also covers this tool: the Tab order, names, a visible focus mark at every stop and the slider keys.

By hand: drag a handle with a finger on a phone, listen to one lab with a screen reader, and print the page.
