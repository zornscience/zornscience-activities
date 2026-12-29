# Isotope Sorting Lab

Version: 1.1.3

After a new sample is started from the keyboard, the first atom scrolls into view.

On narrow screens the unit can wrap below the mass inside each bin button.

Chemistry Unit 1 virtual lab for Average Atomic Mass: "Why isn't atomic mass a whole number?" (NGSS HS-PS1-1, HS-PS1-8). It fills the isotope gap in the Unit 1 labs: the classic bean, coin or penny isotope lab, done with atoms. Each sample is about 100 atoms of a made-up element with three isotopes, so students cannot look up the answer. Students weigh each atom on a balance, sort it into the matching isotope bin, count the bins, calculate percent abundance, build the weighted average step by step, compare with the true value and with bigger samples, and answer four reflection questions. English and Mexican Spanish. With `?check=1`, a five-question Lab check gives a completion code (ISLC). No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

It replaces the unpublished Penny Isotope Lab (two isotopes, 30 pennies) from the November 27 patch `chem-u1-isotope-nuclear-labs.patch` and keeps its slug, `isotope-lab`. The Nuclear Stability Model in that patch shipped separately (`nuclear-stability`).

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science and every check, with no DOM: the made-up elements, the seeded sample generator, the bigger samples, reading typed numbers, and the checks for counts, percents, decimals, products, the sum and the final answer. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `isotope-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish. Reaches the page through the `isotope-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The sample bar, progress track, bench (balance, bin buttons, sample tray, bins), the six steps, the number line, the bigger-sample table and Copy my data. Answers the Lab check's `zsa-iso:request-lab` event. |
| `labcheck.js` | The Lab check (`?check=1`): fills the question data in `data.js` from `model.js` for the Lab check sample and hands it to the shared runner. |
| `lab.css` | Styles, prefixed `zsa-iso-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch, shared with Pedigree Detective and the Codon Translator and Mutation Lab), `zsa-embed.js` (`?embed=1`), `zsa-about.js` (About this activity), and for the Lab check `zsa-labcheck.js`, `zsa-labcheck.css` and `zsa-codes.js` (completion codes).

## The sample

`?seed=NUMBER` fixes the sample (normalized to an unsigned 32-bit integer). Without a seed, each visit and each New sample draws one from `crypto.getRandomValues`, and the page writes it into its address so a reload or a language switch keeps it. The sample bar shows "Sample number N", and Copy my data includes it and a link to open the same sample.

For each seed the generator picks:

- One of six made-up elements (zornium Zo, quintium Qn, vexium Vx, lumenium Lm, kalorium Kz, nebulium Nq). None of the symbols is a real element symbol.
- Three isotopes: a mass number from 24 to 88, then steps of 1 or 2. Each exact mass has 3 decimal places and sits a little below its mass number, more for heavier atoms, as real isotopes do (Mg-24 23.985, Cl-35 34.969, Cu-63 62.930).
- Natural percent abundances to 2 decimal places that add up to exactly 100.00%: one isotope has 50% to 80%, the others at least 7% each. The periodic table value is the weighted average of these, rounded to 2 decimal places.
- A sample size from 90 to 115 atoms, never 100 (so a percent is never just the count).
- The atoms, drawn one at a time from the natural abundances. A sample is kept only when every isotope appears at least 4 times, its most abundant isotope is the natural one, and its average sits closest to that isotope. (With three isotopes and a rare middle one, an average can land nearest the rare one; that would contradict the lesson's "closest to the most abundant isotope", so those draws are skipped.)

The true value for a sample is the exact average mass of its atoms (total mass ÷ number of atoms). It differs from the periodic table value because of sampling. The robot's bigger samples (1,000 and 10,000 atoms) come from the same natural abundances with their own fixed stream of draws, so they repeat for a seed.

## What students do

| Step | What students do |
| --- | --- |
| 1. Weigh and sort | Tap (or drag) an atom from the sample tray onto the balance. The display settles on its mass in amu. Tap (or drag to) the bin button with the same mass. All atoms look the same on purpose. Undo reverses the last move. Check my sorting marks any atom in the wrong bin with "!" (in the dot grid and in the bin's list), and Look inside lists a bin's atoms with their masses; tapping one puts it back on the balance to move it. After 30 atoms sorted by hand, Sort the rest for me finishes the tray correctly (it does not fix atoms already in a wrong bin). |
| 2. Count | Students count each bin (atoms sit in rows of 10, with a gap after 5) and add the total. The checks compare with the true counts: a count that matches the student's bin while atoms are in the wrong bin says to go back and use Check my sorting; otherwise "Recount the Zo-84 bin", with the rows-of-10 tip. |
| 3. Percent abundance | count ÷ total × 100, rounded to 2 decimal places. Hints: a decimal instead of a percent, the count typed as the percent, dividing the wrong way, another isotope's percent, rounding to fewer places, cutting off instead of rounding, and a general setup hint with the numbers. When all three are right, the page shows their sum (100.00%, or 99.99% / 100.01% with an explanation of rounding). |
| 4. Average atomic mass | The formula with subscripts, then for each isotope the decimal abundance and mass × decimal, then the sum. Each box is checked against the student's own previous (correct) value. Hints: still a percent, the decimal point moved the wrong number of places, the mass number used instead of the mass, the count used instead of the decimal, too few significant figures, a simple average, an answer 100 times too big, an answer outside the isotope masses, and a sum with too few or too many decimal places. "Your setup" writes the expression out as the decimals become right. "Why 2 decimal places?" explains the significant figures. |
| 5. Compare | The student's answer, the true value for the sample (4 decimal places) and the difference, judged with a 0.03 amu tolerance (rounding only; see Checking answers). Then the periodic table value, a number line with the three isotopes, the student's average (triangle) and the periodic table value (diamond), and the robot's 1,000 and 10,000 atom samples in a table with the percents, the average and how far each is from the periodic table value. |
| 6. Reflect | Four questions: why the average is not a whole number, why it is closest to the most abundant isotope, how it connects to the periodic table value, and what a larger sample would change. Each has a sentence starter; a sample answer (with the sample's own numbers) opens only after the student writes at least 20 characters. Copy my data and Try a new sample are at the end. |

Steps unlock in order; students can go back without losing work. Nothing is graded.

## Checking answers

| Box | Accepted | Why |
| --- | --- | --- |
| Counts and total | the exact whole numbers | counting is exact |
| Percent | within 0.0051 of count ÷ total × 100 | the value rounded to 2 decimal places (a value that needs fewer places, like 25, is accepted too) |
| Decimal | within 0.000051 of the student's percent ÷ 100 | the percent with the decimal point moved |
| Mass × decimal | within 0.0051 amu of mass × the student's decimal | 4 significant figures or more |
| Sum | within 0.011 amu of the student's products, with exactly 2 decimal places (more places are accepted with a "round to 2 decimal places" note) | the largest product is always over 10, so it keeps 2 decimal places, and the sum keeps 2 |
| Final check | within 0.03 amu of the true value | the largest difference rounding can cause; over 3,000 seeds a careful student's rounded work is at most 0.02 amu off |

## Accessibility

- Every atom in the tray is a 44 px button named "Atom 12, not weighed yet". The tray is one Tab stop (roving tabindex); arrow keys move by position, Home and End jump, Enter or Space weighs. Keys 1, 2 and 3 sort the atom on the balance into a bin from anywhere on the bench (not while typing). Focus stays in the tray on the next atom, so a keyboard user can work Enter, 2, Enter, 1...
- The balance, bin buttons and the atom on the pan are buttons. Look inside opens a list (with its own label) of each bin's atoms as buttons with their masses, so screen reader users can count and fix bins. Wrong atoms say "(in the wrong bin)".
- One polite live region announces each weighing, sort, undo, check and result. Feedback is also text with ✓ or ↻. Focus moves to the step heading only when the step changes.
- Nothing relies on color alone: wrong atoms carry "!" and a square shape, feedback has a mark and words, the number line uses a triangle and a diamond, and locked steps are dashed and say "(locked)".
- The balance and bin buttons stay in view while sorting on screens taller than 480 CSS pixels. On phones, steps 3 to 6 put the task card above the bench. No sideways scrolling at 320 px.
- Contrast meets WCAG AA (axe in both languages at 360, 390 and 1366 px on every step). With `prefers-reduced-motion`, the balance reads at once and the pan animation is off.

## Copy my data

Tab-separated rows (two columns) that paste into a document, a worksheet or a spreadsheet: activity, sample number, element, atoms in the sample, each isotope's count, percent, decimal and product as typed, the student's average, the true value, the periodic table value, the robot's samples, whether the lab sorted part of the tray, the four reflection answers and a link to open the same sample. The table on the page shows exactly what is copied. If the clipboard is blocked, the table is selected for Ctrl+C. Nothing is sent anywhere.

## Language

All strings are in `data.js` (English key, Mexican Spanish value). `lab.js` remembers the English of the static text, then configures `zsa-i18n.js`, so the EN / ES links switch the language in place and keep the sample and the student's progress. `?lang=es` opens in Spanish. Terms follow Style Kit section 6 and the live Spanish Average Atomic Mass lesson (abundancia porcentual, promedio ponderado, promedio simple, masa atómica promedio, número de masa). New terms are in `SPANISH_TERMS.md` with their sources. The unit symbol stays amu, as on the live lesson and under the Style Kit rule that unit symbols are not translated. Numbers keep the decimal point.

## Lab check (`?check=1`)

`?check=1` opens the lab on the Lab check sample, seed 2026 (vexium, 98 atoms: Vx-64 63.951 amu ×8, Vx-65 64.949 amu ×25, Vx-66 65.947 amu ×65), whatever seed is in the address, and adds the Lab check panel below the bench, open. Every student gets the same sample, so the answers match the Lab check sheet. It is not the worksheet sample (1234), so the worksheet key does not give the answers away. Without `?check=1` there is no panel and the lab is unchanged.

Five multiple-choice questions, one for each of steps 1 to 5. Each wrong choice is a common mistake with its own feedback, and every number comes from `model.js` (`generate`, `bigSample`) through `labcheck.js`, so no answer is written in the page:

| # | Id (code stat) | Step | Right answer | Wrong choices |
| --- | --- | --- | --- | --- |
| 1 | `isotope` Which isotope is it? | 1 | atom 1 reads 64.949 amu: Vx-65 | Vx-64, Vx-66, "a different element" |
| 2 | `count` Count one bin | 2 | 65 Vx-66 atoms | 98 (all atoms), 25 (Vx-65), 66 (the mass number) |
| 3 | `percent` The rarest isotope | 3 | Vx-64 is 8.16% | 8.00% (the count), 1225.00% (divided the wrong way), 33.33% (equal shares) |
| 4 | `average` Average atomic mass | 4 | 65.53 amu | 64.95 (simple average), 65.95 (the most common mass alone), 6552.95 (percents, not decimals) |
| 5 | `sample` Why bigger samples land closer | 5 | a bigger random sample has percents closer to the natural abundances | a more precise balance, fewer sorting mistakes, more heavy isotopes |

Set up the lab brings back the Lab check sample if the student changed it, then opens the question's step (or the furthest step reached, saying which step to finish first). Focus stays in the Lab check. It never fills in an answer. The shared runner gives Check, Show me after two tries, Previous, Next and Start over, and after the last question the first-try score and the completion code, for example `ISLC-03EV-SG00-2K09-090W-3`. The code is registry id 41, the first id past 31 (`claude/lab-check-code-format-brief.md`), so it is two characters longer than the other lab check codes. Teachers read it at activities.zornscience.org/check/. A language switch rebuilds the Lab check in the new language and its answers start over; the lab keeps the student's work.

## Links and embedding

Back to the lesson goes to Average Atomic Mass (Chemistry Unit 1), or its `/es/` twin in Spanish. `?from=` accepts only HTTPS URLs on exactly zornscience.org with no port or credentials. `?embed=1` uses the shared embed script. Share copies a clean link (with `?lang=es` only when in Spanish), never the seed or answers.

## Changelog

- 1.1.1. The balance and bins scroll with the tray on screens up to 480 CSS pixels tall. Dragging an atom still brings the balance into reach. After sorting, focus can scroll back to the next atom.
- 1.1.0: Lab check (`?check=1`): five questions on the Lab check sample (seed 2026) with an ISLC completion code, the first code past registry id 31. The lab is unchanged without `?check=1`.

- 1.0.0: First version. Seeded samples of a made-up element with three isotopes, a balance and three bins (click, drag or keyboard), undo, Check my sorting, Look inside, Sort the rest for me, counts, percent abundance, the weighted average step by step with mistake-specific hints, the true value with a 0.03 amu tolerance and significant figure guidance, a number line, 1,000 and 10,000 atom samples, four reflection questions with sample answers, Copy my data, English and Mexican Spanish.
