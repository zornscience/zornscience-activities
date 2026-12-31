# Cosmology Model

Version: 1.0.2

On phones the starting points and their result sit next to the same graph used by the time slider.

Set the densities of radiation, matter and dark energy and solve the Friedmann equation for the scale factor of the universe with fourth-order Runge-Kutta. The page gives the age of the universe (the model runs backward from today until the scale factor reaches 0), the scale factor from the Big Bang into the future, and a comparison with the same universe without a cosmological constant. English and Mexican Spanish (`?lang=es`).

It is a browser version of the Python program written for the PHYS 498 research project "The Cosmological Constant" (Northern Illinois University, Spring 2018), linked from the Research page on zornscience.org (English and Spanish pages embed this tool with `?embed=1`). It is a Tools and references activity: no Lab check, no completion code, nothing stored.

## What the student does

1. Starts from one of five starting points (the original program's numbers, accepted values, no dark energy, ΩΛ tuned to 0.654, and a Big Crunch) or types their own Hubble parameter, Ωr, Ωm and ΩΛ. Ωk is never typed: it is 1 − Ωr − Ωm − ΩΛ, as the paper says ("the total density must equal 1"), and the page names the shape of space.
2. Reads the age of the universe in the lead sentence, and the notes under it (the paper's 13.73 Gy, a step size that is too big, no dark energy, the comparison).
3. Reads the graph of a(t) (today at t = 0, the Big Bang marked, a dashed second curve when the comparison is on), moves the time slider to read a at any moment, or opens the same numbers as a table.
4. Chooses the step size (0.1, 0.01, 0.001, 0.0001 billion years) and how far to run forward (14, 25 or 50).
5. Opens "Does the step size change the answer?" to run steps of 1, 0.1, 0.01, 0.001 and 0.0001 at once, and "How it compares with the research paper".

## The model (model.js)

- `da/dt = a H0 sqrt(Ωr a⁻⁴ + Ωm a⁻³ + ΩΛ + Ωk a⁻²)`, with `H0 = d / 9.777920069` per billion years (d is the dimensionless Hubble parameter, H0 = 100 d km/s/Mpc). Time is in billions of years, t = 0 is today and a(0) = 1.
- RK4 with a fixed step. Backward runs step with a minus sign in every stage. When the square root has no real value the run stops and says so: forward it is a turning point (the universe would collapse, a Big Crunch, as with Ωm = 5 and ΩΛ = 0, which stops at a = 1.25 as in the paper's Figure 6); backward it means there was no Big Bang (the universe never got smaller than a). A backward run that has not reached a = 0 after 60 billion years gives no age.
- Near the Big Bang the curve is so steep that a backward step can be too long: one of its middle sizes falls to 0 or below, where the equation means nothing, and the curve jumps back up instead of reaching 0. With steps of 0.01 and smaller the model does not take such a step. It cuts the step in half and tries again from the same point until the curve reaches 0 in an ordinary step. The equation, the constants and the RK4 formula are the same. Steps of 0.1 and 1 are left as they were, because the step size check is there to show what a step that is too big does.
- The age is found between two steps by linear interpolation of the last step that crosses a = 0. A curve keeps at most 4,000 points per direction so a step of 0.0001 still draws quickly.
- The comparison sets ΩΛ = 0 and leaves the other numbers alone, so Ωk takes up the difference, as the paper did.

### Differences from the 2018 program

- The program's backward loop built its middle stages with `a + 0.5 k` (stepping forward) and then subtracted the result. This version steps backward in every stage. With the program's own numbers (Ωr = 0.01, Ωm = 0.3, ΩΛ = 0.69, step 0.01) the old loop gives 13.455 and this one 13.426, which is also what steps of 0.001 and 0.0001 give. The paper's ages (13.46, 13.89, 11.69 and 13.73 with ΩΛ = 0.654) are 0.03 to 0.05 billion years higher than this page's for the same reason, and because the paper read the crossing off a graph. The page says so.
- The later program (zorn_cosmo3.py) takes Ωk as an input and subtracts it (`− Ωk a⁻²`). The paper's text and listing add it and compute it from the other three. This page follows the paper and standard cosmology: `+ Ωk a⁻²`, Ωk = 1 − Ωr − Ωm − ΩΛ. With Ωr = 0.01, Ωm = 0.3 and ΩΛ = 0.69, Ωk is 0 and the two agree.
- The program wrote every point to `output.txt`; this page draws the curve and offers a table of 13 rows instead.

## Accessibility

- Every field has a visible label, a hint and, when needed, an error linked with `aria-describedby` and `aria-invalid`. Numbers can be typed with a point or a comma.
- The graph is a canvas with a text label that repeats the lead sentence, a legend that names every line (the second curve is dashed, never color alone), a time slider (native range input with `aria-valuetext`) and a table with the same numbers.
- The lead sentence is read in a polite live region when a number is committed or a button is used, not on every key press.
- 44 px targets, no sideways scrolling from 320 px, and body text at 16 px or more.

## Privacy

Everything runs in the browser. Nothing is stored (no cookies or browser storage), sent (the page's CSP blocks all connections) or put in the address. There are no accounts, analytics or saved results. The Share link is a clean link to the tool. Switching language keeps the numbers (the page switches in place).

## Mexican Spanish

`copy.js` holds every string with its Spanish. Terms follow the Style Kit glossary (Research page terms, v1.148: factor de escala, constante cosmológica, energía oscura, tamaño de paso; Runge-Kutta and Big Bang stay in English form, and so does Big Crunch). The new terms and their sources are in `SPANISH_TERMS.md` (Cosmology Model). In Spanish, "billion" is "mil millones".

## Changelog

- 1.0.2: Steps of 0.01 and smaller no longer jump over the Big Bang, so the age is right for every setting that has one. With the program's numbers and ΩΛ = 0.2, a step of 0.01 gave 16.80 billion years and now gives 11.86. ΩΛ tuned to 0.654 moves from 13.69 to 13.68, and the Big Crunch from 6.38 to 6.37. The other starting points and the 0.1 and 1 steps are the same.
- 1.0.0: First version.
