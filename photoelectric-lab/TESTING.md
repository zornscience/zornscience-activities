# Photoelectric Effect Lab: testing

Version: 1.1.0

Run from the repository root: `node --test tests/unit/photoelectric-lab.test.js tests/unit/photoelectric-labcheck.test.js` and `npx playwright test tests/e2e/photoelectric-lab.spec.js tests/e2e/photoelectric-labcheck.spec.js`.

## Bench drawing (tests/e2e/photoelectric-bench.spec.js)

- At 320, 360, 390, 844 and 1366 px in both languages: the drawing is on the screen with the three trial buttons, the wavelength steps and the Record button, its writing is large enough, nothing is cut off, and there is no sideways scrolling.
- Rays, electrons, arrow lengths, digits and the wavelength in the drawing follow the model at eight lamp settings.
- The electrons cross once after a trial button, not after recording it, and never with reduced motion.
- High contrast (light and dark) keeps the lamp, the tube, the rays, the electrons and the counter.

## Unit tests (tests/unit/photoelectric-lab.test.js)

- The physics: each threshold wavelength is 1239.84 eV·nm ÷ the work function, rounded to the nanometer; the table ν₀ values; light frees electrons exactly at and below λ₀; electrons per second are 200 × brightness; the kinetic energy and the speed words; ultraviolet below 380 nm.
- The worked answers for seed 1234 (cesium at 410 nm) written out from c and h, each step from the rounded step before, and the common mistakes the feedback names.
- 4,000 seeds: Metal X is cesium, sodium, barium or calcium, each about a quarter of the time; the part 3 wavelength frees electrons, keeps ν below 1.00 × 10¹⁵ s⁻¹ and ν − ν₀ at least 1.00 × 10¹⁴ s⁻¹, and gives the same 3-figure answer as hν − hν₀; the four kinetic energy choices are different; the long wavelength is 30 to 120 nm past λ₀ and frees no electrons.
- The worksheet run (seed 1234) matches the answer key (`teacher-keys/photoelectric-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; the model uses no random numbers of its own, clock, storage or network.
- Every English string reached through t() or w(), the page and the Lab check has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- The glossary and new terms appear in the Spanish and in `SPANISH_TERMS.md`.
- House rules and page wiring: no dashes in the lab's files, one version on every `?v=`, `connect-src 'none'`, no typed answer boxes, the back link to Photoelectric Effect, and the lab is on the landing page, in the SEO list and in the code registry.

## Unit tests (tests/unit/photoelectric-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234.
- Every choice label matches the answer key, and the right answers agree with run 2026 worked out in the test.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice and no unfilled slot, in English and Spanish. Labels that are only a number and a unit are not looked up for Spanish.
- The PELC registry entry (id 59) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code is pinned, and PELC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only brings back the Lab check run; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/photoelectric-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts in English and in Spanish on seed 1234, with mistakes: Record with the lamp off, a repeated trial, the three potassium trials, a wrong then right color answer, a threshold too long and one not at the edge, the 1 nm steps across 579 and 580 nm, λ in nanometers, the wrong metal, hν alone for the kinetic energy, bright light at 690 nm, a wrong reasoning blank, then Copy my data with the clipboard.
- The lamp: switch, slider, steps, brightness, ultraviolet, the 200 and 700 nm limits, and what the readouts and the drawing's title say.
- A new run asks first once there is work, and the language switches in place keeping the trials and the back link.
- Links: back to the lesson, a safe `?from=` and an unsafe one.
- Layout and axe at 360, 390 and 1366 px in both languages, every part: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/photoelectric-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: `?check=1` opens run 2026 whatever seed is in the address, the lab's own checks agree, questions 1 and 3 are wrong first, and the code decodes to 3 of 5.
- Show me after two wrong tries, Start over, Show me on the kinetic energy, and the teacher checker reads the code.
- The language switch rebuilds the Lab check in place and the lab keeps its work.
- Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results

December 8, 2026: all unit tests and both browser specs pass in Chromium.
