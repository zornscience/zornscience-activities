# ACT Practice
Version: 1.12.4

Version 1.12.3 changes one line under the lead: scores are saved only with a practice code and PIN, "and ZornScience never asks for your name." It said they "are never linked to your name," but a teacher can keep a list of which student has which code. No question, answer or score changed.

Version 1.12.2 shows the data tables in the Science passages at full height on laptops. The passage pane has a fixed height there, and it squeezed every table to nothing.

Version 1.12.1 corrects two Science passages: air pressure is defined as the force on each unit of area, and the 1.0 m pendulum released from 20° has a period of 2.02 s (it said 2.03 s). No question, answer or explanation changed.

Version 1.12.0 shows the Illinois state ACT Science performance level next to an estimated Science score: Proficient is 19 to 26 and Above Proficient is 27 to 36 (Illinois State Board of Education, levels approved August 13, 2025). It appears in the Science score report (mixed practice and full section) and in each Science line of the full ACT report. The levels are in `config.js` (`science.illinois`); check them against ISBE's Science cut scores and score ranges each fall.

Version 1.11.7 lets a retried class set request get the set that was already made. Each request to make a class set now carries a random id for the set the teacher means. A retry after a lost answer (a timeout or a dropped connection, after which the plugin may already have made the codes) sends the same id, and ACT Practice History 1.6.2 hands back that set instead of making and counting a second one; while the first request is still making codes, it answers that they are still being made, and the page says to wait a few seconds and try again. A refused request, or a changed count or class name, gets a new id. With an older plugin the id is ignored. It also fixes the score report of a section picked up with 0:00 left: its answers could not be opened (the page stopped with an error), because the section ended before its reader and question navigation were built; they are now built first, and only the clock and the first question wait.

Version 1.11.6 fixes two things. A full ACT section saved at its time limit is now ended before its screen is built, so picking it up at 0:00 goes straight to the next directions (or the break, or the report) with no error and no early toolbar. The class codes form ignores a second Enter or click while the first request is still on its way, so one request makes one class set.

Version 1.11.5 closes four ways a student could lose a saved practice (the last three need ACT Practice History 1.6.0 on zornscience.org; with an older plugin the page saves as before). (1) Opening a code that holds both an unfinished practice and a finished score waiting to be saved no longer clears the practice when the score's save is confirmed: a saved practice that has not been picked up or started over is sent back as it is. (2) The leave dialog says what is true: it waits for the save, says "saved" only after the plugin confirmed it, and after a failed save offers "Try saving again" or "Leave anyway" (naming the last confirmed checkpoint). (3) A question bank that does not download is no longer treated like a question that was removed: only the banks the saved practice uses are loaded, and if one fails the page says the practice is still saved, with Try again and Start over, and never starts another practice over it. (4) Each save carries the revision of the saved progress the page last saw; a tab that has not seen another tab's newer save, or its clear, is refused, says the practice was picked up elsewhere, and stops saving until the student chooses Keep working here. A tab still running 1.11.4 from before the update sends no revision; ACT Practice History 1.6.1 refuses its saves once an updated tab has saved or cleared the practice, so it cannot bring that practice back.

Version 1.11.3 loads a section's questions only when they are needed. The page used to load all four bank files (233 KB, 64 KB compressed) before the home screen appeared, though one section uses 42 to 69 KB of them. Now the home screen loads none, a section loads its own bank the first time it is opened (from the home screen or a `#section` address), and the full ACT and picking up saved progress load all four. Until all four have loaded, the home screen offers the full ACT, since the banks always make one (`tests/unit/act.test.js` checks); if they ever cannot, starting it goes back to the home screen, which then says the full ACT is not ready. The questions, the sets, scoring, practice codes, saved progress and class sets work as before. On a slow connection (1.6 Mbit/s, CPU slowed 4 times) the home screen appears in about 1.2 s instead of 1.6 s.

Version 1.11.2 adds search engine tags to the page head: a canonical link to the clean activity address, and a meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.11.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

Free ACT practice with original questions in all four sections: English, Math, Reading and the optional Science. Students practice a few questions, one timed section, or the full ACT, and get a score report that compares them with national results and gives tips for the skills they missed. With a practice code (optional, no account), their scores are saved so they can see how they change over time. Not linked from zornscience.org yet. The live URL after approval will be https://activities.zornscience.org/act/. The old address, https://activities.zornscience.org/act-science/, redirects to the Science section.

ACT Science Practice was built in milestones 1 to 6 (versions 0.1.0 to 1.0.1). Version 1.1.0 (milestone A of the full ACT plan) extends the same test platform to all four sections and the full ACT. The question banks for English, Math and Reading, and a second Science section, came in milestones B to E, as drafts for Nick to review. Nick approved them all on 2026-10-24 (version 1.10.0), so every section is complete and the full ACT is open (milestone F).

## Screens
- **Home** (`/act/`): the full ACT, a button for each section with its length, and facts about the test. The address of a section's start screen ends in its name (`/act/#english`, `#math`, `#reading`, `#science`), so a link can open it directly.
- **Section start screen:** the modes the reviewed bank can support, the section's facts, and All sections to go back. With no reviewed questions yet, it says questions are being written instead.
- **Modes** (each appears only when the reviewed bank can make it):

| Section | Practice (untimed) | Mixed practice (timed at ACT pace) | Full section |
|---|---|---|---|
| English | One passage, 10 questions | 2 passages, 20 questions in 14 minutes | 5 passages, 50 questions in 35 minutes |
| Math | Practice questions: 10 random questions, easier first | 15 questions in 17 minutes | 45 questions in 50 minutes, easier first |
| Reading | One passage, 9 questions | 2 passages, 18 questions in 20 minutes | 4 passages (one of each type), 36 questions in 40 minutes |
| Science | One passage, 5 to 7 questions | 3 passages, one of each type, 1 minute per question | 7 passages (3, 3 and 1 by type), 40 questions in 40 minutes |

Timed practice runs at the section's pace (minutes divided by questions on the real test), rounded up to a whole minute.

