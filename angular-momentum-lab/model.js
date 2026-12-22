(function () {
  "use strict";
  // Angular Momentum Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same Wheel X and Ring X with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-am:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // The wheel bench (6.3 Angular Momentum and Angular Impulse): Wheel X turns on a frictionless axle. A string wound
  // on its 5.0 cm spool is pulled through a force sensor. Each pull rises to its peak force in 0.10 s, holds it, and
  // falls back to zero in 0.10 s, so the force-time graph is a trapezoid with area F(t_hold + 0.10 s). The angular
  // impulse is r times that area, and the wheel starts from rest, so ΔL = Iω = r·area. A tachometer reads ω to 3
  // significant figures with a reading error fixed for each run and pull (at most 1.0%). Wheel X's I is seeded.
  // The gentle long pull and the hard pull have the same area, 4.00 N·s: half the force for twice as long.
  //
  // The turntable bench (6.4 Conservation of Angular Momentum): a turntable with I_T = 0.0300 kg·m² (printed on it)
  // turns on a frictionless axle.
  //   Pull in: two 0.200 kg masses slide on a rail across it, each R from the axle (5 to 25 cm). A motor spins it up to
  //            ω₀ and lets go; strings from the masses run down the hollow axle, and pulling them moves both masses to
  //            a new R. The strings pull toward the axle, so they make no torque about it: Iω stays the same, with
  //            I = I_T + 2mR² (the masses as points). Kinetic energy ½Iω² goes up by I_before ÷ I_after when the masses
  //            come in: the hand pulling the strings does work.
  //   Drop a ring: the rail is off. A ring that is not turning is dropped flat onto the spinning turntable, centered on
  //            the axle. It slides until friction makes the two turn together: a rotational, perfectly inelastic
  //            collision, I_T ω₀ = (I_T + I_ring) ω. Friction between them turns some kinetic energy into thermal
  //            energy. Rings A (0.0150 kg·m²) and B (0.0300 kg·m²) are labeled; Ring X is seeded.
  // The tachometer reads each final ω with a reading error fixed for each run and setting (at most 0.5%).

  const R_SPOOL = 0.050;                                  // the wheel's spool radius (m)
  const RAMP_T = 0.10;                                    // each pull's rise and fall (s)
  const PULLS = Object.freeze({
    gentle: Object.freeze({F: 4.0, hold: 0.20}),
    medium: Object.freeze({F: 6.0, hold: 0.30}),
    hard: Object.freeze({F: 8.0, hold: 0.40}),
    long: Object.freeze({F: 4.0, hold: 0.90})
  });
  const PULL_KEYS = Object.freeze(["gentle", "medium", "hard", "long"]);
  const WHEELS = Object.freeze([0.0200, 0.0250, 0.0300, 0.0350, 0.0400, 0.0450, 0.0500, 0.0600]); // Wheel X, kg·m²
  const W_NOISE = 0.010;
  const I_T = 0.0300;                                     // the turntable, kg·m²
  const M_SLIDE = 0.200;                                  // each sliding mass, kg
  const RADII = Object.freeze([5, 10, 15, 20, 25]);       // cm from the axle
  const SPEEDS = Object.freeze([2, 3, 4]);                // the motor's spin-up speeds for pulling in, rad/s
  const RINGS = Object.freeze({A: 0.0150, B: 0.0300});    // the labeled rings, kg·m²
  const RING_X = Object.freeze([0.0060, 0.0090, 0.0120, 0.0180, 0.0210, 0.0240, 0.0270, 0.0360]);
  const RING_KEYS = Object.freeze(["A", "B", "X"]);
  const DROP_SPEEDS = Object.freeze([4, 6, 8]);           // the motor's spin-up speeds for dropping rings, rad/s
  const FRICTION = 0.10;                                  // the friction torque while the ring slides, N·m
  const T_NOISE = 0.005;
  const PRESET = Object.freeze({pull: "medium", w0: 3, from: 25, to: 5, ring: "A", drop: 6, ringx: 6});
  // Not the gentle pull: with the heaviest Wheel X it reads 1.00 rad/s, and then dividing by ω and by ω² give the same I.
  const CHECK_PULLS = Object.freeze(["medium", "hard", "long"]);
  const CHECK_W0 = Object.freeze([2, 4]);
  const CHECK_FROM = Object.freeze([20, 25]);
  const CHECK_TO = Object.freeze([5, 10]);
  const CHECK_DROP = Object.freeze([4, 8]);               // never the worksheet's 6 rad/s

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
  // trailing zeros (0.0550, 3.00), with a true minus sign.
  // A nudge of one part in 10¹² rounds a value like 0.2475, stored as 0.24749999..., up to 0.248 as on paper.
  function sig(x, n) {
    if (x === 0) return 0;
    return Number((Number(x) * (1 + 1e-12)).toPrecision(n));
  }
  function fix(x, n) {
    n = n || 3;
    if (x === 0) return (0).toFixed(n - 1);
    const v = sig(x, n), exp = Math.floor(Math.log10(Math.abs(v)));
    return v.toFixed(Math.max(0, n - 1 - exp)).replace("-", "−");
  }
  const kgm2 = x => fix(x) + " kg·m²";
  const radps = x => fix(x) + " rad/s";
  const nms = x => fix(x) + " N·m·s";
  const ns = x => fix(x) + " N·s";
  const mom = x => fix(x) + " kg·m²/s";
  const joules = x => fix(x) + " J";

  // ---- The wheel bench ----
  // The force at time t (s) during a pull, and the whole pull's length.
  function force(key, t) {
    const p = PULLS[key], end = p.hold + 2 * RAMP_T;
    if (t <= 0 || t >= end) return 0;
    if (t < RAMP_T) return p.F * t / RAMP_T;
    if (t <= RAMP_T + p.hold) return p.F;
    return p.F * (end - t) / RAMP_T;
  }
  const pullTime = key => PULLS[key].hold + 2 * RAMP_T;
  // The area under F against t from 0 to t (N·s), so the wheel's ω at time t is r·area(t) ÷ I.
  function area(key, t) {
    const p = PULLS[key], end = pullTime(key), tt = Math.max(0, Math.min(t, end));
    if (tt <= RAMP_T) return p.F * tt * tt / (2 * RAMP_T);
    if (tt <= RAMP_T + p.hold) return p.F * RAMP_T / 2 + p.F * (tt - RAMP_T);
    const back = end - tt;
    return p.F * (p.hold + RAMP_T) - p.F * back * back / (2 * RAMP_T);
  }
  function wheelErrors(seed) {
    const rand = random((seed ^ 0x85EBCA6B) >>> 0), out = {};
    PULL_KEYS.forEach(k => { out[k] = 1 + W_NOISE * (2 * rand() - 1); });
    return out;
  }
  // One pull from rest: the area, the angular impulse, the true ω and what the tachometer reads.
  function pull(run, key) {
    const p = PULLS[key], A = p.F * (p.hold + RAMP_T), J = R_SPOOL * A, wTrue = J / run.wheel;
    return {key, F: p.F, hold: p.hold, time: pullTime(key), area: A, J, wTrue, w: sig(wTrue * (run.werr[key] || 1), 3)};
  }
  // The steps of part 1 for one pull, with the mistakes for each.
  function wheelSteps(s) {
    const F = s.F, h = s.hold;
    return {
      area: {right: ns(F * (h + RAMP_T)), total: ns(F * (h + 2 * RAMP_T)), hold: ns(F * h), half: ns(F * (h + 2 * RAMP_T) / 2)},
      J: {right: nms(R_SPOOL * s.area), diam: nms(2 * R_SPOOL * s.area), divide: fix(s.area / R_SPOOL) + " N·s/m", nor: ns(s.area)},
      inertia: {right: kgm2(sig(R_SPOOL * s.area, 3) / s.w), flip: fix(s.w / sig(R_SPOOL * s.area, 3)) + " 1/(kg·m²)",
        times: fix(sig(R_SPOOL * s.area, 3) * s.w) + " kg·m²/s²", sq: kgm2(sig(R_SPOOL * s.area, 3) / (s.w * s.w))}
    };
  }
  // I from the slope of ω against angular impulse (1 ÷ I), with the mistakes: the slope itself, and the slope times
  // the spool's radius or divided by it.
  function slopeInertia(slope) {
    return {right: kgm2(1 / slope), slope: kgm2(slope), times: kgm2(R_SPOOL / slope), over: kgm2(1 / (slope * R_SPOOL)), value: sig(1 / slope, 3)};
  }

  // ---- The turntable bench: pulling the masses in ----
  const inertia = Rcm => I_T + 2 * M_SLIDE * Math.pow(Rcm / 100, 2);
  function pullErrors(seed) {
    const rand = random((seed ^ 0xC2B2AE35) >>> 0), out = {};
    SPEEDS.concat(CHECK_W0).forEach(w0 => RADII.forEach(a => RADII.forEach(b => { if (a !== b) out[w0 + ":" + a + ":" + b] = 1 + T_NOISE * (2 * rand() - 1); })));
    return out;
  }
  // Spun up to w0 with the masses at `from` cm, then moved to `to` cm. What the tachometer reads after, and L and K.
  function pullIn(run, w0, from, to) {
    const Ii = inertia(from), If = inertia(to), wTrue = Ii * w0 / If;
    const w = sig(wTrue * (run.perr[w0 + ":" + from + ":" + to] || 1), 3);
    return {w0, from, to, Ii, If, wTrue, w, Li: Ii * w0, Lf: If * w, Ki: Ii * w0 * w0 / 2, Kf: If * w * w / 2};
  }
  // The steps of part 2 for one pull-in, with the mistakes for each. The kinetic energies come from the predicted ω.
  function pullSteps(s) {
    const m = M_SLIDE, R1 = s.from / 100, R2 = s.to / 100, wp = sig(s.Ii * s.w0 / s.If, 3);
    return {
      Ii: {right: kgm2(s.Ii), masses: kgm2(2 * m * R1 * R1), one: kgm2(I_T + m * R1 * R1), nosq: kgm2(I_T + 2 * m * R1)},
      If: {right: kgm2(s.If), masses: kgm2(2 * m * R2 * R2), one: kgm2(I_T + m * R2 * R2), nosq: kgm2(I_T + 2 * m * R2)},
      w: {right: radps(s.Ii * s.w0 / s.If), flip: radps(s.If * s.w0 / s.Ii), radius: radps(s.w0 * s.from / s.to), same: radps(s.w0)},
      wp, Ki: sig(s.Ii * s.w0 * s.w0 / 2, 3), Kf: sig(s.If * wp * wp / 2, 3), factor: s.Ii / s.If
    };
  }

  // ---- The turntable bench: dropping a ring ----
  function ringErrors(seed) {
    const rand = random((seed ^ 0x27D4EB2F) >>> 0), out = {};
    RING_KEYS.forEach(k => DROP_SPEEDS.forEach(w0 => { out[k + ":" + w0] = 1 + T_NOISE * (2 * rand() - 1); }));
    return out;
  }
  const ringI = (run, key) => key === "X" ? run.ringx : RINGS[key];
  // The ring lands not turning on the turntable at w0. While it slides, the friction torque slows the turntable and
  // speeds up the ring until they turn together: the slide lasts I_T·I_R·ω₀ ÷ (τ(I_T + I_R)).
  function drop(run, key, w0) {
    const Ir = ringI(run, key), wTrue = I_T * w0 / (I_T + Ir);
    const w = sig(wTrue * (run.rerr[key + ":" + w0] || 1), 3);
    const slide = I_T * Ir * w0 / (FRICTION * (I_T + Ir));
    return {key, w0, Ir, wTrue, w, slide, Li: I_T * w0, Ki: I_T * w0 * w0 / 2, Kf: (I_T + Ir) * w * w / 2};
  }
  // ω of the turntable and of the ring t seconds after the ring lands.
  function dropAt(d, t) {
    const tt = Math.max(0, Math.min(t, d.slide));
    return {table: d.w0 - FRICTION / I_T * tt, ring: FRICTION / d.Ir * tt};
  }
  // The steps of part 3, with the mistakes for each: the turntable's L before (Ring A), the predicted ω, the kinetic
  // energy lost, and Ring X's I from the tachometer's reading.
  function dropSteps(a) {
    const Ir = a.Ir, w0 = a.w0, wp = sig(I_T * w0 / (I_T + Ir), 3);
    const Ki = sig(I_T * w0 * w0 / 2, 3), Kf = sig((I_T + Ir) * wp * wp / 2, 3);
    return {
      L: {right: mom(I_T * w0), both: mom((I_T + Ir) * w0), energy: joules(I_T * w0 * w0 / 2), ring: mom(Ir * w0)},
      w: {right: radps(I_T * w0 / (I_T + Ir)), ratio: radps(I_T * w0 / Ir), half: radps(w0 / 2), same: radps(w0)},
      wp, Ki, Kf, lost: sig(Ki - Kf, 3)
    };
  }
  function ringSteps(x) {
    const w0 = x.w0, w = x.w;
    return {right: kgm2(I_T * (w0 - w) / w), flip: kgm2(I_T * w / (w0 - w)), over: kgm2(I_T * (w0 - w) / w0), total: kgm2(I_T * w0 / w),
      value: sig(I_T * (w0 - w) / w, 3)};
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

  // The best line through the origin, for quantities that start from zero together (ω and angular impulse from
  // rest): slope = Σxy ÷ Σx².
  function fitOrigin(points) {
    const sxx = points.reduce((s, p) => s + p[0] * p[0], 0);
    if (!points.length || sxx === 0) return null;
    return {slope: points.reduce((s, p) => s + p[0] * p[1], 0) / sxx, intercept: 0};
  }

  // ---- One run ----
  // Drawn in this order: Wheel X, Ring X, then the Lab check's settings (the pull, the spin-up speed, the two radii and
  // the ring's drop speed), then the three reading errors (their own streams).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const wheel = WHEELS[int(rand, 0, WHEELS.length - 1)];
    const ringx = RING_X[int(rand, 0, RING_X.length - 1)];
    const cpull = CHECK_PULLS[int(rand, 0, CHECK_PULLS.length - 1)];
    const cw0 = CHECK_W0[int(rand, 0, CHECK_W0.length - 1)];
    const cfrom = CHECK_FROM[int(rand, 0, CHECK_FROM.length - 1)];
    const cto = CHECK_TO[int(rand, 0, CHECK_TO.length - 1)];
    const cdrop = CHECK_DROP[int(rand, 0, CHECK_DROP.length - 1)];
    return {seed, wheel, ringx, cpull, cw0, cfrom, cto, cdrop, werr: wheelErrors(seed), perr: pullErrors(seed), rerr: ringErrors(seed)};
  }

  const api = Object.freeze({R_SPOOL, RAMP_T, PULLS, PULL_KEYS, WHEELS, W_NOISE, I_T, M_SLIDE, RADII, SPEEDS, RINGS, RING_X,
    RING_KEYS, DROP_SPEEDS, FRICTION, T_NOISE, PRESET, CHECK_PULLS, CHECK_W0, CHECK_FROM, CHECK_TO, CHECK_DROP,
    normalizeSeed, random, sig, fix, kgm2, radps, nms, ns, mom, joules, force, pullTime, area, pull, wheelSteps,
    slopeInertia, inertia, pullIn, pullSteps, ringI, drop, dropAt, dropSteps, ringSteps, fit, fitOrigin, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="angular-momentum-lab"]');
  if (root) root.addEventListener("zsa-am:request-model", event => event.detail.receive(api));
}());
