# Uncertainty Calculator

Version: 1.0.1

A lab tool for high school students. They pick a lab (density, percent yield, molarity, speed, g from a pendulum, heat) or build their own formula, type each reading with its ±, and see the answer with its own ±, which reading that ± comes from, every step in plain words, and sentences for the lab report. It opens on a finished example, so there is something to change right away.

A lesson can link to one lab with `?lab=density`, `yield`, `molarity`, `speed`, `gravity`, `heat` or `own`. Add `embed=1` to place it inside a lesson.

## The math

Each measurement is changed alone to the top and the bottom of its range, and the formula is worked out again. Half of the distance between the two answers is how far that measurement moves the answer. For small uncertainties this is the partial derivative times the uncertainty, and it is right for any formula, also when a measurement is in it twice. When both ends move the answer the same way (a measured zero that is squared), the bigger move counts.

The changes are combined with one of two rules, and the page says which one is on:

- **Add them** (the default). The worst case for small uncertainties. It agrees with the method of adding percents in OpenStax College Physics 2e, section 1.3, and with the ZornScience Meter Stick Torque lab, where two positions good to 0.1 cm make a lever arm good to 0.2 cm.
- **Square rule**: the square root of the sum of the squares, the usual rule in college and research labs for independent measurements (NIST, Uncertainty of Measurement Results, combining uncertainty components).

The ± keeps one digit, or two when its first digit is 1, and the answer is rounded to the same place. When a ± is more than a quarter of its reading, the page calls the result a rough guide. When the bottom of a fraction could be zero, it gives no ± and says why.

Find my ± uses half of the smallest mark for a scale, 1 in the last digit for a display, a mark at the two ends of a length, 0.05 s for a stopwatch by hand (as in the ZornScience projectile lab) and the printed ± for a volumetric flask. Sources: UNC Physics and Astronomy, Measurement and Uncertainty Analysis guide; UNAM, Guía de Laboratorio de Física.

"Repeat this lab 300 times" draws every reading at random, evenly inside its ±, from a fixed seed sequence, and drops one dot for each answer.

## Units

Units go through the formula with the numbers. Matching kinds are converted and the step says so (kg to g, cm to m, mL to L or cm³). Adding different kinds, such as g and mL, is refused with both units named. °C + 273 or 273.15 becomes K.

## Files

- `model.js`: numbers, units, the formula reader, the uncertainty math, rounding and the 300 labs. No page code, so Node can test it. A formula is read into a small tree and worked out from that. It is never run as code.
- `presets.js`: the labs, the tools and their ±, and the unit menus.
- `scene.js`: the drawings of tools and labs.
- `uncertainty.js`: the page. `copy.js`: English and Mexican Spanish. `uncertainty.css`: the look.

Nothing is stored, sent or put in the address. Switching language keeps what was typed.

## Changelog

- 1.0.1: A density stays in g/mL and g stays in m/s² when a reading is typed in kg, L, min or ms, so the accepted value is compared fairly.
- 1.0.0: First version.