- **Full ACT:** English, Math, a 10-minute break, Reading, then Science if "Include the optional Science section" is checked (it is by default, since Illinois students take Science on the state ACT). Each section is a full section with its own directions and timer. Only the first section's directions have Back; after that, each section leads straight to the next, with a note that the last one is done (or that its time ran out). The break counts down and ends on its own, or with End the break. The full ACT score report shows the composite (the average of English, Math and Reading, rounded, as ACT does), the STEM score when Science was taken (the average of Math and Science), each section's score with its benchmark, and a button to each section's full report (skills, tips, answer review and answer view), which returns to the full ACT report. The full ACT stays hidden until English, Math and Reading can each make a full section; the Science checkbox appears only when Science can too.

## What changes by section
- **English:** passages show numbered, underlined parts. Each number is the question number in the set, in a box before the underlined words (read as "Question 12"). A boxed number on its own marks a spot for questions about adding or moving a sentence. The current question's part is highlighted in the passage, and the passage scrolls to it. A question about an underlined part has no stem of its own; the page shows "Choose the best version of underlined part 12. If the original is best, choose NO CHANGE." The answer review quotes each underlined part as written.
- **Math:** no passage. One question at a time, full width, with its figure if it has one. Fractions are stacked and square roots have a bar, both built from text, so they zoom and highlight like any text; screen readers hear "5x over 6" and "(x + 1) over 2". No line reader (there is no passage); zoom enlarges the whole question. Questions in a set run from easier to harder.
- **Reading:** paragraphs are numbered (read as "Paragraph 3") so questions can point to them. An optional note in italics sits above the passage.
- **Science:** unchanged from ACT Science Practice 1.0.1.

## How a section works
- **Directions:** shown before the section starts, and again any time from the Directions button in the top bar (a modal dialog; Escape or Close returns focus to the button).
- **Top bar:** logo, "Science · Passage 2 of 3" (just "Math" in Math), the timer with Hide timer and Show timer, and Directions.
- **Question view:** the passage on the left scrolls on its own; the current question and its four choices are on the right, with Flag for review. On screens narrower than 900 px the passage sits above the question and the page scrolls.
- **Bottom bar:** Previous, the numbered navigator, and Next. It stays fixed at the bottom of the screen at every width. Previous and Next cross passage boundaries; Next on the last question becomes Review. Each number shows its state, never by color alone: not answered (dashed outline), answered (solid outline and fill), flagged (a corner mark), current (bold and inverted, with `aria-current`). Each number is read as "Question 5, answered, flagged".
- **Review screen:** counts, then the questions not answered, the flagged questions, and every question by passage, each a button back to that question. Return to questions goes back to the last question. End section asks on the page ("End the section?", with a reminder about blanks) before scoring.
- **Timer:** mixed practice and full sections count down. A notice appears under the top bar at 5 minutes left (an ARIA alert, so screen readers announce it), even with the timer hidden. At 0:00 the section ends and the score report says time ran out. Time is measured from the device clock, so a slow or backgrounded tab cannot stretch it. Practice (one passage, or Math practice questions) counts up and never ends on its own.
- Answers, flags, highlights, eliminations, hidden choices and tool settings stay for the whole attempt. Each passage and each question is drawn once per attempt and kept, so moving around never rebuilds them.

## Tools
A tools row sits under the top bar during a section. Every tool is a button with a visible label, and the toggles use `aria-pressed`.

| Tool | How it works |
|---|---|
| Highlighter | Turn it on, then select text in the passage, the question or a choice. With a mouse, the highlight appears when the button is released, and that release does not pick the answer under it. With a keyboard or touch screen, select text and press Highlight selection. Three colors (yellow, green with a dotted underline, blue with a dashed underline, so they differ without color). Erase removes a highlight with a click, or every highlight in a selection; Clear removes all highlights on the current question and its passage. Highlights are `<mark>` elements, so screen readers can report them. Figures and tables are never highlighted. |
| Line reader | A band over the passage pane that covers everything except a few lines. The passage still scrolls under it. Drag the blue grip to move it, or drag its top or bottom edge to resize it. It is a slider in the Tab order: Up and Down move it one line, Page Up and Page Down four lines, Home and End to the top and bottom, and Shift with Up or Down makes it one line shorter or taller. Turning it on moves focus to it. |
| Answer eliminator | Turn it on to show an X beside each choice. The X strikes the choice through, and pressing it again restores it. A struck choice can still be picked, and screen readers hear "(eliminated)" after it. Strikes stay when the eliminator is turned off. |
| Answer masking | Turn it on to show a hide button beside each choice. A hidden choice keeps its letter and radio button but shows "Choice hidden". Its show button stays visible even with masking turned off, so it can always come back. |
| Zoom (magnifier) | Zoom out and Zoom in set the passage to 100, 125, 150 or 200 percent: text, tables and figures all grow, and the pane scrolls both ways. Each change is announced. |

## Practice codes
A practice code is six letters and digits (no I, O, 0 or 1), like K7M2QX, with a four-digit PIN. Together they let a student keep a history of scores without an account. They are stored by the ZornScience ACT Practice History WordPress plugin on zornscience.org; the plugin, its install and update steps, and exactly what it stores are in `wordpress/zornscience-act-history/README.md`.

- **On for everyone** since 1.9.0 (`history.enabled: true` in `config.js`), after Nick checked plugin 1.3.0 on zornscience.org. The page sends nothing until a student chooses a code option or a teacher makes a class set. `?codes=0` in the address turns codes off for one visit (no question, no code line, no requests), for a class that should practice without them; `?codes=1` turns them on. To hide codes for everyone, set `enabled` to `false`.
- **Before any practice starts** (a mode, a draft, or the full ACT), the page asks once per visit: "Do you have a practice code and PIN?", with three choices:
  - **Yes:** enter the code and PIN. The practice starts only when they match. A wrong code or PIN shows "That code and PIN do not match..." and the test does not start; the same answer is given whether the code exists or not. Formats are checked first (6 characters, 4 digits) without sending anything.
  - **No, I need a code:** the plugin makes a random code and PIN. They are shown once, large and spelled out for screen readers, with the warning "Write these down somewhere safe or take a picture of them now. They will not be shown again." The page never shows them again (not on reports, the home screen or the history).
  - **Practice without a code:** warned first that scores will not be saved and stay in the window only until it is closed. Nothing is sent anywhere. This visit's scores can still be seen under View this visit's scores, until the window is closed or reloaded.
