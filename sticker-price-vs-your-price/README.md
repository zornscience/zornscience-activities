# Sticker Price vs Your Price

Version: 1.1.0

See how grants and scholarships change what a college really costs. For high school students (mainly AVID 11 and 12) and their families comparing college offers. English and Mexican Spanish (`?lang=es`).

Linked from zornscience.org: Students > After High School > Sticker Price vs Your Price (English and Spanish pages embed this tool with `?embed=1`), and the "About this activity" section links back to Paying for College and the After High School hub.

## What the student does

1. Compares up to 4 colleges. One college is edited at a time in tabs; the comparison cards show all of them side by side.
2. Types each college's yearly sticker price parts: tuition, fees, housing, food, books and supplies, transportation and personal expenses. Or starts from a real college's published costs: "Start from a real college's published costs" in each college's panel fills in only the costs of Joliet Junior College, Northern Illinois University, University of Illinois Chicago or University of Illinois Urbana-Champaign, and "Start with real colleges" loads all four. Aid, loans and work-study are never filled in; they come from the student's own aid offer, which replaces these estimates.
3. Types yearly gift aid in four groups: federal grants (such as Pell), state grants (such as Illinois MAP), from the college (institutional) and outside scholarships. Each award is marked renewable (every year) or one-time (first year only), and can be named.
4. Sees for each college: sticker price, gift aid, net price per year, the percent of the sticker price that gift aid covers, and a four-year estimate. The yearly cost increase for the estimate can be changed (default 3%, 0 to 15).
5. Types loans (federal, and Parent PLUS or private) and work-study. They are never subtracted from the price. "Money you still have to find or repay" shows them for each college, with a plain explanation of why they are not part of the net price, and what is left to pay from savings, family help or a job.
6. Reads where to get official numbers: each college's Net Price Calculator, the College Scorecard, and the FAFSA and aid offer. Results are labeled estimates.

## Calculations (model.js)

- Sticker price = the sum of the seven yearly costs.
- Gift aid in year 1 = every award. In years 2 to 4 = renewable awards only, at the same amount each year.
- Net price per year = sticker price minus gift aid, never below $0. When gift aid is larger, the card says so and suggests asking the college.
- Percent covered = gift aid divided by sticker price, rounded to a whole percent, at most 100%.
- Four-year estimate: year n costs sticker price × (1 + rate)^(n − 1); each year's net price is rounded to the dollar and never below $0; the estimate is their sum, so the "Year by year" table adds up exactly.
- Lowest net price (first year) and lowest four-year estimate are marked among colleges with costs entered and no amount that could not be read, ties included. When they are different colleges, a note explains why (one-time awards, or costs that rise while aid stays the same).
- Left to pay = net price minus loans minus work-study, never below $0.
- Amounts: blank is $0; "12500", "12,500" and "$12,500.75" are read (cents round); negative, unreadable and over $1,000,000 amounts show a message at the field, and the typed text is kept (also after switching tabs or language).
- A college with a cost or award amount that cannot be read is not compared: its card and its "Money you still have to find or repay" item say "Results incomplete" and name the field to fix, with a button that opens that field; it gets no badge, and the lead sentence names it after the ranking ("Not compared until an amount is fixed: ..."). A loan or work-study amount that cannot be read only stops that college's item in "Money you still have to find or repay". A yearly increase that cannot be read hides only the four-year outputs (four-year estimates, the year-by-year tables, the lowest four-year badge and the insight note) until it is fixed.

## Real colleges' published costs (model.js, PUBLISHED)

Each amount is copied from the college's own cost of attendance page, and the data keeps the source address, the year and the date it was checked. The panel shows a source note (who the college priced, the date checked, notes on how the lines were typed in, any loan fee left out, a link to the page and "When your aid offer comes, use its numbers instead."), and each card says "Published 2026-27 costs, checked December 11, 2026." Once the student changes a cost, both say the costs were changed. Filling in costs can be undone. A name the student typed is kept; a blank, example or other real college's name becomes the real college's name.

| College | Student | Source (checked December 11, 2026) | Sticker price here |
|---|---|---|---|
| Joliet Junior College | In-district, living with family | https://jjc.edu/getting-started/pay-school (2026/2027) | $16,566 (page total $16,618 minus $52 loan fees) |
| Northern Illinois University | Illinois resident, on campus | https://niu.edu/financial-aid/process/costs.shtml (2026-2027) | $33,798 (page total $33,872 minus $74 loan fees) |
| University of Illinois Chicago | Illinois resident, on campus, incoming full-time | https://financialaid.uic.edu/cost/cost-attendance-coa/ (2026-2027) | $41,946 (the page prints no total; its lines with $70 loan fees add up to $42,016) |
| University of Illinois Urbana-Champaign | Illinois resident, on campus, base rate, new in fall 2026, 12 hours | https://www.cost.illinois.edu/Home/Cost/R/U/Compare/12/120268/120268 | $37,992 (the page total) |

