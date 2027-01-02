(function () {
  "use strict";
  // Magnetic Force Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same Ion X, Beam Y and Wire X with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through
  // the "zsa-mf:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // Axes for everything: x to the right, y up the page, z out of the page toward the student. Lengths in meters, times in
  // seconds, charges in coulombs. Every path is the exact solution of m dv/dt = q(E + v × B), not a stepped one.
  //
  // The steering bench (12.2): a particle enters a vacuum chamber at the middle of its left wall, moving right, in a
  // uniform field that points into or out of the page. It moves on a circle of radius r = mv ÷ (|q|B) at a constant
  // speed. If the half circle fits, it comes back to the left wall, where a detector strip reads the landing distance
  // 2r from the entrance and a timer reads the time. With no charge or no field it goes straight.
  //
  // Ion X: a seeded ion with charge +e in a 1.00 T field that points into the page. The detector reads 2r to 0.01 cm and
  // the timer reads the half circle to 3 significant figures, each with a reading error fixed for each run and speed (at
  // most 0.5%). A graph of r against v has slope m ÷ (eB). The time, πm ÷ (eB), is the same at every speed.
  //
  // The velocity selector (12.2): an ion moves right between two plates 20 cm long and 4.0 cm apart. E points down the
  // page and B points into the page, so for a positive ion qE is down and qvB is up. They cancel at v = E ÷ B, whatever
  // the charge, its sign or the mass. A slit 1.0 mm tall sits at the far end. Beam Y has one seeded speed; the E that
  // sends it through the slit, graphed against B, has slope v.
  //
  // The wire bench (12.3): a long straight wire seen from its end. B = μ₀I ÷ (2πr), in circles around the wire,
  // counterclockwise for a current out of the page. Wire X has a seeded current. The sensor is set to zero with the
  // current off, so Earth's field does not count. It reads to 3 significant figures, with a reading error fixed for each run and distance (at
  // most 1.0%). A graph of B against 1 ÷ r has slope μ₀I ÷ 2π.
  //
  // Speeds stay below 1.7% of the speed of light, so Newton's second law is used without relativity (γ − 1 < 0.00014).

  const E0 = 1.60e-19;                                          // C, the size of the electron's charge, as on the lesson
  const U = 1.66e-27;                                           // kg in 1 u
  const MU2PI = 2.0e-7;                                         // T·m/A, μ₀ ÷ 2π
  const CHAMBER = Object.freeze({w: 0.30, h: 0.20});            // m: the right wall, and the top and bottom walls at ±h
  // Free play: a charge of either sign, a double charge, and no charge. Masses in kg.
  const PARTICLES = Object.freeze({
    proton: Object.freeze({q: 1, m: 1.67e-27}),
    hminus: Object.freeze({q: -1, m: 1.67e-27}),
    alpha: Object.freeze({q: 2, m: 6.64e-27}),
    neutron: Object.freeze({q: 0, m: 1.67e-27})
  });
  const SPEEDS = Object.freeze([1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0]);           // 10⁶ m/s
  const FIELDS = Object.freeze([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]);   // T
  const TARGETS = Object.freeze([                               // cm from the entrance on the detector strip, up is +
    Object.freeze({y: 12, any: true}), Object.freeze({y: -8, any: true}), Object.freeze({y: 16, p: "alpha"})]);
  const TARGET_TOL = 0.5;                                       // cm
  // Ion X: mass in u of the most common isotope. Neighbors differ by at least 12%, so a mass good to 3% names one.
  const IONS = Object.freeze([["N", 14.003], ["O", 15.995], ["F", 18.998], ["Na", 22.990], ["Al", 26.982], ["P", 30.974], ["Cl", 34.969]].map(Object.freeze));
  const ION_B = 1.00;                                           // T, into the page
  const ION_SPEEDS = Object.freeze([0.5, 1.0, 1.5, 2.0, 2.5]);  // 10⁵ m/s
  const D_NOISE = 0.005, T_NOISE = 0.005;
  const PLATES = Object.freeze({L: 0.20, half: 0.020, slit: 0.0005}); // m
  const SELECTOR_IONS = Object.freeze({
    ar: Object.freeze({q: 1, m: 39.962 * U}), ar2: Object.freeze({q: 2, m: 39.962 * U}), cl: Object.freeze({q: -1, m: 34.969 * U})});
  const SELECTOR_B = Object.freeze([0.10, 0.20, 0.30, 0.40, 0.50]); // T
  const E_MAX = 160, E_STEP = 1;                                // 10³ N/C
  const SELECTOR_V = 2.0;                                       // 10⁵ m/s, the known beam
  const BEAM_Y = Object.freeze([1.3, 1.4, 1.6, 1.7, 1.8, 2.2, 2.3, 2.4, 2.6, 2.7, 2.8]); // 10⁵ m/s, never the known beam's
  const CURRENTS = Object.freeze([5.0, 6.0, 7.0, 8.0, 9.0, 11.0, 12.0, 13.0, 14.0, 15.0]); // A, never the practice wire's 10 A
  const DISTANCES = Object.freeze([2, 3, 4, 5, 6, 8, 10]);      // cm
  const B_NOISE = 0.010;
  const CHECK_V = Object.freeze([1.0, 1.5, 2.5]);               // the Lab check's Ion X speed (10⁵ m/s; never the preset 2.0)
  const CHECK_B = Object.freeze([0.10, 0.30, 0.40, 0.50]);      // the Lab check's selector field (T; never 0.20)
  const CHECK_R = Object.freeze([3, 5, 6, 8]);                  // the Lab check's distance from Wire X (cm; never 4)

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
  function int(rand, low, high) { return low + Math.floor(rand() * (high - low + 1)); }

  // ---- Numbers ----
  // sig(x, n): x to n significant figures, as a number. fix(x, n): the text with n significant figures, keeping
  // trailing zeros (0.500, 12.0), with a real minus sign.
  function sig(x, n) {
    if (x === 0) return 0;
    return Number(Number(x).toPrecision(n));
  }
  function fix(x, n) {
    if (x === 0) return (0).toFixed(n - 1);
    const v = sig(x, n), exp = Math.floor(Math.log10(Math.abs(v)));
    const out = v.toFixed(Math.max(0, n - 1 - exp));
    return out.replace("-", "−");
  }
  // Powers of ten for the page: sci(2.32e-26, 3) is ["2.32", -26]; the page writes the exponent as a superscript.
  function sci(x, n) {
    if (x === 0) return ["0", 0];
    let exp = Math.floor(Math.log10(Math.abs(x)));
    let man = x / Math.pow(10, exp);
    if (Number(Math.abs(man).toPrecision(n)) >= 10) { man /= 10; exp += 1; }
    return [man.toFixed(n - 1).replace("-", "−"), exp];
  }

  // ---- Directions ----
  // The magnetic force on a charge moving right: with B into the page it is up for a positive charge. +1 up, −1 down, 0
  // none. dir is "in" or "out".
  function forceRight(qSign, dir, B) {
    if (!qSign || !B) return 0;
    return Math.sign(qSign) * (dir === "in" ? 1 : -1);
  }
  // The direction of B (a unit vector) at the angle phi (radians, counterclockwise from right) around a wire seen from
  // its end: counterclockwise for a current out of the page.
  function wireDirection(phi, dir) {
    const s = dir === "out" ? 1 : -1;
    return [-Math.sin(phi) * s, Math.cos(phi) * s];
  }

  // ---- The steering bench ----
  const radius = (m, q, v, B) => (q && B ? m * v / (Math.abs(q) * B) : Infinity);
  const period = (m, q, B) => (q && B ? 2 * Math.PI * m / (Math.abs(q) * B) : Infinity);
  // One flight. m in kg, q in units of e, v in m/s, B in T. side is +1 (bends up), −1 (bends down) or 0 (straight).
  // hit says which wall stops it: "detector" (the left wall, at y = 2r), "right", "top" or "bottom".
  // at(f) is its place and velocity at the fraction f (0 to 1) of the flight time.
  function flight(m, q, v, B, dir) {
    const r = radius(m, q * E0, v, B), side = forceRight(q, dir, B), F = Math.abs(q) * E0 * v * B;
    if (!side) {
      const t = CHAMBER.w / v;
      return {r, side, F, t, hit: "right", x: CHAMBER.w, y: 0, angle: 0, v, at: f => ({x: CHAMBER.w * f, y: 0, vx: v, vy: 0})};
    }
    let angle = Math.PI, hit = "detector";
    if (r > CHAMBER.w && Math.asin(CHAMBER.w / r) < angle) { angle = Math.asin(CHAMBER.w / r); hit = "right"; }
    if (2 * r > CHAMBER.h) {
      const a = Math.acos(1 - CHAMBER.h / r);
      if (a < angle) { angle = a; hit = side > 0 ? "top" : "bottom"; }
    }
    const at = f => { const a = angle * f; return {x: r * Math.sin(a), y: side * r * (1 - Math.cos(a)), vx: v * Math.cos(a), vy: side * v * Math.sin(a)}; };
    const end = at(1);
    return {r, side, F, t: angle * r / v, hit, x: hit === "detector" ? 0 : end.x, y: end.y, angle, v, at};
  }
  function free(name, v6, B, dir) { const p = PARTICLES[name]; return flight(p.m, p.q, v6 * 1e6, B, dir); }
  // True when a flight lands on target i (0, 1 or 2), within 0.5 cm. Target 3 asks for the alpha particle.
  function onTarget(i, name, f) {
    const t = TARGETS[i];
    return f.hit === "detector" && Math.abs(f.y * 100 - t.y) <= TARGET_TOL + 1e-9 && (!t.p || t.p === name);
  }

  // ---- Ion X ----
  function ionErrors(seed) {
    const rand = random((seed ^ 0x85EBCA6B) >>> 0), d = {}, t = {};
    ION_SPEEDS.forEach(v => { d[v] = 1 + D_NOISE * (2 * rand() - 1); t[v] = 1 + T_NOISE * (2 * rand() - 1); });
    return {d, t};
  }
  // One shot of Ion X at v5 × 10⁵ m/s: the detector's d (cm, to 0.01 cm), r = d ÷ 2 (cm), the half circle's time (μs) and the
  // mass from this one shot (kg and u).
  function ionShot(run, v5) {
    const m = run.ion[1] * U, f = flight(m, 1, v5 * 1e5, ION_B, "in");
    const d = Number((f.y * 100 * run.ionErr.d[v5]).toFixed(2)), r = d / 2;
    const mass = E0 * ION_B * (r / 100) / (v5 * 1e5);
    return {v: v5, d, r, t: sig(f.t * 1e6 * run.ionErr.t[v5], 3), mass, u: mass / U, flight: f};
  }
  // The steps for one shot, with the mistakes for each. r: the diameter itself, twice it. m in kg: d used for r, r left in cm,
  // v left out of the division (multiplied instead).
  function ionSteps(s) {
    const v = s.v * 1e5, r = s.r / 100, k = E0 * ION_B;
    return {
      r: {right: s.r, diameter: s.d, twice: 2 * s.d},
      m: {right: k * r / v, diameter: 2 * k * r / v, cm: k * s.r / v, flip: k * v / r}
    };
  }
  // The mass from the slope of r (cm) against v (10⁵ m/s). slope × 10⁻⁷ is m ÷ (eB) in m per (m/s).
  function slopeMass(slope) {
    const si = slope * 1e-7, m = si * E0 * ION_B;
    return {si, m, u: m / U};
  }
  // The ion on the list whose mass is nearest, and how far off it is (a fraction).
  function nearestIon(u) {
    return IONS.map(i => ({name: i[0], u: i[1], off: Math.abs(u / i[1] - 1)})).sort((a, b) => a.off - b.off)[0];
  }

  // ---- The velocity selector ----
  // A charge q (units of e) and mass m enters midway between the plates, moving right at v. E (N/C) points down, B (T)
  // into the page. With w = qB ÷ m and u = E ÷ B: vx = u + (v − u)cos wt, vy = (v − u)sin wt. With B = 0 it is a
  // parabola. Returns where it ends: "slit" (within 0.5 mm of the middle), "screen" (past the plates but off the slit) or "plate".
  function selector(m, q, v, E, B) {
    const Q = q * E0, w = Q * B / m, u = B ? E / B : 0;
    const at = B ? t => ({x: u * t + (v - u) / w * Math.sin(w * t), y: (v - u) / w * (1 - Math.cos(w * t)), vx: u + (v - u) * Math.cos(w * t), vy: (v - u) * Math.sin(w * t)})
                 : t => ({x: v * t, y: -Q * E / m * t * t / 2, vx: v, vy: -Q * E / m * t});
    const out = p => Math.abs(p.y) >= PLATES.half || p.x >= PLATES.L;
    const dt = PLATES.L / v / 400;
    let a = 0, b = dt;
    while (!out(at(b)) && b < 100 * PLATES.L / v) { a = b; b += dt; }
    for (let i = 0; i < 60; i += 1) { const mid = (a + b) / 2; if (out(at(mid))) b = mid; else a = mid; }
    const end = at(b), plate = Math.abs(end.y) >= PLATES.half && end.x < PLATES.L - 1e-9;
    const mm = plate ? null : Math.round(end.y * 1e4) / 10;     // on the screen, to 0.1 mm
    return {hit: plate ? "plate" : Math.abs(end.y) <= PLATES.slit ? "slit" : "screen", side: Math.abs(end.y) < 5e-5 ? 0 : Math.sign(end.y),
      x: end.x, y: end.y, mm: mm === 0 ? 0 : mm, t: b, balance: u, Fe: Math.abs(Q) * E, Fb: Math.abs(Q) * v * B, at: f => at(b * f)};
  }
  const beamY = (run, E3, B) => selector(SELECTOR_IONS.ar.m, 1, run.beam * 1e5, E3 * 1e3, B);
  const known = (ion, E3, B) => selector(SELECTOR_IONS[ion].m, SELECTOR_IONS[ion].q, SELECTOR_V * 1e5, E3 * 1e3, B);
  // E for the known beam at B, in 10³ N/C, with the mistakes: E ÷ v upside down (B ÷ v), v ÷ B, and half.
  function selectorSteps(v5, B) {
    const v = v5 * 1e5;
    return {right: v * B, divide: v / B, half: v * B / 2, twice: 2 * v * B};
  }
  // The speed from the slope of E (10³ N/C) against B (T), with the mistakes: 1 ÷ slope, 10³ left out, half.
  function slopeSpeed(slope) {
    const v = slope * 1e3;
    return {right: v, flip: 1 / v, kilo: slope, half: v / 2};
  }

  // ---- The wire bench ----
  function wireErrors(seed) {
    const rand = random((seed ^ 0xC2B2AE35) >>> 0), out = {};
    DISTANCES.forEach(r => { out[r] = 1 + B_NOISE * (2 * rand() - 1); });
    return out;
  }
  const wireField = (I, r) => MU2PI * I / r;                    // T, with r in meters
  // What the sensor reads (μT, 3 significant figures) at rcm from Wire X.
  function wire(run, rcm) { return sig(wireField(run.I, rcm / 100) * 1e6 * run.wireErr[rcm], 3); }
  // The current from one reading, with the mistakes: 2π left out, r in cm, divided by r instead of multiplied.
  function wireSteps(B, rcm) {
    const T = B * 1e-6, r = rcm / 100;
    return {right: T * r / MU2PI, pi: T * r / (2 * Math.PI * MU2PI), cm: T * rcm / MU2PI, flip: T / (r * MU2PI)};
  }
  // The current from the slope of B (μT) against 1 ÷ r (1/m): slope × 10⁻⁶ ÷ (2.0 × 10⁻⁷).
  function slopeCurrent(slope) {
    const I = slope * 1e-6 / MU2PI;
    return {right: I, slope, pi: I / (2 * Math.PI), times: slope * 0.2};
  }

  // Least-squares line through points [[x, y], ...]: slope, intercept and r².
  function fit(points) {
    const n = points.length;
    if (n < 2) return null;
    const mx = points.reduce((s, p) => s + p[0], 0) / n, my = points.reduce((s, p) => s + p[1], 0) / n;
    let sxx = 0, sxy = 0, syy = 0;
    points.forEach(([x, y]) => { sxx += (x - mx) * (x - mx); sxy += (x - mx) * (y - my); syy += (y - my) * (y - my); });
    if (sxx === 0) return null;
    const slope = sxy / sxx, intercept = my - slope * mx;
    return {slope, intercept, r2: syy === 0 ? 1 : sxy * sxy / (sxx * syy)};
  }

  // ---- One run ----
  // Drawn in this order: Ion X, Beam Y, Wire X, its current's direction, then the Lab check's settings (Ion X's speed,
  // the selector's field and the distance from Wire X), then the reading errors (their own streams).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed), pick = list => list[int(rand, 0, list.length - 1)];
    const ion = pick(IONS), beam = pick(BEAM_Y), I = pick(CURRENTS), wireDir = rand() < 0.5 ? "out" : "in";
    const cv = pick(CHECK_V), cB = pick(CHECK_B), cr = pick(CHECK_R);
    return {seed, ion, beam, I, wireDir, cv, cB, cr, ionErr: ionErrors(seed), wireErr: wireErrors(seed)};
  }

  const api = Object.freeze({E0, U, MU2PI, CHAMBER, PARTICLES, SPEEDS, FIELDS, TARGETS, TARGET_TOL, IONS, ION_B, ION_SPEEDS, D_NOISE,
    T_NOISE, PLATES, SELECTOR_IONS, SELECTOR_B, E_MAX, E_STEP, SELECTOR_V, BEAM_Y, CURRENTS, DISTANCES, B_NOISE, CHECK_V, CHECK_B,
    CHECK_R, normalizeSeed, random, sig, fix, sci, forceRight, wireDirection, radius, period, flight, free, onTarget, ionShot,
    ionSteps, slopeMass, nearestIon, selector, beamY, known, selectorSteps, slopeSpeed, wireField, wire, wireSteps, slopeCurrent, fit, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="magnetic-force-lab"]');
  if (root) root.addEventListener("zsa-mf:request-model", event => event.detail.receive(api));
}());