- **Saving:** each finished section is saved with its section, kind of practice, number of questions and number correct, estimated score (a full section), score range (mixed practice) or none (one passage or a few questions), and time, together with the PIN. The full ACT saves each section and then the composite. The report says when the save worked, or that it did not and offers Try saving again (with the same code and PIN); the score is always shown either way.
- **History:** View my history shows, for each section and the composite, the first and latest estimated scores and the change; a chart of every estimated score in order, with a screen reader table of its values; and a table of every saved practice, newest first.
- **Privacy:** the code and PIN are held only in the page while it is open (no cookies or browser storage), so a student enters them again on each visit. Names, emails and schools are never asked for. Every request is a POST that sends no cookies, so a PIN never appears in a web address. Only the ACT Practice site may call the plugin.
- **House rules:** `act/history-api.js` is the only file that talks to a server, and `act/index.html` is the only page whose CSP allows a connection (`connect-src https://zornscience.org`). `tests/unit/static.test.js` allows exactly these two exceptions.
- **Other problems** are explained on the code screen: too many tries (10 wrong PINs lock a code for an hour), and codes being turned off or unreachable (students can always practice without a code).
- **Forgotten PINs:** Nick can look up any code's PIN on the plugin's admin page (Tools > ACT Practice History), or give it a new one.

## Picking up an unfinished practice
With a code and PIN in use, the practice in progress is saved to the plugin, so a student who closes the window (or whose Chromebook dies) can log in again and carry on.

- **What is saved:** the section and kind of practice, which passages or questions it uses (by id), the answers, the flagged questions, the question on screen, the time used and whether the five-minute warning has shown. A full ACT also keeps its finished sections and which section is next. Nothing else: no names, and no highlights, crossed-out or hidden choices.
- **When:** as soon as a section begins; then at most every 30 seconds while something changes, and at least once a minute while the clock runs; at once when the page is hidden or closed (sent with `keepalive`, so it finishes after the page is gone); and when a full ACT moves to the next section or the break. Finishing a section (or the whole full ACT) clears it.
- **Picking it up:** after a matching code and PIN, "Pick up where you left off?" says what is unfinished (for example "You have an unfinished full ACT. You were on question 12 of 45 in the Math section, with 31:40 left.") and when it was last saved.
  - **Pick up where I left off** opens the section at the question on screen, with the answers and flags, and the clock going on from the last save. In a full ACT the finished sections are kept for the report; if the student had finished a section (or was on the break), the next section's directions open with "Welcome back."
  - **Start over** deletes the unfinished practice and goes on to whatever the student chose. Sections already finished stay in the history.
- A saved practice is offered for 7 days, and only if every passage and question in it is still in the banks; otherwise the student goes straight on.
- Without a code (Practice without a code), nothing is saved, as before.
- **Leaving partway through:** the ZornScience logo (which stays clickable during a test) asks "Leave the test?" in the page's own dialog when a practice is under way (or a full ACT is between sections). With a code it says the progress is saved and can be picked up with the code and PIN, and saves it at once before leaving; without one it says the answers will be lost. Stay in the test (focused first) or Escape returns to the test, with focus back on the logo. Outside a test the logo just goes to zornscience.org.

## Class sets for teachers
With codes on, the home screen has a **For teachers** section with **Make class codes**, which opens the class set screen (also at `/act/#teachers`, so it can be linked directly).

- A teacher enters the **Number of students** (1 to `history.classMax`, 50) and, if they like, a **Class name** such as Period 3 Chemistry, and selects **Make class codes**. The page checks the number before sending anything.
- The plugin makes that many codes and PINs and returns them with two files, which the page offers as **Download PDF to print** and **Download CSV file**:
  - the PDF has the ZornScience logo and name, the class name and date, how students use the codes, and a row per student with their code and PIN and blank Last name and First name columns, with the ACT trademark notice and a page number on every page;
  - the CSV file has a `Code,PIN` header, then the code in the first column and the PIN in the second.
