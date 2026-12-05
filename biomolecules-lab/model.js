(function () {
  "use strict";
  // Biomolecules Food Testing Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can
  // open the same mystery foods with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-bm:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // Four classic food tests, as in high school food-testing labs (UNAM CCH "Nutrientes en los alimentos" and "Grasas"
  // activities; GCSE and AP Biology food tests):
  //   sugar   Benedict's solution, heated in a hot-water bath. Blue stays blue with no simple (reducing) sugar; green,
  //           yellow, orange and brick red show more and more sugar (about 0.5%, 1%, 1.5% and 2% or more glucose).
  //           Starch and table sugar (sucrose) do not change it.
  //   starch  iodine solution (Lugol's), no heat. Yellow-brown stays yellow-brown with no starch; dark blue and
  //           blue-black show starch.
  //   protein biuret reagent, no heat. Blue stays blue with no protein; light violet and purple show protein.
  //   fat     brown paper test. A drop dries; a see-through (translucent) spot that stays after drying shows fat. Water
  //           dries and leaves no spot.
  // Each sample has a level from 0 (none) to 4 for each test; the fat test has only 0 (no spot) and 1 (see-through
  // spot). Parts 1 to 4 each run one test on five known controls, Row 1 (water) being the worked example. Part 5 runs
  // all four tests on milk (the worked example) and on three mystery foods drawn from the seed.

  const TESTS = Object.freeze(["sugar", "starch", "protein", "fat"]);
  // The color for each level of each test: [color word, drawing color]. Levels a test never shows are left out.
  const COLORS = Object.freeze({
    sugar: Object.freeze({0: ["blue", "#2f6fd6"], 1: ["green", "#3f9b4a"], 2: ["yellow", "#e2c12d"], 3: ["orange", "#e98a2a"], 4: ["brick red", "#b0402a"]}),
    starch: Object.freeze({0: ["yellow-brown", "#c9933a"], 3: ["dark blue", "#2c3f97"], 4: ["blue-black", "#1b1f3b"]}),
    protein: Object.freeze({0: ["blue", "#6c9fe6"], 2: ["light violet", "#a98bd8"], 4: ["purple", "#5b2a86"]}),
    fat: Object.freeze({0: ["no spot", "#c8a46e"], 1: ["see-through spot", "#efe1bf"]})
  });
  // What a level means, in words a student reads in the results table.
  const MEANINGS = Object.freeze({
    sugar: Object.freeze({0: "no simple sugar", 1: "a little simple sugar", 2: "some simple sugar", 3: "more simple sugar", 4: "a lot of simple sugar"}),
    starch: Object.freeze({0: "no starch", 3: "starch", 4: "a lot of starch"}),
    protein: Object.freeze({0: "no protein", 2: "protein", 4: "a lot of protein"}),
    fat: Object.freeze({0: "no fat", 1: "fat"})
  });

  // Levels: [sugar, starch, protein, fat].
  const SAMPLES = Object.freeze({
    water: [0, 0, 0, 0],
    glucose05: [1, 0, 0, 0], glucose1: [2, 0, 0, 0], glucose2: [4, 0, 0, 0],
    starch05: [0, 3, 0, 0], starch1: [0, 3, 0, 0], starch2: [0, 4, 0, 0],
    egg1: [0, 0, 2, 0], egg5: [0, 0, 4, 0], gelatin1: [0, 0, 2, 0],
    oil: [0, 0, 0, 1], butter: [0, 0, 0, 1],
    // Foods: milk is the worked example of part 5; the other eight are the mystery foods. No two mystery foods have the
    // same set of nutrients, so the four tests always tell them apart.
    milk: [2, 0, 2, 1],
    applejuice: [3, 0, 0, 0], potato: [0, 4, 0, 0], yogurt: [2, 0, 2, 0], avocado: [0, 0, 0, 1],
    peanuts: [0, 0, 4, 1], beans: [0, 3, 2, 0], chips: [0, 4, 0, 1], banana: [3, 3, 0, 0]
  });
  const FOODS = Object.freeze(["applejuice", "potato", "yogurt", "avocado", "peanuts", "beans", "chips", "banana"]);
  // Parts 1 to 4: the five tubes of each test, in order. Row 1 is water, the negative control and worked example. Only
  // the sample changes within a part (same reagent, same amount, same heating), and each row is compared with the row
  // above it, so the predictions are more (up), the same or less (down).
  const ROWS = Object.freeze({
    sugar: Object.freeze(["water", "glucose1", "glucose05", "glucose2", "starch1"]),
    starch: Object.freeze(["water", "glucose1", "starch05", "starch2", "egg1"]),
    protein: Object.freeze(["water", "egg5", "egg1", "gelatin1", "glucose1"]),
    fat: Object.freeze(["water", "oil", "butter", "glucose1", "egg1"])
  });
  const EXAMPLE_FOOD = "milk";
  const MYSTERY = Object.freeze(["a", "b", "c"]);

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
  // One run: three different mystery foods, A, B and C, drawn in that order.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed), pool = FOODS.slice(), foods = {};
    MYSTERY.forEach(id => { foods[id] = pool.splice(Math.floor(rand() * pool.length), 1)[0]; });
    return {seed, foods};
  }
  // The sample in a tube: a known sample id, the example food, or a mystery food ("a", "b", "c") of a run.
  const sampleOf = (run, id) => MYSTERY.indexOf(id) >= 0 ? run.foods[id] : id;
  function level(sample, test) {
    const levels = SAMPLES[sample];
    if (!levels || TESTS.indexOf(test) < 0) throw new Error("Unknown sample or test: " + sample + ", " + test);
    return levels[TESTS.indexOf(test)];
  }
  // The result of one test on one sample: {test, level, color, hex, meaning, positive}.
  function result(sample, test) {
    const n = level(sample, test), c = COLORS[test][n];
    return {test, level: n, color: c[0], hex: c[1], meaning: MEANINGS[test][n], positive: n > 0};
  }
  // How a result compares with the one before it: "up" (more), "same" or "down" (less).
  function direction(before, after) { return after > before ? "up" : after < before ? "down" : "same"; }
  // Parts 1 to 4: the direction of row i (from 1) compared with the row above. Row 0 is the worked example and has none.
  function rowDirection(test, i) {
    if (i < 1) return null;
    const rows = ROWS[test];
    return direction(level(rows[i - 1], test), level(rows[i], test));
  }
  // The nutrients a sample contains (the tests that are positive), in TESTS order.
  const nutrients = sample => TESTS.filter(test => level(sample, test) > 0);
  const positives = sample => nutrients(sample).length;
  // Part 5: row 0 is milk, rows 1 to 3 are mystery foods A, B and C. A row is compared with the row above by the number
  // of positive tests.
  const foodRows = run => [EXAMPLE_FOOD].concat(MYSTERY.map(id => run.foods[id]));
  function foodDirection(run, i) {
    if (i < 1) return null;
    const rows = foodRows(run);
    return direction(positives(rows[i - 1]), positives(rows[i]));
  }
  // Is a set of nutrients right for a mystery food? picks: test ids. Returns {ok} or the first test whose answer is
  // wrong: {ok: false, test, said} (said: true when the student said the nutrient is there).
  function judgeNutrients(run, id, picks) {
    const sample = sampleOf(run, id);
    for (const test of TESTS) {
      const has = level(sample, test) > 0, said = picks.indexOf(test) >= 0;
      if (has !== said) return {ok: false, test, said};
    }
    return {ok: true};
  }
  // A test whose result tells two samples apart (the first in TESTS order), or null when they give the same results.
  function differs(a, b) {
    const test = TESTS.find(t => (level(a, t) > 0) !== (level(b, t) > 0));
    return test === undefined ? null : test;
  }
  // Wrong nutrient sets for a sample: flip one nutrient at a time (in TESTS order), each set different.
  function wrongSets(sample) {
    const right = nutrients(sample);
    return TESTS.map(test => right.indexOf(test) >= 0 ? right.filter(x => x !== test) : TESTS.filter(x => x === test || right.indexOf(x) >= 0));
  }
  // Foods to offer as wrong names for a mystery food: other mystery-pool foods, in a fixed order for the seed, none the
  // same as the right one.
  function otherFoods(run, id, count, salt) {
    const right = sampleOf(run, id), rand = random((run.seed + (salt || 0)) >>> 0);
    const pool = FOODS.filter(f => f !== right);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, count);
  }

  const api = Object.freeze({TESTS, COLORS, MEANINGS, SAMPLES, FOODS, ROWS, EXAMPLE_FOOD, MYSTERY, normalizeSeed, random,
    generate, sampleOf, level, result, direction, rowDirection, nutrients, positives, foodRows, foodDirection,
    judgeNutrients, differs, wrongSets, otherFoods});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="biomolecules-lab"]');
  if (root) root.addEventListener("zsa-bm:request-model", event => event.detail.receive(api));
}());
