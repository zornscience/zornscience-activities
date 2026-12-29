# Virtual Lab Graphing Tool

Version: 1.2.11

On phones, the lesson example selector and Load sit beside the original chart. The plot title wraps above it and the remove buttons have 44 px targets. Downloaded graphs keep their SVG titles.

Version 1.2.10: In Spanish, dashed lines are "discontinua", the Style Kit word.

Version 1.2.9 keeps ticks apart past 2^53 (about 9 × 10^15), where the numbers themselves cannot hold every whole number. With x values of 1E17, 1E17 + 16 and 1E17 + 32, the 5-unit step gave ticks that rounded to the same numbers, so two pairs of ticks shared a label. The axis now takes the next round step the numbers can show (50 there). Steps the numbers can show, such as 0.5 near 1E15, are unchanged.

Version 1.2.8 prints enough digits on x-axis and y-axis tick labels that neighboring ticks never repeat, for narrow ranges far from zero.

Version 1.2.7 fixes two ways to lose or misread data. A tab inside a quoted value no longer decides the separator: it comes from tabs and commas outside quotes in the first record with something in it, so a comma-separated file whose quoted header holds a tab ("Time<tab>(seconds)","Temperature (C)") imports instead of failing with "Unexpected text after a quoted CSV value." And the EN / ES links now ask before the reload once anything has been entered (a value in the table, a label or text in the paste box), with a message that names the data ("the data you entered will be lost"), where the table used to empty without a warning.

Version 1.2.6 makes a large import fast: the rows are built together, attached in one step and numbered once, where each added row used to renumber and relabel every row before it (about 375,000 label changes for 500 points, seconds with the page blocked on a slow device). The table, its accessible names and the chart are the same.

Version 1.2.5 fixed three import edge cases. A first row is read as axis labels only when both cells are text, so numbers out of range (1e101) in the first row get the out-of-range message instead of silently becoming labels and dropping that measurement. The separator (tab or comma) comes from the first line with data, so tab-separated rows after a blank line import. Messages name the line as pasted or in the file, counting blank lines, the header and line breaks inside quotes. A failed import still leaves the table and the axis labels as they were.

Version 1.2.4 reports only the cell at fault. A number written with a decimal comma (1,5) marks that one cell, and the message names it ("row 1, x value") and shows the accepted format (1.5, not 1,5), in English and Spanish. Import errors are attached to the paste box (and the file button) and mark it invalid, a failed import leaves the table as it was, and the messages name the line, the cell and the fix: a comma is always a column separator, so a decimal comma in a comma-separated line is explained as that, and a semicolon is named as the wrong separator.

Version 1.2.3 improves keyboard and screen reader access. Every focusable element, including summaries, text areas and custom controls, now shows the same visible focus ring (`shared/zsa-lab-a11y.css`), a blue ring with a white gap that reads on light and dark panels and in high contrast mode. `tests/e2e/labs-a11y.spec.js` now checks this lab in English and Mexican Spanish with axe-core, the Tab order, a visible focus indicator on every stop, names and states of custom controls, and text alternatives for drawings. The science, scoring and any completion code are unchanged.

Version 1.2.2 adds search engine tags to the page head: a canonical link to the clean activity address, English and Spanish hreflang links (Spanish is ?lang=es), and a English and Mexican Spanish meta description from `tools/seo-pages.js`. Run `node tools/build-seo.js` after changing them.

Version 1.2.1 adds an "About this activity" section above the footer: a short intro and links to the related zornscience.org lessons, in English and Mexican Spanish, from `shared/zsa-about.js`. It is hidden when the activity is embedded in a lesson.

