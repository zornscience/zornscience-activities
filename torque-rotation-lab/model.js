(function () {
  "use strict";
  // Torque and Rotation Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open
  // the same Mass X, meter stick, rotor and Object X with ?seed=. Runs in Node (module.exports) for the unit tests and
  // in the page through the "zsa-tq:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // The balance bench (5.5 Rotational Equilibrium): a uniform meter stick on a knife-edge pivot. Hanging masses pull
  // straight down at their marks, and the stick's own weight acts at its center, the 50 cm mark. The stick tips toward
  // the side with the larger torque, τ = mg·d about the pivot, and is level only when the torques balance.
  //   Setup A: pivot at the 50 cm mark, Mass X (seeded, 60 to 160 g) hangs at the 20 cm mark, 30.0 cm from the pivot,
  //            and a 100 g mass slides on the right. Level when 100 g × d = X × 30.0 cm.
  //   Setup B: pivot at the 30 cm mark, a 200 g mass slides on the left. The stick's mass M (seeded, 100 to 160 g)
  //            acts 20.0 cm to the right of the pivot. Level when 200 g × d = M × 20.0 cm.
  // Both balance points fall on whole centimeter marks, so a student stepping 1 cm at a time can find them exactly.
  //
  // The spin bench (5.4 Rotational Inertia, 5.6 Newton's Second Law in Rotational Form): a horizontal arm turns on a
  // vertical axle. Two 100 g masses slide on the arm, each R from the axle (5 to 20 cm). A string wound on a 3.0 cm
  // radius spool runs over a pulley to a hanging mass m (20 to 100 g) that falls 0.500 m from rest past a light gate.
  // The rotor's rotational inertia is I = I₀ + 2MR², where I₀ (the arm, axle and spool, seeded) is unknown to the
  // student. With no friction, the hanging mass falls with a = mgr² ÷ (I + mr²). The gate timer reads t to 3
  // significant figures, with a small reading error fixed for each run and setting (at most 0.5%), so a best-fit line
  // has some scatter. From t a student works out a = 2h ÷ t², α = a ÷ r and τ = Tr = m(g − a)r, each to 3 significant
  // figures from the rounded value before, and a graph of α against τ has slope 1 ÷ I.
  //
  // The ramp bench (6.5 Rolling): objects roll without slipping down a 1.50 m ramp from rest at height h. Energy:
  // mgh = ½mv² + ½Iω² with I = βmR² and ω = v ÷ R, so v² = 2gh ÷ (1 + β), whatever the mass and radius. A speed gate at
  // the bottom reads v to 3 significant figures, with a reading error fixed for each run, object and height (at most
  // 1.0%). Object X (seeded) is a solid sphere, solid cylinder, hollow sphere or hoop; its slope of v² against h,
  // 2g ÷ (1 + β), tells which.
  //
  // g = 9.8 m/s², as on the AP® Physics 1 equation sheet.

  const G = 9.8;
  const XPOS = 20, PIVOT_A = 50, CW_A = 100;     // setup A: Mass X at the 20 cm mark, pivot at 50 cm, a 100 g slider
  const PIVOT_B = 30, CW_B = 200;                // setup B: pivot at 30 cm, a 200 g slider on the left
  const XMASSES = Object.freeze([60, 70, 80, 90, 110, 120, 130, 140, 150, 160]); // g (never 100 g, which would be symmetric)
  const STICKS = Object.freeze([100, 110, 120, 130, 140, 150, 160]);             // g
  const R_SPOOL = 0.030, DROP = 0.500, M_SLIDE = 0.100;  // spool radius (m), fall (m), each sliding mass (kg)
  const RADII = Object.freeze([5, 10, 15, 20]);           // cm from the axle
  const HANG = Object.freeze([20, 40, 60, 80, 100]);      // g
  const CORES = Object.freeze([0.0016, 0.0020, 0.0024, 0.0028, 0.0032]); // I₀ in kg·m²
  const T_NOISE = 0.005;                                  // the gate timer's reading error, at most 0.5%
  const RAMP = 1.50;                                      // m along the ramp
  const HEIGHTS = Object.freeze([10, 20, 30, 40, 50, 60]); // cm
  const V_NOISE = 0.010;                                  // the speed gate's reading error, at most 1.0%
  // The objects: β = I ÷ (mR²). The race uses the first three and Object X; the hollow sphere can only be Object X.
  const SHAPES = Object.freeze({sphere: 0.4, cylinder: 0.5, shell: 2 / 3, hoop: 1});
  const SHAPE_KEYS = Object.freeze(["sphere", "cylinder", "shell", "hoop"]);
  const PRESET = Object.freeze({m: 60, R: 15});           // part 2's worked trial
  const CHECK_M = Object.freeze([40, 60, 80]);            // the Lab check's hanging masses (g)
  const CHECK_R = Object.freeze([10, 20]);                // the Lab check's radii (cm; never part 2's 15 cm)
  const CHECK_H = Object.freeze([20, 30, 40, 50]);        // the Lab check's ramp heights (cm)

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
  // trailing zeros (0.500, 12.0). sci(x, n): powers of ten for small rotational inertias, 5.40 × 10⁻³.
  const SUP = {"-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹"};
  const sup = n => String(n).split("").map(ch => SUP[ch]).join("");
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
  function sci(x, n) {
    n = n || 3;
    const v = sig(x, n);
    const exp = Math.floor(Math.log10(Math.abs(v)));
    const man = v / Math.pow(10, exp);
    return (v < 0 ? "−" : "") + Math.abs(man).toFixed(n - 1) + " × 10" + sup(exp);
  }
  const grams = x => Math.round(x) + " g";
  const nm = x => fix(x, 3) + " N·m";
  const kgm2 = x => sci(x, 3) + " kg·m²";
  const rad = x => fix(x, 3) + " rad/s²";
  const mps2 = x => fix(x, 3) + " m/s²";

  // ---- The balance bench ----
  // The net torque about the pivot (N·m), counterclockwise (left end down) positive, for the slider at mark p (cm).
  function torqueA(x, p) { return G * (x / 1000 * (PIVOT_A - XPOS) - CW_A / 1000 * (p - PIVOT_A)) / 100; }
  function torqueB(stick, p) { return G * (CW_B / 1000 * (PIVOT_B - p) - stick / 1000 * (50 - PIVOT_B)) / 100; }
  // Where the slider balances (a whole mark): A on the right of the pivot, B on the left.
  function balanceA(x) { return Math.round(PIVOT_A + x * (PIVOT_A - XPOS) / CW_A); }
  function balanceB(stick) { return Math.round(PIVOT_B - stick * (50 - PIVOT_B) / CW_B); }
  // -1: the left end is down, 0: level, 1: the right end is down.
  function tilt(tau) { return Math.abs(tau) < 1e-9 ? 0 : tau > 0 ? -1 : 1; }
  // Mass X from the balance mark p, with the mistakes: the distances swapped, the marks used as distances (measured
  // from the 0 end) and "balanced means equal masses".
  function massX(p) {
    const d = p - PIVOT_A, arm = PIVOT_A - XPOS;
    return {right: grams(CW_A * d / arm), flip: grams(CW_A * arm / d), marks: grams(CW_A * p / XPOS), same: grams(CW_A), value: CW_A * d / arm};
  }
  // The torque of Mass X about the pivot, with the mistakes: centimeters, no g, and the 20 cm mark as the distance.
  function torqueX(x) {
    const arm = (PIVOT_A - XPOS) / 100;
    return {right: nm(x / 1000 * G * arm), cm: nm(x / 1000 * G * arm * 100), nog: fix(x / 1000 * arm, 3) + " kg·m", mark: nm(x / 1000 * G * XPOS / 100)};
  }
  // The stick's mass from the balance mark p in setup B, with the mistakes: 50 cm (the center's mark) as its lever arm,
  // 30 cm (the pivot's mark) as its lever arm, and the two distances swapped.
  function stickMass(p) {
    const d = PIVOT_B - p, arm = 50 - PIVOT_B;
    return {right: grams(CW_B * d / arm), end: grams(CW_B * d / 50), pivot: grams(CW_B * d / PIVOT_B), flip: grams(CW_B * arm / d), value: CW_B * d / arm};
  }

  // ---- The spin bench ----
  function inertia(run, Rcm) { return run.core + 2 * M_SLIDE * Math.pow(Rcm / 100, 2); }
  // Each run's timer reading error for each hanging mass and radius: a fixed factor from 1 − 0.5% to 1 + 0.5%.
  function timerErrors(seed) {
    const rand = random((seed ^ 0x85EBCA6B) >>> 0), out = {};
    HANG.forEach(m => RADII.forEach(R => { out[m + ":" + R] = 1 + T_NOISE * (2 * rand() - 1); }));
    return out;
  }
  // What one release shows, and the steps a student works out from the rounded time.
  function spin(run, mg, Rcm) {
    const m = mg / 1000, I = inertia(run, Rcm), r = R_SPOOL;
    const aTrue = m * G * r * r / (I + m * r * r);
    const tTrue = Math.sqrt(2 * DROP / aTrue);
    const err = run.timer[mg + ":" + Rcm] || 1;
    const t = sig(tTrue * err, 3);
    const a = sig(2 * DROP / (t * t), 3);
    const alpha = sig(a / r, 3);
    const tau = sig(m * (G - a) * r, 3);
    return {m: mg, R: Rcm, I, aTrue, tTrue, t, a, alpha, tau, Ifrom: sig(tau / alpha, 3)};
  }
  // The steps of part 2 for one trial, with the mistakes for each.
  function steps(s) {
    const r = R_SPOOL, m = s.m / 1000, h = DROP, t = s.t;
    return {
      a: {right: mps2(2 * h / (t * t)), half: mps2(h / (t * t)), nosq: mps2(2 * h / t), flip: fix(t * t / (2 * h), 3) + " s²/m"},
      alpha: {right: rad(s.a / r), times: rad(s.a * r), diam: rad(s.a / (2 * r)), same: rad(s.a)},
      tau: {right: nm(m * (G - s.a) * r), nor: fix(m * (G - s.a), 3) + " N", diam: nm(m * (G - s.a) * 2 * r), grams: nm(s.m * (G - s.a) * r)},
      inertia: {right: kgm2(s.tau / s.alpha), flip: kgm2(s.alpha / s.tau), nor: kgm2(m * (G - s.a) / s.alpha), diam: kgm2(2 * s.tau / s.alpha)}
    };
  }
  // I from the slope of α against τ (1 ÷ I), with the mistakes: the slope itself, the sliding masses only and the
  // hanging mass on the spool (mr²).
  function slopeInertia(slope, Rcm, mg) {
    return {right: kgm2(1 / slope), slope: kgm2(slope), masses: kgm2(2 * M_SLIDE * Math.pow(Rcm / 100, 2)), spool: kgm2(mg / 1000 * R_SPOOL * R_SPOOL), value: sig(1 / slope, 3)};
  }

  // ---- The ramp bench ----
  function speedErrors(seed) {
    const rand = random((seed ^ 0xC2B2AE35) >>> 0), out = {};
    SHAPE_KEYS.forEach(k => HEIGHTS.forEach(h => { out[k + ":" + h] = 1 + V_NOISE * (2 * rand() - 1); }));
    // Object X gets its own readings, so it never ties a shape on the bench exactly.
    HEIGHTS.forEach(h => { out["x:" + h] = 1 + V_NOISE * (2 * rand() - 1); });
    return out;
  }
  // What the speed gate reads for an object ("sphere", "cylinder", "hoop", or "x" for Object X) at height h (cm).
  function roll(run, key, hcm) {
    const shape = key === "x" ? run.objx : key, beta = SHAPES[shape];
    const ideal = Math.sqrt(2 * G * hcm / 100 / (1 + beta));
    const v = sig(ideal * (run.speed[(key === "x" ? "x" : shape) + ":" + hcm] || 1), 3);
    const accel = G * (hcm / 100) / RAMP / (1 + beta);
    return {key, shape, h: hcm, beta, ideal, v, v2: v * v, accel, time: Math.sqrt(2 * RAMP / accel)};
  }
  // β from a slope of v² against h (m): 2g ÷ slope − 1, and the shape whose β is closest.
  function betaFrom(slope) { return 2 * G / slope - 1; }
  function nearest(beta) { return SHAPE_KEYS.reduce((best, k) => Math.abs(SHAPES[k] - beta) < Math.abs(SHAPES[best] - beta) ? k : best, SHAPE_KEYS[0]); }
  // The fraction of the kinetic energy that is rotational: β ÷ (1 + β).
  function rotShare(beta) { return beta / (1 + beta); }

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
  // Drawn in this order: Mass X, the stick's mass, I₀, Object X, then the Lab check's settings (the hanging mass, the
  // radius and the ramp height), then the two reading errors (their own streams).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const x = XMASSES[int(rand, 0, XMASSES.length - 1)];
    const stick = STICKS[int(rand, 0, STICKS.length - 1)];
    const core = CORES[int(rand, 0, CORES.length - 1)];
    const objx = SHAPE_KEYS[int(rand, 0, SHAPE_KEYS.length - 1)];
    const cm = CHECK_M[int(rand, 0, CHECK_M.length - 1)];
    const cr = CHECK_R[int(rand, 0, CHECK_R.length - 1)];
    const ch = CHECK_H[int(rand, 0, CHECK_H.length - 1)];
    return {seed, x, stick, core, objx, cm, cr, ch, timer: timerErrors(seed), speed: speedErrors(seed)};
  }

  const api = Object.freeze({G, XPOS, PIVOT_A, CW_A, PIVOT_B, CW_B, XMASSES, STICKS, R_SPOOL, DROP, M_SLIDE, RADII, HANG,
    CORES, T_NOISE, RAMP, HEIGHTS, V_NOISE, SHAPES, SHAPE_KEYS, PRESET, CHECK_M, CHECK_R, CHECK_H,
    normalizeSeed, random, sig, fix, sci, grams, nm, kgm2, rad, mps2, torqueA, torqueB, balanceA, balanceB, tilt, massX,
    torqueX, stickMass, inertia, spin, steps, slopeInertia, roll, betaFrom, nearest, rotShare, fit, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="torque-rotation-lab"]');
  if (root) root.addEventListener("zsa-tq:request-model", event => event.detail.receive(api));
}());