- The screen also lists the codes and PINs in a table, with the warning "Download the PDF and the CSV file now. The PINs will not be shown again after you leave this page." Make another class set and Back to start leave the list behind for good.
- Students choose **Yes, I have a code and PIN** and type the code and PIN from their row. Class codes are ordinary codes.
- **Limits, so no one can make codes without end** (all set on the plugin's admin page): at most 50 students in one set, 5 sets an hour from one network address, and 2,000 new codes in any 24 hours for the whole site, counting students' own codes too. A request over a limit is refused before any code is made, and the screen says to try again in an hour, or tomorrow. Existing codes keep working.
- The class name is sent only so it can be printed in the PDF and used in the file names; the plugin does not save it. No student names are asked for.
- Keep `history.classMax` in `config.js` the same as "Most students in one class set" on the admin page. If they differ, the plugin's number wins and the page says so.

## Files
| File | What it holds |
|---|---|
| `index.html` | Page shell: brand band with the ZornScience logo and "Test Prep", the app area, and the trademark footer. |
| `data.js` | Every word a student sees (`ui`), and for each section its own words, skill names and tips, and passage types (`sections`). |
| `config.js` | For each section: question count, minutes, raw to scale conversion, national average and benchmark, the full section's mix, and practice set sizes. Also the full ACT order, the break, the composite average, and Science's national ranks. **Refresh each fall** (see the comment at the top). |
| `bank-english.js`, `bank-math.js`, `bank-reading.js`, `bank-science.js` | The question banks, one per section. `act.js` loads a section's bank the first time it is needed (not from `index.html`). |
| `act.js` | Home, start screens, the section, the score reports, the full ACT, practice codes and history, and the figure drawing (graphs, tables, diagrams). |
| `history-api.js` | The only network code: asks the WordPress plugin for a new code, a code's history, to save an attempt, or for a class set. |
| `act.css` | Layout, light and dark colors. |
| `fonts/` | Atkinson Hyperlegible, regular, bold and italic, Latin subset (SIL OFL 1.1). |

## Assumptions and departures from the brief
- **Data files are `.js`, not `data/passages.json`.** Every page in the repository has the same Content-Security-Policy with `connect-src 'none'`, and the house rules forbid `fetch`, so a page cannot load a JSON file. `data.js`, `config.js` and the bank files hold plain object literals in JSON shape, handed to the page with one-use events like the other activities. New passages and questions are added to a bank file without touching app code.
- **Does not use the shared activity engine.** The engine runs step-by-step practice with a periodic table; this tool works differently. Like the Periodic Table, it loads `shared/zsa-base.css` and `shared/zsa-embed.js` and follows the house rules: strict IIFEs, no globals, no `innerHTML`, no inline styles or scripts, no storage, cookies, analytics or outside requests.
- **Fonts are local.** The CSP blocks Google Fonts. Body text is Atkinson Hyperlegible (bundled), headings use the site's Inter, and numbers in the clock and data use the system monospace font. The prototype's Lexend and IBM Plex Mono were dropped.
- **Dark mode is new to the site.** The other activities are light only. This page follows the device's light or dark setting, as the brief asks.
- **The magnifier is a zoom control, not a moving lens.** The brief allows this fallback when a true lens is unreliable. A lens needs either inline styles (against the house rules and the static tests) or HTML inside SVG `foreignObject`, which Safari draws in the wrong place when transforms are involved. Zoom works the same in every browser, with a keyboard and on touch screens, and it enlarges figures too.
- **Keyboard highlighting needs a text selection.** Pages that are not editable have no keyboard text cursor unless caret browsing is on (F7 in Chrome, Edge and Firefox; on a Chromebook, Ctrl+Search+7 or the accessibility settings). With it on, select with Shift and the arrow keys, then press Highlight selection.
- **Line reader and zoom are simplified on phones.** Below 900 px the passage is not its own scrolling pane, so the line reader band sits over the passage and scrolls with the page, and a zoomed passage scrolls sideways inside itself.
- **Flag for review came in milestone 2, not 3.** The navigator and review screen show flags, so they could not be tested without it.
- **The directions are original wording,** covering the same points as a test's directions (passages and questions, time, no calculator, guessing) plus how to use this interface.
- **"Full practice set" is now "Mixed practice".** It picks one passage of each type (all three, with the current bank) and shows an estimated score range when the set has at least 15 questions. The full 40-question section stays hidden until the bank has 7 reviewed passages.
- **Practice codes depart from the brief's "no backend" rule, at Nick's request (2026-10-24), after his district approved them.** Scores go to a WordPress plugin on zornscience.org only when a student uses a code; see Practice codes above. Nothing is stored in the browser.
- **No recovery after a refresh.** Recovering an attempt in progress after a refresh (allowed by the brief) is not built. It would need an exception to the house rule and to `tests/unit/static.test.js`.
- **One explanation reworded.** The prototype's catalase claim question said "Choice G has a false reason". Letters depend on where a passage lands in a set (in a mixed set that question can be number 11, lettered A to D), so it now says "The other \"Yes\" choice". A unit test stops explanations from naming a letter.
- **Difficulty ratings are mine.** The brief's data shape has `difficulty` (1 to 3). The prototype had none, so I rated each existing question; please check them.
- **All fourteen passages are `reviewed`:** the seven of the first section (the three from the prototype, and the four written in milestone 5, approved by Nick on 2026-10-16) and the seven of the second section (milestone E, approved by Nick on 2026-10-24). Change any to `draft` to hide it from students; the Full section mode hides itself if the reviewed bank can no longer make a 40-question section.
- **Math notation is HTML, not MathML.** Fractions and roots are text in styled spans, with screen reader words ("over") in visually hidden text. They look the same in every browser, zoom with the page, and can be highlighted. MathML would need a new namespace allowance in the static tests and renders differently across browsers.
- **The folder moved from `act-science/` to `act/`** (Nick's choice, 2026-10-24). `act-science/index.html` is a redirect to `act/#science`, like the retired Ionic Formula Builder.
- **Score conversions for English, Math and Reading are approximate,** modeled on typical past ACT forms and scaled to the enhanced ACT's lengths (50, 45 and 36 questions). Each report says so.
- **Percentiles use ACT's 2026-2027 national ranks** (from the "ACT Score National Ranks" PDF Nick supplied, based on graduates of 2024, 2025 and 2026) for English, Math, Reading, Science, the composite and STEM. The ELA score (English, Reading and Writing averaged) and the Writing ranks are not used, because this tool has no Writing test. The national averages shown beside each score are still the class of 2025 averages from the ACT Profile Report; the ranks PDF lists slightly different means (English 18.4, Math 19.0, Reading 20.0, Science 19.5, composite 19.1) because it covers three graduating classes.
- **No practice history codes yet.** The 6-character code idea is on hold until Nick checks with his district. Nothing is stored.
- **Embedded field-test questions are not included.** The real ACT adds a few unscored questions to each section; this practice scores every question.
- No en or em dashes anywhere (also checked by `tests/unit/static.test.js`).

## Science passages
| Passage | Type | Topic | Questions | Figures | Status |
|---|---|---|---|---|---|
| Catalase and Temperature | Data Representation | Biology | 6 | line graph, table | reviewed |
| Antacid Tablet Reactions | Research Summaries | Chemistry | 6 | 3 tables | reviewed |
| The Candle in the Jar | Conflicting Viewpoints | Chemistry | 5 | diagram, 3 viewpoints | reviewed |
| Dissolved Oxygen in Water | Data Representation | Earth and space science | 6 | line graph, table | reviewed |
| Solar Panel Output | Data Representation | Physics | 6 | bar graph, scatter plot | reviewed |
| Carts on a Ramp | Research Summaries | Physics | 6 | 3 tables | reviewed |
| Salt and Radish Seed Germination | Research Summaries | Biology | 5 | bar graph, table | reviewed |
| Air Pressure and Boiling Water | Data Representation | Earth and space science | 6 | line graph, table | reviewed |
| Exercise and Heart Rate | Data Representation | Biology | 6 | line graph (2 series), table | reviewed |
| Pendulum Swings | Data Representation | Physics | 6 | scatter plot, table | reviewed |
| How Fast Sugar Dissolves | Research Summaries | Chemistry | 6 | 3 tables | reviewed |
| Yeast and Balloons | Research Summaries | Biology | 6 | table, bar graph | reviewed |
| Keeping Water Warm | Research Summaries | Physics | 5 | 2 tables | reviewed |
| Where the Moon Came From | Conflicting Viewpoints | Earth and space science | 5 | 3 viewpoints | reviewed |

**Second section (milestone E, reviewed 2026-10-24).** The seven passages make a second full section on their own: 3 Data Representation (6, 6, 6), 3 Research Summaries (6, 6, 5) and 1 Conflicting Viewpoints (5), 40 questions, with the correct answer in each of the four positions 10 times. With all 14 reviewed, the Full section mode picks any mix of 3, 3 and 1 that adds up to 40, so students get many different sections.

How the milestone E data were made consistent:
- **Air pressure:** pressures follow the standard atmosphere (101 kPa at sea level, 54 kPa at 5 km), and the boiling points drop about 3.3°C per 1,000 m, close to measured values.
- **Heart rate:** plausible values for a fit and a less fit teenager; the fitter student has the lower resting rate and the faster recovery.
- **Pendulum:** periods follow T = 2π√(L/g) to two decimals, mass has no effect, and release angles of 20° and 40° lengthen the period slightly (2.03 s and 2.07 s), as the exact formula predicts.
- **Sugar, yeast and insulation:** each experiment changes one factor; the sugar and insulation experiments share a trial that appears in more than one table, and yeast production peaks at 35°C and stops at 55°C.
- **Moon:** the introduction's facts (Moon rocks like Earth's mantle, nearly identical oxygen isotopes, a small iron core) are standard. Scientist 1 is the giant-impact idea most scientists accept today; the other two are older ideas, presented here without saying which is right.

The original seven, reviewed, make the first full section: 3 Data Representation (6, 6, 6), 3 Research Summaries (6, 6, 5) and 1 Conflicting Viewpoints (5), 40 questions. With today's bank every full section uses all seven passages, in a random order. Adding more reviewed passages gives the Full section mode other combinations to choose from, as long as one adds up to exactly 40 questions.

### Reviewing a draft
1. Open the page with `?drafts=1` (on the live site: https://activities.zornscience.org/act/?drafts=1, then pick a section). A Review drafts list under the modes shows every passage (or, in Math, every question) and its status; each button starts it on its own, untimed. While the list shows, the practice modes use drafts too, so a teacher can try a mixed set or a full section before approving anything. Students never see this list or any draft.
2. Answer the questions, end the section, and use the answer review (Show with passage) to read every explanation beside the passage.
3. To approve a passage or question, change its `status` from `"draft"` to `"reviewed"` in its bank file. To fix one, edit its text there; `npm run test:unit` checks the shape.

How the milestone 5 passages' data were made consistent:
- **Dissolved oxygen:** the solubility curves follow published O<sub>2</sub> solubility values for fresh water and seawater (35 parts per thousand) in contact with air. The lake's surface reading (8.4 mg/L at 24°C) is close to saturation, and the cold deep water is low in O<sub>2</sub>, as in a summer-stratified lake.
- **Solar panel:** output is highest near a 45° tilt on a clear day and changes little with angle on a cloudy day (diffuse light). Efficiency falls about 0.09 percentage points per °C, a typical value for silicon panels.
- **Carts on a ramp:** speeds follow v² = 0.92 × 2gh − 0.10 (rolling wheels and a little friction), so speed grows with height but less than in proportion; mass barely matters; rougher surfaces are slower.
- **Radish seeds:** every percent is a whole number of 50 seeds. Experiment 2's 25°C row matches Experiment 1, and Experiment 3's 24 of 50 matches Experiment 1's 48% at 100 mM.

## Writing questions
Add to a bank file with `status: "draft"`. Write symbols as characters (°C, ≈, π, −), not HTML entities. Explanations must not name a choice letter (letters depend on where a question lands in a set). Every question has `skill`, `difficulty` (1 to 3), `stem`, four different `choices`, `answer` (0 to 3) and `explanation`. `npm run test:unit` checks the shape.

**Science** (`bank-science.js`): passages with 5 to 7 questions, easiest first, and a `topic`.

```js
{id: "slug", type: "Data Representation", title: "...", topic: "Biology", status: "draft",
  body: [ /* blocks, below */ ],
  questions: [{skill: "data", difficulty: 1, stem: "...", choices: ["", "", "", ""], answer: 2, explanation: "..."}]}
```

**English** (`bank-english.js`): passages with exactly 10 questions. In the text, `<u3>words</u3>` underlines a part for the passage's third question, and `<b3/>` puts boxed number 3 at a spot. Numbers run in order through the passage. A question about an underlined part may have an empty stem, and then its first choice must be `"NO CHANGE"`. A question about a boxed spot or the whole passage needs a stem. Types: Narrative, Informative, Argument. Skills: `punct`, `grammar`, `structure`, `style`, `development`, `organization`.

**Math** (`bank-math.js`): single questions, each with an `id` and `status`, and an optional `figure` (any figure block below). Stems and choices may use `<frac>top|bottom</frac>` and `<sqrt>...</sqrt>` as well as `<sub>`, `<sup>`, `<em>` and `<strong>`. List number choices from least to greatest. Skills (also the type shown in the drafts list): `number`, `algebra`, `functions`, `geometry`, `stats`, `essential`.

**Reading** (`bank-reading.js`): passages with exactly 9 questions and `numbered: true`. Every `text` block is a numbered paragraph; a `note` block is the italic line above. Use `heading` blocks ("Passage A", "Passage B") for paired passages. Types: Prose Fiction, Social Science, Humanities, Natural Science. Skills: `main`, `detail`, `infer`, `vocab`, `purpose`, `structure`.

| Block `kind` | Fields |
|---|---|
| `text` | `html` |
| `note` | `html` (Reading: the italic line above a passage) |
| `heading` | `text` (for "Experiment 1", "Passage A" and similar) |
| `viewpoint` | `label` ("Student 1"), `html` |
| `table` | `caption`, `headers` (list), `rows` (list of lists, same width as `headers`) |
| `lineChart` | `caption`, `xLabel`, `yLabel`, `x` (list), `yMax`, `yStep`, `series: [{name, values}]` (1 to 4 series). Series get a color and a marker shape (circle, square, triangle, diamond) in order, with a legend, so color is never the only cue. Screen readers get the values as a table. |
| `scatter` | `caption`, `xLabel`, `yLabel`, `xMin`, `xMax`, `xStep`, `yMin`, `yMax`, `yStep`, `series: [{name, points: [[x, y], ...]}]`. Points only, no line. A legend appears with more than one series. |
| `barChart` | `caption`, `xLabel`, `yLabel`, `categories` (labels under the bars), `yMax`, `yStep`, optional `yMin`, `series: [{name, values}]`. Grouped bars; the second and later series are striped, so they differ without color. A legend appears with more than one series. |
| `diagram` | `caption`, `label` (spoken description), `viewBox: [width, height]`, `shapes`: `path` (`d`), `rect` (`x, y, w, h`), `line` (`x1, y1, x2, y2`), `circle` (`cx, cy, r`), `text` (`x, y, text`, optional `size`, `anchor`). `fill` and `stroke` are named tones (`surface`, `water`, `line`, `ink`, `blue`, `muted`) so they follow dark mode; `width` is the stroke width. |

## English passages (milestone B)
Ten original passages, 100 questions, all reviewed (approved by Nick on 2026-10-24). The Full section picks any five passages that add up to 50 questions.

| Passage | Type | Questions by skill |
|---|---|---|
| The Library That Lends Seeds | Informative | punctuation 1, grammar 3, sentence structure 1, word choice 2, topic development 2, transitions 1 |
| Saturday Bread | Narrative | punctuation 2, grammar 2, sentence structure 2, word choice 1, topic development 2, transitions 1 |
| Bring Back the Drinking Fountain | Argument | punctuation 3, grammar 2, sentence structure 2, topic development 2, transitions 1 |
| The Woman Who Mapped the Sea Floor | Informative | punctuation 3, grammar 2, sentence structure 1, word choice 1, topic development 3 |
| The Bike Shop on Fifth Street | Narrative | punctuation 3, grammar 1, sentence structure 2, word choice 1, topic development 2, transitions 1 |
| Cooking Belongs in High School | Argument | punctuation 2, grammar 2, sentence structure 1, word choice 2, topic development 2, transitions 1 |
| The Monarch Relay | Informative | punctuation 3, grammar 3, word choice 1, topic development 2, transitions 1 |
| When the Lights Went Out | Narrative | punctuation 2, grammar 3, sentence structure 1, word choice 1, topic development 2, transitions 1 |
| Turn Down the Lights | Argument | punctuation 3, grammar 2, sentence structure 1, word choice 1, topic development 2, transitions 1 |
| The Ditch That Changed a Nation | Informative | punctuation 1, grammar 3, sentence structure 2, topic development 3, transitions 1 |

Across the bank: punctuation 23, grammar and usage 23, sentence structure 13, word choice and style 10, topic development 22, organization and transitions 9, close to the real test's weight on Conventions of Standard English (about half). Difficulty: 35 easy, 49 medium, 16 hard. The correct answer is the first, second, third and fourth choice 23, 28, 26 and 23 times; NO CHANGE is correct in 17 of the 78 questions that offer it. Every passage has at least one question about adding a sentence or about the essay's goal.

Facts in the informative passages (Marie Tharp, monarch migration, the Erie Canal) follow standard published accounts; numbers are rounded the way they usually are ("about 363 miles", "as far as 3,000 miles", shipping cost "about $100" to "about $10" a ton).

## Math questions (milestone C)
90 original questions, all reviewed (approved by Nick on 2026-10-24): the 8 samples from milestone A and 82 new ones. Practice questions uses 10 at a time, Mixed practice 15, and the Full section 45 of the 90.

| Skill (ACT reporting category) | Questions | Topics |
|---|---|---|
| Integrating essential skills | 30 | rates and unit rates, percents (of, change, discount and tax, repeated change), ratios and proportions, unit conversion, averages, scale, simple interest, mixtures, work rates, perimeter and area in context, estimation |
| Algebra | 14 | linear equations and inequalities, slope and lines, systems (including no solution), expanding and factoring, quadratic equations, rational equations, solving formulas |
| Geometry | 14 | angles, triangles and the Pythagorean theorem, parallel lines (with a figure), area and volume, circles, distance and midpoint, circle equations, right-triangle trigonometry |
| Functions | 13 | evaluating and composing functions, a table of values, intercepts, vertex form, domain, exponential growth, a graph of change over time, maximum height, inverses, logarithms, what a model's numbers mean |
| Statistics and probability | 10 | mean, median and range, probability, counting, a bar graph, a two-way table, a scatter plot with a line of fit |
| Number and quantity | 9 | absolute value, exponent rules, scientific notation, simplifying roots, complex numbers, rational exponents, irrational numbers, least common multiple |

That is a third essential skills and two thirds Preparing for Higher Math, close to the real test. Difficulty: 23 easy, 44 medium, 23 hard; sets put easier questions first. The correct answer is the first, second, third and fourth choice 23, 26, 19 and 22 times. Number choices run from least to greatest, as on the ACT. Every numeric answer (49 of the 82 new questions) was computed independently and checked against the marked choice while the bank was written. Figures: a triangle, parallel lines, a table of function values, a line graph, a bar graph, a two-way table and a scatter plot.

## Reading passages (milestone D)
Eight original passages, 72 questions, all reviewed (approved by Nick on 2026-10-24): two of each ACT Reading type. The Full section picks one passage of each type.

| Passage | Type | Notes |
|---|---|---|
| The Tuba | Prose Fiction | A new student and an old tuba |
| Open Late | Prose Fiction | A night shift at a diner that never closes |
| The Invention of the Weekend | Social Science | Saint Monday, the Saturday half-holiday, Ford's five-day week, the Fair Labor Standards Act |
| Why Waiting Feels Long | Social Science | The psychology of waiting in line |
| Hands Off? | Humanities | A paired set: Passage A argues for letting visitors touch some objects, Passage B for protecting originals and using replicas. Paragraphs are numbered straight through both. |
| Slow Letters | Humanities | A personal essay about learning calligraphy |
| The Hummingbird's Night Budget | Natural Science | Torpor in hummingbirds (the milestone A sample) |
| Color Without Seeing It | Natural Science | How octopuses change color, and how they match colors they may not see |

Each passage has 9 questions. Across the bank: details 16, inferences 15, author's purpose and point of view 14, structure and comparing texts 10, main ideas 9, words in context 8. Difficulty: 16 easy, 33 medium, 23 hard. The correct answer is each of the four choices exactly 18 times. Passages are full length, 600 to 800 words each (621 to 777 now), like real ACT Reading passages, so a timed section has realistic pacing. A unit test keeps every passage in that range and checks that every phrase an explanation quotes is really in the passage.

Facts in the nonfiction passages follow standard published accounts: Henry Ford's five-day, forty-hour week (1926) and the Fair Labor Standards Act (1938; overtime after 44 hours, then 40 by 1940); octopus chromatophores, the colorblindness experiments with cuttlefish, and the 2015 finding of light-sensitive proteins in octopus skin; hummingbird torpor. The airport baggage story in "Why Waiting Feels Long" is presented as "one often-told story," as it is usually told.

## Other draft samples (milestone A)
None left: every section now has its full draft bank.

## Scoring
Percent correct is scaled to the section's raw score (50, 45, 36 or 40 questions) and converted with that section's `conv` in `config.js`. Percentiles come from each section's `rank` table, and the full ACT's composite and STEM percentiles from `compositeRank` and `stemRank` (ACT's 2026-2027 national ranks).

| Mode | Estimate |
|---|---|
| Practice | None. Percent correct and the section's national average and benchmark (for Science, a plain-language comparison: students near the national average get about half right; at the benchmark, about two thirds). |
| Mixed practice, 15 or more questions | A range: the conversion of the raw score minus and plus a tenth of the section's questions (4 in Science, 5 in English), the percentile of the middle where there are ranks, and the disclaimer about small samples. |
| Full section | One estimated score, and its percentile where there are ranks, with a disclaimer that real forms are scaled differently. |
| Full ACT | Each section's score and percentile, the composite (English, Math and Reading averaged and rounded) and its percentile, and the STEM score and percentile when Science was taken. |

Every section report shows number and percent correct, time used against ACT pace, a note if time ran out, a bar per skill seen, tips for the two weakest skills plus test-day habits, and every question with the student's answer, the correct answer and the explanation.

| Section | National average (class of 2025) | Benchmark |
|---|---|---|
| English | 18.4 | 18 |
| Math | 18.9 | 22 |
| Reading | 20.0 | 22 |
| Science | 19.6 | 23 |
| Composite | 19.4 | |

## Answer view
Each question in the answer review has a Show with passage button (Show question in Math). It opens the question read-only in the test layout, with its passage beside it (including the student's own highlights and the zoom they used). The question shows Correct, Missed or Blank, the four choices with "Your answer" and "Correct answer" marked (by border style and words, not only color), the explanation and the skill. Previous, Next and the navigator move through every question; in this view each number is read as "Question 5, correct", "missed" or "not answered" and shows a check or cross mark. Back to score report (top bar), or Next on the last question, returns to the report with focus on that question's button. Nothing can be changed.

## Keyboard and screen readers
- Each question is a fieldset whose legend is the stem. Its choices are native radio buttons: Tab reaches the group, arrow keys choose. Each choice is read with its letter ("A. 20°C").
- The passage pane scrolls on its own on wide screens, so it is a labeled region ("Passage II") in the Tab order.
- The navigator is a toolbar with one Tab stop. Arrow keys move between numbers, Home and End go to the first and last, and Enter or Space opens that question.
- Previous and Next keep focus on the button and announce "Question 6 of 17" in a polite live region, so a keyboard user can step through quickly. Opening a question from the navigator or the review screen moves focus to its heading. Starting the section, the review screen and the score report move focus to their heading. Nothing moves focus on first load.
- Flag for review is a toggle button (`aria-pressed`). The timer has `role="timer"`.
- Tools: see the table above. Highlighting, clearing and zoom changes are announced in the polite live region.
- Ending the section asks on the page, never with a `confirm()` dialog.

## Changelog
1.11.0: Picking up an unfinished practice (Nick's request): with a code and PIN, the practice in progress is saved as the student works, and logging in again offers to pick it up at the same question with the same answers, flags and time, including partway through the full ACT. Needs plugin 1.4.0. The top banner no longer has a "ZornScience home" link: the ZornScience logo goes to zornscience.org, and the section name ("ACT Practice", or "ACT Math" in a section) goes to the ACT Practice home page. On a phone the section name stays and "Test Prep" makes room. Partway through a test, the logo asks "Leave the test?" first.
1.10.0: Every drafted question is now reviewed and live (Nick's approval, 2026-10-24): 100 English, 90 Math, 72 Reading and 40 more Science questions. Every section now offers all its modes, and the full ACT opens from the home screen (milestone F). `?drafts=1` still shows the review list, now with every item Reviewed.
1.9.0: Practice codes are on for everyone, and `?codes=0` turns them off for one visit. Class sets for teachers (Nick's request): a For teachers section on the home screen and a class set screen at `#teachers`, where a teacher makes 1 to 50 codes and PINs at once and downloads a ZornScience PDF to print (with blank last and first name columns) and a CSV file (code, PIN). Needs the plugin's version 1.3.0, which limits class sets per network per hour and new codes per 24 hours for the whole site, and lets Nick look up a forgotten PIN.
1.8.0: Practice codes now have a four-digit PIN (Nick's request). Before any practice, students are asked whether they have a code and PIN: a matching pair starts the practice, a wrong one never does (and the same answer is given for an unknown code), a new code and PIN are shown once with a warning to write them down or take a picture, and practicing without a code warns that scores stay only until the window is closed (this visit's scores can still be viewed). The code and PIN are never shown again. Every request to the plugin is now a POST, so a PIN is never in a web address. Needs the plugin's version 1.1.0, which also deletes codes inactive for a year, with their PINs and scores, and has a Delete inactive codes now button.

1.7.0: Practice codes (Nick's request, approved by his district): an optional six-character code saves each finished section to the ZornScience ACT Practice History WordPress plugin (new, in `wordpress/zornscience-act-history/`), and a history screen shows score changes over time. Off until the plugin is installed (`history.enabled`), and testable with `?codes=1`. The history chart uses a fifth marker shape (a ring) for the composite.

1.6.0: Percentiles for every section, the composite and STEM, from ACT's 2026-2027 national ranks (supplied by Nick). Science percentiles move from the 2024-2025 table to the 2026-2027 one (for example, a 19 is now the 54th percentile, not the 52nd). The full ACT report shows the composite's percentile, the STEM score's, and each section's.

1.5.0: A second Science section (milestone E): seven new passages, 40 questions, as drafts (Air Pressure and Boiling Water, Exercise and Heart Rate, Pendulum Swings, How Fast Sugar Dissolves, Yeast and Balloons, Keeping Water Warm, Where the Moon Came From). A unit test checks that the reviewed passages and the drafts each make a full section on their own.

1.4.1: Every Reading passage lengthened to 600 to 800 words (Nick asked for full-length passages). Paragraphs, questions and answers are unchanged; each paragraph was expanded in place. New unit checks keep passages in that range and make sure quoted phrases in explanations match the passage.

1.4.0: The Reading bank (milestone D): seven new passages, for 8 passages and 72 questions, as drafts, including a paired Humanities set. With `?drafts=1`, every section can now make a full section, so the full ACT can be tried from the home page. Browser tests play every Reading passage and a 36-question Reading section from the drafts.

1.3.0: The Math bank (milestone C): 82 new questions, for 90 in all, as drafts. Comparison signs (as in "x < 5") are allowed in question text. Browser tests play every Math question on its own and check a 45-question Math section from the drafts.

1.2.0: The English bank (milestone B): nine new passages, for 10 passages and 100 questions, all drafts. The sample passage's first question now has its answer in a different position. Browser tests play every English passage and a 50-question English section.

1.1.0: ACT Practice (milestone A of the full ACT). The folder moved from `act-science/` to `act/`, with a redirect from the old address. A home screen with the full ACT and the four sections; English (numbered underlined parts that follow the question), Math (one question at a time, fractions, roots and figures), and Reading (numbered paragraphs) on the same test platform; per-section words, skills, tips, timing, conversions, averages and benchmarks; the full ACT with a 10-minute break, optional Science, a composite and STEM score, and links to each section's report. The Science bank moved to `bank-science.js` unchanged. Draft samples for English, Math and Reading. `?drafts=1` now lets the practice modes use drafts too.

1.0.1: The header shows the ZornScience logo in place of the "Zs" tile, next to "Test Prep".

1.0.0: All seven passages reviewed, so the Full section (40 questions, 40 minutes, one estimated score and percentile) is on (milestone 6). End-to-end tests on the real bank. Screen reader data tables no longer widen the page on narrow phones, and a table that has to scroll sideways becomes a labeled region in the Tab order.

0.5.0: Four draft passages (milestone 5): Dissolved Oxygen in Water, Solar Panel Output, Carts on a Ramp, Salt and Radish Seed Germination. Bar graphs and scatter plots. A Review passages list with `?drafts=1`. Unit checks for the new figures, for difficulty order and topic spread, and that the bank can make a full section once reviewed.

0.4.0: Score report connected to the modes (milestone 4). Answer view: any question opens read-only beside its passage, with Previous, Next and a results navigator, and returns to its place in the report. Full section mode (one estimated score and percentile) built and hidden until the reviewed bank has the right 7 passages. Darker green in light mode for contrast on the Correct tags.

0.3.0: Tools (milestone 3). Highlighter with three colors, erase and clear; line reader with drag, resize and keyboard control; answer eliminator; answer masking; passage zoom from 100 to 200 percent. Passages and questions are now built once per attempt so all marks stay.

0.2.0: Test interface (milestone 2). Directions screen and Directions dialog; one question at a time with the passage beside it; top bar with section and passage label, timer, Hide timer and Directions; fixed bottom bar with Previous, a numbered navigator and Next across passages; Flag for review; review screen with links back and an on-page End section confirmation; countdown with a 5-minute notice and a clean end at 0 in mixed practice, count-up in one passage. Replaces the passage pages and the blank-question warning.

0.1.0: Prototype ported into the repository (milestone 1). Question bank in `data.js`, scoring values in `config.js`, figures drawn from data, ZornScience branding, trademark footer, light and dark mode, local fonts.

## Reading passage corrections, December 31, 2026

In version 1.12.4. The 1938 Fair Labor Standards Act required "many employers" to pay overtime, not "most" (the U.S. Department of Labor says it covered about one-fifth of the labor force), and the answer to that question says "many workers" to match. Human eyes have three types of cone cells, "the cells that sense color," not three types of light-sensitive cell, since they also have rods. No answer key changed.
