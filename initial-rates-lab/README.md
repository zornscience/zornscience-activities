# Initial Rates Lab

Version: 1.1.6

Version 1.1.6 makes the Instructions and Share windows readable: their text was light on white and is dark on white again. Look only; the model and questions are unchanged.

The flask scrolls with the page while keyboard focus is visible. It stays available as a drop target during a drag.

Version 1.1.4. On screens up to 480 CSS pixels tall, the flask scrolls with the page so it cannot cover either case button or the rate law choices. Dragging Run still brings the flask into reach.

Version 1.1.3: a second finger can no longer move or end a drag another finger started.

Version 1.1.2 makes the drag controls work with a finger: the dragged controls no longer start a page scroll, and dragging near the top or bottom of the screen scrolls the page so a far target can be reached. Nothing else changes.
Version 1.1.1 puts the whole lab on the dark game stage with a drawn flask and two reagent bottles. Drag the Run button onto the flask to run a trial (the button still works by click or key), and the bubbles speed up with each trial. Questions, rate laws and the Lab check are unchanged.


Version 1.1.0 gives the evidence panel a dark readout, makes answer choices tiles and the buttons chunkier (look only; trials, rate laws and checking unchanged).

AP Chemistry virtual lab for Unit 5 (Kinetics), 5.2 Introduction to Rate Law, also linked from 5.3 Concentration Changes Over Time. The reaction A + B → products runs at one constant temperature. Students choose the starting concentrations of each trial, and the lab returns the initial rate from a hidden rate law. They learn to plan a trial that changes one concentration and holds the other constant, then find each order of reaction and the rate constant k with its units.

- Case 1: trials 1 and 2 double [A] and [B] together and the rate doubles, so rate = k[A] and rate = k[B] both fit. Before running trial 3, students pick its starting concentrations and predict its rate under each law. The run returns the hidden law's rate, the held-constant concentration is marked in the table, and students compare the measured rate with their predictions and pick the law.
- Case 2: a new reaction with a zero or a second order. Students run trials that change one concentration at a time, find both orders from the ratios of the rates, then pick k with the right units.
- Every check gives immediate feedback that explains why, and students can change a pick and check again. Answers are chosen, never typed.

English and Mexican Spanish (`?lang=es`, switched in place). No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

There is no Lab check or completion code yet. One can be added later, like the other virtual labs have, if it is wanted.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the two cases, the plans, the rates from the hidden laws (whole numbers, so nothing is lost to floating point), the k choices with their mistakes, number formats and the seeded generator. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-ir:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish. Reaches the page through the `zsa-ir:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar (New reactions), the progress track, the evidence table, the two cases with their checks, and the in-place language switch. Exponents (10⁻³, [A]², M⁻¹ s⁻¹) are real `<sup>` elements built with the DOM. |
| `lab.css` | Styles, prefixed `zsa-ir-` (from the Photoelectric Effect Lab). |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (the back link check, a fresh seed and the in-place language switch), `zsa-embed.js` (`?embed=1`), `zsa-offline.js` and `zsa-about.css` (About this activity, written by `tools/build-about.js`).

## The science

- Rate law notation as in lesson 5.2: rate = k[A]^m[B]^n, orders 0, 1 or 2, the rate changes by (factor)^order, and k has units of M/s ÷ M^(overall order): s⁻¹, M⁻¹ s⁻¹ or M⁻² s⁻¹.
- Constant temperature, so k is the same in every trial. Rates are exact (no measurement error), so every ratio is a whole number or one half.
- Concentrations are written in M with 3 decimal places and rates to 2 significant figures, so k has 2 significant figures.
- Case 1: trial 1 is 0.100 M, 0.100 M, 2.0 × 10⁻³ M/s and trial 2 is 0.200 M, 0.200 M, 4.0 × 10⁻³ M/s. The hidden law is rate = k[A] or rate = k[B] (k = 2.0 × 10⁻² s⁻¹). The plans for trial 3: double [A] only, double [B] only, triple [A] only, cut [B] in half only and double both (which repeats trial 2 and cannot tell the laws apart). Predictions are picked from 1.0, 2.0, 4.0 and 6.0 × 10⁻³ M/s.
- Case 2: trial 1 is 0.200 M, 0.100 M, 3.0 × 10⁻⁴ M/s. The hidden law is k[A]², k[B]², k[A]²[B], k[A][B]², k[A] or k[B], so every case has a zero or a second order. The plans: double or triple [A] only, double or triple [B] only, and double both (refused, with feedback). k = 3.0 × 10⁻⁴ ÷ ((0.200)^m (0.100)^n), worked out exactly as 3 × 5^m × 10^(n − 4).

Each set (`?seed=NUMBER`, normalized to an unsigned 32-bit integer; without one, `crypto.getRandomValues` picks one and the page writes it into the address) draws, in order: the case 1 law (A or B, half the time each), then the case 2 law (one of six).

## What students do

| Case | What students do |
| --- | --- |
| 1. Two possible laws | Say which law fits trials 1 and 2 (both; mistakes: only one, neither). Pick trial 3's starting concentrations and predict its rate under each law, then Check my plan: feedback on whether the plan tells the laws apart and on each prediction. Run trial 3 once all three are right. A table compares the predictions with the measured rate; then pick the law the evidence supports (mistakes: the other law, rate = k[A][B], still can't tell). |
| 2. A new reaction | Run trials from four plans that change one concentration (double both is refused with feedback). After one trial that changes only [A] and one that changes only [B], pick the order in A and in B; feedback names the trials compared, the factor and the rate change. Then pick k from trial 1 (mistakes: wrong units, an order slip, multiplied instead of divided). |

The cases can be opened in any order. New reactions asks first once anything is done.

## Accessibility

- Every action is a button or a radio button with a visible focus ring, at least 44 px tall. Nothing moves focus on first load; after a check, focus goes to the next step or stays on the Check button.
- The evidence is a real table with row and column headers, read by row. The held-constant concentration is shaded and also says "held constant". Matches show a sign and Yes or No. Feedback has a check mark or a circle arrow and the words Correct or Not yet for screen readers.
- A polite live region reads each new trial and each result.
