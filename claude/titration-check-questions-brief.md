# Virtual Titration Simulator Lab check: questions and build brief

For Claude Code. Written Nov 30, 2026. The lab is `titration-lab/` (Virtual Titration Simulator, version 1.1.4, activity slug `titration-lab`). Build the same Lab check the Calorimetry lab has (`calorimetry-lab/data.js`, `calorimetry-lab/labcheck.js`, `shared/zsa-labcheck.js`): 5 multiple-choice questions with short feedback on each wrong choice, retry, Show me after two wrong tries, and a completion code. The level is high school Chemistry: moles at the equivalence point, weak and strong acids, the pH at equivalence, choosing an indicator and finding an unknown concentration. The questions use the lab's own buttons, readouts and words.

**No printed sheets.** This lab has no printed student Lab check sheet or answer key (no `chem-titration-lab-check.pdf`). Everything a student needs is in the lab. If sheets are made later, make them from this brief.

**Determinism.** The lab has one random value: with Unknown (find it) in the analyte Concentration menu, `lab.js` draws the concentration from 0.080 to 0.180 M with `Math.random`. The Lab check never uses that draw. Set up the lab fixes every input, including the unknown concentration of question 5 (0.136 M), through the setup event below. Everything else in the lab (the pH, the colors, the key points) is a pure function of the setup, so every student sees the same numbers.

