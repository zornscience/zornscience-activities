(function () {
  "use strict";
  // Properties of Liquids Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open
  // the same results with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-lq:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // Four liquids are compared three ways, and a series of four alcohols one way:
  //   Drops on a penny (cohesion): count the drops a penny holds before the liquid spills over its edge.
  //   Evaporation: wrap a temperature probe in filter paper, soak it, take it out and record the temperature for
  //   4 minutes. Evaporation takes energy from the probe, so a bigger temperature drop (ΔT = start minus lowest
  //   temperature) means faster evaporation and weaker IMFs.
  //   Mixing with water: 5 mL of the liquid and 5 mL of water dyed with blue food coloring, stoppered and shaken.
  //   The alcohol series: methanol, ethanol, 1-propanol and 1-butanol in the same evaporation test.
  // The numbers are illustrative, in the real order (water holds the most drops; acetone evaporates fastest; mineral
  // oil barely evaporates; the alcohols evaporate more slowly as the chain grows). Drop counts follow classroom data
  // (water about 30 to 40 drops, rubbing alcohol about 20, oils about 10), and the temperature drops follow the usual
  // probe and filter paper results. Mineral oil is the honest exception to "LDF only means weak": its molecules have 15
  // to 40 carbon atoms, so their London dispersion forces add up and it barely evaporates (it boils above 300 °C). On
  // the penny it spreads across the copper, so it runs off after a few drops.

  const WINDOW = 240;              // s: each evaporation run is recorded for 4 minutes
  // formula: written with plain digits; the page writes every digit after a letter or ")" as a subscript.
  // imf: the strongest IMF (hbond, dipole, ldf). bp: boiling point in °C, or a range for mineral oil.
  const LIQUIDS = Object.freeze({
    water: Object.freeze({id: "water", formula: "H2O", polar: true, imf: "hbond", electrons: "10", mass: "18.0", bp: "100", carbons: 0}),
    acetone: Object.freeze({id: "acetone", formula: "CH3COCH3", polar: true, imf: "dipole", electrons: "32", mass: "58.1", bp: "56", carbons: 3}),
    ipa: Object.freeze({id: "ipa", formula: "CH3CHOHCH3", polar: true, imf: "hbond", electrons: "34", mass: "60.1", bp: "82", carbons: 3}),
    oil: Object.freeze({id: "oil", formula: "C15H32 to C40H82", polar: false, imf: "ldf", electrons: "122 to 322", mass: "212 to 563", bp: "300+", carbons: 15}),
    methanol: Object.freeze({id: "methanol", formula: "CH3OH", polar: true, imf: "hbond", electrons: "18", mass: "32.0", bp: "65", carbons: 1}),
    ethanol: Object.freeze({id: "ethanol", formula: "C2H5OH", polar: true, imf: "hbond", electrons: "26", mass: "46.1", bp: "78", carbons: 2}),
    propanol: Object.freeze({id: "propanol", formula: "C3H7OH", polar: true, imf: "hbond", electrons: "34", mass: "60.1", bp: "97", carbons: 3}),
    butanol: Object.freeze({id: "butanol", formula: "C4H9OH", polar: true, imf: "hbond", electrons: "42", mass: "74.1", bp: "118", carbons: 4})
  });
  const FOUR = Object.freeze(["water", "acetone", "ipa", "oil"]);
  const MIXERS = Object.freeze(["acetone", "ipa", "oil"]);
  const ALCOHOLS = Object.freeze(["methanol", "ethanol", "propanol", "butanol"]);
  // Drops a penny holds before the next drop spills.
  const DROPS = Object.freeze({water: [30, 38], acetone: [12, 16], ipa: [17, 22], oil: [8, 11]});
  // Temperature drop in tenths of a degree, and the time (s) of the lowest temperature.
  const EVAP = Object.freeze({
    acetone: Object.freeze({drop: [150, 190], low: 60}),
    ipa: Object.freeze({drop: [65, 85], low: 120}),
    water: Object.freeze({drop: [30, 48], low: 240}),
    oil: Object.freeze({drop: [0, 3], low: 240}),
    methanol: Object.freeze({drop: [110, 140], low: 80}),
    ethanol: Object.freeze({drop: [80, 100], low: 110}),
    propanol: Object.freeze({drop: [42, 58], low: 170}),
    butanol: Object.freeze({drop: [16, 28], low: 240})
  });
  const EVAP_ORDER = Object.freeze(["water", "acetone", "ipa", "oil", "methanol", "ethanol", "propanol", "butanol"]);
  // Mixed with water: one layer, or two layers with the liquid on top.
  const MIX = Object.freeze({acetone: "one", ipa: "one", oil: "two"});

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

  // One run: the room temperature (°C, to 0.1), the drops on the penny and every temperature drop (°C, to 0.1), drawn
  // in a fixed order.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const room = int(rand, 210, 230) / 10;
    const drops = {}, dt = {};
    FOUR.forEach(id => { drops[id] = int(rand, DROPS[id][0], DROPS[id][1]); });
    EVAP_ORDER.forEach(id => { dt[id] = int(rand, EVAP[id].drop[0], EVAP[id].drop[1]) / 10; });
    return {seed, room, drops, dt};
  }
  const round1 = v => Math.round(v * 10) / 10;
  // The probe's temperature (°C, to 0.1) t seconds after it comes out of the liquid. It falls to its lowest at
  // EVAP[id].low seconds (the start minus the temperature drop), then warms back up as the last of the liquid goes.
  function shape(id, t) {
    const x = Math.max(0, Math.min(t, WINDOW)) / EVAP[id].low;
    return x * Math.exp(1 - x);
  }
  function temp(run, id, t) { return round1(run.room - run.dt[id] * shape(id, t)); }
  // The lowest reading in the 4 minutes and when it came.
  function lowest(run, id) { return {temp: round1(run.room - run.dt[id]), time: EVAP[id].low}; }
  // Liquids from the fastest evaporation (biggest drop) to the slowest.
  function rankEvap(run, ids) { return ids.slice().sort((a, b) => run.dt[b] - run.dt[a]); }
  // Liquids from the most drops on the penny to the fewest.
  function rankDrops(run, ids) { return ids.slice().sort((a, b) => run.drops[b] - run.drops[a]); }
  // The penny after k drops: how tall the dome is (0 to 1 of the liquid's tallest) and whether it has spilled.
  // The drop after the last one that fits spills over the edge.
  function penny(run, id, k) {
    const n = run.drops[id];
    return {count: Math.min(k, n), spilled: k > n, height: Math.pow(Math.min(k, n) / n, 0.6)};
  }

  const api = Object.freeze({WINDOW, LIQUIDS, FOUR, MIXERS, ALCOHOLS, DROPS, EVAP, EVAP_ORDER, MIX, normalizeSeed, random,
    generate, temp, lowest, rankEvap, rankDrops, penny, shape});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="liquid-properties-lab"]');
  if (root) root.addEventListener("zsa-lq:request-model", event => event.detail.receive(api));
}());
