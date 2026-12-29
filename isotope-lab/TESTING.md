# Validation

Version: 1.1.3

At 360 x 640 press Enter on New sample. The focused atom must be on screen.

At 320 x 640 inspect every mass and unit, including the third bin. The full text must be inside its button.

Run `npm ci`, `npm run test:unit` and the browser specs below. There is no build step. After any change to the About or SEO registration, run `node tools/build-about.js` and `node tools/build-seo.js`; both `--check` modes must pass.

## Keyboard focus on short screens

Run `npx playwright test tests/e2e/chem-short-focus.spec.js` in Chromium.
At 320 x 192 and 844 x 390 in English and Spanish, use Tab and Shift+Tab.
Each focused control must fit in the viewport and be unobstructed at its center and near all four edges.
Check all three bin buttons, the first tray atom and Look inside. Start a new sample and check that its first atom is visible. Weigh an atom, tab back to a bin, and sort it. The next atom must be visible.

## Unit: tests/unit/isotope-lab.test.js

The model is loaded directly in Node. Expected values come from the atoms themselves (adding each atom's mass), not from the model's own averaging functions.

- 3,000 seeds: three isotopes with mass numbers rising by 1 or 2, exact masses with 3 decimal places just below the mass number, natural abundances that add up to exactly 100.00% (each at least 7%), a sample of 90 to 115 atoms (never 100), counts that add up to the sample size with every isotope at least 4 times, percents that add up to 100%, the sample average equal to the total mass ÷ the number of atoms, the periodic table value equal to the natural weighted average rounded to 2 decimal places, and both averages between the lightest and heaviest isotope and closest to the most abundant one.
- The math a careful student does (percents to 2 decimal places, decimals, products to 4 decimal places, the sum to 2) over all 3,000 seeds: every step is accepted by the checks, the sum check says "Right." with no rounding note, the largest product is at least 10 (so the answer keeps 2 decimal places), the final answer is within the 0.03 amu tolerance of the true value, and the worst rounding difference is under 0.02 amu.
- Seeds repeat exactly; negative and string seeds normalize; bad seeds throw; the model has no `Math.random`, clock, `crypto`, storage or network calls. All six elements and more than 20 sample sizes appear.
- None of the six made-up symbols is one of the 118 real element symbols.
- Bigger samples repeat for a seed, and over 300 seeds the 10,000 atom average is on average more than 4 times closer to the periodic table value than the student's sample.
- Reading typed numbers (a percent sign, "amu", a decimal comma, a leading point) and rejecting text, negatives and exponents.
- Every hint is reached by its mistake: percents (empty, decimal, the count, divided the wrong way, another isotope's percent, rounding, cutting off instead of rounding, close, wrong), decimals (still a percent, the decimal point moved the wrong number of places, rounding, wrong), products (the percent, the mass number, the count, too few significant figures, wrong), the sum (right, too many or too few decimal places, rounding, the simple average, 100 times too big, outside the masses, wrong) and counts (empty, close, far, a count that matches a bin with a wrong atom in it, and the total).
- Text: every English string that `lab.js` and `index.html` use has Mexican Spanish with the same placeholders, and every Spanish entry is used; no dashes, usted, vosotros or decimal commas; the Style Kit and lesson terms appear and the unit stays amu. No dashes in any of the lab's files. The page loads the shared files with the right version, publishes Spanish (hreflang), links the Average Atomic Mass lesson, appears on the landing page and in the SEO registry, and has no completion code.

## Browser: tests/e2e/isotope-lab.spec.js

Every test fails on console errors or warnings, page errors, CSP violations, and any text the page asks `zsa-i18n.js` to translate that has no Spanish. The sample comes from the model (seed 1234), so each test knows the answers.

1. The whole lab in English and in Spanish (2 tests): a bin with nothing on the balance; 30 atoms weighed and sorted by reading the balance, with an undo and one deliberate mistake; Check my sorting finds it, Look inside marks it "!", it is weighed again and moved; the locked Count step says to finish step 1; Sort the rest for me. Counts: an empty check, a wrong count and total with their hints, focus on the first wrong box, Enter to check. Percents: a decimal, the count and another isotope's percent, then 100.01% with its rounding note. Average: still a percent, the mass number, the percent instead of the decimal and the simple average, the setup line filling in, a sum with 1 decimal place, then 83.77 amu. Compare: the true value, the periodic table value, the number line and both robot samples. Reflect: a sample answer only after writing, all four sample answers. Copy my data equals the table and holds the seed, the work, the answers and the sample link.
2. Keyboard only: one tab stop in the tray, arrow keys by position, Home, Enter to weigh with focus moving to the next atom, number keys to sort.
3. Drag an atom to the balance and then to a bin; dragging straight from the tray to a bin weighs it first.
4. The language switches in place: the sample, the work, the back link, the About section and the title follow, and the address keeps the seed.
5. New sample asks first once there is work (and Keep this sample keeps it); a fresh visit gets its own seed; the copy fallback selects the table without the Clipboard API, and the data says the lab sorted part of the tray.
6. At 360x640, 390x844 and 1366x768 in English and Spanish, on every step (with a bin open, hints showing, the unfixed wrong atom sending the student back from the count step, both robot samples and all sample answers): no sideways scrolling, every control at least 44 px, and axe-core (WCAG 2.0, 2.1, 2.2 A and AA, best practices) with no violations (6 tests).
7. Reduced motion reads the balance at once; normal motion settles.
8. Back link, `?from=` accepted only for zornscience.org, the clean share link, only local requests, and `?embed=1`.

## Unit: tests/unit/isotope-labcheck.test.js

- The Lab check sample is seed 2026 (vexium, 98 atoms), not the worksheet's 1234.
- Every choice label for the five questions is the value in the brief, resolved by `labcheck.js` from the model.
- The right answers agree with the sample's atoms counted in the test (not with the model's own sums): the most and least common counts, the rare isotope's percent, the average, and atom 1 being the middle isotope. A careful student's rounded work gives the same 65.53 amu and the lab's own checks accept it, and the lab's checks call the distractors a simple average and an answer 100 times too big. The robot's 10,000 atom sample is closer to the periodic table value than the sample.
- Each question has four choices, one right, four different values and labels, feedback for each wrong choice and no unfilled slot, in English and Spanish; the Spanish element name is used.
- The ISLC entry is id 41 with the question ids and titles as its stats, its payload is 15 characters, and all 32 first-try patterns with every Show me count round-trip through the checker. The browser run's code is pinned.
- ISLC is a new prefix: not used, not reserved by a brief, not the start of another prefix and not started by one. Older codes read the same.
- `lab.js` answers `zsa-iso:request-lab` with its model, the setup and the Lab check seed; the setup only changes the step; `labcheck.js` writes no answer, seed or random number and does nothing without `?check=1`.

`tests/unit/codes.test.js` also covers the extended ids (32 to 1055): the layout, every one-character change and neighbor swap, unknown ids, out-of-range ids, and that ids under 32 keep their layout. `isotope-lab.test.js` checks that every Lab check string has Spanish and that the page loads the Lab check scripts after the lab.

## Browser: tests/e2e/isotope-labcheck.spec.js

Same rules as the lab's spec (console errors and warnings, page errors, CSP, missing Spanish).

1. The whole Lab check answered while doing the lab, in English and in Spanish (2 tests): `?check=1&seed=1234` opens seed 2026; atom 1 on the balance and one wrong try; Set up before step 1 is done says to finish step 1; 30 sorted by hand and the rest by the lab; the bin's dots counted; counts, percents and the average checked by the lab's own steps; the robot's 10,000 atoms; the score and a valid ISLC code with the right per-question results.
2. Show me after two wrong tries, Start over, a full run, and the code pasted into the teacher checker.
3. The language switch rebuilds the Lab check in Spanish, keeps the seed, `?check=1` and the lab's work.
4. Without `?check=1` there is no Lab check and the student's seed is kept.
5. At 360x640 and 1366x768 in English and Spanish, with feedback showing: no sideways scrolling, Lab check targets at least 44 px, and axe with no violations (4 tests).

## Shared specs that cover this lab

`labs-a11y.spec.js` finds it through `lab.js` (axe at two sizes, Tab walk with visible focus on every stop, custom controls, drawings, live region, Instructions dialog; English and Spanish). `i18n.spec.js` (the landing page card in Spanish: 84 cards, 81 with Spanish), `about.spec.js`, `seo.spec.js`, `activity-headers.spec.js`, `static.test.js`, `locales.test.js`, `labkit.test.js` and `focus-css.test.js` also run on it.

## Results for 1.1.0 (November 29, 2026)

```
npm run test:unit                                   875 passed, 0 failed (7 in isotope-labcheck.test.js, 13 in codes.test.js)
isotope-labcheck.spec.js                              9 passed, 0 failed
isotope-lab, codes, labcheck, standing-waves-labcheck,
  lewis-codes, i18n, activity-headers, about and seo
  specs (whole files)                               270 passed, 0 failed
labs-a11y.spec.js                                   282 passed, 0 failed
node tools/build-about.js --check                   up to date
node tools/build-seo.js --check                     up to date
```

## Results for 1.0.0 (November 29, 2026)

```
npm run test:unit                                   863 passed, 0 failed (10 in isotope-lab.test.js)
isotope-lab.spec.js                                  14 passed, 0 failed
labs-a11y, about, seo, activity-headers and
  i18n specs (whole files)                          493 passed, 0 failed
node tools/build-about.js --check                   up to date
node tools/build-seo.js --check                     up to date
```

The browser runs used the session's preinstalled Chromium through `ZSA_CHROMIUM_PATH` (Playwright 1.56.1 could not find its own browser build there). The committed configuration is unchanged. CI runs the same specs with its own Chromium.

## Not automated

Real screen readers (ChromeVox, NVDA, VoiceOver), Chromebook touchpads and touch screens, Firefox and Safari, and the live site. A bilingual educator has not reviewed the Spanish; several new terms were checked only through search results (see SPANISH_TERMS.md).
