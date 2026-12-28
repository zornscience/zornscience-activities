# Mitosis Detective: Inside an Onion Root Tip

Version: 1.1.4

When navigating by keyboard with the tour open, the tour and action bar scroll with the page so neither can cover a control.

Grade 9 Biology virtual lab. Students find the part of an onion root where cells divide, focus a microscope, identify
and tally cells in each phase of mitosis across three fields, turn counts into percents and minutes, answer five
questions and copy their data into a lab document. No completion code, no login, no storage and no network requests.
Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Role |
| --- | --- |
| `index.html` | Shared header, Share panel, Instructions, the step frame, the cell guide and Start over dialogs |
| `data.js` | Every student-facing string in one object, `STRINGS` (`{id: {en, es}}`), the quiz and `FLAGS` |
| `model.js` | Pure functions: seeded fields, phase mixes, focus, keyboard neighbors, scoring, percents, minutes, wheel, copy text. Also runs in Node |
| `cells.js` | Canvas drawing: one routine draws any cell at a point on the cycle, so field, zoom, icons and guide match |
| `lab.js` | The six steps, the microscope, tally, analysis, drag and drop, questions, copy, tour, guide and Start over |
| `share.js` | Share panel: a clean link to a fresh lab |
| `lab.css` | Dark microscope room for Sample and Microscope, light panels elsewhere; system fonts only |

Scripts talk through events on the activity root (`mitosis-model`, `mitosis-cells`, `mitosis-strings`), never globals.

## Flow

| Step | What the student does |
| --- | --- |
| 1 Predict | Reads the ink-mark root story (animated root growth) and picks a prediction. Predictions are not graded |
| 2 Sample | Taps a root zone. Root cap, elongation and mature zones show a quick look with almost no dividing cells and a kind explanation; the meristem is the sample |
| 3 Microscope | Focuses at low power (whole root tip), switches to high power (animated zoom), refocuses, then identifies cells inside the reticle ring in three fields |
| 4 Analyze | Reads the auto-built table, picks the longest and shortest phase, matches minute cards to phases by drag or tap, and watches the cycle wheel |
| 5 Check | Five tap questions with a hint after a miss and an explanation after a correct answer |
| 6 Copy | Copies the table, percents, minutes, prediction and three sentence starters as tab-separated text |

A progress tracker, a Cell guide button and Start over sit above every step; one Next button with a note about what is
missing sits at the bottom. Next stays focusable while a step is unfinished and explains what to do. A short tour runs
on each visit (nothing is stored); Skip tour, Escape or `?tour=0` dismiss it, and Instructions can show it again.

## The microscope and the tally

Each field is the square [-1, 1] in field units; the eyepiece is the circle of radius 1 and the reticle ring has radius
0.86. Cells tile the tissue in files along the root axis (about 0.2 by 0.24 units), so slots never overlap. About 48
cells (42 to 56) have centers inside the ring; only those count. Low power shows the same slide 4 times smaller with the
root outline and cap.

Each field must have 5 to 9 dividing cells (80 to 90 percent interphase), drawn from a meristem mix of 86% interphase,
6.5% prophase, 3% metaphase, 2% anaphase and 2.5% telophase. The three fields together always have every phase,
anaphase strictly least and prophase the most common dividing phase, so the conclusion is clear. Rejection sampling
uses fixed streams, so a seed always gives the same cells. Cells outside the ring near the field are interphase.

Per field, students find every dividing cell and identify 3 interphase cells. A wrong pick locks that choice and shows
what the chosen phase looks like plus what to look for; after two misses, Show me reveals the answer. When the goals are
met, Count the other cells as interphase completes the field. No answer is ever penalized.

Focus: the slider runs 0 to 100, and each field and power has its own sharp point (high power is 9 to 15 steps from
low). Within 3 steps counts as sharp. Blur is three pre-rendered layers (sharp, soft, heavy) crossfaded by opacity, and
the zoom is a CSS transform, so both stay on the compositor. Auto focus animates to the sharp point.

Minutes use the percent students see: minutes = round(percent to one decimal / 100 x 1,440). Rounded minutes can add up
to a few minutes more or less than 1,440, and the page says so. The wheel uses exact shares.

## Seeds and options

