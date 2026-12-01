# Verification record
Version: 1.2.1
Date: 2026-10-18
Reviewer: Claude (built and tested 1.0.0)

PASS means the check was run on version 1.0.0 as committed and passed. Browser checks use Playwright with Chromium.

| Check | Status | Evidence |
|---|---|---|
| pH against textbook calculations | PASS | `tests/unit/titration-lab.test.js`: strong acid and base (pH 1.00 at the start, excess H⁺ at 10 and 24 mL, 7.00 at equivalence, excess OH⁻ at 30 mL; NaOH analyte); acetic acid with NaOH (√(Ka·C) start 2.87, Henderson-Hasselbalch at 10 and 12.5 mL, 4.74 at half-equivalence, conjugate base hydrolysis 8.72 at equivalence, excess OH⁻); HOCl half-equivalence 7.52; ammonia with HCl (11.13 by the Kb shortcut, 9.26 at half-equivalence, 5.28 at equivalence, excess H⁺). Each written out in the test, not from the model. |
| Charge balance and direction | PASS | For every titration the setup can make (378), at 61 volumes from 0 to twice equivalence: the charge balance recomputed in the test holds, the pH is between −1 and 15, and it rises for an acid analyte and falls for a base. |
| Key points and indicator verdicts | PASS | Equivalence and half-equivalence values; phenolphthalein good and methyl orange about 22 mL early for acetic acid; methyl red good and phenolphthalein poor for ammonia; three indicators good for HCl and NaOH; "already past" and "never finishes" cases. |
| Colors, checks, text and CSV | PASS | Indicator fractions and names at the ends and middle of each range; the questions for strong, weak and unknown analytes, tolerances, blanks and hints; net ionic equations; insight text; the spoken description; formatting and the CSV. |
| Defaults and drops in the page | PASS | `tests/e2e/titration-lab.spec.js`: default setup, titrant options, reaction, readouts equal to the model, apparatus and graph descriptions; three drops give 0.15 mL, the model's pH, the announcement and four logged readings. |
| Stopcock, fake clock, one loop | PASS | A slow stream for 2 s gives 0.90 to 1.00 mL; closed stays put; 12 quick open and close clicks in one task then 1 s gives 2 mL and at most 70 animation callbacks; drop by drop through the color change announces it, and the readouts and color match the model; Start over empties the flask and stays empty. |
| Empty burette and refill | PASS | A fast stream stops at 50.00 mL with the stopcock closed, the status and the announcement; drops and opening are refused; Refill sets the reading to 0.00 mL, keeps the total, and the axis grows to 100 mL. |
| Setup changes and unknowns | PASS | The indicator change keeps the data; a new analyte changes the titrant list, reaction, readouts and question, and starts over; key points follow a new volume and concentration and are hidden by a new setup; an unknown concentration (seeded) is in range, its equivalence volume matches, three right answers are accepted, Start over keeps the sample. |
| Endpoint, answers, key points | PASS | Endpoint refused before any titrant; blank, wrong and right answers with hints; the endpoint line; key point markers, list, indicator verdict, insight, graph description and announcement; the toggle hides them. |
| CSV and printing | PASS | The downloaded file equals the model's CSV of the logged readings; print media shows the setup line, a 30-line reflection in full and the graph, and hides the controls; Print lab calls the print dialog. |
| Layout | PASS | Partway through an ammonia titration with an endpoint, checked answers and key points shown: no sideways scrolling, every visible button, select and box at least 44 by 44 px, graph and burette labels at least 9 px, key point labels inside the graph, at 320x568, 360x640, 390x664, 768x1024, 1024x768, 1280x617, 1366x657, 1920x960 and 683x329 (1366x657 at 200% zoom). Repeated 5 times without a failure. |
| axe-core | PASS | Zero violations (WCAG 2.0 to 2.2 A and AA plus best practices) at 1366x657 and 390x664 at the start, analyzed with feedback and key points, and in print media. |
| Deep links, back link, embed, network, storage | PASS | All setup parameters; unsuitable titrants and unknown values ignored; the default back link; `?from=` accepted for a zornscience.org page and rejected for 8 other values; `?embed=1` hides the back link and footer, links target `_top`; only local files load, each with `?v=1.0.0`; no storage or cookies; a reload starts fresh. |
| Landing page | PASS | The landing page links to the simulator. |
| Console and CSP | PASS | Every browser test fails on any console error or warning, page error or CSP violation. |
| House rules | PASS | `tests/unit/static.test.js` with the rest of the site. |
| Visual check | PASS | Screenshots at 1366 and 390 px after a titration past equivalence with key points shown, reviewed by eye: apparatus, flask color, curve, labels and the analysis. |

## Not tested
Real screen readers (NVDA, VoiceOver, ChromeVox), Firefox, Safari, Chromebooks and phones, printing to paper (print media was emulated), and the live site. The chemistry was checked against standard textbook calculations, not against measured titration data.

## Spanish verification

`tests/e2e/i18n.spec.js` opens the simulator with `?lang=es`, checks text and accessible attributes for leftover English, and exercises the setup, drops, the stopcock, the endpoint, wrong and right answers, the key points, the instructions and the share panel, with full-sentence templates. English output of every `chem.js` text function (reaction, insight, questions, checks with right, wrong and blank answers, indicator verdicts and text, colors, graph descriptions and the CSV) was compared with version 1.0.1 for every analyte, titrant, concentration and two volumes, and is identical. The page's English text was compared with version 1.0.1 through the same states and matches apart from the language links. The language toggle intentionally adds header controls.

- `tests/e2e/labs-a11y.spec.js` (all labs): axe-core in English and Spanish at laptop and phone size, one pass through the Tab order with an accessible name and a visible focus indicator at every stop (compared pixel by pixel), roles, names and states of custom controls, arrow keys on every slider, text alternatives for drawings, and the Instructions dialog from the keyboard. `tests/unit/focus-css.test.js`: no stylesheet removes a focus outline without a named replacement.

## Lab check (1.2.0)

`tests/unit/titration-labcheck.test.js` checks every number in `claude/titration-check-questions-brief.md` from `chem.js` and against moles and pH worked in the test (10.00 mL from M₁V₁ = M₂V₂, pH 1.00 for a 0.100 M strong acid, 0.136 M from the equivalence volume), the question data (one right choice, four different values and labels, feedback for each wrong choice, every slot filled in English and Spanish, exactly one good indicator in question 4, no question or wrong-choice feedback that states an equivalence volume, equivalence pH, pKa or the unknown), the setups against the lab's own menus, Spanish for every string with the same slots and the shared labels word for word, the TLC registry entry (id 38, 15 payload characters) and all 32 first-try patterns with Show me counts through `codes.checkText`, the `zsa-ti:request-lab` hook and the page wiring (one `#zsa-tlc-check`, the lab's `#zsa-ti-check` untouched). `tests/e2e/titration-labcheck.spec.js` answers the whole check by using the lab in English and Spanish (the readouts match the right choices), checks a setup during a running stopcock, Start over and the teacher checker, the lab without `?check=1` (closed and unchanged, its own Check my answers working), and axe, no sideways scrolling and 44 px targets at 360 and 1366 px, failing on console errors, CSP violations and missing Spanish.
