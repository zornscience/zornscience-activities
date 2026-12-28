# Verification
Version: 1.2.3

## Forced colors

Run `npx playwright test tests/e2e/scales-forced-colors.spec.js -g gas-laws`. Check both light and dark palettes in English and Spanish at 360 and 1366 px, before and after running the activity. The temperature and volume captions use system colors and repaint on palette changes even when paused. The graph uses the same palette.

`tests/unit/gas-laws.test.js` verifies all four laws, both control directions, 16,000 legal settings, fixed variables, range limits, invalid inputs, particle count, temperature-dependent motion and wall collisions. It loads `model.js` first, the PV = nRT model the lab and the Lab check share.

`tests/unit/gas-laws-labcheck.test.js` checks the Lab check: every number resolved from the model and checked against PV = nRT worked by hand, the question data in English and Mexican Spanish, the GALC registry entry (id 34) and all 32 first-try patterns through the teacher checker, and the lab's `zsa-gs:request-lab` hook. `tests/e2e/gas-laws-labcheck.spec.js` answers the whole Lab check in the browser in English and Spanish by typing in the lab's own number boxes, checks the readouts after each setup are the same every time (with motion paused and running), the EN / ES toggle, the lab without `?check=1`, and layout and axe at 360 and 1366 px.

`tests/unit/i18n.test.js` verifies language selection, URL propagation and interpolation. `tests/e2e/i18n.spec.js` opens Spanish directly, checks interface text and accessible labels, changes laws and pauses, then switches to English and verifies the law and pause state survive.

Static checks require external local assets with matching versions, standard CSP, strict IIFEs, no storage or network calls, and no prohibited dashes. Real screen readers and school devices have not been tested for this version.
