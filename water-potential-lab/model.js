(function () {
  "use strict";
  // Water Potential and Transpiration Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a
  // teacher can open the same bags, onion cells, plant and leaf with ?seed=. Runs in Node (module.exports) for the unit
  // tests and in the page through the "zsa-wp:request-model" event on the root. No random numbers of its own, no clock,
  // no storage.
  //
  // Water potential (AP® Biology 2.7, as on the lesson page): Ψ = ΨP + ΨS and ΨS = −iCRT, with i the ionization
  // constant (1 for sucrose, 2 for NaCl), C in mol/L, R = 0.0831 L·bar/(mol·K) and T in kelvin (°C + 273). Water moves
  // from higher Ψ to lower Ψ. An open beaker or a loose bag has ΨP = 0.
  //
  // Part 1, dialysis bags: four bags of dialysis tubing in four beakers. Water crosses the tubing; sucrose and salt do
  // not. With a run's base concentration c (0.10 to 0.20 M):
  //   Bag A: distilled water inside, 3c sucrose outside (loses water).
  //   Bag B: 2c sucrose inside, distilled water outside (gains water).
  //   Bag C: c NaCl inside, 2c sucrose outside: the same Ψ on both sides (iC = 2c), so no net change.
  //   Bag D: c NaCl inside, 1.5c sucrose outside: the beaker has the higher molarity, but the bag has the lower Ψ
  //   (iC = 2c against 1.5c), so the bag gains water. The trap: compare water potential, not molarity.
  // In 30 minutes a bag's mass changes by K × (Ψ outside − Ψ inside), K = 0.12 g per bar, plus a little scatter.
  //
  // Part 2, onion cells: red onion epidermis on seven slides of NaCl from 0 to 0.30 M. Each slide's 50 cells have their
  // own cell sap concentration, scattered (SD 0.03 M) around the run's mean (0.11 to 0.17 M NaCl equivalent). A cell
  // whose sap has a higher Ψ than the slide's solution loses water and plasmolyzes. Incipient plasmolysis, when half
  // the cells have plasmolyzed, is where the average cell's ΨS (with ΨP = 0) equals the solution's Ψ, so
  // ΨS(cells) = −(2)(C at 50%)RT. In distilled water the cells reach Ψ = 0, so their turgor pressure ΨP = −ΨS.
  //
  // Part 3, transpiration: a leafy shoot in a potometer. A bubble in a 1.0 mL pipette marks the water the shoot takes
  // up, read every 3 minutes for 30 minutes. Six conditions: room air (the control), a fan, a lamp, a clear plastic
  // bag (humid air), petroleum jelly on the lower leaf surfaces and petroleum jelly on the upper leaf surfaces. Each
  // multiplies the room rate by a seeded factor. Rate per leaf area = water taken up ÷ time ÷ leaf area, in
  // mL/(min·m²), with the area from a tracing on 1 cm squares.
  //
  // Part 4, stomata: clear nail polish peels of the upper and lower leaf surfaces under the 40× objective (a field of
  // view of 0.16 mm²). Stomatal density = stomata counted ÷ 0.16 mm². Most stomata are on the lower surface.

  const R = 0.0831;                                                      // L·bar/(mol·K)
  const KELVIN = 273;
  const TEMPS = Object.freeze([20, 22, 25]);                             // room temperature, °C
  const BASES = Object.freeze([0.10, 0.12, 0.14, 0.16, 0.18, 0.20]);     // the run's base concentration c, M
  const BAGS = Object.freeze(["A", "B", "C", "D"]);
  const K_BAG = 0.12;                                                    // g per bar in 30 minutes
  const SOAK_MIN = 30;
  const BAG_NOISE = 0.02;                                                // g
  const SLIDES = Object.freeze([0, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30]);   // NaCl, M
  const CELL_N = 50;                                                     // cells in each field of view
  const CELL_SD = 0.03;                                                  // M
  const SAP = Object.freeze([0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17]); // mean cell sap, M NaCl equivalent
  const CONDITIONS = Object.freeze(["room", "fan", "lamp", "humid", "jellyLow", "jellyUp"]);
  const FACTORS = Object.freeze({fan: [1.8, 2.4], lamp: [1.4, 1.7], humid: [0.30, 0.45], jellyLow: [0.15, 0.25], jellyUp: [0.85, 0.95]});
  const BASE_RATES = Object.freeze([0.90, 0.95, 1.00, 1.05, 1.10, 1.15, 1.20]); // room rate, mL/(min·m²)
  const SQUARES = Object.freeze([80, 110]);                              // leaf area, 1 cm squares (low, high)
  const TIMES = Object.freeze([0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30]); // minutes
  const PIPETTE = 1.0;                                                   // mL
  const FOV = 0.16;                                                      // mm², 40× objective
  const FOV_D = 0.45;                                                    // mm, the field's diameter
  const LOWER = Object.freeze([180, 280]);                               // stomata per mm², lower surface (low, high)
  const UPPER = Object.freeze([20, 50]);                                 // upper surface
  const SURFACES = Object.freeze(["lower", "upper"]);
  const PRESET = Object.freeze({bag: "A", slide: 0, condition: "room", surface: "lower"});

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
  const pick = (rand, list) => list[int(rand, 0, list.length - 1)];
  const step = (rand, lo, hi, by) => Math.round((lo + by * int(rand, 0, Math.round((hi - lo) / by))) * 1000) / 1000;
  function normal(rand) { let u = 0; while (u === 0) u = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand()); }
  // Each part draws from its own stream, so changing one setting never changes another part's numbers.
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const stream = (seed, tag) => random((seed ^ hash(tag)) >>> 0);

  // ---- Numbers ----
  // Negative numbers are written with a true minus sign (−), as on the lesson pages; −0.0 is written 0.0.
  const minus = s => /^-0(\.0+)?$/.test(s) ? s.slice(1) : s.replace(/^-/, "−");
  const fx = d => x => minus((Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d));
  const f0 = fx(0), f1 = fx(1), f2 = fx(2), f3 = fx(3);
  const signed = x => (x > 0 ? "+" : "") + f1(x);                    // a pressure: +6.9
  const kelvin = c => c + KELVIN;
  // ΨS = −iCRT, in bars.
  const psiS = (i, c, tempC) => -i * c * R * kelvin(tempC);
  const SOLUTES = Object.freeze({water: 0, sucrose: 1, nacl: 2});      // i for each solute (water has none)

  // The choices for a solute potential: the right value and three common mistakes (T in °C, no minus sign, the wrong
  // i). Rounded to 0.1 bar.
  function psiChoices(i, c, tempC) {
    const wrongI = i === 1 ? 2 : 1;
    return {right: f1(psiS(i, c, tempC)), celsius: f1(-i * c * R * tempC), positive: f1(-psiS(i, c, tempC)), ion: f1(psiS(wrongI, c, tempC))};
  }

  // ---- Part 1: dialysis bags ----
  function bagContents(run, name) {
    const c = run.base;
    const sides = {A: [["water", 0], ["sucrose", 3 * c]], B: [["sucrose", 2 * c], ["water", 0]],
      C: [["nacl", c], ["sucrose", 2 * c]], D: [["nacl", c], ["sucrose", 1.5 * c]]}[name];
    const side = ([solute, conc]) => ({solute, c: Math.round(conc * 1000) / 1000, i: SOLUTES[solute], psi: psiS(SOLUTES[solute], conc, run.temp)});
    return {inside: side(sides[0]), outside: side(sides[1])};
  }
  function bag(run, name) {
    const s = bagContents(run, name), rand = stream(run.seed, "bag:" + name);
    const m0 = Math.round((15 + rand() * 5) * 10) / 10;                 // 15.0 to 20.0 g, weighed to 0.1 g
    const gradient = s.outside.psi - s.inside.psi;                      // bar; positive: water moves in
    const dm = Math.round((K_BAG * gradient + (rand() * 2 - 1) * BAG_NOISE) * 100) / 100;
    const m1 = Math.round((m0 + dm) * 100) / 100;
    return {name, inside: s.inside, outside: s.outside, gradient, m0, m1, dm: Math.round((m1 - m0) * 100) / 100, pct: (m1 - m0) / m0 * 100};
  }
  function bagSteps(run) {
    const A = bagContents(run, "A"), D = bagContents(run, "D");
    return {
      outA: psiChoices(1, A.outside.c, run.temp),                       // step 1: Bag A's beaker, 3c sucrose
      inD: psiChoices(2, D.inside.c, run.temp),                         // step 2: inside Bag D, c NaCl
      outD: psiChoices(1, D.outside.c, run.temp)                        // the Lab check: Bag D's beaker, 1.5c sucrose
    };
  }

  // ---- Part 2: onion cells ----
  // Every slide has its own 50 cells, each with a sap concentration drawn around the run's mean. The set is redrawn
  // (as a whole) until it is a clean one for a class: the share plasmolyzed never falls as the salt rises, no slide is
  // at exactly 50%, the 0 M slide has none, the 0.30 M slide has more than half, and the 50% point is within 0.015 M of
  // the run's mean.
  function cells(run) {
    const rand = stream(run.seed, "cells");
    let out = null;
    for (let tries = 0; tries < 400; tries++) {
      const slides = SLIDES.map(c => {
        const sap = [];
        for (let k = 0; k < CELL_N; k++) sap.push(Math.max(0.02, run.sap + CELL_SD * normal(rand)));
        const plasmo = sap.map(x => x < c);
        const count = plasmo.filter(Boolean).length;
        return {c, sap, plasmo, count, pct: count / CELL_N * 100};
      });
      const counts = slides.map(s => s.count);
      const rising = counts.every((n, k) => k === 0 || n >= counts[k - 1]);
      const half = CELL_N / 2;
      const k50 = counts.findIndex(n => n > half);
      if (!rising || counts[0] !== 0 || counts.includes(half) || counts[counts.length - 1] <= half || k50 < 1) continue;
      const lo = slides[k50 - 1], hi = slides[k50];
      const c50 = lo.c + (50 - lo.pct) / (hi.pct - lo.pct) * (hi.c - lo.c);
      if (Math.abs(c50 - run.sap) > 0.015) continue;
      out = {slides, c50, lo: lo.c, hi: hi.c};
      break;
    }
    return out;
  }
  function cellSteps(run) {
    const s = cells(run), c50 = Number(f3(s.c50).replace("−", "-"));
    const psi = psiS(2, c50, run.temp);
    return {
      c50: {right: f3(c50), lower: f3(s.lo), upper: f3(s.hi), half: f3(c50 / 2)},
      psi: psiChoices(2, c50, run.temp),
      turgor: {right: signed(-Number(f1(psi).replace("−", "-"))), zero: "0.0", neg: f1(psi), double: signed(-2 * Number(f1(psi).replace("−", "-")))},
      slide25: psiChoices(2, 0.25, run.temp)                            // the Lab check: the 0.25 M slide's Ψ
    };
  }

  // ---- Part 3: transpiration ----
  const AREA = run => run.squares / 10000;                              // m²
  function transpiration(run, condition) {
    const rate = run.baseRate * (condition === "room" ? 1 : run.factors[condition]);
    const A = AREA(run);
    const v30 = Math.round(rate * A * SOAK_MIN * 100) / 100;             // mL, read to 0.01 mL
    const rand = stream(run.seed, "potometer:" + condition);
    const readings = TIMES.map(t => t === 0 ? 0 : t === 30 ? v30 : Math.round((v30 * t / 30 + (rand() * 2 - 1) * 0.006) * 100) / 100);
    for (let k = 1; k < readings.length; k++) readings[k] = Math.max(readings[k], readings[k - 1]);
    for (let k = readings.length - 2; k >= 0; k--) readings[k] = Math.min(readings[k], readings[k + 1]);
    return {condition, readings, v30, area: A, squares: run.squares, perArea: v30 / (SOAK_MIN * A)};
  }
  function transSteps(s) {
    return {right: f2(s.perArea), notime: f1(s.v30 / s.area), noarea: f3(s.v30 / SOAK_MIN), hours: f1(s.v30 / (0.5 * s.area))};
  }

  // ---- Part 4: stomata ----
  // A field of view on each surface. The positions are seeded, so the same run always shows the same peel.
  function peel(run, surface) {
    const density = surface === "lower" ? run.lower : run.upper;
    const count = Math.max(1, Math.round(density * FOV));
    const rand = stream(run.seed, "peel:" + surface), spots = [];
    // Spread the stomata over the round field without overlaps (each spot is [x, y, angle] in a unit circle).
    for (let tries = 0; spots.length < count && tries < 5000; tries++) {
      const r = Math.sqrt(rand()) * 0.9, a = rand() * 2 * Math.PI, x = r * Math.cos(a), y = r * Math.sin(a);
      if (spots.every(([u, v]) => (u - x) * (u - x) + (v - y) * (v - y) > 0.022)) spots.push([x, y, Math.round(rand() * 180)]);
    }
    return {surface, count: spots.length, spots, density: spots.length / FOV};
  }
  function peelSteps(s) {
    return {right: f0(s.density), times: f2(s.count * FOV), diam: f0(s.count / FOV_D), raw: String(s.count)};
  }
  function ratioSteps(low, up) {
    return {right: f1(low.density / up.density), diff: f0(low.density - up.density), inverse: f2(up.density / low.density), sum: f0(low.density + up.density)};
  }

  // ---- One run ----
  // Drawn in this order: the temperature, the base concentration, the cell sap, the room rate, the five factors, the
  // leaf area and the two stomatal densities. The bags, cells, potometer readings and peels use their own streams.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const temp = pick(rand, TEMPS);
    const base = pick(rand, BASES);
    const sap = pick(rand, SAP);
    const baseRate = pick(rand, BASE_RATES);
    const factors = {};
    Object.keys(FACTORS).forEach(k => { const [lo, hi] = FACTORS[k]; factors[k] = step(rand, lo, hi, 0.05); });
    const squares = int(rand, SQUARES[0], SQUARES[1]);
    const lower = step(rand, LOWER[0], LOWER[1], 10);
    const upper = step(rand, UPPER[0], UPPER[1], 5);
    return {seed, temp, base, sap, baseRate, factors, squares, lower, upper};
  }

  const api = Object.freeze({R, KELVIN, TEMPS, BASES, BAGS, K_BAG, SOAK_MIN, BAG_NOISE, SLIDES, CELL_N, CELL_SD, SAP, CONDITIONS, FACTORS,
    BASE_RATES, SQUARES, TIMES, PIPETTE, FOV, FOV_D, LOWER, UPPER, SURFACES, PRESET, SOLUTES,
    normalizeSeed, random, f0, f1, f2, f3, signed, kelvin, psiS, psiChoices, bagContents, bag, bagSteps, cells, cellSteps,
    transpiration, transSteps, peel, peelSteps, ratioSteps, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="water-potential-lab"]');
  if (root) root.addEventListener("zsa-wp:request-model", event => event.detail.receive(api));
}());
