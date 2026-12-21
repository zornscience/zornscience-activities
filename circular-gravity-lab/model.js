(function () {
  "use strict";
  // Circular Motion and Gravity Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher
  // can open the same Puck X, Cart X and Planet X with ?seed=. Runs in Node (module.exports) for the unit tests and in
  // the page through the "zsa-cg:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // The whirl bench (2.9 Circular Motion): Puck X (seeded, 150 to 400 g) glides on an air table with no friction. A
  // string runs from the puck through a hole in the middle of the table to a hanging mass m_h (50 to 250 g) under it.
  // The hanging mass stays still, so the string's tension is m_h g, and that tension is the net force that keeps the
  // puck on a circle of radius r (20 to 60 cm): m_h g = Mv² ÷ r, so the period is T = 2π√(Mr ÷ m_h g). A light gate at
  // the edge of the circle times one revolution to 3 significant figures, with a reading error fixed for each run,
  // hanging mass and radius (at most 0.5%). A graph of the tension F = m_h g against a_c = v² ÷ r has slope M.
  //
  // The loop bench (2.9, with 3.4 Conservation of Energy): Cart X (seeded, 200 to 500 g) is let go from rest at height
  // h (60 to 120 cm) on a smooth track and runs around a vertical loop of radius R = 0.300 m. Energy gives its speed at
  // the top of the loop, v² = 2g(h − 2R). At the top both the track's normal force and the weight point down, toward
  // the center: N + mg = mv² ÷ R. A speed gate and a force sensor at the top read v and N to 3 significant figures,
  // each with a reading error fixed for each run and height (at most 1.0%). Below h = 2.5R = 75 cm the cart leaves the
  // track before the top, where N would have to be negative. A graph of N against v² has slope m ÷ R and intercept −mg.
  //
  // The orbit bench (2.6 Gravitational Force, 6.6 Motion of Orbiting Satellites): a satellite (100 or 1,000 kg)
  // circles Planet X (seeded mass, 3.0 to 9.0 × 10²⁴ kg, radius 6.0 × 10⁶ m) at an orbit radius r (1.0 to 4.0 × 10⁷ m).
  // Gravity is the centripetal force: GMm ÷ r² = mv² ÷ r, so T = 2π√(r³ ÷ GM), whatever the satellite's mass. A timer
  // reads the period in hours to 3 significant figures, with a reading error fixed for each run and radius (at most
  // 0.5%; the satellite's mass does not change it). A graph of T² against r³ has slope 4π² ÷ GM.
  //
  // g = 9.8 m/s² and G = 6.67 × 10⁻¹¹ N·m²/kg², as on the AP® Physics 1 equation sheet.

  const G = 9.8;
  const GRAV = 6.67e-11;
  const PUCKS = Object.freeze([150, 200, 250, 300, 350, 400]);    // g, Puck X
  const HANGS = Object.freeze([50, 100, 150, 200, 250]);           // g, the hanging mass
  const RADII = Object.freeze([20, 30, 40, 50, 60]);               // cm, the puck's circle
  const T_NOISE = 0.005;                                           // the light gate's reading error, at most 0.5%
  const CARTS = Object.freeze([200, 250, 300, 350, 400, 450, 500]); // g, Cart X
  const LOOP_R = 0.300;                                            // m, the loop's radius
  const HEIGHTS = Object.freeze([60, 70, 80, 90, 100, 110, 120]);  // cm, the release height
  const V_NOISE = 0.005;                                           // the speed gate's reading error, at most 0.5%
  const N_NOISE = 0.010;                                           // the force sensor's reading error, at most 1.0%
  const PLANETS = Object.freeze([3, 4, 5, 6, 7, 8, 9]);            // × 10²⁴ kg, Planet X
  const PLANET_R = 6.0e6;                                          // m, Planet X's radius
  const ORBITS = Object.freeze([1.0, 1.5, 2.0, 2.5, 3.0, 4.0]);    // × 10⁷ m, the orbit radius
  const SATS = Object.freeze([100, 1000]);                         // kg
  const P_NOISE = 0.005;                                           // the orbit timer's reading error, at most 0.5%
  const HOUR = 3600;
  const PRESET = Object.freeze({hang: 100, r: 40, h: 100, orbit: 2.0, sat: 100});
  const CHECK_HANG = Object.freeze([50, 150, 200, 250]);           // the Lab check's hanging masses (g; never 100 g)
  const CHECK_R = Object.freeze([20, 30, 50, 60]);                 // the Lab check's radii (cm; never 40 cm)
  const CHECK_H = Object.freeze([110, 120]);                       // the Lab check's release heights (cm; never 100 cm, never
                                                                   // 90 cm, where N = mg at the top)
  const CHECK_O = Object.freeze([1.5, 2.5, 3.0]);                  // the Lab check's orbit radii (× 10⁷ m; never 2.0)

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
  // trailing zeros (0.500, 12.0), with a real minus sign. sci(x, n): "6.02 × 10²⁴" with superscript digits.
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
  const SUP = {"-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹"};
  function sci(x, n) {
    if (x === 0) return "0";
    const v = sig(x, n);
    let exp = Math.floor(Math.log10(Math.abs(v)));
    let mant = v / Math.pow(10, exp);
    if (Math.abs(Number(mant.toFixed(n - 1))) >= 10) { exp += 1; mant /= 10; }
    if (exp >= -2 && exp <= 3) return fix(v, n);
    return mant.toFixed(n - 1).replace("-", "−") + " × 10" + String(exp).split("").map(c => SUP[c]).join("");
  }
  const kgs = x => fix(x, 3) + " kg";
  const mps = x => fix(x, 3) + " m/s";
  const acc = x => fix(x, 3) + " m/s²";
  const newtons = x => fix(x, 3) + " N";
  const hours = x => fix(x, 3) + " h";

  // ---- The whirl bench ----
  function periodErrors(seed) {
    const rand = random((seed ^ 0x85EBCA6B) >>> 0), out = {};
    HANGS.forEach(m => RADII.forEach(r => { out[m + ":" + r] = 1 + T_NOISE * (2 * rand() - 1); }));
    return out;
  }
  // What the light gate reads for a hanging mass of mg grams and a circle of rcm, and the steps worked from it.
  function whirl(run, mg, rcm) {
    const M = run.puck / 1000, m = mg / 1000, r = rcm / 100;
    const ideal = 2 * Math.PI * Math.sqrt(M * r / (m * G));
    const T = sig(ideal * (run.period[mg + ":" + rcm] || 1), 3);
    const v = sig(2 * Math.PI * r / T, 3);
    const a = sig(v * v / r, 3);
    const F = sig(m * G, 3);
    return {m: mg, r: rcm, ideal, T, v, a, F, vTrue: 2 * Math.PI * r / ideal};
  }
  // The steps of part 1 for one whirl, with the mistakes for each: v as r ÷ T, πr ÷ T or 2πrT; a_c as v ÷ r, v²r or
  // v²; Puck X's mass as m_h ÷ a_c (no g), m_h g × a_c, or with m_h in grams.
  function whirlSteps(s) {
    const r = s.r / 100, m = s.m / 1000;
    return {
      v: {right: mps(2 * Math.PI * r / s.T), nopi: mps(r / s.T), half: mps(Math.PI * r / s.T), times: fix(2 * Math.PI * r * s.T, 3) + " m·s"},
      a: {right: acc(s.v * s.v / r), nosq: fix(s.v / r, 3) + " 1/s", times: fix(s.v * s.v * r, 3) + " m³/s²", nor: fix(s.v * s.v, 3) + " m²/s²"},
      M: {right: kgs(m * G / s.a), nog: kgs(m / s.a), times: fix(m * G * s.a, 3) + " N·m/s²", grams: kgs(s.m * G / s.a)}
    };
  }
  // Puck X's mass from the slope of F against a_c (M), with the mistakes: 1 ÷ slope, slope × g and slope ÷ g.
  function slopePuck(slope) {
    return {right: kgs(slope), inv: kgs(1 / slope), g: kgs(slope * G), div: kgs(slope / G), value: sig(slope, 3)};
  }

  // ---- The loop bench ----
  function loopErrors(seed) {
    const rand = random((seed ^ 0xC2B2AE35) >>> 0), out = {};
    HEIGHTS.forEach(h => { out[h] = [1 + V_NOISE * (2 * rand() - 1), 1 + N_NOISE * (2 * rand() - 1)]; });
    return out;
  }
  // The lowest release height that keeps the cart on the track at the top: 2.5R.
  const MIN_H = 2.5 * LOOP_R * 100;
  // A release from hcm: whether the cart makes it over the top, and what the speed gate and force sensor read there.
  // When it does not, `leave` is the angle from the top (degrees) where the track stops pushing (N = 0).
  function loop(run, hcm) {
    const m = run.cart / 1000, h = hcm / 100, R = LOOP_R;
    const v2 = 2 * G * (h - 2 * R);
    const over = hcm >= MIN_H;
    if (!over) {
      const c = 2 * (h - R) / (3 * R);
      return {h: hcm, over: false, leave: Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI};
    }
    const e = run.loop[hcm] || [1, 1];
    const vTrue = Math.sqrt(v2), NTrue = m * (v2 / R - G);
    const v = sig(vTrue * e[0], 3), N = sig(NTrue * e[1], 3);
    return {h: hcm, over: true, vTrue, NTrue, v, N, v2: v * v};
  }
  // The steps of part 2, with the mistakes: v at the top from √(2gh), √(2g(h − R)) or √(g(h − 2R)); Cart X's mass as
  // N ÷ (v² ÷ R + g), NR ÷ v² (gravity left out) or N ÷ g.
  function loopSteps(s) {
    const h = s.h / 100, R = LOOP_R;
    return {
      v: {right: mps(Math.sqrt(2 * G * (h - 2 * R))), full: mps(Math.sqrt(2 * G * h)), oneR: mps(Math.sqrt(2 * G * (h - R))), nohalf: mps(Math.sqrt(G * (h - 2 * R)))},
      m: {right: kgs(s.N / (s.v * s.v / R - G)), plus: kgs(s.N / (s.v * s.v / R + G)), nog: kgs(s.N * R / (s.v * s.v)), weight: kgs(s.N / G)}
    };
  }
  // Cart X's mass from the slope of N against v² (m ÷ R), with the mistakes: the slope itself, slope ÷ R and the
  // slope × R × g.
  function slopeCart(slope) {
    return {right: kgs(slope * LOOP_R), slope: kgs(slope), div: kgs(slope / LOOP_R), g: kgs(slope * LOOP_R * G), value: sig(slope * LOOP_R, 3)};
  }

  // ---- The orbit bench ----
  function orbitErrors(seed) {
    const rand = random((seed ^ 0x27D4EB2F) >>> 0), out = {};
    ORBITS.forEach(r => { out[r] = 1 + P_NOISE * (2 * rand() - 1); });
    return out;
  }
  // What the timer reads (hours) for an orbit of r × 10⁷ m. The satellite's mass is kept for the table only.
  function orbit(run, r7, sat) {
    const M = run.planet * 1e24, r = r7 * 1e7;
    const ideal = 2 * Math.PI * Math.sqrt(r * r * r / (GRAV * M));
    const Th = sig(ideal / HOUR * (run.orbit[r7] || 1), 3);
    const T = Th * HOUR;
    const v = sig(2 * Math.PI * r / T, 3);
    return {r: r7, sat: sat || SATS[0], ideal, Th, T, v, r3: r * r * r, T2: T * T, vTrue: 2 * Math.PI * r / ideal};
  }
  // The steps of part 3, with the mistakes: v with T left in hours, r ÷ T or 4πr ÷ T; Planet X's mass as vr ÷ G,
  // v²r² ÷ G or v² ÷ Gr.
  function orbitSteps(s) {
    const r = s.r * 1e7;
    return {
      v: {right: mps(2 * Math.PI * r / s.T), hours: sci(2 * Math.PI * r / s.Th, 3) + " m/s", nopi: mps(r / s.T), twice: mps(4 * Math.PI * r / s.T)},
      M: {right: sci(s.v * s.v * r / GRAV, 3) + " kg", vr: sci(s.v * r / GRAV, 3) + " kg", r2: sci(s.v * s.v * r * r / GRAV, 3) + " kg", div: sci(s.v * s.v / (GRAV * r), 3) + " kg"}
    };
  }
  // Planet X's mass from the slope of T² against r³ (4π² ÷ GM), with the mistakes: 1 ÷ (G × slope), 4π² ÷ slope and
  // G × slope ÷ 4π².
  function slopePlanet(slope) {
    const k = 4 * Math.PI * Math.PI;
    return {right: sci(k / (GRAV * slope), 3) + " kg", nopi: sci(1 / (GRAV * slope), 3) + " kg", nog: sci(k / slope, 3) + " kg",
      flip: sci(GRAV * slope / k, 3) + " kg", value: sig(k / (GRAV * slope), 3)};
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
  // Drawn in this order: Puck X, Cart X, Planet X, then the Lab check's settings (the hanging mass, the radius, the
  // release height and the orbit radius), then the three reading errors (their own streams).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const puck = PUCKS[int(rand, 0, PUCKS.length - 1)];
    const cart = CARTS[int(rand, 0, CARTS.length - 1)];
    const planet = PLANETS[int(rand, 0, PLANETS.length - 1)];
    const ch = CHECK_HANG[int(rand, 0, CHECK_HANG.length - 1)];
    const cr = CHECK_R[int(rand, 0, CHECK_R.length - 1)];
    const chh = CHECK_H[int(rand, 0, CHECK_H.length - 1)];
    const co = CHECK_O[int(rand, 0, CHECK_O.length - 1)];
    return {seed, puck, cart, planet, ch, cr, chh, co, period: periodErrors(seed), loop: loopErrors(seed), orbit: orbitErrors(seed)};
  }

  const api = Object.freeze({G, GRAV, PUCKS, HANGS, RADII, T_NOISE, CARTS, LOOP_R, HEIGHTS, V_NOISE, N_NOISE, PLANETS, PLANET_R,
    ORBITS, SATS, P_NOISE, HOUR, PRESET, CHECK_HANG, CHECK_R, CHECK_H, CHECK_O, MIN_H,
    normalizeSeed, random, sig, fix, sci, kgs, mps, acc, newtons, hours, whirl, whirlSteps, slopePuck, loop, loopSteps, slopeCart,
    orbit, orbitSteps, slopePlanet, fit, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="circular-gravity-lab"]');
  if (root) root.addEventListener("zsa-cg:request-model", event => event.detail.receive(api));
}());
