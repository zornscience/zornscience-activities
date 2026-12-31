# Mixture Sorting Lab

Version: 1.1.0

Version 1.1.0 redraws the bench: one large picture of the test in a dark bench card, with a glass beaker, a striped card behind it and a wall clock for standing; a ring stand, funnel, filter paper and flask for the filter; and a flashlight, the beam and a card for the light. The six unknowns stand on a shelf of small beakers above it. The bench comes before the guesses on phones, the step track takes one row there, and the run bar is below the lab. The science, wording, checks and Copy my data are unchanged.

Version 1.0.3: the drag-onto-the-equipment code is one shared file, shared/zsa-dragdrop.js, instead of a copy in this lab. A second finger cannot steer or end a drag, and when most of the equipment is off screen it scrolls into view as soon as the drag starts.

Version 1.0.2: a second finger can no longer move or end a drag another finger started.

Version 1.0.1 drag Let it stand, Pour through a filter, Shine a light (and the vinegar drops) onto the beaker (it glows while you drag; dropping does what the button does; the buttons, keys and taps still work).

Chemistry Unit 7 virtual lab for Characteristics of Solutions: "What makes a mixture a solution?" (NGSS HS-PS1-3). It fills the classification gap in the Unit 7 labs (the district guide's Stage 3 lab): use filtration, coagulation and the Tyndall effect to sort unknown mixtures into solutions, colloids and suspensions. The Solutions Lab covers solutions only. Six beakers, A to F, hold two solutions, two colloids and two suspensions. Students guess from looks, run three tests on each unknown (let it stand, pour it through a filter, shine a light beam through it), record what they see, sort each one, then add vinegar to the milk and watch it coagulate into a suspension. English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science and every check, with no DOM: the samples, the seeded run generator, what each test shows for each kind of mixture, the sorting rule, how far a suspension has settled, and the checks for observations, kinds and the coagulation explanation. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `msl-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, the feedback messages and the reflection questions. Reaches the page through the `msl-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, progress track, bench (unknown picker, a picture of each test and a caption in words), the five steps and Copy my data. |
| `lab.css` | Styles, prefixed `zsa-msl-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

What each test shows comes from particle size, as the lesson teaches: solution particles are single ions or molecules under 1 nm, colloid particles are 1 to 1000 nm and suspension particles are over 1000 nm.

| Kind | Settles within 10 min? | Filter paper catches solid? | Light beam visible? |
| --- | --- | --- | --- |
| Solution | no | no | no |
| Colloid | no | no | yes (Tyndall effect) |
| Suspension | yes | yes | yes, while stirred |

So the sorting rule is: settles or caught by the filter, a suspension; otherwise a visible beam, a colloid; otherwise a solution. A stirred suspension scatters light too, so the light test alone cannot tell a colloid from a suspension, and looks alone cannot tell a clear colloid from a solution.

Each run (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) uses two of the three solutions (salt water, sugar water, copper(II) sulfate solution), milk and water plus one of boiled starch and water or gelatin and water, and both suspensions (sand and water, chalk powder and water), shuffled into the letters A to F. Over 4,000 seeds all six possible sets turn up. The traps are on purpose: the second colloid (gelatin, or dilute boiled starch) is clear but a colloid, copper(II) sulfate is blue but a solution, and chalk looks just like milk until it settles.

Sand settles in about 30 s and chalk in about 4 minutes of lab time; Let it stand runs 10 minutes in about 2 seconds (at once with reduced motion). Coagulation: a few drops of vinegar make the milk's protein particles clump into curds over 1000 nm, which settle in about 5 minutes and are caught by the filter, so the curdled milk tests like a suspension.

## What students do

| Step | What students do |
| --- | --- |
| 1. Look and predict | Six cards say how each stirred unknown looks (clear or cloudy, and its color) and the bench shows each beaker in front of a striped card. Students guess solution, colloid or suspension from looks alone. Not graded; step 3 shows how the guesses did. |
| 2. Test the unknowns | On the bench, pick an unknown and press Let it stand (a 10 minute time-lapse), Pour through a filter or Shine a light. A picture and a caption in words show the result. In the task card, record yes or no for each test. A select appears only after its test has run. Check my observations marks each one; a wrong one says which test to look at again and what to look for. Correct answers lock with a ✓. |
| 3. Sort them | A three-question key (settles or filtered, then beam, then neither) and a results table with a sort choice for each unknown. Each wrong choice gets a note named by its unknown that points to the result that rules it out. When all six are right: why each kind behaves as it does, what each unknown was with its particle size, and how many guesses from looks were right. |
| 4. Coagulation | Put the milk on the bench and add a few drops of vinegar. White clumps form, and Milk with vinegar joins the bench. Run the three tests, record them, sort it (now a suspension) and choose why: the vinegar made the tiny particles clump into particles big enough to settle and be filtered. The other choices (dissolved, heavier vinegar, smaller pieces) each get their own note. A closing note links it to alum in water treatment. |
| 5. Reflect | Four questions with the run's letters: which test told the colloids from the solutions and why, how the tests told chalk from milk, why "if you can see through it, it is a solution" fails (using the run's clear colloid, gelatin or starch), and how alum clears muddy water. Each has a sentence starter; a sample answer opens only after the student writes at least 20 characters. Copy my data and Try a new run are at the end. |

Steps unlock in order; students can go back without losing work. Nothing is graded.

## Accessibility

- The unknown picker is a group of toggle buttons (`aria-pressed`) with each unknown's look in words and how many tests have run.
- Every test picture is an SVG image whose title is the same sentence as the caption beside it, so the result is always in words. Colors are never the only cue: clear or cloudy is in words, and the striped card shows it in the picture.
- One polite live region announces each test result, each check and each step change. Feedback is text with ✓ or ↻ and a hidden "Correct." or "Not yet."; locked correct answers have a ✓ and a hidden "(correct)". Focus moves to the step heading only when the step changes.
- With `prefers-reduced-motion`, Let it stand finishes at once.
- 44 px targets and no sideways scrolling at 360 px; wide tables scroll inside their own focusable box. Contrast meets WCAG AA (axe in both languages at 360, 390 and 1366 px on every step).

## Copy my data

Tab-separated rows (two columns) that paste into a document, a worksheet or a spreadsheet: activity, run number, one row per unknown (look, guess, the three results and the kind), the milk with vinegar, the coagulation explanation, the four reflection answers and a link to open the same run. Unanswered boxes show ____. The table and the copied text follow the answer boxes as students type. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the run, the work and the feedback already shown. `?lang=es` opens in Spanish. Terms follow Style Kit section 6 and the live Spanish lesson (solución, coloide, suspensión, efecto Tyndall, haz de luz, dispersar la luz, se sedimenta, transparente, turbio, filtración, Desconocido A, ensayo). New terms (papel filtro, dejar reposar, coagulación, grenetina, gis, alumbre, planta potabilizadora, leche cortada) are in `SPANISH_TERMS.md` with their sources.

## Links and embedding

Back to the lesson goes to Characteristics of Solutions (Chemistry Unit 7), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the seed or answers.

## Not yet

- No Lab check (`?check=1`) yet. It is on the Master To Do with the Chemistry lab check rollout and needs a registry id.

## Changelog

- 1.0.0: First version. Seeded runs of six unknowns (two solutions, two colloids, two suspensions), three tests with pictures and captions, observation and sorting checks with mistake-specific notes, coagulation of milk with vinegar, four reflection questions with sample answers, Copy my data, English and Mexican Spanish.
