# Validation

Version: 1.0.0

Run `npm ci`, `npm run test:unit` and the browser specs below. There is no build step. After any change to the About or SEO registration, run `node tools/build-about.js` and `node tools/build-seo.js`; both `--check` modes must pass.

## Unit: tests/unit/pedigree-lab.test.js

The model is loaded directly in Node. The test file has its own reference: genotype lists, its own Punnett cross, and a plain Cartesian enumeration of every genotype assignment (no pruning), checked family by family. It runs 450 cases (150 seeds at each level).

- Every case passes `model.check`. Size 8 to 14, three generations, names in Roman numeral order with no overlapping symbols, width within the level's limit, and every member at least 48 px wide on a 360 px phone.
- Levels 1 and 2 have only the autosomal patterns, about half each; level 3 has all three, about half X-linked.
- Seeds: the same seed and level repeat exactly; negative and string seeds normalize; bad seeds throw; the model has no `Math.random`, clock or `crypto`.
- True genotypes are Mendelian, the trait appears, and nobody who married in is a carrier.
- Exactly one pattern fits each tree (the enumeration finds assignments for the true pattern and none for the others).
- Without the rare allele rule, every X-linked case also fits autosomal recessive. This shows why the rule is needed.
- The solver's genotype sets equal the enumeration's. Each step 2 answer is the single genotype that fits, or Cannot tell when more than one fits, and always includes the true genotype.
- Step 2 has 4 to 6 targets, at least two settled by a relative, at most one Cannot tell; the hint highlights a target's parents or its own children.
- Each clue is real: its family of three cannot happen under that pattern on its own. At least two clue people per case, the level minimums, and at level 3 a wrong pattern with exactly one clue.
- Probability for every autosomal and X-linked cross against the reference, plus named values (Aa × Aa 25%, Aa × aa 50%, AD Aa × Aa 75%, X<sup>A</sup>Y × X<sup>A</sup>X<sup>a</sup> son 50% and daughter 0%, and others).
- Every prediction uses settled genotypes (a new partner follows the rule), its chance equals the cross, and across cases every answer from 0 to 100% and both X-linked kinds (son only, son and daughter) appear.
- Step 1 judging (solved, uncovered patterns, extra pins, the hint's clue), step 2 judging (each wrong choice gets its reason) and the CER judge (true facts only, the right pattern, and exactly the reasons in an independent table).
- Text: every English string that `lab.js` and `index.html` use has Mexican Spanish with the same placeholders; no dashes, usted, vosotros or decimal commas; the Style Kit glossary terms appear; no real genetic conditions are named. The page loads the shared files, publishes Spanish (locales, SEO), links the Pedigrees lesson and has no completion code or lab check.

### The tests fail without the logic

Each change below was made to `model.js` on its own, the unit file was run, and the file was restored.

| Change | Result |
| --- | --- |
| M1. Remove the rare allele rule from the solver | The file fails to start: no valid level 3 case exists ("No valid case for seed 3 level 3"), because autosomal recessive then fits every X-linked tree. |
| M2. The solver ignores the parents | The file fails to start ("No valid case for seed 1 level 1"). |
| M3. The X-linked chance ignores the child's sex | 2 fail: probability math, prediction chances. |
| M4. The generator keeps trees where a second pattern fits and skips the clue rules | 3 fail: exactly one pattern fits, clues are real, step 1 judging. |
| M5. The CER judge accepts any reason | 1 fails: the independent reason table. |
| M6. Cannot tell is never an answer | 2 fail: solver sets and step 2 answers, step 2 targets. |

M4 at first removed only the "also fits" check, and every test still passed, because the clue rule on its own already rejects those trees. M5 also passed at first; that led to the independent reason table test. Both are now covered.

## Browser: tests/e2e/pedigree-lab.spec.js

Every test fails on console errors or warnings, page errors, CSP violations, and any text the page asks `zsa-i18n.js` to translate that has no Spanish. Cases come from the model, so each test knows the answers.

1. A whole case at levels 1 (AR), 2 (AD) and 3 (XR), in English and in Spanish (6 tests): Check with no pins, pins, a wrong pattern twice (hint, helper, highlighted family), Cross out and undo, the right pattern; a member not on the list; a wrong genotype, the clue hint and its highlights, every target solved; a wrong chance then the right one and the Punnett reveal; a CER that rules out its own pattern, then two correct pairs; Copy my data equals the table and holds the seed, targets, pins, pattern, claim and the case link, with no dashes.
2. The language switches in place: progress, genotype labels and names, the back link, the key, the About section and the address (`lang`, `seed`) follow.
3. Keyboard only, from Tab into the tree, arrow keys and Enter or Space to pin, radio groups with arrows, through every step to Copy my data, Change level and a new level 2 case.
4. Copy fallback without the Clipboard API (the table is selected), and Try another case starts a new seed.
5. Locked steps, the predict step revealing the answer after two misses, and going back keeps the work.
6. At 360x640, 390x844 and 1366x768 in English and Spanish on every step (with the carriers shown and the family list open): no sideways scrolling, every tree member at least 48 px wide and every control at least 48 px tall (the shared header's 44 px buttons are covered by the header tests), and axe-core (WCAG 2.0, 2.1, 2.2 A and AA, best practices) with no violations.
7. Reduced motion turns off the tree reveal; normal motion runs it.
8. Back link, `?from=` accepted only for zornscience.org, the clean share link in both languages, only local requests, and `?embed=1`.
9. Every member's Spanish name (sex, affected, parents with "e" before a generation I label), the family list, and no English left in the Spanish page.

## Shared specs that cover this lab

`labs-a11y.spec.js` finds it through `lab.js` (axe at two sizes, Tab walk with visible focus on every stop, custom controls, drawings, live region, Instructions dialog; English and Spanish). `i18n.spec.js` (landing page card in Spanish, 82 cards, 75 with Spanish), `about.spec.js`, `seo.spec.js`, `activity-headers.spec.js`, `static.test.js`, `locales.test.js`, `focus-css.test.js` and `biology-back-links.test.js` also run on it.

## Results for 1.0.0 (November 29, 2026)

```
npm run test:unit                                   826 passed, 0 failed (21 in pedigree-lab.test.js)
pedigree-lab.spec.js                                 14 passed, 0 failed
pedigree-lab, labs-a11y, i18n landing, about,
  seo and activity-headers specs (filtered)         193 passed, 0 failed
whole browser suite, 8 workers                    1,660 passed, 10 failed
  the 10 (Ion Charge Trainer, Lewis builder, Mitosis frame rate, Molar Mass Trap,
  Periodic Trends, Yeast copy fallback) are timing tests in other activities;
  run again with 2 workers                           12 passed, 0 failed
node tools/build-about.js --check                   up to date
node tools/build-seo.js --check                     up to date
```

The browser runs used the session's preinstalled Chromium through `ZSA_CHROMIUM_PATH` (Playwright 1.56.1 could not find its own browser build there). The committed configuration is unchanged. CI runs the same specs with its own Chromium.

## Not automated

Real screen readers (ChromeVox, NVDA, VoiceOver), Chromebook touchpads and touch screens, Firefox and Safari, and the live site. A bilingual educator has not reviewed the Spanish; several new terms were checked only through search results (see SPANISH_TERMS.md).
