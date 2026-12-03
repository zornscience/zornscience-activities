(function () {
  "use strict";
  // Crucible Oxide Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same numbers with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-cox:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A weighed piece of metal is heated in a crucible with a lid until it has all combined with oxygen from the air:
  //   2 Mg(s) + O2(g) → 2 MgO(s)        Sn(s) + O2(g) → SnO2(s)
  // The oxygen is found by difference (product minus metal), and the mole ratio of oxygen to metal gives the formula.
  //
  // Mode 1 (Chemistry Unit 3, Binary Compounds): magnesium ribbon is burned once, and the magnesium all becomes MgO.
  // Mode 2 (Chemistry Unit 6, Empirical Formulas): magnesium or tin is heated, cooled and weighed again and again. Each
  // heating turns more of the metal into oxide, so the mass rises until two readings in a row agree (constant mass).
  // Optional error (Mode 2, magnesium only): the lid is lifted too long while the magnesium burns, white smoke of MgO
  // escapes, the product weighs too little and the oxygen to magnesium ratio comes out low. Tin does not burn with a
  // flame, so it makes no smoke.
  //
  // The balance reads to 0.001 g. Readings before the reaction is complete rise by at least 0.004 g per heating; once it
  // is complete, each reading may wobble by 0.001 g (balance drift), so constant mass means two readings in a row that
  // differ by 0.002 g or less.

  const O = 16.00;                 // g/mol
  const METALS = Object.freeze({
    mg: Object.freeze({id: "mg", symbol: "Mg", molar: 24.31, perMetal: 1, formula: "MgO", low: 200, high: 320,
      cycles: [2, 3], fractions: [[0.82, 0.90], [0.94, 0.965]]}),
    sn: Object.freeze({id: "sn", symbol: "Sn", molar: 118.71, perMetal: 2, formula: "SnO2", low: 600, high: 1000,
      cycles: [3, 4], fractions: [[0.55, 0.68], [0.80, 0.88], [0.93, 0.96]]})
  });
  const CRUCIBLE = Object.freeze([24000, 31999]);  // crucible and lid, in mg
  const SMOKE = Object.freeze([0.06, 0.10]);       // share of the magnesium carried off as MgO smoke
  const AGREE = 0.002;                               // g: two readings in a row this close are constant mass
  const MAX_HEATINGS = 8;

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
  function between(rand, range) { return range[0] + rand() * (range[1] - range[0]); }
  // Grams to the balance's 0.001 g, as an exact number of milligrams (no floating point drift in the readings).
  function mg(grams) { return Math.round(grams * 1000 + 1e-9); }
  function g3(milligrams) { return (milligrams / 1000).toFixed(3); }

  // The run's numbers for every mode, drawn in a fixed order so that changing the mode, the metal or the error never
  // changes the crucible or the metal masses of the same seed.
  function draw(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const crucible = int(rand, CRUCIBLE[0], CRUCIBLE[1]);
    const metals = {};
    ["mg", "sn"].forEach(id => {
      const m = METALS[id];
      const mass = int(rand, m.low, m.high);
      const cycles = m.cycles[int(rand, 0, m.cycles.length - 1)];
      const fractions = m.fractions.map(range => between(rand, range));
      const wobble = [];
      for (let i = 0; i < MAX_HEATINGS; i++) wobble.push(int(rand, -1, 1));
      metals[id] = {mass, cycles, fractions, wobble};
    });
    const smoke = between(rand, SMOKE);
    return {seed, crucible, metals, smoke};
  }

  // One run: generate(seed, {mode: 1 or 2, metal: "mg" or "sn", smoke: true or false}). Masses are in milligrams.
  //   empty: crucible and lid. withMetal: crucible, lid and metal.
  //   heatings[k]: the reading after heating k + 1 (Mode 2), or the one product reading (Mode 1).
  //   complete: the heating (1 based) after which all the metal has reacted.
  function generate(seedValue, options) {
    const o = options || {};
    const mode = o.mode === 2 ? 2 : 1;
    const metal = mode === 2 && o.metal === "sn" ? "sn" : "mg";
    const smoke = mode === 2 && metal === "mg" && !!o.smoke;
    const d = draw(seedValue), m = METALS[metal], run = d.metals[metal];
    const empty = d.crucible, metalMass = run.mass, withMetal = empty + metalMass;
    // Grams of oxide made from one gram of the metal, and of oxygen gained.
    const gain = m.perMetal * O / m.molar;
    const loss = smoke ? d.smoke : 0;
    // The mass in the crucible once a share f of the metal has reacted (the smoke left during the first heating).
    const product = f => empty + metalMass * ((1 - f) + (f - loss) * (1 + gain));
    let heatings, complete;
    if (mode === 1) {
      complete = 1;
      heatings = [mg(product(1) / 1000)];
    } else {
      complete = run.cycles;
      const shares = run.fractions.slice(0, complete - 1).concat([1]);
      heatings = [];
      for (let k = 0; k < MAX_HEATINGS; k++) {
        const f = k < complete ? shares[k] : 1;
        // Once the reaction is complete, each reading may differ by 0.001 g (balance drift); never before it.
        const drift = k >= complete ? run.wobble[k] : 0;
        heatings.push(mg(product(f) / 1000) + drift);
      }
    }
    return {seed: d.seed, mode, metal, smoke, smokeShare: loss, empty, metalMass, withMetal, heatings, complete,
      symbol: m.symbol, molar: m.molar, perMetal: m.perMetal, formula: m.formula};
  }

  // Constant mass: the first heating (1 based, at least the 2nd) whose reading is within 0.002 g of the one before it.
  function constantAt(run) {
    for (let k = 1; k < run.heatings.length; k++) if (Math.abs(run.heatings[k] - run.heatings[k - 1]) <= AGREE * 1000) return k + 1;
    return null;
  }
  // Is it right to stop after n heatings? {ok} or {ok: false, key, a, b, diff}.
  function judgeStop(run, n) {
    if (n < 2) return {ok: false, key: "stop-one"};
    const a = run.heatings[n - 2], b = run.heatings[n - 1], diff = Math.abs(b - a);
    if (diff <= AGREE * 1000) return {ok: true, key: "stop-ok", a, b, diff};
    return {ok: false, key: "stop-early", a, b, diff};
  }

  // The calculation from the readings a student has (all in milligrams, from the balance): the final reading is the
  // last one taken. Every value is worked out from the shown readings, as a student with a calculator would.
  function results(run, finalReading) {
    const metalG = (run.withMetal - run.empty) / 1000;
    const oxideG = (finalReading - run.empty) / 1000;
    const oxygenG = (finalReading - run.withMetal) / 1000;
    const molMetal = metalG / run.molar, molO = oxygenG / O;
    const ratio = molO / molMetal;
    return {metalG, oxideG, oxygenG, molMetal, molO, ratio,
      // Wrong turns the checks name: the mass ratio, oxygen taken as O2 (32.00 g/mol), and the whole oxide as oxygen.
      massRatio: oxygenG / metalG, o2Ratio: (oxygenG / (2 * O)) / molMetal, oxideRatio: (oxideG / O) / molMetal};
  }
  // The subscripts that a ratio of oxygen to metal rounds to, with the lesson's rule: within 0.1 of a whole number,
  // round; otherwise multiply by 2, 3 or 4 until it is. Returns [metal, oxygen] or null.
  function subscripts(ratio) {
    for (const n of [1, 2, 3, 4]) {
      const x = ratio * n, whole = Math.round(x);
      if (whole >= 1 && Math.abs(x - whole) <= 0.1) return [n, whole];
    }
    return null;
  }
  // A formula with subscripts written out ("Mg", 1, 1 → "MgO"; "Sn", 1, 2 → "SnO2"; "Mg", 3, 2 → "Mg3O2").
  function formulaOf(symbol, n, o) { return symbol + (n > 1 ? n : "") + "O" + (o > 1 ? o : ""); }

  const api = Object.freeze({O, METALS, CRUCIBLE, SMOKE, AGREE, MAX_HEATINGS, normalizeSeed, random, draw, generate,
    constantAt, judgeStop, results, subscripts, formulaOf, g3, mg});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="crucible-oxide-lab"]');
  if (root) root.addEventListener("zsa-cox:request-model", event => event.detail.receive(api));
}());
