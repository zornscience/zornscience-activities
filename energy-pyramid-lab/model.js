(function () {
  "use strict";
  // Energy Pyramid and Trophic Cascade Lab: the science, with no DOM. Each run is one set of ecosystems, drawn from a
  // seed (mulberry32): the energy the grass in a field stores, how many sea urchins a bay can hold, and how many
  // species live on a rocky shore. A teacher opens the same run with ?seed=. Runs in Node (module.exports) for the
  // unit tests and in the page through the "zsa-ep:request-model" event on the root. No random numbers of its own, no
  // clock and no storage.
  //
  // Matching Biology Unit 1 (Energy Pyramids; Producers, Consumers, and Food Webs) and Unit 3 (Predators, Prey, and
  // Keystone Species):
  //   Part 1, Energy pyramid: a field food chain, grass > grasshoppers > mice > snakes. About 10% of the energy at one
  //     level is stored in the next level (the 10 percent rule); the rest is lost as heat or left in wastes.
  //   Part 2, Dry and wet years: the grass captures half as much energy in a drought year, 1.5 times as much in a wet
  //     year and a fifth as much in a very dry year. The energy reaching the mice changes by the same factor.
  //   Part 3, Trophic cascade: a kelp forest. Sea otters eat sea urchins, which graze on kelp. Fewer otters, more
  //     urchins, less kelp.
  //   Part 4, Keystone species: a rocky shore, after Paine's sea star experiment. Removing the few sea stars lets
  //     mussels cover the rocks and the number of species drops to about half. Removing the many snails or the seaweed
  //     takes away only that one species. (A simple teaching model: real results depend on the place.)
  //
  // Parts 1 to 4 each have four rows. Row 1 is the worked example. Each later row changes one thing from the row above,
  // and the prediction compares the measured value with the row above: more (up), the same or less (down).

  const LEVELS = Object.freeze(["grass", "grasshoppers", "mice", "snakes"]);
  const YEARS = Object.freeze({normal: 1, drought: 0.5, wet: 1.5, verydry: 0.2});
  const REMOVED = Object.freeze(["none", "snails", "seastars", "seaweed"]);
  const G_MIN = 6000, G_STEP = 1000, G_STEPS = 10; // energy the grass stores: 6,000 to 15,000 kcal
  const U_MIN = 40, U_STEP = 2, U_STEPS = 11;      // sea urchins with no otters: 40 to 60 in the study area
  const S_MIN = 14, S_STEPS = 5;                    // species on the rocky shore: 14 to 18
  const OTTER_HALF = 5;   // each 5 otters divide the urchins by one more (urchins = most / (1 + otters / 5))
  const KELP_MAX = 40, KELP_HALF = 12; // kelp plants = 40 x 12 / (12 + urchins)

  const level = n => Object.freeze({kind: "level", level: n});
  const year = name => Object.freeze({kind: "year", year: name});
  const bay = otters => Object.freeze({kind: "bay", otters});
  const shore = removed => Object.freeze({kind: "shore", removed});
  const PARTS = Object.freeze({
    1: Object.freeze([level(1), level(2), level(3), level(4)]),
    2: Object.freeze([year("normal"), year("drought"), year("wet"), year("verydry")]),
    3: Object.freeze([bay(20), bay(0), bay(6), bay(20)]),
    4: Object.freeze(REMOVED.map(shore))
  });
  // What each part measures and compares: the energy stored at that level (kcal), the energy reaching the mice (kcal),
  // the kelp plants in the study area, or the species left on the shore.
  const MEASURE = Object.freeze({1: "energy", 2: "mice", 3: "kelp", 4: "species"});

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
  // One run: the grass energy (kcal), the most sea urchins the bay holds, the species on the shore, and how many
  // snails, sea stars and seaweed clumps live in the shore's study area.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const grass = G_MIN + G_STEP * Math.floor(rand() * G_STEPS);
    const urchins = U_MIN + U_STEP * Math.floor(rand() * U_STEPS);
    const species = S_MIN + Math.floor(rand() * S_STEPS);
    const count = Object.freeze({
      snails: 150 + 10 * Math.floor(rand() * 11),
      seastars: 2 + Math.floor(rand() * 3),
      seaweed: 30 + 5 * Math.floor(rand() * 7)
    });
    return {seed, grass, urchins, species, count};
  }
  function check(trial) {
    const ok = trial && (trial.kind === "level" && trial.level >= 1 && trial.level <= 4 || trial.kind === "year" && trial.year in YEARS
      || trial.kind === "bay" && Number.isInteger(trial.otters) && trial.otters >= 0 || trial.kind === "shore" && REMOVED.includes(trial.removed));
    if (!ok) throw new Error("Unknown trial");
    return trial;
  }
  // The energy stored at each level (kcal) when the grass stores g: g, g/10, g/100, g/1000. Rounded to 0.1 kcal so
  // 0.1 x 6,000 is exactly 600 and not 600.0000000001.
  const chain = g => LEVELS.map((name, i) => Math.round(g / Math.pow(10, i) * 10) / 10);
  // The measured values of a trial:
  //   level: level (1 to 4), organism, energy (kcal stored), share (percent of the grass energy), lost (kcal that do
  //          not reach the next level, 90%; null at the top)
  //   year:  year, factor, energies (kcal at each level), grass (kcal), mice (kcal)
  //   bay:   otters, urchins, kelp (plants in the study area)
  //   shore: removed, count (how many were removed), species (left after three years), takeover ("mussels" or "none")
  function result(run, trial) {
    check(trial);
    if (trial.kind === "level") {
      const e = chain(run.grass), i = trial.level - 1;
      return {kind: "level", level: trial.level, organism: LEVELS[i], energy: e[i], share: Math.round(1000 / Math.pow(10, i)) / 10,
        lost: i < 3 ? Math.round((e[i] - e[i + 1]) * 10) / 10 : null};
    }
    if (trial.kind === "year") {
      const factor = YEARS[trial.year], energies = chain(Math.round(run.grass * factor));
      return {kind: "year", year: trial.year, factor, energies, grass: energies[0], mice: energies[2]};
    }
    if (trial.kind === "bay") {
      const urchins = Math.round(run.urchins / (1 + trial.otters / OTTER_HALF));
      return {kind: "bay", otters: trial.otters, urchins, kelp: Math.round(KELP_MAX * KELP_HALF / (KELP_HALF + urchins))};
    }
    const r = trial.removed, s = run.species;
    return {kind: "shore", removed: r, count: r === "none" ? 0 : run.count[r],
      species: r === "none" ? s : r === "seastars" ? Math.ceil(s / 2) : s - 1, takeover: r === "seastars" ? "mussels" : "none"};
  }
  // The number a part compares, from a result.
  function measure(part, r) { return r[MEASURE[part]]; }
  // How a value compares with the one before it: "up" (more), "same" or "down" (less).
  function direction(before, after) { return after > before ? "up" : after < before ? "down" : "same"; }
  // The direction of row i (from 1) of a part compared with the row above. Row 0 is the worked example and has none.
  function rowDirection(run, part, i) {
    if (i < 1) return null;
    const rows = PARTS[part];
    return direction(measure(part, result(run, rows[i - 1])), measure(part, result(run, rows[i])));
  }

  const api = Object.freeze({LEVELS, YEARS, REMOVED, PARTS, MEASURE,
    normalizeSeed, random, generate, chain, result, measure, direction, rowDirection});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="energy-pyramid-lab"]');
  if (root) root.addEventListener("zsa-ep:request-model", event => event.detail.receive(api));
}());
