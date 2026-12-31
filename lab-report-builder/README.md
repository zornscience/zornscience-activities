# Lab Report Builder

Version: 1.0.0

A guided path from a student's own lab data to a finished report built on claim, evidence and reasoning. The page asks, shows an example from a different lab and points out what is missing. It never writes the science. English and Mexican Spanish (`?lang=es`, title "Arma tu reporte de laboratorio"). No account, no AI, and nothing is sent anywhere.

## What the student does

1. Picks what the teacher asked for: **Claim, evidence, reasoning** (5 parts) or **Full lab report** (the section names of the ZornScience virtual and physical lab worksheets, with Background and Works Cited to turn on). Change parts matches the list to the assignment.
2. Writes one part at a time. The picture is a bridge from the data to the claim: evidence makes the piers, the science idea is the cable and the connection is the deck. It shows what is written and what is missing. It is not a score.
3. Puts data in the table by typing, or by pasting from Google Sheets, a ZornScience lab or a CSV file, and adds up to 3 graphs or photos (choose, paste or drop). In Evidence, tapping a number in the table puts it in the sentence with its unit.
4. Opens help when stuck:
   - **Starters** fade in three steps the student controls: sentence frames, then connecting words, then nothing (the fading in Structured Partner Talk with Sentence Frames).
   - **Example** shows a "Not there yet" and a "Strong" version from one made-up lab (cloth color under a lamp) that no ZornScience lab uses, so an example is never an answer.
   - **Check** lists missing parts (a blank, a unit, a number that is not in the table, a claim that is still a question, "human error" with no cause) and three questions the student answers after reading their own work. Go further has one harder question for each part.
5. Takes the report away: **Copy for Google Docs** (headings, table, pictures), **Download for Docs or Word** (.docx) or **Print** (with a line for name, date and period).

Check reads for parts that are missing. It cannot tell if the science is right, and the page says so.

## Where the work is kept

The report is kept in this browser, on this device, by `keep.js` (one `localStorage` entry), so a reload does not lose it. The page says so at the top, in the instructions and in the footer. Nothing is sent: the page's policy blocks every connection.

- **Shared computer?** moves the report to the tab's own storage, which the browser erases when the tab closes. A browser can bring back a closed tab, so the page also asks the student to press Erase.
- Two tabs of one browser show the same report. A blank tab never erases a report; only Erase, or deleting every word, does.
- A report that has not changed for 30 days is erased the next time the page opens.
- **Erase** removes everything, after one question. Someone who opens a report that is not theirs is told so and can erase it at once.
- **Save a file to finish later** makes a small `.json` file for another computer. An opened file is read as data and cleaned: text and small pictures only.
- If storage is blocked or full, the page says so and asks before it closes.
- The page never asks for a name.

This is the only activity that keeps a student's writing. `tests/unit/static.test.js` lets `keep.js`, and no other file, use browser storage.

## Files

```
index.html    the page: header, dialogs, the choice of report, the stage, the writing card, the report
model.js      the report's shape, the table reader, the checks, the bridge's state; no DOM, clock or storage
doc.js        the report as blocks, and those as HTML (for the clipboard), plain text and a .docx file
keep.js       the one file that keeps the report in the browser
content.js    what each part asks, its frames, example and checklist, and the words of every check (English)
copy.js       every string with its Mexican Spanish
scene.js      the bridge
builder.js    the page: steps, help, table, pictures, report, language switch
builder.css   the styles, with print and high contrast
```

## Design choices

- Section names, past tense without "I" or "we", and percent error as |measured − accepted| ÷ accepted × 100 follow the ZornScience lab worksheets. The first person check is a note ("Many teachers want lab reports without them"), because teachers differ.
- Pictures are drawn again at a sensible size in the page. That keeps the report small and drops the place and time a phone hides in a photo. SVG files are refused.
- Pasted text goes into text boxes only, and the report is built with DOM calls and escaped text, never from pasted HTML.
- Spellcheck is off in the boxes so a browser's online spelling service is not handed the writing; the last step says to check the spelling in the document.
- The `.docx` is written by hand (a stored zip of small XML parts), so there is no library to load or update. Its headings are real headings, the table has a header row, and pictures carry their descriptions.

## Changelog

- 1.0.0: First version.