**Do not give away the lab's own answers.** The lab asks its own questions under Find the key points (Equivalence point volume, the pKa or the pH at the equivalence point, and the unknown concentration) and shows the answers only through Show key points. No question text and no wrong-choice feedback may state an equivalence volume, an equivalence pH, a pKa or the unknown's concentration, or name a wrong choice as the pKa or the half-equivalence pH (that would give away the lab's own pKa question). The right value appears only as one of the four choices and in the explanation, which the student sees after a right answer or Show me.

## Registry entry (shared/zsa-codes.js)

- Prefix `TLC` (Titration plus LC). It is not in use, no brief in `claude/` reserves it, no prefix starts with `TLC`, and no prefix (`T` or `TL`) starts it. Checked against main and against the other second-group branches (BLC, FLLC, GALC, KLC, LLC).
- Registry id **38** (an extended id, see `claude/lab-check-code-format-brief.md`), so its codes are two characters longer: `LENGTH.TLC = 15` in `tests/unit/codes.test.js`. Put the entry after id 31 and before id 41.
- Entry:

```js
{id:38, prefix:"TLC", slug:"titration-lab", setting:"Lab check", name:"Virtual Titration Simulator", maxItems:5,
  stats:[["volume", "Volume at the endpoint"], ["weak", "A weak acid's starting pH"], ["eqph", "pH at the equivalence point"],
    ["indicator", "Choosing an indicator"], ["unknown", "Finding an unknown concentration"]],
  totals:[["volume"], ["weak"], ["eqph"], ["indicator"], ["unknown"]], items:[0, 1, 2, 3, 4]}
```

- Bump the version from 1.1.4 to 1.2.0 (minor) in `titration-lab/index.html` (meta `zsa-version` and every `?v=`), README and TESTING version lines and a changelog line. Add `../shared/zsa-labcheck.css`, `../shared/zsa-codes.js`, `../shared/zsa-labcheck.js` and `labcheck.js` (after `lab.js`) the way `calorimetry-lab/index.html` does. The CSP is `default-src 'self'`, so the shared files load as they are.
- README: the lab says "no completion code" in two places. Reword it so only the Lab check issues a completion code.

## Ids and the event: clash check

- The lab's ids are `zsa-ti-` plus a name, found by `$(id)` = `root.querySelector("#zsa-ti-" + id)`. **`#zsa-ti-check` is taken**: it is the lab's own Check my answers button. So the mount is **`<div class="labcheck-mount" id="zsa-tlc-check"></div>`**. Nothing in the repo uses `zsa-tlc`. Put it in `.zsa-ti-work`, right after the Find the key points section (`.zsa-ti-analysis`) and before the reflection.
- The lab already answers `zsa-ti:request-model` (in `chem.js`). The new setup event is **`zsa-ti:request-lab`** (in `lab.js`). No file in the repo uses it.
- `data.js` answers `zsa:request-data` with `{check}` (as `calorimetry-lab/data.js` does). It must also export `{copy, check}` in Node for the unit tests, so the `document` lookups move below the data.

## What to add to lab.js: one setup event

`setup`, `unknown`, `showSetup()`, `restart()` and `M` are inside the lab closure. Add before the deep link code:

```js
  root.addEventListener("zsa-ti:request-lab", function (event) {
    event.detail.receive({
      model: M,
      // s = {analyte, ca, va, titrant, ct, indicator, unknown}. ca is the analyte concentration in M; with unknown: true
      // the menu shows Unknown (find it) and ca is the hidden value, so the Lab check's unknown is fixed. The flask then
      // starts over as a new setup does: stopcock closed, nothing added, no endpoint, answers and key points cleared.
      setup: function (s) {
        ["analyte", "titrant", "indicator"].forEach(function (k) { setup[k] = s[k]; });
        ["ca", "va", "ct"].forEach(function (k) { setup[k] = Number(s[k]); });
        unknown = !!s.unknown;
        showSetup();
        restart();
      },
      // The lab's number format (two decimals unless asked, a true minus sign) and an indicator's menu label.
      format: {fmt: M.fmt},
      indicatorLabel: indicatorLabel
    });
  });
```

`indicatorLabel(id)` is the text of the Indicator menu option ("Phenolphthalein (pH 8.2 to 10.0)"), the function the menu is already built with (factor it out of the `M.INDICATORS.forEach(... option($("indicator"), ...))` line). Set up the lab never opens the stopcock, records an endpoint or shows key points. The student does that.

## How the numbers are filled in

Every number comes from the lab's own `chem.js` (`M.equivalence`, `M.pH`, `M.pKa`, `M.keyPoints`, `M.judgeIndicator`) and `M.fmt` for the question's setup. Nothing is typed in. With `s` the setup, `f = M.fmt` (two decimals), `f3(x) = M.fmt(x, 3)`:

| Q | Slot | Value | |
|---|---|---|---|
| 1 `volume` | `right` | `f(M.equivalence(s))` | 10.00 |
| | `same` | `f(s.va)` (equal volumes) | 20.00 |
| | `flipped` | `f(s.ct * s.va / s.ca)` (the ratio upside down) | 40.00 |
| | `amount` | `f(s.ca * s.va)` (concentration times volume, an amount, not a volume) | 2.00 |
| | extra | `ca = f3(s.ca)`, `ct = f3(s.ct)`, `va = f(s.va)`, `vaL = M.fmt(s.va / 1000, 4)`, `mol = M.fmt(s.ca * s.va / 1000, 5)`, `rightL = M.fmt(veq / 1000, 4)` | 0.100, 0.200, 20.00, 0.0200, 0.00200, 0.0100 |
| 2 `weak` | `right` | `f(M.pH(s, 0))` | 2.88 |
| | `strong` | `f(-log10(s.ca))` (as if it were a strong acid) | 1.00 |
| | `basic` | `f(14 + log10(s.ca))` (14 minus the strong acid pH, a pOH mix-up) | 13.00 |
| | `neutral` | `f(7)` | 7.00 |
| | extra | `ca = f3(s.ca)` | 0.100 |
| 3 `eqph` | `right` | `f(kp.pHeq)`, `kp = M.keyPoints(s)` | 5.28 |
| | `neutral` | `f(7)` | 7.00 |
| | `basic` | `f(14 - kp.pHeq)` (as if the flask stayed basic) | 8.72 |
| | `start` | `f(kp.start)` | 11.12 |
| | extra | `name` = the indicator's lowercase name (`M.indicator(s.indicator).lower`), `low`, `high` = its range with one decimal | methyl red, 4.4, 6.2 |
| 4 `indicator` | `right` | `indicatorLabel(good)`, `good` = the one indicator whose `M.judgeIndicator(s, id).level` is `"good"` | Phenolphthalein (pH 8.2 to 10.0) |
| | `methylorange`, `methylred`, `bromothymol` | `indicatorLabel(id)` | Methyl orange (pH 3.1 to 4.4), Methyl red (pH 4.4 to 6.2), Bromothymol blue (pH 6.0 to 7.6) |
| | extra | `eq = f(kp.pHeq)`, `v = f(M.judgeIndicator(s, good).volume)`, `veq = f(kp.veq)` | 8.72, 25.01, 25.00 |
| 5 `unknown` | `right` | `f3(s.ca)` | 0.136 |
| | `flipped` | `f3(s.ct * s.va / veq)` (divided by the wrong volume) | 0.074 |
| | `amount` | `f3(s.ct * veq)` (M times mL, an amount of NaOH) | 3.400 |
| | `titrant` | `f3(s.ct)` (the NaOH concentration) | 0.100 |
| | extra | `ct = f3(s.ct)`, `va = f(s.va)`, `vaL = M.fmt(s.va / 1000, 4)`, `veq = f(veq)`, `veqL = M.fmt(veq / 1000, 4)`, `mol = M.fmt(s.ct * veq / 1000, 5)` | 0.100, 25.00, 0.0250, 34.00, 0.0340, 0.00340 |

`labcheck.js` must also check that exactly one indicator is "good" in question 4 and that it is not one of the three wrong choices (the unit test asserts it).

## The five questions

All wrong choices are different common mistakes, and all four options show different values in every question (checked below). Choices with numbers carry the lab's units: `{x} mL` in question 1, `pH {x}` in questions 2 and 3, `{x} M` in question 5.

### 1. `volume`: Volume at the endpoint
- setup: `{analyte: "hcl", ca: 0.1, va: 20, titrant: "naoh", ct: 0.2, indicator: "phenolphthalein"}` (20.00 mL of 0.100 M HCl, 0.200 M NaOH in the burette)
- steps: open the stopcock (Fast stream or Slow stream), then Closed and Add one drop near the end; when the Solution color readout says pale pink or pink, press Record endpoint. (At this concentration one drop can take the solution from colorless straight to pink, so the question says "pink", not "pale pink".)
- readout: Titrant added (and the line under Record endpoint: "Endpoint recorded at 10.02 mL (pH 10.04, pale pink).")
- question: "Open the stopcock to add NaOH, then add one drop at a time near the end. When the solution turns pink, press Record endpoint. About how much NaOH did it take? Choose the closest value."
- choices: `right` `{right} mL` correct; `same` `{same} mL`; `flipped` `{flipped} mL`; `amount` `{amount} mL`
- feedback:
  - same: "Equal volumes only work when the two concentrations are equal. The NaOH ({ct} M) is more concentrated than the HCl ({ca} M), so it takes less NaOH. Read Titrant added at the endpoint."
  - flipped: "That is the ratio upside down. A more concentrated NaOH needs a smaller volume, not a larger one. Read Titrant added at the endpoint."
  - amount: "That is {ca} M × {va} mL, the amount of HCl, not a volume of NaOH. Divide that amount by the NaOH concentration."
- explanation: "Moles of HCl = {ca} M × {vaL} L = {mol} mol. At the equivalence point the moles of NaOH are the same, so V = {mol} mol ÷ {ct} M = {rightL} L = {right} mL. The pink endpoint comes within a drop or two of it."

### 2. `weak`: A weak acid's starting pH
- setup: `{analyte: "acetic", ca: 0.1, va: 25, titrant: "naoh", ct: 0.1, indicator: "phenolphthalein"}` (the lab's default)
- steps: none; read before adding anything.
- readout: pH (2.88)
- question: "The flask holds {ca} M acetic acid and nothing has been added yet. What does the pH readout show?"
- choices: `right` `pH {right}` correct; `strong` `pH {strong}`; `basic` `pH {basic}`; `neutral` `pH {neutral}`
- feedback:
  - strong: "That is the pH of a strong acid at {ca} M, where every molecule gives up its H⁺. Acetic acid is a weak acid, so only a few molecules do. Read the pH readout."
  - basic: "That is 14 minus the strong acid pH, a pOH mix-up. A pH above 7 is basic, and the flask holds an acid. Read the pH readout."
  - neutral: "pH 7 is neutral. An acid in water has a pH below 7. Read the pH readout before you add any NaOH."
- explanation: "Acetic acid is a weak acid: only a small fraction of its molecules give up H⁺, so [H⁺] is far less than {ca} M and the pH is {right}, not {strong}. Choose Hydrochloric acid in the Analyte menu to see a {ca} M strong acid start at pH {strong}."

### 3. `eqph`: pH at the equivalence point
- setup: `{analyte: "ammonia", ca: 0.1, va: 25, titrant: "hcl", ct: 0.1, indicator: "methylred"}` (25.00 mL of 0.100 M NH₃, 0.100 M HCl, methyl red)
- steps: add HCl with the stopcock until the Solution color is red; press Show key points.
- readout: Key points, Equivalence point row ("25.00 mL, pH 5.28")
- question: "Ammonia, a weak base, is in the flask and HCl is in the burette. Add HCl with the stopcock until the solution turns red, then press Show key points. What pH does the Equivalence point row show?"
- choices: `right` `pH {right}` correct; `neutral` `pH {neutral}`; `basic` `pH {basic}`; `start` `pH {start}`
- feedback:
  - neutral: "pH 7 at equivalence is true only when both the acid and the base are strong. Ammonia is a weak base. Read the Equivalence point row in Key points."
  - basic: "The flask starts basic, but at equivalence all of the NH₃ has reacted. What is left, NH₄⁺, is a weak acid. Read the Equivalence point row in Key points."
  - start: "That is the Starting pH, before any HCl was added. Read the Equivalence point row."
- explanation: "At equivalence all of the NH₃ has become NH₄⁺, which is a weak acid, so the pH is {right}, below 7. That is why {name} works here: its color change, pH {low} to {high}, includes {right}."

### 4. `indicator`: Choosing an indicator
- setup: `{analyte: "acetic", ca: 0.1, va: 25, titrant: "naoh", ct: 0.1, indicator: "methylorange"}`
- steps: press Show key points; read the sentence about the indicator; choose each indicator in the Indicator menu (the key points stay and the sentence updates).
- readout: the indicator sentence under Key points ("... A good choice." for one indicator only)
- question: "Methyl orange is chosen in the Indicator menu. Press Show key points and read the sentence about the indicator. Then choose each of the other indicators and read it again. Which indicator is a good choice for this titration?"
- choices: `right` `{right}` correct; `methylorange` `{methylorange}`; `methylred` `{methylred}`; `bromothymol` `{bromothymol}` (the menu labels)
- feedback:
  - methylorange: "Methyl orange changes color at a low pH, so here it changes long before the equivalence point. Read its sentence under Key points."
  - methylred: "Methyl red also changes color before the equivalence point. This solution is basic at equivalence, so choose an indicator that changes color above pH 7."
  - bromothymol: "Close, but bromothymol blue finishes changing just before the equivalence point, because the equivalence pH is above its range. Read its sentence under Key points."
- explanation: "At equivalence only the conjugate base, C₂H₃O₂⁻, is left, so the pH is {eq}, above 7. {right} changes color across that pH, at about {v} mL, right at the equivalence point ({veq} mL)."

### 5. `unknown`: Finding an unknown concentration
- setup: `{analyte: "hcl", ca: 0.136, unknown: true, va: 25, titrant: "naoh", ct: 0.1, indicator: "phenolphthalein"}` (the Concentration menu shows Unknown (find it); the hidden value is fixed at 0.136 M, inside the lab's 0.080 to 0.180 M range)
- steps: as question 1; Record endpoint; compute.
- readout: Titrant added at the endpoint ("Endpoint recorded at 34.02 mL (pH 9.41, pale pink).")
- question: "The HCl concentration is unknown. Titrate to the pink endpoint as in question 1 and press Record endpoint. At the endpoint, moles of NaOH = moles of HCl. Use your Titrant added volume to find the HCl concentration. Choose the closest value."
- choices: `right` `{right} M` correct; `flipped` `{flipped} M`; `amount` `{amount} M`; `titrant` `{titrant} M`
- feedback:
  - flipped: "You divided by the wrong volume. Find the moles of NaOH from your endpoint volume, then divide by the HCl volume, {va} mL ({vaL} L)."
  - amount: "That is {ct} M × your endpoint volume in mL, an amount of NaOH, not a concentration. Divide it by the HCl volume, {va} mL."
  - titrant: "That is the NaOH concentration. The two volumes at the endpoint are not equal, so the two concentrations are not equal either. Use your endpoint volume."
- explanation: "At the equivalence point ({veq} mL), moles of NaOH = {ct} M × {veqL} L = {mol} mol, and that equals the moles of HCl. Concentration = {mol} mol ÷ {vaL} L = {right} M. Show key points lists the Analyte concentration to confirm it."

Fixed unknown: every student's Lab check sample is 0.136 M. A student who picks Unknown (find it) in the menu, or changes the analyte, gets the lab's usual random sample, so the lab's own unknown exercise is not given away.

## Labels and Spanish

- Labels: copy the `check.labels` block from `calorimetry-lab/data.js` unchanged, and the Spanish of each label word for word.
- Ship Mexican Spanish (tú) for every question string with the same `{slots}`. Reuse the lab's own Spanish: Llave de paso, Agregar una gota, Registrar punto final, Mostrar puntos clave, Puntos clave, Punto de equivalencia, Titulante agregado, Indicador, Analito, Ácido clorhídrico, rosa, roja. The labels that are only slots ("{right} mL", "{right}") have nothing to translate; the indicator names come from the lab already translated.
- Style: no em dashes or en dashes, short sentences, decimal points (no digit, comma, digit).

## Tests to add

1. Unit (`tests/unit/titration-labcheck.test.js`): every slot in the table above from `chem.js`; the right answers against moles and pH worked in the test (M₁V₁ = M₂V₂, -log of 0.100); one right choice, four different values and labels, feedback for each wrong choice, no unfilled `{slot}`, in English and Spanish; exactly one good indicator in question 4; no feedback or question text states an equivalence volume, equivalence pH, pKa or the unknown; every setup is on the lab's own menus (and the unknown inside its range); Spanish for every string with the same slots and the shared labels word for word; the registry entry (id 38, `TLC`, 15 payload characters) and all 32 first-try patterns with Show me counts through `codes.checkText`; the `zsa-ti:request-lab` hook and the page wiring (one `#zsa-tlc-check`, `#zsa-ti-check` untouched).
2. Browser (`tests/e2e/titration-labcheck.spec.js`): the whole check answered by using the lab in English and Spanish, with the readouts matching the right choice (Titrant added at the endpoint near `{right}`, the pH readout, the Equivalence point row, the indicator sentences, the unknown endpoint); a setup during a titration starts it over; Start over; the teacher checker; without `?check=1` the Lab check is closed and the lab works as before (its own Check my answers too); axe, no sideways scroll and 44 px targets at 360 and 1366 px; fail on console errors, CSP violations and missing Spanish.
3. In `tests/unit/codes.test.js`: `TLC: 15` in `LENGTH`, `[38, "TLC", "titration-lab"]` in the pinned ids, and the made-up extended ids changed from `[32, 33, 42, 63, 64, 500, 1055]` to `[63, 64, 500, 900, 901, 1055]` (32 to 40 are real ids now).

## Verified readouts (live lab, Nov 30, 2026)

Headless Chromium on the live lab (version 1.1.4, unchanged), set up with deep links (`?analyte=...&ca=...&va=...&titrant=...&ct=...&indicator=...`) and driven with the real buttons: Fast stream, Closed, Add one drop until the Solution color readout changed, Record endpoint, Show key points and the Indicator menu. For question 5, `Math.random` was fixed at 0.56 so the lab's own draw gave 0.136 M. Every number matches `chem.js`.

| Q | Setup and steps | Readout |
|---|---|---|
| 1 | HCl 0.100 M, 20.00 mL; NaOH 0.200 M; phenolphthalein. Fast stream to 9.5 mL, then drops until pale pink, Record endpoint | starting pH 1.00; "Endpoint recorded at **10.02 mL** (pH 10.04, pale pink)."; Key points: Equivalence point 10.00 mL, pH 7.00 (wrong: 20.00, 40.00, 2.00) |
| 2 | acetic acid 0.100 M, 25.00 mL; NaOH 0.100 M; nothing added | pH **2.88**, Titrant added 0.00 mL, colorless (wrong: 1.00, 13.00, 7.00) |
| 3 | NH₃ 0.100 M, 25.00 mL; HCl 0.100 M; methyl red. Starts yellow at pH 11.12; Fast stream to 24 mL, drops until red (25.07 mL), Show key points | Equivalence point 25.00 mL, **pH 5.28**; Half-equivalence point 12.50 mL, pH 9.25 (pKa of NH₄⁺ = 9.26); Starting pH 11.12 (wrong: 7.00, 8.72, 11.12) |
| 4 | acetic acid 0.100 M, 25.00 mL; NaOH 0.100 M; methyl orange. Show key points, then each indicator | Methyl orange (pH 3.1 to 4.4): about 2.25 mL, 22.75 mL before. Methyl red (pH 4.4 to 6.2): about 19.55 mL, 5.45 mL before. Bromothymol blue (pH 6.0 to 7.6): about 24.78 mL, 0.22 mL before. **Phenolphthalein (pH 8.2 to 10.0): about 25.01 mL, within 0.01 mL ... A good choice.** Equivalence pH 8.72 |
| 5 | HCl unknown (0.136 M), 25.00 mL; NaOH 0.100 M; phenolphthalein. Fast stream to 33.5 mL, drops until pale pink, Record endpoint | starting pH 0.87; "Endpoint recorded at **34.02 mL** (pH 9.41, pale pink)." gives 0.100 × 34.02 / 25.00 = 0.136 M; Key points: Equivalence point 34.00 mL, Analyte concentration 0.136 M (wrong: 0.074, 3.400, 0.100) |

The same five setups through the new `zsa-ti:request-lab` event give the same readouts (checked in `tests/e2e/titration-labcheck.spec.js`). With the stream stopped at exactly 9.50 mL in question 1, the drops reach 10.00 mL (pH 7.00, colorless) and the next drop reads pink at 10.05 mL, skipping pale pink; that is why questions 1 and 5 say "turns pink". Any endpoint a drop or two past equivalence still makes the right choice the closest value.
