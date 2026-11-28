# Sticker Price vs Your Price

Version: 1.0.0

See how grants and scholarships change what a college really costs. For high school students (mainly AVID 11 and 12) and their families comparing college offers. English and Mexican Spanish (`?lang=es`).

Linked from zornscience.org: Students > After High School > Sticker Price vs Your Price (English and Spanish pages embed this tool with `?embed=1`), and the "About this activity" section links back to Paying for College and the After High School hub.

## What the student does

1. Compares up to 4 colleges. One college is edited at a time in tabs; the comparison cards show all of them side by side.
2. Types each college's yearly sticker price parts: tuition, fees, housing, food, books and supplies, transportation and personal expenses.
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
- Lowest net price (first year) and lowest four-year estimate are marked among colleges with costs entered, ties included. When they are different colleges, a note explains why (one-time awards, or costs that rise while aid stays the same).
- Left to pay = net price minus loans minus work-study, never below $0.
- Amounts: blank is $0; "12500", "12,500" and "$12,500.75" are read (cents round); negative, unreadable and over $1,000,000 amounts show a message and count as $0 until fixed.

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

`copy.js` holds every string with its Spanish. Terms follow the live Spanish page "Ayuda financiera para la universidad" and the Style Kit glossary (After High School section): precio de lista, precio neto, beca, colegiatura, cuotas, vivienda, estudio y trabajo, calculadora de precio neto. New terms (ayuda gratuita, renovable, de una sola vez, ayuda institucional, becas externas, libros y materiales) were added to the glossary with their sources. The example college names and award labels switch language while untouched. Links to the College Scorecard and StudentAid.gov say "(en inglés)".

## Changelog

- 1.0.0: First version.
