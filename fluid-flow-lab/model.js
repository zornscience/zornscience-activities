(function () {
  "use strict";
  // Fluid Flow Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the same
  // Pipe X and the same tank readings with ?seed=. Runs in Node (module.exports) for the unit tests and in the page
  // through the "zsa-ff:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // The pipe bench: a pump pushes water through a clear horizontal pipe, 4.0 cm across, with a narrow section in the
  // middle (4.0 cm, so no narrowing, 3.0 cm, 2.0 cm or the seeded Pipe X), and out into a tank whose water is held 40.0
  // cm above the pipe's center line. The water is an ideal fluid (no friction, no turbulence), so:
  //   continuity  A₁v₁ = A₂v₂ = Q, the volume flow rate (gasto), set on the pump from 0.20 to 0.60 L/s;
  //   Bernoulli   P₁ + ½ρv₁² = P₂ + ½ρv₂² on the same height, so the standpipe over the narrow section is lower by
  //               Δh = (v₂² − v₁²) ÷ 2g, and P₁ − P₂ = ρgΔh.
  // The wide pipe after the narrow section moves at v₁ again, so its pressure comes back to that of the tank: the
  // standpipe over the wide pipe always reads 40.0 cm. Two pairs of light gates 20.0 cm apart time a pulse of dye in the
  // wide pipe and in the narrow section; the timer shows 3 significant figures, and each speed is 0.200 m ÷ t to 3
  // significant figures from that rounded time, as a student would work it out.
  //
  // The tank bench: an open tank with a small hole in its side, 0.50 m above the floor. A float valve keeps the water at
  // the chosen depth above the hole, from 10 to 80 cm. Torricelli: the water leaves at v = √(2gh). A speed gate at the
  // hole reads v to 3 significant figures; each run adds its own small reading error (at most 1.0%, fixed for each run
  // and depth) so a best-fit line has some scatter, as real data does. The jet lands x = v√(2y₀ ÷ g) from the tank.
  //
  // Constants as on the AP® Physics 1 equation sheet and the lesson 8.4 Fluids and Conservation Laws: ρ = 1000 kg/m³
  // for water and g = 9.8 m/s².

  const RHO = 1000, G = 9.8;
  const D1 = 4.0;              // the wide pipe, cm across
  const GATE = 0.200;          // the light gates in each pair are 0.200 m apart
  const LEVEL = 40.0;          // the outlet tank holds the wide pipe's standpipe at 40.0 cm
  const FLOWS = Object.freeze([0.20, 0.30, 0.40, 0.50, 0.60]); // L/s
  const THROATS = Object.freeze([4.0, 3.0, 2.0]);              // the known narrow sections, cm
  const MYSTERY = Object.freeze([1.8, 2.2, 2.4, 2.6, 2.8, 3.2, 3.4]); // Pipe X, cm (never one of the known three)
  const Y0 = 0.50;             // the hole is 0.50 m above the floor
  const DEPTHS = Object.freeze([10, 20, 30, 40, 50, 60, 70, 80]); // cm of water above the hole
  const NOISE = 0.010;         // the speed gate's reading error, at most 1.0%
  const EXITS = Object.freeze([20, 30, 40, 60, 70]); // the Lab check depths (at 50 cm, √(gh) and h√(2g) are equal)
  const PRESET = Object.freeze({q: 0.50, d: 2.0}); // part 2's worked trial
  const CHECKQ = Object.freeze([0.30, 0.40, 0.60]); // the Lab check's flow rates for the 2.0 cm section (never part 2's 0.50)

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
  // trailing zeros (0.500, 12.0). Large pressures use powers of ten as in the lesson: 1.19 × 10³ Pa.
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
    let exp = Math.floor(Math.log10(Math.abs(v)));
    const man = v / Math.pow(10, exp);
    return (v < 0 ? "−" : "") + Math.abs(man).toFixed(n - 1) + " × 10" + sup(exp);
  }
  // A pressure in pascals: plain below 1000 Pa, with a power of ten from 1000 Pa.
  const pa = x => (Math.abs(x) >= 1000 ? sci(x, 3) : fix(x, 3)) + " Pa";
  const ms = x => fix(x, 3) + " m/s";
  const cm1 = x => (Math.round(x * 10) / 10).toFixed(1); // a reading to 0.1 cm

  // ---- The pipe bench ----
  const area = dcm => Math.PI * Math.pow(dcm / 200, 2); // m² from a diameter in cm
  const speed = (q, dcm) => q / 1000 / area(dcm);       // m/s from L/s
  // What the bench shows for flow rate q (L/s) and narrow section d (cm): the exact speeds, the two gate times (3
  // significant figures), the speeds a student works out from them, and the two standpipe heights (0.1 cm).
  function pipe(q, d) {
    const v1 = speed(q, D1), v2 = speed(q, d);
    const t1 = sig(GATE / v1, 3), t2 = sig(GATE / v2, 3);
    const dh = (v2 * v2 - v1 * v1) / (2 * G) * 100; // cm
    const h1 = LEVEL, h2 = Math.round((LEVEL - dh) * 10) / 10;
    return {q, d, v1, v2, t1, t2, m1: sig(GATE / t1, 3), m2: sig(GATE / t2, 3), h1, h2, dh: Math.round((h1 - h2) * 10) / 10};
  }
  // The diameter of a narrow section from two measured speeds: d = d₁√(v₁ ÷ v₂), to 0.1 cm, with the three mistakes the
  // feedback names: no square root, the ratio upside down, and the ratio squared.
  function diameter(m1, m2) {
    const r = m1 / m2;
    const cm = x => (x < 1 ? fix(x, 2) : (Math.round(x * 10) / 10).toFixed(1)) + " cm";
    return {right: cm(D1 * Math.sqrt(r)), noroot: cm(D1 * r), flip: cm(D1 * Math.sqrt(1 / r)), square: cm(D1 * r * r), value: Math.round(D1 * Math.sqrt(r) * 10) / 10};
  }
  // A speed from a gate time: right, and the three mistakes (t ÷ d, centimeters, and the gate distance left out).
  function gateSpeed(t) {
    return {right: ms(GATE / t), flip: ms(t / GATE), cm: ms(20.0 / t), alone: ms(1 / t)};
  }
  // The speed in a narrow section by continuity (the Lab check's first question), from the wide pipe's speed as the dye
  // measures it: v₂ = v₁(d₁ ÷ d₂)², with the mistakes: the ratio of diameters not squared, the wide pipe's speed, and the
  // ratio upside down. measured is what the dye gives in the narrow section.
  function narrow(q, d) {
    const p = pipe(q, d), v1 = p.m1, k = D1 / d;
    return {v1: ms(v1), right: ms(v1 * k * k), linear: ms(v1 * k), same: ms(v1), inverse: ms(v1 / (k * k)), measured: ms(p.m2)};
  }
  // P₁ − P₂ from the standpipes (ρgΔh with Δh in meters) and the mistakes: Δh left in centimeters, g left out, and
  // ρgh₂ (the pressure in the narrow section, not the difference). Bernoulli from the measured speeds: ½ρ(v₂² − v₁²),
  // with the mistakes ½ρ(v₂ − v₁)², ρ(v₂² − v₁²) and ½ρv₂².
  function pressure(q, d) {
    const p = pipe(q, d), dh = p.dh / 100;
    return {
      dh: cm1(p.dh) + " cm", h1: cm1(p.h1) + " cm", h2: cm1(p.h2) + " cm", m1: ms(p.m1), m2: ms(p.m2),
      right: pa(RHO * G * dh), cm: pa(RHO * G * p.dh), nog: pa(RHO * dh), h2only: pa(RHO * G * p.h2 / 100), value: RHO * G * dh,
      bern: pa(0.5 * RHO * (p.m2 * p.m2 - p.m1 * p.m1)), diffsq: pa(0.5 * RHO * Math.pow(p.m2 - p.m1, 2)),
      nohalf: pa(RHO * (p.m2 * p.m2 - p.m1 * p.m1)), only2: pa(0.5 * RHO * p.m2 * p.m2), bvalue: 0.5 * RHO * (p.m2 * p.m2 - p.m1 * p.m1)
    };
  }

  // ---- The tank bench ----
  // Each run's reading error for each depth: a fixed factor from 1 − 1.0% to 1 + 1.0%.
  function errors(seed) {
    const rand = random((seed ^ 0x9E3779B9) >>> 0);
    return DEPTHS.map(() => 1 + NOISE * (2 * rand() - 1));
  }
  // What the tank shows at depth h (cm): the exit speed (exact and as read), and where the jet lands (m, 2 decimals).
  function tank(run, hcm) {
    const i = DEPTHS.indexOf(hcm);
    const ideal = Math.sqrt(2 * G * hcm / 100);
    const v = sig(ideal * (i >= 0 ? run.errors[i] : 1), 3);
    return {h: hcm, ideal, v, v2: v * v, x: Math.round(v * Math.sqrt(2 * Y0 / G) * 100) / 100};
  }
  // Least-squares line through points [[x, y], ...]: slope, intercept and r².
  function fit(points) {
    const n = points.length;
    if (n < 2) return null;
    const sx = points.reduce((s, p) => s + p[0], 0), sy = points.reduce((s, p) => s + p[1], 0);
    const mx = sx / n, my = sy / n;
    let sxx = 0, sxy = 0, syy = 0;
    points.forEach(([x, y]) => { sxx += (x - mx) * (x - mx); sxy += (x - mx) * (y - my); syy += (y - my) * (y - my); });
    if (sxx === 0) return null;
    const slope = sxy / sxx, intercept = my - slope * mx;
    return {slope, intercept, r2: syy === 0 ? 1 : sxy * sxy / (sxx * syy)};
  }
  // g from the slope of v² against h (m): slope ÷ 2, with the mistakes: the slope itself, its square root, and twice it.
  function gravity(slope) {
    const u = x => fix(x, 3) + " m/s²";
    return {right: u(slope / 2), slope: u(slope), root: u(Math.sqrt(slope)), double: u(2 * slope), value: sig(slope / 2, 3)};
  }
  // The exit speed at depth h (cm) by Torricelli (the Lab check): √(2gh), and the mistakes √(gh), 2gh and h√(2g).
  function exit(hcm) {
    const h = hcm / 100;
    return {right: ms(Math.sqrt(2 * G * h)), half: ms(Math.sqrt(G * h)), noroot: ms(2 * G * h), outside: ms(h * Math.sqrt(2 * G))};
  }

  // ---- One run ----
  // Drawn in this order: Pipe X's diameter, then the Lab check's three settings (the flow rate for the 3.0 cm section,
  // the flow rate for the 2.0 cm section and the tank depth), then the speed gate's reading errors (their own stream).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const x = MYSTERY[int(rand, 0, MYSTERY.length - 1)];
    const cq = FLOWS[int(rand, 1, FLOWS.length - 1)];
    const pq = CHECKQ[int(rand, 0, CHECKQ.length - 1)];
    const eh = EXITS[int(rand, 0, EXITS.length - 1)];
    return {seed, x, cq, pq, eh, errors: errors(seed)};
  }

  const api = Object.freeze({RHO, G, D1, GATE, LEVEL, FLOWS, THROATS, MYSTERY, Y0, DEPTHS, EXITS, NOISE, PRESET, CHECKQ,
    normalizeSeed, random, sig, fix, sci, pa, ms, cm1, area, speed, pipe, diameter, gateSpeed, narrow, pressure,
    errors, tank, fit, gravity, exit, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="fluid-flow-lab"]');
  if (root) root.addEventListener("zsa-ff:request-model", event => event.detail.receive(api));
}());
