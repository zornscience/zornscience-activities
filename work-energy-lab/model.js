(function () {
  "use strict";
  // Work and Energy Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same launcher spring, sandpaper strip and Motor X with ?seed=. Runs in Node (module.exports) for the unit tests and
  // in the page through the "zsa-we:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // The launch bench (3.1 Translational Kinetic Energy, 3.3 Potential Energy): a cart of mass m (250, 500 or 750 g)
  // rests against a spring launcher on a level, low-friction track. The spring (k seeded, 150 to 320 N/m) is pushed in
  // x (2 to 10 cm) and let go. All of its energy, ½kx², becomes the cart's kinetic energy, ½mv², so v = x√(k ÷ m). A
  // speed gate past the launcher reads v to 3 significant figures, with a reading error fixed for each run, cart and
  // compression (at most 1.0%). A graph of v² against x² has slope k ÷ m.
  //
  // The hill bench (3.2 Work, 3.4 Conservation of Energy): a 0.500 kg block is let go from rest at height H (20 to
  // 50 cm) on a smooth ramp. It slides across a level track with a strip of sandpaper d long (0 to 40 cm) and up a
  // second smooth ramp. Kinetic friction acts only on the sandpaper, f = μmg with μ seeded (0.15 to 0.35), so the
  // block reaches h = H − μd on the second ramp. A marker on the ruler shows h to 0.1 cm, with a reading error fixed for
  // each run, height and strip (at most 0.2 cm). The thermal energy made is ΔE_th = mg(H − h) = f·d, and a graph of h
  // against d at one H has slope −μ.
  //
  // The lift bench (3.5 Power): Motor X (seeded, 3.0 to 6.0 W) winds a string on a spool and lifts a load of mass m
  // (0.200 to 1.000 kg) straight up. After a short start it rises at a constant speed, v = P ÷ mg. Two light gates
  // 0.800 m apart time it, to 3 significant figures, with a reading error fixed for each run and load (at most 0.5%).
  // A graph of v against 1 ÷ m has slope P ÷ g.
  //
  // g = 9.8 m/s², as on the AP® Physics 1 equation sheet.

  const G = 9.8;
  const CARTS = Object.freeze([250, 500, 750]);                 // g
  const PUSHES = Object.freeze([2, 4, 6, 8, 10]);               // cm the spring is pushed in
  const SPRINGS = Object.freeze([150, 180, 200, 220, 250, 280, 320]); // k in N/m
  const V_NOISE = 0.010;                                        // the speed gate's reading error, at most 1.0%
  const BLOCK = 500;                                            // g
  const HILLS = Object.freeze([20, 30, 40, 50]);                // cm, the release height H
  const STRIPS = Object.freeze([0, 10, 20, 30, 40]);            // cm of sandpaper
  const MUS = Object.freeze([0.15, 0.20, 0.25, 0.30, 0.35]);
  const H_NOISE = 0.2;                                          // cm, the marker's reading error
  const LOADS = Object.freeze([200, 400, 600, 800, 1000]);      // g
  const POWERS = Object.freeze([3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0]); // W
  const GATES = 0.800;                                          // m between the light gates
  const T_NOISE = 0.005;                                        // the timer's reading error, at most 0.5%
  const SQUARE = 5;                                             // cm of height for one square of a bar chart (hill)
  const PRESET = Object.freeze({m: 500, x: 8, H: 40, d: 30, load: 400});
  const CHECK_M = Object.freeze([250, 750]);                    // the Lab check's carts (g; never the preset 500 g)
  const CHECK_X = Object.freeze([4, 6, 10]);                    // the Lab check's compressions (cm; never 8 cm)
  const CHECK_H = Object.freeze([30, 50]);                      // the Lab check's release heights (cm; never 40 cm)
  const CHECK_D = Object.freeze([10, 20, 40]);                  // the Lab check's sandpaper strips (cm; never 30 cm)
  const CHECK_L = Object.freeze([200, 600, 800, 1000]);         // the Lab check's loads (g; never 400 g)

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
  const one = x => (Math.round(x * 10) / 10).toFixed(1);        // a height to 0.1 cm
  const joules = x => fix(x, 3) + " J";
  const newtons = x => fix(x, 3) + " N";
  const watts = x => fix(x, 3) + " W";
  const mps = x => fix(x, 3) + " m/s";
  const npm = x => fix(x, 3) + " N/m";

  // ---- The launch bench ----
  function speedErrors(seed) {
    const rand = random((seed ^ 0x85EBCA6B) >>> 0), out = {};
    CARTS.forEach(m => PUSHES.forEach(x => { out[m + ":" + x] = 1 + V_NOISE * (2 * rand() - 1); }));
    return out;
  }
  // What the speed gate reads for a cart of mg grams launched from a push of xcm, and K worked out from it.
  function launch(run, mg, xcm) {
    const m = mg / 1000, x = xcm / 100;
    const ideal = x * Math.sqrt(run.k / m);
    const v = sig(ideal * (run.speed[mg + ":" + xcm] || 1), 3);
    const K = sig(0.5 * m * v * v, 3);
    return {m: mg, x: xcm, ideal, v, v2: v * v, x2: x * x, K, Us: 0.5 * run.k * x * x, kFrom: sig(2 * K / (x * x), 3), time: Math.PI / 2 * Math.sqrt(m / run.k)};
  }
  // The steps of part 1 for one launch, with the mistakes for each: K without the ½, v not squared, grams; k without
  // the 2, x not squared, x in centimeters.
  function launchSteps(s) {
    const m = s.m / 1000, x = s.x / 100, v = s.v, K = s.K;
    return {
      K: {right: joules(0.5 * m * v * v), nohalf: joules(m * v * v), nosq: joules(0.5 * m * v), grams: joules(0.5 * s.m * v * v)},
      k: {right: npm(2 * K / (x * x)), nohalf: npm(K / (x * x)), nosq: npm(2 * K / x), cm: npm(2 * K / (s.x * s.x))}
    };
  }
  // k from the slope of v² against x² (k ÷ m), with the mistakes: the slope itself, slope ÷ m and ½m × slope.
  function slopeSpring(slope, mg) {
    const m = mg / 1000;
    return {right: npm(m * slope), slope: npm(slope), div: npm(slope / m), half: npm(0.5 * m * slope), value: sig(m * slope, 3)};
  }

  // ---- The hill bench ----
  function heightErrors(seed) {
    const rand = random((seed ^ 0xC2B2AE35) >>> 0), out = {};
    HILLS.forEach(H => STRIPS.forEach(d => { out[H + ":" + d] = H_NOISE * (2 * rand() - 1); }));
    return out;
  }
  // Where the marker stops (cm, to 0.1 cm) for a release from Hcm over dcm of sandpaper.
  function hill(run, Hcm, dcm) {
    const ideal = Hcm - run.mu * dcm;
    // The reading never shows the block above its release height (with no sandpaper the error could push it there).
    const h = Number(one(Math.min(Hcm, ideal + (run.height[Hcm + ":" + dcm] || 0))));
    const m = BLOCK / 1000;
    const Eth = sig(m * G * (Hcm - h) / 100, 3);
    return {H: Hcm, d: dcm, ideal, h, Eth, f: dcm ? sig(Eth / (dcm / 100), 3) : null};
  }
  // The steps of part 2, with the mistakes: thermal energy as mgH or mgh or with heights in centimeters; the friction
  // force as ΔE_th × d, with d in centimeters, or the weight; the work of friction as positive, zero or −mgH.
  function hillSteps(s) {
    const m = BLOCK / 1000, drop = (s.H - s.h) / 100, d = s.d / 100;
    return {
      Eth: {right: joules(m * G * drop), all: joules(m * G * s.H / 100), final: joules(m * G * s.h / 100), cm: joules(m * G * (s.H - s.h))},
      f: {right: newtons(s.Eth / d), times: fix(s.Eth * d, 3) + " J·m", cm: newtons(s.Eth / s.d), weight: newtons(m * G)},
      W: {right: joules(-s.Eth), pos: joules(s.Eth), zero: "0 J", all: joules(-m * G * s.H / 100)}
    };
  }
  // μ from the slope of h against d (−μ), with the mistakes: × g, 1 ÷ slope and × m.
  function slopeFriction(slope) {
    const a = Math.abs(slope);
    return {right: fix(a, 2), g: fix(a * G, 2), inv: fix(1 / a, 2), m: fix(a * BLOCK / 1000, 2), value: sig(a, 2)};
  }
  // A bar chart of the hill run: the block starts with 8 squares of U_g (H = 40 cm, one square per 5 cm). At its
  // highest point U_g is h ÷ 5 squares; ΔE_th is the rest. Rounding either way is accepted when h ÷ 5 is not near a
  // whole number.
  function hillSquares(h) {
    const exact = h / SQUARE, lo = Math.floor(exact), hi = Math.ceil(exact);
    if (Math.abs(exact - Math.round(exact)) <= 0.15) return {exact, ug: [Math.round(exact)]};
    return {exact, ug: [lo, hi]};
  }

  // ---- The lift bench ----
  function timerErrors(seed) {
    const rand = random((seed ^ 0x27D4EB2F) >>> 0), out = {};
    LOADS.forEach(m => { out[m] = 1 + T_NOISE * (2 * rand() - 1); });
    return out;
  }
  function lift(run, mg) {
    const m = mg / 1000, vTrue = run.P / (m * G);
    const t = sig(GATES / vTrue * (run.timer[mg] || 1), 3);
    const v = sig(GATES / t, 3);
    return {m: mg, vTrue, tTrue: GATES / vTrue, t, v, P: sig(m * G * v, 3), inv: 1 / m};
  }
  // The steps of part 3, with the mistakes: v as t ÷ d, 2d ÷ t or with the gates' top height; P as mv, mgd or mg ÷ v.
  function liftSteps(s) {
    const m = s.m / 1000;
    return {
      v: {right: mps(GATES / s.t), flip: fix(s.t / GATES, 3) + " s/m", twice: mps(2 * GATES / s.t), top: mps(1.20 / s.t)},
      P: {right: watts(m * G * s.v), nog: fix(m * s.v, 3) + " kg·m/s", work: joules(m * G * GATES), inv: fix(m * G / s.v, 3) + " N·s/m"}
    };
  }
  // P from the slope of v against 1 ÷ m (P ÷ g), with the mistakes: the slope itself, slope ÷ g and slope × 0.800 m.
  function slopePower(slope) {
    return {right: watts(G * slope), slope: watts(slope), div: watts(slope / G), d: watts(slope * GATES), value: sig(G * slope, 3)};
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
  // Drawn in this order: the spring, the sandpaper, Motor X, then the Lab check's settings (the cart, the push, the
  // release height, the strip and the load), then the three reading errors (their own streams).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const k = SPRINGS[int(rand, 0, SPRINGS.length - 1)];
    const mu = MUS[int(rand, 0, MUS.length - 1)];
    const P = POWERS[int(rand, 0, POWERS.length - 1)];
    const cm = CHECK_M[int(rand, 0, CHECK_M.length - 1)];
    const cx = CHECK_X[int(rand, 0, CHECK_X.length - 1)];
    const cH = CHECK_H[int(rand, 0, CHECK_H.length - 1)];
    const cd = CHECK_D[int(rand, 0, CHECK_D.length - 1)];
    const cl = CHECK_L[int(rand, 0, CHECK_L.length - 1)];
    return {seed, k, mu, P, cm, cx, cH, cd, cl, speed: speedErrors(seed), height: heightErrors(seed), timer: timerErrors(seed)};
  }

  const api = Object.freeze({G, CARTS, PUSHES, SPRINGS, V_NOISE, BLOCK, HILLS, STRIPS, MUS, H_NOISE, LOADS, POWERS, GATES,
    T_NOISE, SQUARE, PRESET, CHECK_M, CHECK_X, CHECK_H, CHECK_D, CHECK_L,
    normalizeSeed, random, sig, fix, one, joules, newtons, watts, mps, npm, launch, launchSteps, slopeSpring, hill, hillSteps,
    slopeFriction, hillSquares, lift, liftSteps, slopePower, fit, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="work-energy-lab"]');
  if (root) root.addEventListener("zsa-we:request-model", event => event.detail.receive(api));
}());
