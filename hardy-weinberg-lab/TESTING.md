# Hardy-Weinberg Lab: testing

Version: 1.0.4

## Focus through results

Run `npx playwright test tests/e2e/result-focus.spec.js -g hardy-weinberg-lab`. In English and Spanish, start each action with Enter. Verify the result announcement, the focused button and the following Tab stop with motion on and reduced. Tab away while the first action runs and check that the result does not pull focus back.

Run from the repository root: `node --test tests/unit/hardy-weinberg-lab.test.js tests/unit/hardy-weinberg-labcheck.test.js` and `npx playwright test tests/e2e/hardy-weinberg-lab.spec.js tests/e2e/hardy-weinberg-labcheck.spec.js`. Where Playwright's own Chromium download is blocked, set `ZSA_CHROMIUM_PATH` to an installed Chromium or Chrome.

## Unit tests (tests/unit/hardy-weinberg-lab.test.js)

- The meadow: each patch is 400 plants, p is (2RR + RW) ÷ 800, patches sit near Meadow X's p, and each step's four choices differ.
- The garden: generation 0 is the founders with no pink plants, and every later generation of 1000 seedlings fits p², 2pq and q² for the parents' p (χ² at most 4). The steps are worked by hand for 30 founders, and 2pq for every founder mix.
- The simulator: drift ranks 10 > 50 > 500 by spread on every seed, a population of 10 always loses an allele, p is a whole number of alleles over 2N, and a lost allele stays lost. No condition keeps p and the pink share at 0.500; selection follows p' = (p² + pq) ÷ (1 − 0.5q²) and rises every generation; gene flow follows p' = 0.9p + 0.1; self-pollination keeps p and follows H' = 0.25 + H ÷ 4 to 1/3.
- The fields: Field A has 1 ≤ χ² ≤ 4, Field B has χ² ≥ 9 with fewer pink plants than expected, Field C is its run's kind, χ² is worked out in the test, and the expected counts, χ² and df each have four different choices.
- Fairness over thousands of seeds: Meadow X's p, the packet's p and Field C's kind come up about equally often, and the Lab check never uses the north patch or 30 founders.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/hardy-weinberg-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary, lesson and new terms appear in the Spanish and in `SPANISH_TERMS.md`, and the rejected alternatives (reservorio génico, pool génico, chi-cuadrado, ji cuadrada, autofecundación, plantones, deriva genética) do not.
- House rules and page wiring: no dashes and no Object.hasOwn in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, AP only as AP®, the back link to 7.5, and the lab is on the landing page, in the SEO list, in the About list and in the code registry.

## Unit tests (tests/unit/hardy-weinberg-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and run 2026's Field C is the inbred kind that question 5 needs.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- Over thousands of seeds every question has four different labels.
- The HWLC registry entry (id 65) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and HWLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/hardy-weinberg-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All five parts in English and in Spanish on seed 1234, with mistakes: p divided by 400, pq for the pink plants, 0 pink seedlings, the wrong drift size, p falling under beetles, the pink share rising under selfing, equal thirds for the expected counts, χ² without the square, df = 3, rejecting Field A, failing to reject Field B, a wrong reasoning blank, then Copy my data with the clipboard.
- With motion on: the quadrat count, a garden generation, a simulation and a field count run to the end, the readouts and the drawing's title report the model's counts, and slow motion.
- A new run asks first once there is work, and the language switches in place keeping the counts and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages, every part with its questions showing: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/hardy-weinberg-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, Set up the lab chooses the question's patch, founders or field, the lab's counts agree, questions 1 and 4 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 21, 2026: see the pull request for the run.
