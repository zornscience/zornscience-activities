# Deadline Decoder

Version: 1.1.0

Learn what Early Action, Restrictive Early Action, Early Decision, Early Decision II, Regular Decision, rolling admission and priority deadlines mean, which ones are binding, and what to do by when. For high school students (mainly AVID 11 and 12) and their families. English and Mexican Spanish (`?lang=es`).

Linked from zornscience.org: Students > After High School > Deadline Decoder (English and Spanish pages embed this tool with `?embed=1`), and the "About this activity" section links back to Four-Year Colleges and the After High School hub.

## What the student does

1. Sees three made-up colleges (Early Decision, Early Action and a priority deadline) with real-looking dates for the coming fall, so the page works on first load. Start blank clears them.
2. Checks today's date, which is filled in from the device clock and can be changed to see the plan on another day.
3. For each college (up to 6), picks the kind of deadline and types the dates they know: application (or priority) deadline, financial aid priority deadline, the date the college sends its decision, and the reply deadline (for Early Decision, the deadline to confirm and pay the deposit). Every date is optional.
4. Reads for each college whether it is binding, what it means, and two things to watch out for.
5. Follows one list of what to do by when, for all colleges, sorted by date, with a countdown ("in 7 days", "3 days ago"). The page says which deadline is next.
6. Reads the guide (all seven kinds, opened one at a time) and the "Before you commit" checklist.

## The rules (model.js)

- Binding: Early Decision and Early Decision II. Not binding: Early Action, Regular Decision, rolling admission and priority deadline. Not binding with limits: Restrictive Early Action (it limits applying early to other colleges).
- Steps for one college: the application (or priority) deadline, the aid deadline, the decision date and the reply deadline, as typed. Our own advice is marked Suggested: ask the counselor to send the transcript and ask for recommendation letters (21 days before the application deadline), and, for binding kinds, check the price and talk with the family (28 days before) and compare the aid award with the net price before replying (on the decision date, or 7 days before the reply deadline when there is no decision date).
- The next deadline is the first typed (not suggested) date that is today or later.
- Warnings for one college: decision date before the application deadline, reply deadline before the decision date (or before the application deadline when there is no decision date), and an application deadline that has passed.
- Warnings across colleges: more than one Early Decision (or Early Decision II) college, Early Decision with Early Decision II (a second chance, use only if not admitted in the first round), and Restrictive Early Action together with another early kind.
- Dates are read as `2026-11-01` (what the date field gives) or `11/1/2026`. A date that is not a real day, or a year outside 2000 to 2100, is named under its field and left out of the plan. The model uses whole-day integer arithmetic and never reads the clock; the page passes today's date in.
- Dates are written "Nov 1, 2026" in English and "1 de noviembre de 2026" in Spanish.
- The example's dates follow the calendar: from July on, the coming fall; before July, the fall that just passed.

The tool teaches the words and the plan. It does not know any college's real dates or rules, and it says so on the page: every date and rule must be confirmed with each college.

## Accessibility

- Every field has a visible label, a hint and, when needed, an error linked with `aria-describedby` and `aria-invalid`. Dates use the browser's date field.
- Binding is never shown by color alone: each kind has a badge with its words. Past steps say "ago" and suggested steps say "Suggested".
- The lead sentence is announced in a polite live region when a date is left or a button is used, not on every key press.
- 44 px targets, no sideways scrolling from 320 px, and body text at 16 px or more.

## Privacy

Everything runs in the browser. Nothing is stored (no cookies or browser storage), sent (the page's CSP blocks all connections) or put in the address. There are no accounts, analytics or saved results. The Share link is a clean link to the tool, without the student's dates. Switching language keeps the typed dates (the page switches in place instead of reloading).

## Mexican Spanish

`copy.js` holds every string with its Spanish. Terms follow the Style Kit glossary (After High School): Acción Temprana, Decisión Temprana, Decisión Regular and admisión continua, each with the English name in parentheses on the labels. New terms (vinculante and no vinculante, Decisión Temprana II, Acción Temprana Restrictiva, fecha límite de prioridad, fecha límite para responder, fecha de notificación, depósito) were added to the glossary with their sources.

## Changelog

- 1.1.0: Early Decision affordability step. For Early Decision and Early Decision II, the plan adds a Suggested step to compare the aid award with the net price and ask about the college's release procedure (on the decision date, or 7 days before the reply deadline when there is no decision date), the guide and "Before you commit" list say to wait for the aid award, read your own college agreement and not count on being released, and the Spanish follows the Four-Year Colleges pages (Style Kit v1.143).
- 1.0.0: First version.