`?seed=NUMBER` (finite numbers become unsigned 32-bit integers, zero works) repeats the same three fields and the same
quick looks. Without it, each visit and each Start over draws a seed from `crypto.getRandomValues`. `?tour=0` skips the
tour; `?embed=1` uses the shared embed mode (no chrome, no tour); `?from=` accepts only an HTTPS zornscience.org lesson.

## Spanish (published)

All Spanish strings are in `data.js` (`STRINGS`, `{id: {en, es}}`). They were proofread on December 5, 2026, so
`FLAGS.spanishToggle` is `true`: the EN / ES toggle shows, `tools/seo-pages.js` has a Spanish description and hreflang
tags, `shared/zsa-locales.js` no longer lists the lab, and the landing page card carries the EN / ES badge. Setting the
flag back to `false` hides the toggle, but the card and search tags would then also need the old held-for-review
entries restored in `shared/zsa-locales.js` and `tools/seo-pages.js` (`es: null, spanishPending: true`).

## Accessibility

Native controls throughout (radios, range input, buttons, dialogs). The cells inside the ring are one Tab stop: arrow
keys move to the nearest cell in that direction, Home and End jump to the first and last, Enter opens the zoomed cell.
Each cell button is named "Cell n, not identified yet" or "Cell n, Metaphase". The zoomed view has a text description of
what the cell shows for screen reader users. Time cards work by drag, by tap then tap, or by keyboard. Results are
announced in one polite live region. Identified cells get a ring, a letter badge and a label, so color is never the only
signal; the wheel has letter tags and an ordered legend. Reduced motion removes transitions, the moving wheel marker and
the guide's autoplay (Previous and Next phase still step through). No flashing.

## Known limits

- At 360 px the eyepiece is about 350 px wide, so cell tap areas are about 34 px wide and 39 px tall (smallest side
  33 px in testing): they tile the field with no gaps and meet WCAG 2.5.8 (24 px), but not the house 44 px. Tapping
  opens a zoomed sheet that shows which cell was chosen, so a near miss is easy to see and fix.
- The lesson link points to the Biology course page until the cell division lesson's address is confirmed
  (`bio-lessons` in `shared/zsa-about.js` and the back link in `index.html`).
- The tour shows on every visit because the site stores nothing.
- The cells are a stylized model (6 chromosome pairs, not an onion's 8), not photographs.

## Changelog

- 1.1.3. On screens up to 480 CSS pixels tall, the tour and action bar scroll with the page. Advancing a tip keeps the focused button in view even when the next tip wraps onto more lines.
- 1.1.2: The Spanish links to related lessons use the lesson titles on zornscience.org, without the note "(needs review)". Nothing else changed.
- 1.1.1: Tabbing to a control scrolls it clear of the action bar at the bottom (WCAG 2.4.11). Before, the root zones, the
  prediction choices and the footer buttons could sit partly or fully behind it. On phones 380 px wide or less the hint
  now has its own line above Back and Next: beside them it wrapped a word at a time, and at 320 px in Spanish the bar
  was 325 px tall, half the screen. It is now 141 px at most. The room kept for the bar follows its measured height,
  so a wider font or larger text does not cover a control again.
- 1.1.0: The Spanish is published. It was proofread against the Style Kit glossary and Mexican sources (UNAM CCH mitosis
  guides and practice for meristemo, cofia, interfase, profase, metafase, anafase, telofase, cromátidas hermanas and
  placa celular), with no wording changes needed. `FLAGS.spanishToggle` is `true`, so the EN / ES toggle shows, the
  landing page card and the search tags list the page with Spanish, and Spanish pages link `?lang=es`.
- 1.0.2: The cycle wheel's marker animation, which laps every 16 seconds for as long as the analysis step is open,
  now pauses while the wheel is scrolled fully out of view and goes on from the same place when it is back. Measured
  at a 4x CPU slowdown, the page scrolled away from the wheel drops from about 340 ms of main thread work a second
  to almost none. Nothing else changes.
- 1.0.1: "Back to the lesson" now goes to the Mitosis lesson (Unit 7, Cell Division) instead of the Biology hub.
- 1.0.0: First release. Six steps, three seeded fields, keyboard tally, drag and drop minutes, cycle wheel, cell guide
  with an animated division, five questions, tab-separated copy, English and unpublished Mexican Spanish.
