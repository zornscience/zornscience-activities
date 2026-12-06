(function () {
  "use strict";
  // Homeostasis Feedback Loop Lab: the science, with no DOM. Each run is one volunteer, drawn from a seed (mulberry32):
  // a resting blood sugar and a resting body temperature. A teacher opens the same volunteer with ?seed=. Runs in Node
  // (module.exports) for the unit tests and in the page through the "zsa-hm:request-model" event on the root. No
  // random numbers of its own, no clock and no storage.
  //
  // Two negative feedback loops (NGSS HS-LS1-3), in simple numbers a freshman can read:
  //   Blood sugar (mg/dL). Sensor: cells in the pancreas. After a meal, blood sugar rises, the pancreas releases
  //     insulin and blood sugar falls back near resting within 3 hours. A healthy peak stays under 140 mg/dL. During
  //     exercise, muscles use glucose, the pancreas releases glucagon, the liver releases stored glucose and blood sugar
  //     falls only a little. Normal range in this lab: 70 to 140 mg/dL.
  //   Body temperature (°C). Sensor: temperature sensors that signal the brain. In a cold room the body shivers, in a
  //     warm room it sweats, and body temperature after 1 hour stays where it started. Normal range: 36.5 to 37.5 °C.
  // With a sensor switched off, the control center gets no signal: the pancreas keeps its resting amount of insulin and
  // glucagon, and the brain never turns on shivering or sweating. A change then is not undone. With no change (no
  // meal), nothing goes wrong, because feedback only acts when something changes.
  //
  // Parts 1 to 5 each have four rows. Row 1 is the worked example. Each later row changes one thing from the row above,
  // and the prediction compares the measured value with the row above: higher (up), the same or lower (down).

  const B_MIN = 85, B_SPAN = 11;   // resting blood sugar 85 to 95 mg/dL
  const T_MIN = 366, T_SPAN = 6;   // resting body temperature 36.6 to 37.1 °C, kept in tenths
  const SUGAR_RANGE = Object.freeze([70, 140]);
  const TEMP_RANGE = Object.freeze([365, 375]);
  // Meals: how far blood sugar rises with the sensor on (mg/dL). Insulin released grows with the meal.
  const MEALS = Object.freeze({none: 0, small: 15, medium: 30, large: 45});
  const INSULIN = Object.freeze({none: "none", small: "a little", medium: "some", large: "a lot"});
  // Exercise (minutes): how far blood sugar falls with the sensor on. Glucagon released grows with the time.
  const EXERCISE = Object.freeze({0: 0, 30: 6, 60: 10, 90: 13});
  const GLUCAGON = Object.freeze({0: "none", 30: "a little", 60: "some", 90: "a lot"});
  // Rooms (°C): the body's response with the sensor on. Body temperature does not change.
  const RESPONSE = Object.freeze({10: ["shivering", "a lot"], 22: ["none", null], 30: ["sweating", "a little"], 40: ["sweating", "a lot"]});
  // Rooms with the temperature sensor off: change in body temperature after 1 hour, in tenths of a degree.
  const DRIFT = Object.freeze({10: -20, 22: -8, 30: 9, 40: 25});

  // The rows of each part. A row is a trial: {kind, meal or minutes or room, sensor}.
  const meal = (m, sensor) => Object.freeze({kind: "meal", meal: m, sensor: sensor !== false});
  const exercise = n => Object.freeze({kind: "exercise", minutes: n, sensor: true});
  const room = (c, sensor) => Object.freeze({kind: "room", room: c, sensor: sensor !== false});
  const PARTS = Object.freeze({
    1: Object.freeze([meal("none"), meal("small"), meal("large"), meal("medium")]),
    2: Object.freeze([exercise(0), exercise(60), exercise(30), exercise(90)]),
    3: Object.freeze([room(22), room(10), room(40), room(30)]),
    4: Object.freeze([meal("large"), meal("large", false), meal("medium", false), meal("none", false)]),
    5: Object.freeze([room(10), room(10, false), room(22, false), room(40, false)])
  });
  // What each part measures and compares: the highest blood sugar, the lowest, blood sugar after 3 hours, or body
  // temperature after 1 hour.
  const MEASURE = Object.freeze({1: "peak", 2: "low", 3: "temp", 4: "after", 5: "temp"});

  function normalizeSeed(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" && value.trim() === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return (Math.trunc(n) % 4294967296 + 4294967296) % 4294967296;
  }
  // mulberry32: a small, well-tested 32-bit generator.
  function random(seed) {
    let state = seed >>> 0;
    return function () {
      state = (state + 0x6D2B79F5) >>> 0;
      let n = Math.imul(state ^ state >>> 15, state | 1);
      n ^= n + Math.imul(n ^ n >>> 7, n | 61);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }
  // One run: the volunteer's resting blood sugar (mg/dL) and resting body temperature (tenths of a degree).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const sugar = B_MIN + Math.floor(rand() * B_SPAN), temp = T_MIN + Math.floor(rand() * T_SPAN);
    return {seed, sugar, temp};
  }
  function check(trial) {
    if (!trial || !(trial.kind === "meal" && trial.meal in MEALS || trial.kind === "exercise" && trial.minutes in EXERCISE
      || trial.kind === "room" && trial.room in RESPONSE)) throw new Error("Unknown trial");
    return trial;
  }
  // Blood sugar over time (mg/dL, not rounded), t in minutes from 0 to 180.
  function sugarAt(run, trial, t) {
    check(trial);
    if (trial.kind === "exercise") {
      const n = trial.minutes, d = EXERCISE[n];
      if (!n) return run.sugar;
      if (t <= n) return run.sugar - d * (1 - Math.exp(-t / 20)) / (1 - Math.exp(-n / 20));
      return run.sugar - d * Math.exp(-(t - n) / 30);
    }
    const r = MEALS[trial.meal];
    // Sensor on: up to the peak at 45 minutes, then insulin brings it back down (0.2 of the rise left at 3 hours).
    if (trial.sensor) return run.sugar + r * (t / 45) * Math.exp(1 - t / 45);
    // Sensor off: up to three times the rise by 60 minutes, then it falls only slowly (0.85 of that left at 3 hours).
    const rise = t <= 60 ? (3 - 2 * t / 60) * (t / 60) * (t / 60) : 1 - 0.15 * (t - 60) / 120;
    return run.sugar + 3 * r * rise;
  }
  // Body temperature over time (°C, not rounded), t in minutes from 0 to 60.
  function tempAt(run, trial, t) {
    check(trial);
    const base = run.temp / 10;
    if (trial.sensor) return base;
    return base + DRIFT[trial.room] / 10 * (1 - Math.exp(-t / 25)) / (1 - Math.exp(-60 / 25));
  }
  // The measured values of a trial, as whole numbers (blood sugar) or tenths (body temperature):
  //   meal:     peak (highest), after (after 3 hours), insulin
  //   exercise: low (lowest), glucagon
  //   room:     temp (tenths of a degree after 1 hour), response, amount
  // and inRange: whether the value the part compares stays in the normal range.
  function result(run, trial) {
    check(trial);
    if (trial.kind === "meal") {
      const r = MEALS[trial.meal];
      const peak = run.sugar + (trial.sensor ? r : 3 * r);
      const after = run.sugar + (trial.sensor ? Math.round(r / 5) : Math.round(r * 255 / 100));
      return {kind: "meal", peak, after, insulin: trial.sensor ? INSULIN[trial.meal] : "no change",
        inRange: after >= SUGAR_RANGE[0] && after <= SUGAR_RANGE[1] && peak <= SUGAR_RANGE[1]};
    }
    if (trial.kind === "exercise") {
      const low = run.sugar - EXERCISE[trial.minutes];
      return {kind: "exercise", low, glucagon: GLUCAGON[trial.minutes], inRange: low >= SUGAR_RANGE[0]};
    }
    const temp = run.temp + (trial.sensor ? 0 : DRIFT[trial.room]);
    const [response, amount] = trial.sensor ? RESPONSE[trial.room] : ["none", null];
    return {kind: "room", temp, response, amount, inRange: temp >= TEMP_RANGE[0] && temp <= TEMP_RANGE[1]};
  }
  // The number a part compares, from a result.
  function measure(part, r) {
    const m = MEASURE[part];
    return m === "temp" ? r.temp : r[m];
  }
  // How a value compares with the one before it: "up" (higher), "same" or "down" (lower).
  function direction(before, after) { return after > before ? "up" : after < before ? "down" : "same"; }
  // The direction of row i (from 1) of a part compared with the row above. Row 0 is the worked example and has none.
  function rowDirection(run, part, i) {
    if (i < 1) return null;
    const rows = PARTS[part];
    return direction(measure(part, result(run, rows[i - 1])), measure(part, result(run, rows[i])));
  }
  // Tenths of a degree as text with one decimal: 370 -> "37.0".
  const degrees = tenths => (tenths / 10).toFixed(1);

  const api = Object.freeze({SUGAR_RANGE, TEMP_RANGE, MEALS, INSULIN, EXERCISE, GLUCAGON, RESPONSE, DRIFT, PARTS, MEASURE,
    normalizeSeed, random, generate, sugarAt, tempAt, result, measure, direction, rowDirection, degrees});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="homeostasis-lab"]');
  if (root) root.addEventListener("zsa-hm:request-model", event => event.detail.receive(api));
}());