An open-ended lab-report tool for the [Reading Graphs lesson](https://zornscience.org/science/quantitative-skills/graphs-and-change/reading-graphs/). Students enter their own x/y measurements, label variables and units, and download a graph. This tool uses the shared design tokens and embed shell; it does not use quiz rounds or issue completion codes.

## Features

- Up to 500 editable pairs, including decimals, negative numbers and scientific notation.
- Two-column CSV/TSV paste and file import, with optional headers (a first row with text in both cells), quoted cells and atomic validation. Import replaces existing data only after a confirmation when the table contains values.
- Live SVG scatter plot with automatic evenly spaced scales, an include-zero toggle, and accessible descriptions plus the editable data table.
- Optional ordinary least-squares line over the measured x range; slope, intercept and R². All points receive equal weight; no points are silently removed as outliers and the intercept is not forced to zero.
- Read a fitted y value at x, with an extrapolation reminder outside the measured range.
- 2400 × 1680 PNG, standalone SVG, CSV and graph-only printing. Graph exports include the title, labels, measurements and the displayed fit equation/R². CSV preserves complete numeric pairs and axis headers, but not the title or fit settings.
- Heating-water and burning-candle examples from the lesson, plus a gas-production curve that starts with linear fitting off. Example values are teaching data, not collected measurements.
- No accounts, persistence, analytics, dependencies, outside requests or student data uploads. Data disappears on reload; download CSV before leaving. Download and re-import CSV to resume the measurements.

## Files and math

`model.js` implements numeric validation, import/export, axis ticks and regression. `graphing.js` owns DOM input, SVG rendering and downloads. The model is exposed through a scoped request event in the browser and CommonJS for unit tests. No browser globals are added.

Regression centers and scales both axes before computing covariance/variance. R² is squared correlation for this free-intercept simple linear regression. Constant y has a horizontal fitted line and undefined R²; repeated x values are allowed unless every x is identical. At least two distinct x values are necessary. Invalid/incomplete rows remain editable, visibly marked and excluded from both plotting and exports. Inputs must be zero or finite decimal numbers with magnitude from 1e-100 to 1e100; more extreme values are rejected rather than rounded to zero.

Numbers displayed in results use five significant digits; this is display rounding, not an assessment of experimental uncertainty. The model and CSV preserve full input numeric precision. The tool does not assess the physical validity of student measurements or whether a straight line is scientifically appropriate.

## Keyboard and embedding

Tab follows labels, data cells and actions; Enter/Space activates buttons, checkboxes and disclosure panels. Add row focuses the new x input. Removing a row moves focus to the nearest remaining row. Each input and delete button has a row-specific accessible label. Validation and updates are announced without moving focus.

Open `/virtual-lab-graphing/?embed=1` to hide site logo, lesson link and footer and use the existing `zsa:resize` protocol, with messages sent only to `https://zornscience.org`. The supplied `wordpress-block.txt` is one editable Gutenberg group for placement before Worked Examples. Its iframe has a useful fixed height with internal scrolling, and an ordinary link opens the full tool. It is ready to insert after the PR is merged and the activity is deployed. No WordPress page is changed by committing the file.

## Activity header

The compact header names the activity beside the ZornScience logo. Instructions opens a keyboard-accessible dialog with the workflow and data-saving reminders. Share copies the canonical activity URL, without measurements or query parameters; if clipboard access fails, it selects the URL for manual copying. Both controls remain available in embedded lessons. Escape closes the dialog and focus returns to the opening button.

## Mexican Spanish

Use `?lang=es` or the shared EN / ES header links. English is the default and the fallback. `data.js` holds every student-facing string with its Mexican Spanish for `../shared/zsa-i18n.js`: the instructions, labels, placeholders, buttons, the lesson examples (their titles and variable names fill the graph, the table headers and the CSV header in Spanish), validation and import errors, the fit results and trend sentence, the reading at x, the graph's own text (empty state, legend, footer and spoken description), the downloads' announcements and the share text. Every sentence is one full template with placeholders, so Spanish keeps its own word order; a few English templates fill the count as `{one}` so Spanish can use the singular for one point while the English text stays exactly as before. Symbols, units, variables, numbers, the equation and decimal points are unchanged, and data entry, paste and CSV import accept exactly the same input in both languages (decimal points, never decimal commas). In Spanish, download file names drop accent marks from the graph title (Posición becomes Posicion) and an untitled graph downloads as `zornscience-grafica`. The share link carries `?lang=es` in Spanish. The language links reload the page, so the data table starts over: download CSV first. See `../SPANISH_TERMS.md` for choices beyond the supplied glossary.

## Changelog

- 1.2.0: Mexican Spanish with `?lang=es` and the shared EN / ES header links. English text, the CSV and download names are unchanged.
- 1.1.0: Replace the intro banner with an activity header, instructions and link sharing.
- 1.0.0: Initial student graphing tool and Reading Graphs integration block.
