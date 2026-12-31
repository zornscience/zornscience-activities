# Equilibrium Constant Lab testing

Version: 1.2.7

Run `npx playwright test tests/e2e/phone-instruments.spec.js -g equilibrium-k-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Run the default mixture by touch and by keyboard. Check both instruments, the balance verdict, and all particle counts, including the one above the drag hint.

## Lab check (1.2.0)

- `node --test tests/unit/equilibrium-k-labcheck.test.js`: every choice in the five questions resolved from `chem.js` (the readouts in the brief and on the live lab: Q = 0.0125, Q = 0.0156, [HI] = 0.311 M, K = 0.0274 and [B] = 0.00990 M), the right answers checked against mass action worked here, four different values and labels per question, feedback for each wrong choice, no unfilled {slot} and no comma decimal in English or Spanish, the `EKLC` registry entry (id 30) and all 32 first-try patterns through the teacher checker, the `zsa-ek:request-lab` hook, and the page wiring.
- `npx playwright test tests/e2e/equilibrium-k-labcheck.spec.js`: the whole Lab check answered in the browser in English and Spanish with the lab's own controls (the readout after Set up the lab, Add 0.050 M on Cl₂, Run to time 80, Heat +25 K, the Equilibrium line), with a valid completion code; Show me, Start over and the teacher checker; a setup after a run leaving no old rows or Q; the lab's own Check row, Check answer, Check target and K and Check x buttons still working; the lab without `?check=1`; one `#zsa-ek-check`; and no sideways scroll, 44 px targets and axe at 360 and 1366 px in both languages. Every test fails on console errors, page errors, CSP violations and missing Spanish.

## Automated checks

Run from the repository root:

```sh
node tests/unit/equilibrium-k-lab.test.js
node --test tests/unit/equilibrium-k-labcheck.test.js
npx playwright test tests/e2e/equilibrium-k-lab.spec.js tests/e2e/equilibrium-k-labcheck.spec.js
npm run test:unit
npm run test:browser
```

The new unit file contains fifteen tests covering all requested lesson values, exact extent bounds, nonnegative compositions, stoichiometric conservation, equal equilibrium rates, omitted solids, temperature direction, strict 5% acceptance, reaction cancellation, common-ion source counts and Ksp mass action. The CaF₂ common-ion rounding difference is explicitly documented in README.md and tested against the exact root.

Ten browser tests cover the five modes, URL initialization and fallback, safe return links, language restart, shared dialogs and focus return, embed chrome, symbolic and numeric guided rows, requested hints, molarity warnings, K-rule cancellation, common-ion comparisons, clipboard fallback and CSV. Both languages run offline after assets load. Every mode has axe-core WCAG 2 A/AA and 2.1 AA checks, a page-width check at 1366 px and 360 px, and keyboard tab checks. Screenshots are regenerated under `equilibrium-k-lab/screenshots/`.

This environment has system Chromium at `/usr/bin/chromium` rather than Playwright's downloaded browser. Browser verification uses a temporary configuration derived from `playwright.config.js`, with only `launchOptions.executablePath` and `--no-sandbox` added. The temporary configuration stays outside the repository. The repository's configuration and shared files are unchanged.

Initial delivery verification (1.0.0):

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.
- `npm run test:unit`: 247 passed, 0 failed, including the existing WordPress tests with a temporary PHP CLI plus PDO/SQLite, ctype and iconv under `/tmp`.
- New chemistry file: 10 tests passed, covering every supplied lesson value.
- New e2e spec: 7 passed on the final code.
- Repository static checks: 6 passed, covering strict IIFEs, CSP, local resources, forbidden APIs, versions and absence of en/em dash characters.
- Full browser run: 524 passed and 10 failed out of 534. The two new-lab accessibility failures were corrected and pass in the final spec. Seven existing failures passed on serial retry. The unchanged gas-lab FPS check remains below its strict threshold: 29.5 FPS on retry versus >30 FPS under 4x CPU throttling.
- Reduced-motion probe: media query true, with all 81 data rows present immediately after Run.
- `git diff --check`: passed. No shared files or repository configuration changed.

See [REPORT.md](REPORT.md) for the complete delivery report, failure details, file list, numerical differences and terminology.

## Style Kit follow-up verification (1.0.1)

Reviewed the supplied Style Kit v1.8, sections 1, 4, 5, 6 and 7. Corrected Spanish rate terminology and noun-phrase headings. Localized validated lesson return URLs, the from parameter, course-specific fallbacks and the home link. Added three glossary entries and refreshed every screenshot.

- Chemistry unit file: 10 passed.
- Repository static checks: 6 passed.
- Activity browser spec: 7 passed, including English/Spanish accessibility checks at desktop and 360 px.
- Browser coverage now asserts velocidad de reacción, the noun-phrase Explore K heading, Spanish source URLs, no duplicate /es prefix, preserved lesson queries/fragments, English switching, course-specific fallbacks and continued rejection of lookalike hostnames.
- `git diff --check`: passed.
- Shared files and repository configuration are unchanged. Full-suite results above are from the initial delivery; the focused checks cover this follow-up.

## Lab bench verification (1.1.0)

Four browser tests in `tests/e2e/equilibrium-k-lab.spec.js` cover the bench:

- The vessel's counts follow the run: H₂, I₂ and HI start at 20, 20 and 0 particles at 0.01 M each and end at 4, 4 and 31 (0.0444 M and 0.311 M), with 39 particles drawn. The balance starts tipped right at its 16 degree limit (Q = 0) and ends level with "Q = K: at equilibrium." CaCO₃ shows its excess solids and counts only CO₂. A tiny amount of B at K = 10⁻⁴ reads "fewer than 1 particle".
- In Q vs K the beam stays level until Reveal, then tips left for Q > K. The bench is only in Explore K and Q vs K.
- With motion: nothing moves before Run, particles move during the run, the final counts equal the last Data table row divided by the particle size, and Pause motion stops the movement (aria-pressed) and Play motion starts it again.
- Mexican Spanish text and text alternatives, with no English left on the bench.

