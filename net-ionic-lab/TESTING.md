# Verification

Version: 1.2.5

## Forced colors

Run `npx playwright test tests/e2e/glassware-forced-colors.spec.js -g net-ionic-lab`. Check both light and dark palettes in English and Spanish at 360 and 1366 px, before and after running the activity. In forced colors the beaker outline, graduations and labels use system colors. The original observation names the result only after mixing. Check the 20 mL mark against the surface as the solid settles.

## Lab check (1.2.0)

- `node --test tests/unit/net-ionic-labcheck.test.js`: every choice in the five questions resolved from `model.js`, the right answers equal to `model.js` equation() for questions 1 to 4 and question 5's explanation holding explanation(7), four different values and labels per question, feedback for each wrong choice, no unfilled {slot} and no comma decimal in English or Spanish, every Lab check string in Spanish with the same slots, the `NLC` registry entry (id 24) and all 32 first-try patterns through the teacher checker, the `zsa-ni:request-lab` hook, the model moved out of `lab.js` unchanged, and the page wiring.
- `npx playwright test tests/e2e/net-ionic-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish by running the lab (Set up the lab, Mix reagents, Mixed, Reveal the chemistry), with a valid completion code; Show me, Start over and the teacher checker; the setup cancelling a mix in progress; the lab without `?check=1` (a closed Lab check, all ten mixtures still showing their observation and equation); one `#zsa-ni-check`; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and Spanish strings missing from `data.js`.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- `npm run test:unit`: syntax, house rules, the one shared CSP, no en or em dashes, and matching version numbers.
- Chromium checks of all ten mixtures, resets, the settling states, dialogs and mobile overflow (see README).

## Spanish verification

`tests/e2e/i18n.spec.js` opens the lab with `?lang=es`, checks text and accessible attributes for leftover English, and walks the starting state, mixing, the zinc trial, settling of a precipitate, the revealed chemistry, a mixture with no reaction, the instructions dialog and the share panel. English page text, SVG markup and accessible labels were compared with version 1.0.6 through the same states and are identical, apart from the new language toggle in the header. The Spanish layout was checked at 320 px, 390 px and 1366 px without sideways scrolling.
