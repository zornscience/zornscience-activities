# Recall Check

Version: 1.0.0

An optional two minute card for the end of a lesson. A student closes their notes, writes what they remember in their own words, opens the lesson's Big Ideas, marks how well their writing covered each one, and writes what they missed. It follows the same routine as Next-Day Notes (zornscience.org > Teachers > Classroom Strategies > Next-Day Notes): a short, timed summary from memory, which is retrieval practice. English and Mexican Spanish (`?lang=es`, title "Recuerda lo aprendido").

Linked from zornscience.org lesson pages as `https://activities.zornscience.org/recall-check/?from=<the lesson's address>` (add `&lang=es` on Spanish lessons). With `from=`, the page shows a "Back to the lesson" link and an "Open the Big Ideas" link to the lesson's `#big-ideas` section (it opens in a new tab so the writing stays put). Only an https `zornscience.org` address is accepted; anything else is ignored.

## What the student does

1. Writes in the first box. The timer (Start 2 minutes, Pause, Resume, Reset timer) is optional. A screen reader hears "One minute left", "30 seconds left" and "Time is up" and nothing else. When time is up the box stays open for more writing.
2. Opens the Big Ideas on the lesson page and marks each of 3 Big Ideas (add up to 6, remove down to 1) as written, partly written or missed. The page says how many were covered and what to do next.
3. Writes what they missed in the second box.
4. Copy my writing puts both boxes on the clipboard under two headings (What I remember, What I missed) so a student can paste them into their notes. Start over clears everything, with Undo.

## Privacy

The writing exists only in the two text boxes of the page. Nothing is stored (no cookies, local storage or any other browser storage), sent (the page's policy blocks every connection and has no form) or put in the address, and the page has no account, score, grade or counter. The text boxes turn spellcheck and autocomplete off so a browser's cloud spelling service is not handed the text. The only thing read from the address is `from`. Copy my writing uses the clipboard only when the student presses it. Switching language swaps the words in place, so the writing stays. Reloading or closing the page clears it, and the page says so.

`tests/unit/recall-check.test.js` and `tests/e2e/recall-check.spec.js` prove this (see TESTING.md).

## Design choices

- Optional everywhere: the notice says so, the timer is skippable, and nothing in the page is graded. The marks are the student's own and exist only to show them what to fix.
- The Big Ideas are not copied into this activity. The student reads them on the lesson page, so there is one source for them and nothing to keep in step. The page asks the student to compare in their own words, not to retype.
- No dashes, `tú` in Spanish, Spanish terms from the Style Kit (Ideas clave, cronómetro). The activity title Recuerda lo aprendido is new (limited check).

## Files

```
index.html        the page (header, instructions and share dialogs, three steps, footer)
model.js          the timer's seconds and milestones, word count, the Big Idea summary and the copied text; no DOM, clock or randomness
copy.js           every string with its Mexican Spanish
recall-check.js   the page: timer, boxes, comparison, copy, start over and undo, in-place language switch
recall-check.css  the styles
```

## Changelog

- 1.0.0: First version.
