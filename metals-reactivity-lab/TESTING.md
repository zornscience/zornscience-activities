# Metals Reactivity Lab: testing

Version: 1.0.7

Run `npx playwright test tests/e2e/phone-observations.spec.js -g metals-reactivity-lab` in English and Spanish at 320x640, 360x640, 390x844 and 844x390. Drop lithium into water. Check the screen label, stopwatch and result with the button and beaker in view, then replay with Enter.

Run from the repository root: `node --test tests/unit/metals-reactivity-lab.test.js tests/unit/metals-reactivity-labcheck.test.js` and `npx playwright test tests/e2e/metals-reactivity-lab.spec.js tests/e2e/metals-reactivity-labcheck.spec.js`.

## Unit tests (tests/unit/metals-reactivity-lab.test.js)

- 4,000 seeds: every time is in its range, in tenths of a second; potassium is always faster than sodium and sodium faster than lithium in water; only sodium finishes in water across period 3; magnesium is always faster than aluminum in acid; aluminum's slow start always ends well before it finishes.
- The atom facts match the lessons (protons, core electrons, Zeff, outer energy level, atomic radius, first ionization energy and the energy to remove all the valence electrons), each atom is neutral, and group 1 metals are never put in acid.
- What a trial looks like: sodium floats, melts and fizzes; potassium burns until it is gone; magnesium in water makes a few bubbles and a faint pink; aluminum in water does nothing; aluminum in acid waits for its oxide layer; acid has no indicator.
- The worksheet run (seed 1234) and run 2026 match the answer key (`teacher-keys/metals-reactivity-lab.md`, kept out of this repository; skipped without it).
- Seeds repeat and normalize; no random numbers of its own, clock, storage, network or innerHTML.
- Every English string reached through t() or marked with w() in `lab.js`, every static string in the page and every Lab check string has Mexican Spanish with the same placeholders, and every Spanish entry is used. No en or em dashes, no usted or vosotros, no decimal commas.
- Style Kit and lesson terms appear in the Spanish (jalón, se derrite en una bolita, corre por la superficie, periodo without an accent), and the new terms are in `SPANISH_TERMS.md`.
- Page wiring: one version on every `?v=`, the Lab check after the lab, both lessons in About this activity, the back link, no typed answers, the landing page card and count, the SEO entry and the MRLC registry entry.

## Unit tests (tests/unit/metals-reactivity-labcheck.test.js)

- The Lab check uses run 2026, not the worksheet's 1234, and its times and right answers agree with the run's own order and the atom facts.
- Each question has four choices, one right, with different values and labels, feedback for every wrong choice, no unfilled slot and no Zeff symbol (the runner cannot show a subscript), in English and Spanish.
- The MRLC registry entry (id 47, 15 payload characters) and all 32 first-try patterns with every Show me count round-trip through the teacher checker. The example code `MRLC-0378-SG02-2M01-0F05-H` is pinned, and MRLC is a new prefix that no other code starts with or is started by.
- The lab hands the check its model and a setup that only opens a part, metal, liquid or comparison; the adapter writes no answer, seed or random number.

## Browser tests (tests/e2e/metals-reactivity-lab.spec.js)

Every test fails on a console error or warning, a page error, a CSP violation, or any text sent to the translator without Spanish.

- All four parts start to finish in English and in Spanish on seed 1234, with mistakes: sodium is not put in acid, a wrong Zeff answer in each check, a wrong pull in the period builder; the times reach the table, the live region, the evidence sentences and Copy my data (with the clipboard).
- The explanation notes switch language with the page (they are stored as keys), and word bank picks alone make Try a new run ask first.
- Evidence waits for the trials, and the reasoning note names the first wrong blank.
- Normal motion: the button waits and says Timing. Please wait., the flame is drawn and named in the scene title, and the stopwatch ends at the lab time.
- New run asks first once there is work; the language switches in place and keeps the run and the trials; the back link follows the language.
- Links: back to the lesson, a safe `?from=`, and an unsafe one ignored.
- Layout and axe at 360, 390 and 1366 px in both languages, at parts 1, 3 and 4: no sideways scrolling and 44 px targets.

## Browser tests (tests/e2e/metals-reactivity-labcheck.spec.js)

- The whole Lab check answered while doing the lab, in English and in Spanish: Set up the lab opens the right part, metal, liquid or comparison and keeps focus, question 2 is wrong first, and the code decodes to 4 of 5 with the pink question not first-try correct.
- Show me after two wrong tries, Start over, and the teacher checker reads the code.
- The language switch rebuilds the check in place and keeps its answers and the lab's trials. Without `?check=1` there is no Lab check.
- Layout and axe at 360 and 1366 px in both languages.

## Latest results (December 3, 2026)

- Unit: the full suite (`npm run test:unit`) after the card counts were updated, 1,203 tests, all passing; the 14 new tests pass.
- Browser: the 22 new tests pass in Chromium; the landing page, i18n, About, activity header, lab accessibility, SEO, offline and embed specs (630 tests) pass with the new lab.
