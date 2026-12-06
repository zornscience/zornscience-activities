# Teacher notes

Version: 1.1.0

Use the lab with ninth grade Biology and your own worksheet. Ask students to
compare one factor at a time and use the tables and graphs to record their
observations. The activity contains no Claim, Evidence, Reasoning fields or
answer-copying controls. Nothing is saved or sent by the activity. Record data
before reloading, resetting an investigation or switching language. There is
no completion code.

Use Choose an investigation or Next investigation to navigate. All four custom
settings are visible together. Reset investigation clears only the selected
investigation. Completed trials in other investigations remain during this
visit. Graphs expand below the trial table when students need a comparison.
The beam is drawn both above and inside the water. Oxygen bubbles illustrate
gas production; the model's disk thresholds determine when each disk floats.

Suggested sequence: model air removal together, compare water with bicarbonate,
then assign the light color, brightness and temperature investigations. Finish
with a student-designed test and the three check questions. A fixed ?seed=42
link gives the same disk thresholds in every trial. Without a seed, discuss
variation between ten-disk samples. A fixed seed is helpful for comparing only
the independent variable; different seeds are helpful for discussing repeats.

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/leaf-disk-lab/?check=1` (add `&lang=es` for Spanish). Every student gets run
number 2026, which gives every trial the same ten disk thresholds, so the answers below match what the lab shows. The
score counts first tries; Show me appears after two wrong tries and counts as not first-try correct. The completion
code starts with LDLC.

| Question | Setup | Answer |
| --- | --- | --- |
| 1. Water or bicarbonate | Why bicarbonate | Carbon dioxide, which the leaf uses in photosynthesis (water only: none by 45 min; 1% bicarbonate: 8.2 min) |
| 2. Green light | 1. Light color | A green leaf reflects much of the green light (red 8.6 min, blue 9.7 min, green 33.7 min) |
| 3. Lamp distance | 2. Light brightness | The farther the lamp, the dimmer the light and the longer the wait (5.7, 8.2, 12.5 and 19.1 min at 10, 20, 30 and 40 cm) |
| 4. The best temperature | 3. Temperature | 25 °C, 8.2 min (15 °C 27.1 min, 35 °C 33.7 min, 45 °C none by 45 min) |
| 5. A fair test | Design your own test | No. Two conditions changed (blue light and 35 °C gave 41.3 min; blue alone 9.7 min, 35 °C alone 33.7 min) |

## Misconceptions

| Idea to challenge | Observation and explanation |
| --- | --- |
| Green light is best because leaves are green | Green still works, but more slowly. Leaves reflect much of that light. |
| Carbon dioxide makes the disks float | Bicarbonate supplies carbon dioxide that the leaf uses. Oxygen produced by photosynthesis accumulates and supports floating. |
| Hotter always means faster | 35 °C is slower than 25 °C; at 45 °C no disk floats in this model. |
| Plants only respire at night | Respiration uses oxygen with light and in darkness. Dark trials make no oxygen through photosynthesis. |

The response measure is minutes until 5 of 10 disks float. "none by 45 min"
means that five disks have not floated within the observation window, not a
measured time of zero or 45. Compare the whole count curve as well as that
summary. Ten disks are a small sample. Individual disks can differ.

## Limits and review

This is an illustrative teaching model. It is not calibrated to empirical
spinach measurements. Developer constants are Rmax = 1, median oxygen threshold
3.7740985308779993 and lognormal sigma 0.2. Independent lognormal thresholds
give roughly five floating disks at 8 min under default conditions. Green is
about 4.12 times slower with the same thresholds. The model does not address
photosystems, the Calvin cycle or detailed enzyme kinetics. The explanation
that enzymes stop working at 45 °C is a simplified teaching statement required
for this version; real effects depend on tissue and exposure.

The English lesson is the Biology course's Rates of Photosynthesis lesson under
unit 8. The requested provisional Spanish title, "Tasas de fotosíntesis (needs
review)", is registered exactly as supplied. Please verify the /es/ twin and
official Spanish lesson title. SPANISH_TERMS.md lists the newly drafted terms
and marks uncertain translations for review. In particular review the activity
title, assay and air spaces.

For an actual wet lab, use your school's preparation and safety directions.
The virtual air-removal animation illustrates infiltration without serving as
a complete laboratory protocol.
