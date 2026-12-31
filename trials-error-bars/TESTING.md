# Testing Trials and Error Bars

Version: 1.0.0

`npm run test:unit` and `npx playwright test tests/e2e/trials-error-bars.spec.js`. The shared checks (`labs-a11y`, `i18n`, `offline`, `static`, `seo`, `about`, `home`) pick the page up from its folder and `lab.js`.

## Checked by tests

- **Math** (`tests/unit/trials-error-bars.test.js`): Examples 1 and 2 of Standard Error and Error Bars worked by hand; mean, s and SE of five more sets against exact fractions in Python (ordinary, negative, 10⁻⁹ and 10⁷); one trial, equal trials and no trials; overlap, a gap, one bar inside another and bars that touch; least squares against exact fractions for a straight line, a first-order and a second-order reaction, years on the x-axis, and values of 10⁻⁴⁰ and 10⁴⁰; the pendulum set gives 4π²/g, the dye set a rate constant of 0.02 per second, and the gas set a line through zero.
- **Awkward input**: blanks, text, units typed in a cell, decimal commas, `1/2`, `1e999`; zeros and negatives under ln, 1/x and square roots are left out and named; a bar that crosses zero runs off the graph with an arrowhead; nothing infinite reaches the drawing.
- **Rounding**: half goes up as on paper (1.005 to 1.01, 0.0095 to 0.01), two figures for s and SE, the mean to the decimal place of 2 SE, and R² never reads 1.000 for a fit that is not perfect.
- **Drawing**: bar heights, error bar ends and trial dots match the axis; bars start at zero; no trial hides behind its mean; the slope triangle's rise over run is the slope.
- **Page** (`tests/e2e/trials-error-bars.spec.js`): the practice sets, typing, Enter and arrow keys, undo, both ways to paste, the three error bars, comparing, straightening with units, own axes, EN / ES with typed data kept, PNG and CSV files, copying without clipboard access, nothing stored or sent, embed mode, reduced motion, the tooltip.
- **Sizes**: 320, 390, 768 and 1366 px in both languages and both views with no sideways scrolling, 44 px targets and zero axe-core violations. At 1366 x 768 the whole graph and its buttons are on the first screen.

## Check by hand after a change

1. Print the page and download a graph: the picture is on white, with the key, both axis titles and the units.
2. Paste cells from Google Sheets and from Excel into the first cell of the table.
3. On a phone, type a negative number with the +/− button.
4. Copy graph and Copy table into a Google Doc.
5. With a screen reader, change a trial and hear the new means about a second later.