How the lines were typed in:

- Housing and food: every college gives one amount, typed under Housing, with Food $0 (NIU calls it living expenses: on-campus housing with the Huskie Block 19 meal plan).
- Loan fees are left out, because only a student who borrows pays them; the source note names the amount.
- JJC gives tuition and fees together ($4,590); they are split from its rates per credit hour for 2026-27 ($118 tuition and $35 fees, times 30 credit hours).
- UIUC counts transportation in "other expenses" ($2,500), typed under Personal expenses, with Transportation $0.
- NIU, UIC and UIUC charge more for some programs (differential tuition), which is not included; the note says so.

Updating every year (once each college posts its next cost of attendance, usually in winter or spring): open each source page, copy the new lines into PUBLISHED with the new year and checked date (and the new source address if it moved), update the table above and the expected numbers in tests/unit/sticker-price-vs-your-price.test.js, and bump the version. If a college changes how it splits the lines, update its notes. Adding a college: use its own cost of attendance page only, and keep at most 4 colleges so "Start with real colleges" fits.

## Example

On first load and after "Reset to the example": three made-up colleges, named "Example ..." so they cannot be mistaken for real ones. The numbers are invented to show three lessons: a private college with a high sticker price ends with a lower net price than the state university; the out-of-state university has the lowest first-year price only because of $15,000 in one-time awards, and the highest four-year estimate; and only the in-state colleges have an Illinois MAP grant. "Start blank" clears everything to one empty college. Reset, Start blank and Remove this college can be undone.

## Accessibility

- Every field has a visible label; money fields show a "$" that screen readers skip. Errors are linked with `aria-describedby` and `aria-invalid`.
- The college tabs follow the ARIA tabs pattern (arrow keys, Home, End). Each award row is a named group, and its Remove button names the award and group.
- Every bar has its dollar amount written above it; the bars are hidden from screen readers. The lowest net price has a text badge with a star, not only a green border.
- The lead sentence ("Lowest net price per year: ...") is announced in a polite live region when a field is left or a button is used, not on every key press.
- 44 px targets, no sideways scrolling from 320 px, and body text at 16 px or more.

## Privacy

Everything runs in the browser. Nothing is stored (no cookies or browser storage), sent (the page's CSP blocks all connections) or put in the address. There are no accounts, analytics or saved results. The Share link is a clean link to the tool, without the student's numbers. Switching language keeps the numbers (the page switches in place instead of reloading).

## Mexican Spanish

`copy.js` holds every string with its Spanish. Terms follow the live Spanish page "Ayuda financiera para la universidad" and the Style Kit glossary (After High School section): precio de lista, precio neto, beca, colegiatura, cuotas, vivienda, estudio y trabajo, calculadora de precio neto. New terms (ayuda gratuita, renovable, de una sola vez, ayuda institucional, becas externas, libros y materiales) were added to the glossary with their sources. Version 1.1.0 added costos publicados, del distrito, residente de Illinois, vivir en el campus, hora crédito and cargos de los préstamos federales (Style Kit v1.124). Real college names stay in English, as proper names. The example college names and award labels switch language while untouched. Links to the College Scorecard and StudentAid.gov say "(en inglés)".

## Changelog

- 1.1.0: Real college costs. "Start from a real college's published costs" fills in a college's costs from Joliet Junior College's, Northern Illinois University's, University of Illinois Chicago's or University of Illinois Urbana-Champaign's own 2026-27 cost of attendance, with the source, date checked and notes; "Start with real colleges" loads all four. Only costs are filled; aid stays the student's. Undo works for both. English and Mexican Spanish (new terms in Style Kit v1.124).
- 1.0.2: Spanish follows Style Kit v1.69: subvención for grants, beca for scholarships, becas y subvenciones for both, ayuda for an award of either kind, Programa Federal de Estudio y Trabajo at first use, and Subvención MAP de Illinois. No English or layout change.
- 1.0.1: An amount that cannot be read (such as "12,5OO" with a letter O) no longer counts as $0 in the comparison. Its college is marked "Results incomplete" beside the comparison, with the field to fix and a button to go there, and is left out of the lowest price badges and the lead sentence until it is fixed. A yearly increase that cannot be read hides the four-year outputs instead of using 3%.
- 1.0.0: First version.
