# Trials and Error Bars

Version: 1.0.1

A lab tool for a student's own repeated measurements. Type or paste the trials, see the averages with error bars, ask whether a difference is real, straighten a curved graph to read its slope with units, and take the graph, table and caption into a lab report. It pairs with [Standard Error and Error Bars](https://zornscience.org/science/quantitative-skills/statistics/standard-error-and-error-bars/) and [Mean, Range, and Standard Deviation](https://zornscience.org/science/quantitative-skills/statistics/mean-range-and-standard-deviation/), and it completes the [Virtual Lab Graphing Tool](../virtual-lab-graphing/), which takes one y for each x and fits one straight line.

## Build gate

Checked December 30, 2026: PhET and ChemCollective have no tool that takes a student's own repeated trials. PhET's Curve Fitting fits a curve to points dragged onto a grid, with error bars set by hand, and its Mean: Share and Balance teaches the mean alone; neither finds a standard error or changes the axes to straighten a curve. It passes on two counts: no free simulation covers it, and it serves AP Biology Science Practice 5, the AP Chemistry kinetics plots and the AP Physics 1 linearized graphs.

## What it does

- **Trials.** Up to 20 rows (a group name or an x value) and 30 trials each. A cell takes 1.5, -2, 1.2e-3 or 1.2 × 10^-3. Anything else is marked, named in words and left out; blanks are ignored, so rows can have different numbers of trials. Cells copied from Sheets or Excel paste straight into the table, and the paste box takes a whole table with an optional header row. Enter and the arrow keys move between rows.
- **Averages.** Words in the first column give bars; numbers give points. Error bars show ±2 SE (the default), ±1 SE or ±1 s, and the key on the graph always says which. Each trial shows as a small dot.
- **Is the difference real?** Compares two rows by their ±2 SE intervals, with the wording of the lesson: no overlap means the difference is likely real; overlap means the data do not support a real difference.
- **Show the math.** The deviations table and every step for one row.
- **Straighten a curve.** Nine mini graphs of the student's own data. The student picks the one that looks straight, and the points slide to their new places. R² shows only for the chosen graph, so the eye judges first. Any other pair of axes is under Choose your own axes.
- **Layout.** On a laptop the table sits beside the graph, and both fit the first screen of a Chromebook. Under 1000 px the graph comes first. While straightening, the graph and the mini graphs share the stage and the table waits below the slope. The table moves in the page itself, so Tab order follows what the eye sees.
- **For your lab report.** PNG on white (1920 x 1240), copy the graph, copy the table, CSV with full precision, and a figure caption that says what the error bars show and how many trials there were.

Four practice sets (Plants, Pendulum, Fading dye, Squeezed gas) hold made-up data, and the graph, caption and downloads say so. Plants uses the numbers of Examples 1 and 2 in the lesson.

## Math

- Mean, sample standard deviation (divide by n − 1), SE = s ÷ √n, ±2 SE as roughly a 95% confidence interval. One trial gives no s, no SE and no bar. With 2 to 4 trials the page says that ±2 SE is only a rough guide (the exact 95% multiplier is 12.7 for 2 trials, 4.3 for 3 and 2.8 for 5).
- Nothing is rounded until it is shown. s, SE and 2 SE show two significant figures; the mean goes to the decimal place of 2 SE, with at most one more place than the data. The lesson's Example 1 rounds s first and gets SE = 0.72; the tool gets 0.71 from the unrounded s, and the page says why a last digit can differ.
- The line of best fit is ordinary least squares through the means, each counted once. The intercept is never forced to zero.
- Straightening applies the same math to the mean and to both ends of its error bar, so a bar can come out longer on one side. An end with no value (ln of zero or less, 1 ÷ 0) runs off the graph with an arrowhead. A mean or x with no value (1 ÷ 0, ln of a negative) is left out and named.
- Slope units come from the typed units: s with 1/x of m gives s²/m for period² vs. length. °C with 1/x or ln brings up a note to use kelvins.

## Files

`model.js` (math, units, pasting, CSV), `chart.js` (positions, the slope triangle, the sliding change, the SVG in a dark and a light theme), `data.js` (words, Mexican Spanish, practice data, hints), `lab.js` (the page), `lab.css`. The scripts hand each other over with events on the page's root, as in the other labs; nothing is global.

## Language, keyboard and privacy

EN / ES switches in place, so typed data stays. New terms are in [SPANISH_TERMS.md](../SPANISH_TERMS.md). Every control is a native input, button or select; the graph has a text description with every mean, and the averages table holds the same numbers. Reduced motion turns the sliding off. Nothing is stored or sent, and there is no completion code.

## Changelog

- 1.0.1: Going back to Averages puts the slope card away, and the figure caption counts only the trials of points on the graph.
- 1.0.0: First version.
