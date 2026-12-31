# Free-Response Coach

Version: 1.0.0

Free-response practice for AP® Chemistry, AP® Biology and AP® Physics 1. A student writes an answer to an original question (typed, drawn on the page or on paper), then learns to score it: for each rubric point they see two sample answers, one that earns the point and one that just misses, pick the one that earns it, read what the other is missing, and judge their own answer. A point they missed is fixed right away. English and Mexican Spanish (`?lang=es`, title "Práctica de respuesta libre").

25 questions and 176 points, one question for each unit: 9 for AP Chemistry (54 points), 8 for AP Biology (42) and 8 for AP Physics 1 (80). Every question is original. The Biology and Physics 1 questions come from the ZornScience free-response practice sets; the Chemistry questions were written for this activity.

## What the student does

1. You be the scorer: two answers to a short question, one point. Pick the one that earns it.
2. Pick a course and a question. Type here (with a row of symbols and a drawing pad for the drawing parts) or Use paper (the question can be printed). The timer is optional and gives each question its share of the exam's time.
3. Score one point at a time: read what earns the point, pick the better sample answer, then mark their own answer Mine earns it or Not yet. If a box is empty, a reason is very short or a calculation has no number, the page asks once before it accepts the point. It never says that an answer is right or wrong, since it cannot read one.
4. Not yet opens a box to fix the answer.
5. Results: points earned and points fixed, points by skill, every rubric point with the student's fix, a full sample answer and a common mistake. Copy my work, Print my work, and a link to the unit on zornscience.org.

## Links

- `?q=chem5` opens a question (chem1 to chem9, bio1 to bio8, phys1 to phys8; the number is the unit).
- `?course=bio` opens the list on a course (chem, bio or phys).
- `?from=` is a zornscience.org page for the Back to the lesson link. Anything else is ignored.
- `?embed=1` hides the site header links.

## Privacy

Everything the student writes or draws lives in one variable and the page's boxes. Nothing is stored (no cookies or browser storage), sent (the page's policy blocks every connection) or put in the address, which holds only the open question. Text boxes turn spellcheck and autocomplete off. The browser asks before closing a page that holds work, because closing it clears everything. Switching language keeps the work.

## Adding or changing a question

The questions are plain text in `tools/src/` (`chem1.en.txt` and `chem1.es.txt`); `tools/build-data.js` explains the format. Edit both languages, then run `node free-response-coach/tools/build-data.js` and the unit tests. Each point needs an answer that earns it (`~y`), a near miss (`~n`) and why the near miss misses (`~w`). A good near miss sounds right: a claim with no reason, a number with no unit, a vague step, or a true sentence that does not answer the question. Use only original questions, never released College Board material.

Figures are drawn in `figs.js`, by name. A drawing point uses a figure for each sample answer.

## Files

```
index.html          the page (header, instructions, share and question dialogs, footer)
model.js            order of the samples, checks, score, clock and copied text; no DOM, storage or network
copy.js             every screen word with its Mexican Spanish, and the You be the scorer pairs
figs.js             the figures and sample drawings, as SVG
data-chem.js, data-bio.js, data-phys.js   the questions (written by tools/build-data.js, never by hand)
coach.js            the page: list, writing, drawing, timer, scoring, results, copy and print
coach.css           the styles
tools/              the question texts and the builder (not published)
```

## Changelog

- 1.0.0: First version.
