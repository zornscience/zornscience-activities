# Homeostasis Feedback Loop Lab

Version: 1.1.0

Version 1.1.0: the lab opens on a large body scan beside its graph. The scan shows what changed (the meal, the minutes of exercise or the room), the organ that senses it (crossed out when the sensor is off) and the response: the signal to the blood, shivering or sweating. A new line is drawn across the graph once after each trial (not with reduced motion). The feedback loop in words is under the drawing. On phones the drawing sits right by the trial; from 601 px it stays beside the task; from 980 px the loop and the results table sit under it. The key terms are under the task card and the run bar is below the lab. The numbers, questions, data and words did not change.

On phones the graph sits beside the active trial or its result. Tab from the result goes to the next prediction. The feedback loop and results table follow the task.

Biology virtual lab for Unit 6, Cells and Homeostasis (lessons Organ Systems and Stimulus and Response; NGSS HS-LS1-3). Students follow one volunteer through two negative feedback loops: blood sugar, with insulin and glucagon from the pancreas, and body temperature, with shivering and sweating turned on by the brain. Then they switch off each loop's sensor and watch homeostasis fail. Built for grade 9 students who read below grade level and for English learners: every part starts with a worked example, every later row asks for a 1-tap prediction before Run unlocks, and a key terms bar glosses six words with their Spanish (or English).

- Part 1, Blood sugar after a meal: no meal, a small, a large and a medium meal. The table records the highest blood sugar, blood sugar after 3 hours and the insulin released.
- Part 2, Blood sugar during exercise: 0, 60, 30 and 90 minutes. The table records the lowest blood sugar and the glucagon released.
- Part 3, Body temperature: rooms at 22, 10, 40 and 30 °C for 1 hour. Body temperature stays the same every time; the response (strong shivering, light or heavy sweating) changes.
- Part 4, Blood sugar sensor off: the large meal with the sensor on (worked example), then the large, medium and no meal with the sensor off.
- Part 5, Temperature sensor off: the 10 °C room with the sensor on (worked example), then rooms at 10, 22 and 40 °C with the sensor off.

Row 1 of every part is the worked example, run with a "Run the example trial (Row 1)" button. Each later row changes one thing from the row above, and the prediction compares the part's measured value with the row above (↑ Higher, → Same, ↓ Lower for blood sugar; ↑ Warmer, → Same, ↓ Cooler for body temperature). A prediction that does not match is called a surprise and points the student at the sensor and the response. Part 3 is all "Same" on purpose: most students predict that a cold room cools the body, and the surprise is the lesson. A feedback loop strip (Change, Sensor, Response) and a graph of every row run so far sit above the results table; sensor-off lines are dashed as well as colored. There is no claim, evidence and reasoning builder: the data panel feeds the worksheet.

The parts can be opened in any order. Nothing is typed. A Lab check (`?check=1`) gives a completion code (HFLC). English and Mexican Spanish. No login, no storage and no network calls. Plain HTML, CSS and classic deferred scripts in strict IIFEs, with no runtime dependencies. Licensed CC BY-NC-SA 4.0.

## Files

| File | Contents |
| --- | --- |
| `model.js` | The science, with no DOM: the seeded volunteer (resting blood sugar 85 to 95 mg/dL, resting body temperature 36.6 to 37.1 °C), the rows of each part, the curves for the graph, every row's measured values and normal-range check, and the direction of each row. No random numbers of its own, clock or storage. Runs in Node (`module.exports`) and in the page through the `zsa-hm:request-model` event. |
| `data.js` | Every student-facing string: English keys with their Mexican Spanish, and the Lab check questions. Reaches the page through the `zsa-hm:request-data` event and is passed to the shared `zsa-i18n.js`. |
| `lab.js` | The run bar, the key terms bar, the five-part track, the feedback loop strip, the graph, the results tables, the worked examples, the predictions and Copy my data. Answers the Lab check's `zsa-hm:request-lab` event. |
| `labcheck.js` | The Lab check adapter: fills the question slots from the model for run 2026 and hands them to `zsa-labcheck.js`. |
| `lab.css` | Styles, prefixed `zsa-hm-`. |
| `TEACHER_NOTES.md` | How to assign the lab and classroom notes. The answer keys are kept out of this public repository; the notes say how teachers can get them. |
| `TESTING.md` | What the tests cover and the latest results. |

Shared files: `zsa-base.css`, `zsa-lab-a11y.css` (focus ring), `zsa-header.css` and `zsa-header.js` (Instructions and Share dialogs), `zsa-i18n.js` (language), `zsa-labkit.js` (Copy my data, the back link check, a fresh seed and the in-place language switch), `zsa-codes.js`, `zsa-labcheck.js` and `zsa-labcheck.css` (Lab check and completion code), `zsa-embed.js` (`?embed=1`) and `zsa-about.js` (About this activity).

## The science

| Loop | Sensor | Change | Response | Result with the sensor on | Result with the sensor off |
| --- | --- | --- | --- | --- | --- |
| Blood sugar | sensor cells in the pancreas | a meal (rise of 15, 30 or 45 mg/dL) | insulin (a little, some, a lot) | peak under 140 mg/dL, back within 9 mg/dL of resting after 3 hours | peak three times as high, still 2.55 times the rise above resting after 3 hours |
| Blood sugar | sensor cells in the pancreas | exercise (30, 60 or 90 minutes) | glucagon (the liver releases stored glucose) | falls only 6, 10 or 13 mg/dL, stays above 70 | not used |
| Body temperature | temperature sensors that signal the brain | a cold or warm room | shivering or sweating | stays at the resting temperature | 10 °C room 2.0 °C lower, 22 °C room 0.8 °C lower, 40 °C room 2.5 °C higher after 1 hour |

Normal range in this lab: 70 to 140 mg/dL for blood sugar (fasting under 100 and under 140 after a meal are the usual healthy values) and 36.5 to 37.5 °C for body temperature. With a sensor switched off, the pancreas keeps its resting insulin and glucagon and the brain never turns on shivering or sweating, so a change is not undone; with no change (no meal) nothing goes wrong. The About this model note says that a broken feedback loop can cause disease and names diabetes, without going further.
