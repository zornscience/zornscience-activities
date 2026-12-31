// Cosmology Model: the calculations, with no DOM, no clock and no randomness. It solves the Friedmann equation for the
// scale factor a(t) of the universe with fourth-order Runge-Kutta, the same method as the Python program written for the
// author's PHYS 498 research project (The Cosmological Constant, Northern Illinois University, Spring 2018):
//   da/dt = a * H0 * sqrt(Or a^-4 + Om a^-3 + OL + Ok a^-2),   Ok = 1 - Or - Om - OL
// Time is in billions of years (Gy), t = 0 is today and a(0) = 1. Running forward predicts the future; running backward
// finds when a reaches 0, the Big Bang, which is the age of the universe.
(function () {
  "use strict";
  // The program converts the dimensionless Hubble parameter d (H0 = 100 d km/s/Mpc) to 1/Gy with this factor.
  var HUBBLE_FACTOR = 9.777920069;
  var DEFAULTS = {d: 0.678, Or: 0.01, Om: 0.3, OL: 0.69};
  var LIMITS = {d: [0.3, 1.5], Or: [0, 10], Om: [0, 10], OL: [0, 10]};
  var STEP_SIZES = [0.1, 0.01, 0.001, 0.0001];
  var FUTURE_LIMITS = [14, 25, 50];
  var FINE_STEP = 0.01;       // steps this size or smaller are cut in half where they are too long to reach a = 0 (see lastSteps)
  var MAX_PAST = 60;          // the backward run gives up after this many Gy without reaching a = 0
  var MAX_POINTS = 4000;      // the plotted curve keeps at most this many points per direction
  // The age and numbers quoted in the paper, for the "Compare" notes. Our runs differ a little from the paper's
  // figures because the paper read the crossing off a plot.
  var PAPER_AGE = 13.73;
  var PRESETS = {
    program: {d: 0.678, Or: 0.01, Om: 0.3, OL: 0.69},
    accepted: {d: 0.678, Or: 0.00005, Om: 0.3, OL: 0.69},
    nolambda: {d: 0.678, Or: 0.0005, Om: 0.3, OL: 0},
    fit: {d: 0.678, Or: 0.0005, Om: 0.3, OL: 0.654},
    crunch: {d: 0.678, Or: 0.0005, Om: 5, OL: 0}
  };
  var PRESET_LIST = ["program", "accepted", "nolambda", "fit", "crunch"];

  function curvature(p) { return 1 - p.Or - p.Om - p.OL; }
  // The paper's rule: the sum of the three densities against 1 gives the shape of space.
  function geometry(p) {
    var sum = p.Or + p.Om + p.OL;
    if (Math.abs(sum - 1) < 1e-9) return "flat";
    return sum > 1 ? "closed" : "open";
  }
  function hubbleGy(p) { return p.d / HUBBLE_FACTOR; }
  // da/dt, or null when the square root would be of a negative number (the equation has no real answer there).
  function rate(a, p, Ok, H0) {
    var s = p.Or * Math.pow(a, -4) + p.Om * Math.pow(a, -3) + p.OL + Ok * Math.pow(a, -2);
    return s < 0 ? null : a * H0 * Math.sqrt(s);
  }
  // One RK4 step of size h (h > 0) in the direction dir (+1 forward, -1 backward). Like the original program, a step
  // whose square root has no real value counts as a rate of 0; the run is stopped when the first stage does that.
  // Returns the new a, the first middle size it tried, and the smallest of the three.
  function stages(a, h, dir, p, Ok, H0) {
    function f(x) { var r = rate(x, p, Ok, H0); return r === null ? 0 : r; }
    var k1 = h * f(a), s2 = a + 0.5 * dir * k1, k2 = h * f(s2), s3 = a + 0.5 * dir * k2, k3 = h * f(s3), s4 = a + dir * k3, k4 = h * f(s4);
    return {next: a + dir * (k1 + 2 * k2 + 2 * k3 + k4) / 6, first: s2, low: Math.min(s2, s3, s4)};
  }
  // Backward, near the Big Bang, a step can be too long: one of its middle sizes falls to 0 or below, where the equation
  // means nothing, and the curve jumps back up instead of reaching 0. Only steps of FINE_STEP and smaller are checked, so
  // the 0.1 and 1 steps still show what a step that is too big does.
  function tooLong(s, h) { return h <= FINE_STEP + 1e-12 && s.low <= 0 && !(s.next <= 0 && s.first > 0); }
  // From the point before such a step, cut the step in half and try again until the curve reaches 0 in an ordinary step.
  // Returns {time, t, a}: the time of the Big Bang (null if the equation has no real answer first) and the points on the way.
  function lastSteps(a, t, h, p, Ok, H0) {
    var ts = [], as = [], time = null;
    while (rate(a, p, Ok, H0) !== null) {
      var s = stages(a, h, -1, p, Ok, H0);
      if (tooLong(s, h)) {
        if (h < 1e-9) { time = t; break; }
        h /= 2;
        continue;
      }
      if (s.next <= 0) { time = t + h * a / (a - s.next); break; }
      a = s.next; t += h;
      ts.push(t); as.push(a);
    }
    return {time: time, t: ts, a: as};
  }

  // Run from today (t = 0, a = 1) in one direction until the limit (Gy), the Big Bang (backward), a turning point, or the
  // limit on steps. Returns {t, a, end, time} where end is "limit", "bigbang" (time = the age), "turnaround" (the
  // equation has no real answer beyond: the universe stops growing, or in the past never got smaller than this),
  // or "unfinished" (backward, no Big Bang within MAX_PAST Gy).
  function run(p, h, dir, limit) {
    var H0 = hubbleGy(p), Ok = curvature(p);
    var ts = [0], as = [1], a = 1, n = 0, end = "limit", time = null;
    var total = Math.ceil(limit / h) + 1;
    var every = Math.max(1, Math.ceil(total / MAX_POINTS));
    var maxSteps = total + 1;
    while (n < maxSteps) {
      var t = n * h;
      if (t >= limit - 1e-12) { end = "limit"; break; }
      if (rate(a, p, Ok, H0) === null) { end = "turnaround"; break; }
      var s = stages(a, h, dir, p, Ok, H0), next = s.next;
      if (dir < 0 && tooLong(s, h)) {
        var rest = lastSteps(a, t, h, p, Ok, H0);
        rest.t.forEach(function (x, i) { ts.push(-x); as.push(rest.a[i]); });
        if (rest.time === null) return {t: ts, a: as, end: "turnaround", time: null};
        if (ts[ts.length - 1] === -rest.time) as[as.length - 1] = 0; else { ts.push(-rest.time); as.push(0); }
        return {t: ts, a: as, end: "bigbang", time: rest.time};
      }
      n++;
      if (dir < 0 && next <= 0) {
        // Linear interpolation inside the last step: a falls from a to 0 over a fraction a / (a - next) of it.
        time = t + h * a / (a - next);
        ts.push(dir * time); as.push(0);
        end = "bigbang";
        break;
      }
      if (!isFinite(next) || next > 1e9) { end = "limit"; break; }
      a = next;
      if (n % every === 0) { ts.push(dir * n * h); as.push(a); }
    }
    if (dir < 0 && end === "limit" && limit >= MAX_PAST - 1e-9) end = "unfinished";
    var last = dir * n * h;
    if (end !== "bigbang" && ts[ts.length - 1] !== last) { ts.push(last); as.push(a); }
    return {t: ts, a: as, end: end, time: time};
  }

  // The whole model: backward to the Big Bang and forward for `future` Gy. Returns merged arrays in time order.
  function solve(p, h, future) {
    var back = run(p, h, -1, MAX_PAST);
    var fwd = run(p, h, 1, future);
    var t = back.t.slice().reverse().concat(fwd.t.slice(1));
    var a = back.a.slice().reverse().concat(fwd.a.slice(1));
    return {t: t, a: a, age: back.end === "bigbang" ? back.time : null, past: back.end, future: fwd.end,
      pastEnd: back.t[back.t.length - 1], futureEnd: fwd.t[fwd.t.length - 1],
      maxA: Math.max.apply(null, a), Ok: curvature(p), geometry: geometry(p), H0: p.d * 100};
  }
  // Only the age (no arrays), for the step size table.
  function ageOnly(p, h) {
    var H0 = hubbleGy(p), Ok = curvature(p), a = 1, n = 0;
    var maxSteps = Math.ceil(MAX_PAST / h) + 1;
    while (n < maxSteps) {
      if (rate(a, p, Ok, H0) === null) return null;
      var s = stages(a, h, -1, p, Ok, H0), next = s.next;
      if (tooLong(s, h)) return lastSteps(a, n * h, h, p, Ok, H0).time;
      if (next <= 0) return n * h + h * a / (a - next);
      a = next; n++;
    }
    return null;
  }
  // Compare with the same universe without dark energy: the paper sets OL = 0 and leaves Or and Om alone, so the
  // curvature takes up the difference.
  function withoutLambda(p) { return {d: p.d, Or: p.Or, Om: p.Om, OL: 0}; }

  // Value of a at time t, by straight lines between the stored points. Null outside the curve.
  function valueAt(result, t) {
    var ts = result.t, as = result.a;
    if (t < ts[0] - 1e-9 || t > ts[ts.length - 1] + 1e-9) return null;
    var lo = 0, hi = ts.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (ts[mid] <= t) lo = mid; else hi = mid; }
    if (ts[hi] === ts[lo]) return as[lo];
    return as[lo] + (as[hi] - as[lo]) * (t - ts[lo]) / (ts[hi] - ts[lo]);
  }
  // About n evenly spaced rows (time, a) for the table that stands in for the plot.
  function tableRows(result, n) {
    var t0 = result.t[0], t1 = result.t[result.t.length - 1], rows = [];
    for (var i = 0; i < n; i++) {
      var t = t0 + (t1 - t0) * i / (n - 1);
      rows.push([Math.round(t * 100) / 100, valueAt(result, t)]);
    }
    return rows;
  }
  // The shared table rows always include today (t = 0, a = 1), so the table always shows the starting point.
  function table(result, n) {
    var rows = tableRows(result, n);
    if (!rows.some(function (r) { return r[0] === 0; })) {
      rows.push([0, 1]);
      rows.sort(function (x, y) { return x[0] - y[0]; });
    }
    return rows;
  }

  // Reads what a student typed. Returns {value, error}: error is "empty", "number" or "range".
  function parseNumber(text, min, max) {
    var s = String(text).trim().replace(",", ".");
    if (s === "") return {value: null, error: "empty"};
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return {value: null, error: "number"};
    var v = Number(s);
    if (!isFinite(v) || v < min || v > max) return {value: null, error: "range"};
    return {value: v, error: null};
  }
  // Numbers as shown: two decimals by default.
  function fmt(v, digits) {
    if (v === null || v === undefined || !isFinite(v)) return "";
    var s = v.toFixed(digits === undefined ? 2 : digits);
    return s === "-0.00" ? "0.00" : s;
  }

  var model = {DEFAULTS: DEFAULTS, LIMITS: LIMITS, STEP_SIZES: STEP_SIZES, FUTURE_LIMITS: FUTURE_LIMITS, MAX_PAST: MAX_PAST,
    PAPER_AGE: PAPER_AGE, PRESETS: PRESETS, PRESET_LIST: PRESET_LIST, HUBBLE_FACTOR: HUBBLE_FACTOR,
    curvature: curvature, geometry: geometry, hubbleGy: hubbleGy, rate: rate, run: run, solve: solve,
    ageOnly: ageOnly, withoutLambda: withoutLambda, valueAt: valueAt, table: table, parseNumber: parseNumber,
    fmt: fmt};
  if (typeof module === "object" && module.exports) module.exports = model;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="cosmology-model"]');
  if (root) root.addEventListener("zsa:request-model", function (event) { event.detail.receive(model); });
}());
