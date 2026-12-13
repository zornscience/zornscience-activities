# Ion Ratio Lab: testing

Version: 1.0.0

Run from the repository root: `node --test tests/unit/ion-ratio-lab.test.js tests/unit/ion-ratio-labcheck.test.js` and `npx playwright test tests/e2e/ion-ratio-lab.spec.js tests/e2e/ion-ratio-labcheck.spec.js`.

## Unit tests (tests/unit/ion-ratio-lab.test.js)

- Ions, formulas and charge checks match the lesson (Na⁺, Mg²⁺, Al³⁺, Cl⁻, O²⁻, N³⁻; NaCl, MgCl₂, K₂S, Mg₃N₂, CaO, AlCl₃, Li₃N, Al₂O₃ and more, written out here, not taken from the model). Every pair's ratio adds to zero and is the smallest one; every metal's charge is its valence electrons and every nonmetal's is what it needs for an octet.
- The electron bench: a move from an empty metal atom or into a full nonmetal atom is refused; a bench stuck with electrons or open spots says which atom to add; 3 Mg and 2 N balance with 6 electrons; 2 Na and 2 Cl balance but are not the smallest ratio.
- Every formula question has four different choices, one right, and no wrong choice that is also neutral and reduced; the mistakes are named (swap, one of each, unreduced, double).
- 4,000 seeds: six different compounds, one of each ratio shape, no metal more than twice, no Part 1 or Part 2 pair.
- The worksheet run (seed 1234), run 2026 and the Parts 1 and 2 formulas match the answer key (`teacher-keys/ion-ratio-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t(), tc() or w() in `lab.js`, every static string in the page and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas, no capitalized placeholders.
- Style Kit and lesson terms appear in the Spanish (relación, not proporción, for ratio; ion without an accent), and the new terms are in `SPANISH_TERMS.md`.
- Page wiring: one version on every `?v=`, the Lab check after the lab, the three lessons in About this activity, the back link, no typed answers, the landing page card, the SEO entry and the IRLC registry entry.

## Unit tests (tests/unit/ion-ratio-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234; its formulas come from the model and agree with the right answers, the charge checks in the feedback and the answer key.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish.
- The IRLC registry entry (id 48, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `IRLC-0378-SG02-2M01-0G0B-2` is pinned, and IRLC is a new prefix that no other code (MRLC included) starts with or is started by.
- The lab hands the check its model and a setup that only opens a part and pair; the adapter writes no formula, seed or random number.

## Browser tests (tests/e2e/ion-ratio-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts start to finish in English and in Spanish on seed 1234, with mistakes: a second electron into a full chlorine atom, magnesium running out of electrons, swapped subscripts, calcium oxide with two of each, lithium nitride with an empty notch, a swapped formula in the round and a wrong reasoning blank; the counts, the charge check, the cutouts title, the round, the score and Copy my data (with the clipboard).
- The atoms are named in words (left to give, still needs, giving now, gave all, an octet), the giver moves on when it runs out, and formulas and charges use true subscripts and superscripts.
- New run asks first once there is Part 3 work; the language switches in place and keeps the run and the electrons; the back link follows the language.
- Links: back to the lesson, a safe `?from=`, and an unsafe one ignored.
- Layout and axe at 360, 390 and 1366 px in both languages, at all four parts: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/ion-ratio-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab opens the right part and pair, keeps focus and keeps the work, question 2 is wrong first, and the code decodes to 4 of 5 with question 2 not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the check in place and keeps its answers and the lab's work. Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results (December 3, 2026)

- Unit: the 15 new tests pass.
- Browser: the 20 new tests pass in Chromium.
