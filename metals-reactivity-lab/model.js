(function () {
  "use strict";
  // Metals Reactivity Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same times with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-mr:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // Students drop a small piece of metal, the same size every time, into water with a few drops of phenolphthalein, or
  // into 1.0 M hydrochloric acid, and time how long it takes to react completely. A shorter time means a more reactive
  // metal. Group 1 (Li, Na, K) goes down a group; period 3 (Na, Mg, Al) goes across a period.
  //   2 Li + 2 H2O → 2 LiOH + H2     2 Na + 2 H2O → 2 NaOH + H2     2 K + 2 H2O → 2 KOH + H2
  //   Mg + 2 HCl → MgCl2 + H2       2 Al + 6 HCl → 2 AlCl3 + 3 H2
  // Magnesium makes only a few bubbles in cold water and aluminum none in the five minutes watched, so they are
  // compared in acid. Group 1 metals are never put in acid. The times are illustrative (a real piece's size, surface and
  // the water temperature change them), but their order is the real order.
  //
  // The atom facts follow the Chemistry lessons Periodic Trends (Periods) and (Groups): Zeff ≈ protons − core
  // electrons, atomic radius in pm and ionization energies in kJ/mol (the lessons' values). The energy to remove all
  // the valence electrons explains why aluminum is less reactive than magnesium even though its first ionization energy
  // is lower: aluminum has to lose three electrons, held by Zeff ≈ +3.

  const LIMIT = 300;               // s: each trial is watched for 5 minutes
  const METALS = Object.freeze({
    li: Object.freeze({id: "li", symbol: "Li", z: 3, shells: [2, 1], group: 1, period: 2, radius: 152, ie: [520]}),
    na: Object.freeze({id: "na", symbol: "Na", z: 11, shells: [2, 8, 1], group: 1, period: 3, radius: 186, ie: [496]}),
    k: Object.freeze({id: "k", symbol: "K", z: 19, shells: [2, 8, 8, 1], group: 1, period: 4, radius: 227, ie: [419]}),
    mg: Object.freeze({id: "mg", symbol: "Mg", z: 12, shells: [2, 8, 2], group: 2, period: 3, radius: 160, ie: [738, 1451]}),
    al: Object.freeze({id: "al", symbol: "Al", z: 13, shells: [2, 8, 3], group: 13, period: 3, radius: 143, ie: [578, 1817, 2745]})
  });
  const GROUP = Object.freeze(["li", "na", "k"]);
  const PERIOD = Object.freeze(["na", "mg", "al"]);
  const LIQUIDS = Object.freeze(["water", "acid"]);
  // Each trial: the range of times to react completely, in tenths of a second (null: not finished in 5 minutes), and
  // for aluminum in acid the delay before the bubbles start (its oxide coating), also in tenths of a second.
  const TRIALS = Object.freeze({
    "li|water": Object.freeze({time: [440, 580]}),
    "na|water": Object.freeze({time: [100, 150]}),
    "k|water": Object.freeze({time: [30, 48]}),
    "mg|water": Object.freeze({time: null}),
    "al|water": Object.freeze({time: null}),
    "mg|acid": Object.freeze({time: [240, 360]}),
    "al|acid": Object.freeze({time: [1500, 2300], delay: [400, 700]})
  });
  const ORDER = Object.freeze(["li|water", "na|water", "k|water", "mg|water", "al|water", "mg|acid", "al|acid"]);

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

  // Facts about one atom, worked out from its protons and electron shells.
  function atom(id) {
    const m = METALS[id];
    const valence = m.shells[m.shells.length - 1];
    const core = m.z - valence;
    return {id: m.id, symbol: m.symbol, z: m.z, shells: m.shells.slice(), group: m.group, period: m.period,
      level: m.shells.length, valence, core, zeff: m.z - core, radius: m.radius, ie: m.ie.slice(),
      ieFirst: m.ie[0], ieAll: m.ie.reduce((a, b) => a + b, 0)};
  }
  const key = (metal, liquid) => metal + "|" + liquid;
  // Is this trial done in the lab? Group 1 metals never go into acid.
  function allowed(metal, liquid) { return Object.prototype.hasOwnProperty.call(TRIALS, key(metal, liquid)); }

  // One run: every trial's time in seconds (to 0.1 s) or null, drawn in a fixed order.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const times = {}, delays = {};
    ORDER.forEach(k => {
      const t = TRIALS[k];
      times[k] = t.time ? int(rand, t.time[0], t.time[1]) / 10 : null;
      delays[k] = t.delay ? int(rand, t.delay[0], t.delay[1]) / 10 : 0;
    });
    return {seed, times, delays};
  }
  // The time of one trial (s) or null when it did not finish in 5 minutes.
  function time(run, metal, liquid) { return allowed(metal, liquid) ? run.times[key(metal, liquid)] : null; }
  // Metals ordered from the fastest (most reactive) to the slowest, for one liquid. A trial that did not finish
  // counts as slower than any that did.
  function rank(run, metals, liquid) {
    const t = id => { const v = time(run, id, liquid); return v === null ? Infinity : v; };
    return metals.slice().sort((a, b) => t(a) - t(b));
  }
  // What the student sees during a trial, as a share of its time: is the metal still there, how big is it, is it
  // fizzing, how pink is the water. elapsed is in seconds of lab time.
  function state(run, metal, liquid, elapsed) {
    const total = time(run, metal, liquid), delay = run.delays[key(metal, liquid)] || 0;
    const end = total === null ? LIMIT : total;
    const t = Math.max(0, Math.min(elapsed, end));
    const share = total === null ? 0 : Math.max(0, (t - delay) / (total - delay));
    const water = liquid === "water";
    let pink = 0;
    if (water && total !== null) pink = Math.min(1, share * 1.3);
    if (water && metal === "mg") pink = Math.min(0.25, t / LIMIT * 0.25);
    return {t, done: elapsed >= end, finished: total !== null && elapsed >= total, size: Math.max(0, 1 - share),
      bubbling: total === null ? (metal === "mg" && water ? "few" : "none") : t < delay ? "none" : t >= total ? "none" : metal === "k" || metal === "na" || metal === "mg" ? "fast" : "steady",
      flame: metal === "k" && water && t < (total || 0), melted: (metal === "na" || metal === "k") && water && t > 0.4 && t < (total || 0),
      floats: water ? GROUP.indexOf(metal) >= 0 : metal === "mg" && share > 0 && share < 1, pink};
  }

  const api = Object.freeze({LIMIT, METALS, GROUP, PERIOD, LIQUIDS, TRIALS, ORDER, normalizeSeed, random, atom, key,
    allowed, generate, time, rank, state});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="metals-reactivity-lab"]');
  if (root) root.addEventListener("zsa-mr:request-model", event => event.detail.receive(api));
}());
