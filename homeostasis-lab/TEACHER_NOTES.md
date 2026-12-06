# Homeostasis Feedback Loop Lab: teacher notes

Open any run with `https://activities.zornscience.org/homeostasis-lab/?seed=SEED` (add `&lang=es` for Spanish). The run number on the page and in Copy my data is the seed. Each run is one volunteer with a resting blood sugar from 85 to 95 mg/dL and a resting body temperature from 36.6 to 37.1 °C; every other value follows from those two. These runs are fixed by the generator as it is in version 1.0.0.

## The rows and the right predictions (the same in every run)

| Part | Row 1 (worked example) | Row 2 | Row 3 | Row 4 | Compared value |
| --- | --- | --- | --- | --- | --- |
| 1. Blood sugar after a meal | No meal | Small meal | Large meal | Medium meal | highest blood sugar |
| 2. Blood sugar during exercise | No exercise | 60 minutes | 30 minutes | 90 minutes | lowest blood sugar |
| 3. Body temperature | Room at 22 °C | Room at 10 °C | Room at 40 °C | Room at 30 °C | body temperature after 1 hour |
| 4. Blood sugar sensor off | Large meal, sensor on | Large meal, sensor off | Medium meal, sensor off | No meal, sensor off | blood sugar after 3 hours |
| 5. Temperature sensor off | Room at 10 °C, sensor on | Room at 10 °C, sensor off | Room at 22 °C, sensor off | Room at 40 °C, sensor off | body temperature after 1 hour |

The prediction for each row compares it with the row above. Right answers: part 1 ↑ Higher, ↑ Higher, ↓ Lower; part 2 ↓ Lower, ↑ Higher, ↓ Lower; part 3 → Same, → Same, → Same; part 4 ↑ Higher, ↓ Lower, ↓ Lower; part 5 ↓ Cooler, ↑ Warmer, ↑ Warmer. A wrong prediction is never marked wrong: the lab calls it a surprise and points at the sensor and the response. Expect most students to predict ↓ Cooler for the 10 °C room in part 3; the "Same" result is the point of the part.

Responses with the sensor on: insulin none, a little, a lot and some for the four meals; glucagon none, some, a little and a lot for 0, 60, 30 and 90 minutes; no response at 22 °C, strong shivering at 10 °C, heavy sweating at 40 °C and light sweating at 30 °C. With a sensor off, insulin shows "no change" and the body response is "None".

## The worksheet run (seed 1234)

The lab worksheet and its answer key use `?seed=1234`. Volunteer at rest: blood sugar 85 mg/dL, body temperature 37.0 °C.

| Part | Row 1 | Row 2 | Row 3 | Row 4 |
| --- | --- | --- | --- | --- |
| 1. Highest blood sugar (mg/dL) | 85 | 100 | 130 | 115 |
| 1. After 3 hours (mg/dL) | 85 | 88 | 94 | 91 |
| 2. Lowest blood sugar (mg/dL) | 85 | 75 | 79 | 72 |
| 3. Body temperature after 1 hour (°C) | 37.0 | 37.0 | 37.0 | 37.0 |
| 4. Highest blood sugar (mg/dL) | 130 | 220 | 175 | 85 |
| 4. After 3 hours (mg/dL) | 94 | 200 | 162 | 85 |
| 4. In the normal range? | Yes | No | No | Yes |
| 5. Body temperature after 1 hour (°C) | 37.0 | 35.0 | 36.2 | 39.5 |
| 5. In the normal range? | Yes | No | No | No |

## Lab check (`?check=1`)

Assign `https://activities.zornscience.org/homeostasis-lab/?check=1` (add `&lang=es` for Spanish). It always opens run 2026, so every student gets the same volunteer, and a Lab check panel with five questions sits below Copy my data. Set up the lab opens the part each question needs; it never runs a row or fills in an answer. Finishing all five gives a completion code (prefix HFLC) to paste into Google Classroom. Check codes at https://activities.zornscience.org/check/: it shows the date, the first-try score out of 5 and which questions were right on the first try.

Run 2026: blood sugar 90 mg/dL and body temperature 36.7 °C at rest.

1. Insulin after a meal (part 1): the pancreas released insulin, which lowered blood sugar.
2. Glucagon during exercise (part 2): blood sugar fell only to 77 mg/dL because glucagon made the liver release stored glucose.
3. Staying warm in the cold (part 3): body temperature stayed at 36.7 °C because of shivering.
4. Blood sugar sensor off (part 4): after 3 hours, 99 mg/dL with the sensor on and 205 mg/dL with it off, so 106 mg/dL higher. Wrong choices: 90 mg/dL (the difference of the highest values), 205 mg/dL (the sensor-off value itself) and 0 mg/dL.
5. Temperature sensor off (part 5): in the 40 °C room, body temperature rose to 39.2 °C because no signal turned on sweating. Wrong choices name 36.7 °C (stayed), 34.7 °C (the 10 °C room) and shivering in the heat.

## Other runs to try

| Seed | Resting blood sugar (mg/dL) | Resting body temperature (°C) | Part 4 after 3 hours, Rows 1 to 4 (mg/dL) | Part 5 after 1 hour, Rows 1 to 4 (°C) |
| --- | --- | --- | --- | --- |
| 1234 | 85 | 37.0 | 94, 200, 162, 85 | 37.0, 35.0, 36.2, 39.5 |
| 2026 | 90 | 36.7 | 99, 205, 167, 90 | 36.7, 34.7, 35.9, 39.2 |
| 1 | 91 | 36.6 | 100, 206, 168, 91 | 36.6, 34.6, 35.8, 39.1 |
| 4 | 95 | 36.7 | 104, 210, 172, 95 | 36.7, 34.7, 35.9, 39.2 |
| 5 | 92 | 37.0 | 101, 207, 169, 92 | 37.0, 35.0, 36.2, 39.5 |

## Classroom notes

- Pair it with lesson 6.9 Organ Systems (feedback loops) before the lab, and with 6.10 Stimulus and Response after it: the lizard and stomata loops there work the same way.
- Ask students to point to the sensor, the signal and the response in the loop strip for one row of each part before they copy their data.
- Part 4 is a model, not a diagnosis. If a student brings up diabetes, the About this model note says only that a broken feedback loop can cause disease; real diabetes is more complex than a switched-off sensor.
- Nothing is graded, saved or sent. A reload keeps the run number in the address, so students can come back to the same volunteer.