These tests set reduced motion with `page.emulateMedia`. The `test.use({reducedMotion})` line at the top of the spec is not a Playwright test option, so it has no effect; the older tests do not depend on it and it is left as it was.

`tests/e2e/labs-a11y.spec.js` covers the bench with the rest of the lab: axe-core in English and Spanish at 1366x900 and 390x664, the Pause motion button in the Tab order with a name and a visible focus ring, and text alternatives on both drawings. Screenshots were checked by hand in English and with `?lang=es` at 1280x800 and 390x664, before, during and after a run, with and without reduced motion, for H₂ + I₂, N₂O₄, CaCO₃ and A ⇌ B.

## Manual review

1. Open all README lesson presets. Check AP Kc/Kp and ICE wording, then `course=chem` plain K and the R row.
2. Explore HI from 0.200 M H₂ and I₂. Run to equilibrium and inspect the curves, equal rates and Data table. Compare the final 0.0444 M, 0.0444 M and 0.311 M values.
3. Select A ⇌ B and particles. At K = 4 and total 1.0 M, verify 4 A and 16 B at 0.05 M per particle, the same counts and scale as the vessel. In K magnitude, test both endpoints and confirm tiny products remain at K = 1e-4. For X₂ + Y₂ ⇌ 2XY, inspect the stoichiometric particle counts.
4. In Q vs K, predict before revealing. Add and remove different species, halve and double volume, and run after each stress. After a run, confirm the next stress starts from the displayed mixture. Heat and cool N₂O₄: only K changes instantly. SO₃ states its exothermic direction but has no numeric temperature control.
5. Complete a guided table. Wrong rows stay open; correct rows unlock only the next row. Hints remain hidden until requested. Run both the NO shortcut and failing N₂O₄ shortcut. Confirm 0.32% and 22%, strict less than 5%, and exact answers.
6. Choose a moles problem and deliberately enter moles as molarity. Confirm the warning. Then divide by volume and complete the table. The direct PCl₅ quotient flags 0.00889 if used for K.
7. Reverse K = 0.0600, halve coefficients for K = 250, and combine reaction steps. Verify cancellation and both the target and combined K checks.
8. Compare AgCl and Ag₂CrO₄, and compare pure water with the supplied NaCl, NaI and calcium nitrate common-ion solutions. Test a nonmatching source. The ideal model leaves solubility unchanged for a source with no common ion.
9. Use Tab, Shift+Tab, arrow keys, Home and End throughout. Check visible focus, scrollable-table focus, live readouts and dialog Escape behavior. Try 360 px and a Chromebook viewport.
10. Repeat in Mexican Spanish. Switch language after a run or row entry: the URL settings remain and the activity starts fresh. Check graph alternatives, export headers and chemistry vocabulary.
11. Enable reduced motion. Run should render the endpoint without an animated progression. Disable reduced motion to watch Q relax to K.
12. Inspect browser requests after loading and while manipulating the lab. All runtime assets are local, with no application requests, tracking or persistent browser data.

## Screenshots

| Mode | English | Mexican Spanish |
| --- | --- | --- |
| Explore K | [English](screenshots/explore-en.png) | [Español](screenshots/explore-es.png) |
| Q vs K | [English](screenshots/qk-en.png) | [Español](screenshots/qk-es.png) |
| ICE/RICE | [English](screenshots/ice-en.png) | [Español](screenshots/ice-es.png) |
| K Rules | [English](screenshots/rules-en.png) | [Español](screenshots/rules-es.png) |
| Ksp and Common Ion | [English](screenshots/ksp-en.png) | [Español](screenshots/ksp-es.png) |

## Algebra and display fix verification (1.0.1)

- Chemistry: 15 tests passed, including parser syntax and rejection cases, the complete N₂O₄ RICE example, numeric alternatives, reverse-direction signs, significant-figure formatting, nice ticks, and common-ion shortcut validity.
- Browser: 10 Equilibrium Constant Lab tests and 16 Solutions Lab tests passed. The follow-up Equilibrium run also checks the final numeric/K table at 360 px with axe in both languages.
- Solutions model: 13 tests passed. Repository static checks: 6 passed.
- CSV regression: CaF₂ exports the unrounded 0.000021494266... result while the UI shows 2.1 × 10⁻⁵ M. Serial dilution displays 0.00200 in both mole columns and exports 0.0019999999999999996.
- New screenshots: `ice-mid-problem-en.png`, `ice-mid-problem-es.png`, `ksp-common-ion-en.png`, and `ksp-common-ion-es.png`. The five-mode baseline screenshots were refreshed too.
- The safe parser accepts U+2013 as an input minus sign without publishing that character in activity source or documentation. No em dashes or shared-file changes were introduced.

Manual checks: enter a wrong coefficient that happens to give the correct number at one x, and verify rejection. Complete C/E symbolically and numerically. Check the given-value, square-root, small-x and failed-shortcut solve steps. In Ksp, verify +s/+2s and the symbolic E row, preserve 0.050, test both passing and failing common-ion shortcuts, and inspect CSV precision.

## Pull request parity scope

This fix intentionally changes the Equilibrium Constant Lab interface and the Solutions Lab dilution table. The PR uses the repository's `behavior-change` label, as described in `.github/workflows/test.yml`, to skip a pixel/DOM equality comparison with the old interface. Full unit/browser CI still runs; the dedicated regressions above verify the requested new behavior.
