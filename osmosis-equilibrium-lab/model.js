(function () {
  "use strict";
  // Osmosis at Equilibrium Lab: the model and the checks, with no DOM. Each run comes from a seed (mulberry32), so a
  // teacher can open the same numbers with ?seed=. Runs in Node (module.exports) for the unit tests and in the page
  // through the one-use "oe-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // The model: one cell with 0.3 M sugar inside, in an outside solution with less (0.1 M), the same (0.3 M) or more
  // (0.5 M) sugar. The membrane lets water through and keeps sugar out. Six equal time windows; in each one, some water
  // molecules cross into the cell and some cross out. Signs follow the potato osmosis lab (osmosis-lab/model.js): "in"
  // is into the cell, and the net is in minus out, so a positive net means water moved into the cell.
  //   lower:  in = base + d and out = base, with d = 2, 3 or 4 in every window (net into the cell).
  //   higher: in = base and out = base + d (net out of the cell).
  //   equal:  the six nets are 0, 0, +a, −a, +b, −b in a shuffled order, with a and b each 1 or 2. They add up to
  //           exactly 0 over the run, so the cell ends where it started, but water crosses both ways in every window.
  // base is 17 to 23 in each window. The cell volume starts at 100 units, and each water molecule that crosses adds or
  // removes 1 unit, so the volume after a window is 100 plus the net so far. Illustrative numbers, not measured data.

  const INSIDE = 0.3;               // M sugar inside the cell
  const WINDOWS = 6;                // equal time windows in a run
  const START_VOLUME = 100;         // units
  const BASE_MIN = 17, BASE_MAX = 23;
  const STEPS = Object.freeze([2, 3, 4]);   // the extra crossings one way in each window (lower and higher)
  const WOBBLE = Object.freeze([1, 2]);     // the size of the chance ups and downs at equal concentrations
  const SOLUTIONS = Object.freeze([
    Object.freeze({id: "lower", outside: 0.1, tonicity: "hypotonic", expected: "swell"}),
    Object.freeze({id: "equal", outside: 0.3, tonicity: "isotonic", expected: "same"}),
    Object.freeze({id: "higher", outside: 0.5, tonicity: "hypertonic", expected: "shrink"})
  ]);
  const IDS = Object.freeze(SOLUTIONS.map(s => s.id));
  const PREDICTIONS = Object.freeze(["swell", "shrink", "same"]);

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
  // One stream per solution, so each solution's numbers do not depend on the others (FNV-1a style mix).
  function stream(seed, part) {
    let h = 2166136261;
    [seed, part].forEach(x => { h = Math.imul(h ^ (x >>> 0), 16777619); h ^= h >>> 13; });
    return random(h >>> 0);
  }
  function int(rand, low, high) { return low + Math.floor(rand() * (high - low + 1)); }
  function shuffle(rand, list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // The six nets for one solution.
  function nets(rand, id) {
    if (id === "lower") return Array.from({length: WINDOWS}, () => STEPS[int(rand, 0, STEPS.length - 1)]);
    if (id === "higher") return Array.from({length: WINDOWS}, () => -STEPS[int(rand, 0, STEPS.length - 1)]);
    const a = WOBBLE[int(rand, 0, 1)], b = WOBBLE[int(rand, 0, 1)];
    return shuffle(rand, [0, 0, a, -a, b, -b]);
  }
  // One solution's windows: {window, in, out, net, volume}. volume is the cell volume at the end of the window.
  function windowsFor(seed, id) {
    const index = IDS.indexOf(id);
    if (index < 0) throw new RangeError("solution");
    const rand = stream(seed, index + 1);
    const list = nets(rand, id);
    const bases = list.map(() => int(rand, BASE_MIN, BASE_MAX));
    // At equal concentrations the two windows with a net of 0 are compared side by side. They get different totals,
    // and the earlier one has more crossings, so "fewer crossings later" can be tested as a misconception.
    if (id === "equal") {
      const [i, j] = list.map((net, k) => net === 0 ? k : -1).filter(k => k >= 0);
      while (bases[j] === bases[i]) bases[j] = int(rand, BASE_MIN, BASE_MAX);
      if (bases[i] < bases[j]) [bases[i], bases[j]] = [bases[j], bases[i]];
    }
    let volume = START_VOLUME;
    return Object.freeze(list.map((net, k) => {
      const into = bases[k] + Math.max(net, 0), out = bases[k] + Math.max(-net, 0);
      volume += into - out;
      return Object.freeze({window: k + 1, in: into, out, net: into - out, volume});
    }));
  }
  function totals(rows) {
    const into = rows.reduce((s, r) => s + r.in, 0), out = rows.reduce((s, r) => s + r.out, 0);
    return {in: into, out, net: into - out, volume: rows.length ? rows[rows.length - 1].volume : START_VOLUME};
  }
  // What the cell did over the run, from its final volume.
  function outcome(volume) { return volume > START_VOLUME ? "swell" : volume < START_VOLUME ? "shrink" : "same"; }

  // The whole run for a seed. pair: the window numbers (1 to 6) of the two equal-concentration windows with a net of 0,
  // in time order (the earlier one has more crossings).
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const runs = {};
    IDS.forEach(id => { runs[id] = windowsFor(seed, id); });
    const pair = runs.equal.filter(r => r.net === 0).map(r => r.window);
    return Object.freeze({seed, runs: Object.freeze(runs), pair: Object.freeze(pair)});
  }
  function solution(id) { return SOLUTIONS.find(s => s.id === id); }

  // ---- Checks. Each returns {ok, key}; key names the feedback message in data.js. ----

  // The prediction for one solution, compared with what the run shows.
  function judgePrediction(run, id, pick) {
    if (!PREDICTIONS.includes(pick)) return {ok: false, key: "predict-pick"};
    const result = outcome(totals(run.runs[id]).volume);
    return {ok: pick === result, key: (pick === result ? "match-" : "miss-") + id};
  }
  // Step 2: which explanation fits the two equal-concentration windows. "both" is right.
  const EXPLANATIONS = Object.freeze(["both", "stopped", "sugar", "slowing"]);
  function judgeExplanation(choice) {
    if (choice === "both") return {ok: true, key: "explain-both"};
    if (EXPLANATIONS.includes(choice)) return {ok: false, key: "explain-" + choice};
    return {ok: false, key: "explain-pick"};
  }
  // Step 3: the claim, evidence and reasoning builder. picks: {crossing, net, totals, volume, rate, cancel}.
  const CER = Object.freeze({
    claim: Object.freeze({crossing: ["both", "stops", "in"], net: ["none", "in", "out"]}),
    evidence: Object.freeze({totals: ["equal", "zero", "lower"], volume: ["start", "lower", "higher"]}),
    reasoning: Object.freeze({rate: ["same", "faster-in", "one"], cancel: ["cancel", "stop", "add"]})
  });
  const RIGHT = Object.freeze({crossing: "both", net: "none", totals: "equal", volume: "start", rate: "same", cancel: "cancel"});
  function judgeCer(picks) {
    const p = picks || {}, res = {};
    Object.keys(CER).forEach(section => {
      const names = Object.keys(CER[section]);
      const missing = names.find(n => !p[n]);
      const off = names.find(n => p[n] !== RIGHT[n]);
      res[section] = missing ? {ok: false, key: "cer-blank-" + section} : off ? {ok: false, key: "cer-" + off + "-" + p[off]} : {ok: true, key: null};
    });
    res.all = res.claim.ok && res.evidence.ok && res.reasoning.ok;
    return res;
  }
  // A signed whole number with the Unicode minus sign: +2, −2, 0.
  function signed(n) { return n > 0 ? "+" + n : n < 0 ? "−" + Math.abs(n) : "0"; }

  const api = Object.freeze({INSIDE, WINDOWS, START_VOLUME, BASE_MIN, BASE_MAX, STEPS, WOBBLE, SOLUTIONS, IDS, PREDICTIONS,
    normalizeSeed, random, windowsFor, totals, outcome, generate, solution, judgePrediction, EXPLANATIONS, judgeExplanation,
    CER, RIGHT, judgeCer, signed});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="osmosis-equilibrium-lab"]');
  if (root) root.addEventListener("oe-model", event => event.detail.receive(api));
}());
