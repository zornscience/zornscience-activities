(function () {
  "use strict";
  // Virtual Microscope and Cell Structure Lab: the science, with no DOM. Each run is one set of slides, drawn from a
  // seed (mulberry32): the length of one cell on each slide and where each view comes into focus. A teacher opens the
  // same slides with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-vm:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A school light microscope with three objectives: 40x, 100x and 400x total magnification. The field of view is the
  // circle you see; it is 4,500 µm wide at 40x, 1,800 µm at 100x and 450 µm at 400x (a common classroom microscope).
  // Four slides, matching Biology Unit 6 (Cell Theory, Prokaryotic and Eukaryotic Cells, Organelles):
  //   onion skin (plant, stained with iodine): nucleus and cell wall, no chloroplasts, 200 to 250 µm long
  //   cheek cells (animal, stained with methylene blue): nucleus, no cell wall, no chloroplasts, 50 to 70 µm across
  //   Elodea leaf (plant, a pond plant): nucleus, cell wall and chloroplasts, 80 to 110 µm long
  //   yogurt bacteria (prokaryotic): cell wall, no nucleus, no chloroplasts, 2 to 4 µm long
  // Part 4 is a cell model, not a microscope view: a pancreas cell that makes a digestive enzyme (the Organelles lesson,
  // Example 1). Stopping one organelle changes how much protein the cell sends out each hour.
  //
  // Parts 1 to 4 each have three or four rows. Row 1 is the worked example. Each later row changes one thing from the
  // row above, and the prediction compares the measured value with the row above: more (up), the same or less (down).

  const FIELD = Object.freeze({40: 4500, 100: 1800, 400: 450});
  const SLIDES = Object.freeze({
    onion: Object.freeze({kind: "plant", nucleus: true, wall: true, chloroplasts: false, min: 200, step: 10, steps: 6}),
    cheek: Object.freeze({kind: "animal", nucleus: true, wall: false, chloroplasts: false, min: 50, step: 5, steps: 5}),
    elodea: Object.freeze({kind: "plant", nucleus: true, wall: true, chloroplasts: true, min: 80, step: 5, steps: 7}),
    bacteria: Object.freeze({kind: "prokaryotic", nucleus: false, wall: true, chloroplasts: false, min: 2, step: 1, steps: 3})
  });
  // Part 4: what each stopped organelle does to the cell. out is the fraction of the healthy protein output that still
  // leaves the cell; atp is the energy supply; buildup is what piles up inside.
  const ORGANELLES = Object.freeze({
    none: Object.freeze({out: 1, atp: "high", buildup: "none"}),
    lysosomes: Object.freeze({out: 1, atp: "high", buildup: "wastes"}),
    mitochondria: Object.freeze({out: 0.1, atp: "low", buildup: "none"}),
    golgi: Object.freeze({out: 0, atp: "high", buildup: "protein"})
  });
  const P_MIN = 40, P_STEP = 2, P_STEPS = 6; // healthy protein output: 40 to 50 packages per hour
  const FOCUS_MIN = 25, FOCUS_SPAN = 51, FOCUS_TOLERANCE = 5; // focus knob 0 to 100; sharp within 5 of the target

  const scope = (slide, mag) => Object.freeze({kind: "scope", slide, mag});
  const cell = broken => Object.freeze({kind: "cell", broken});
  const PARTS = Object.freeze({
    1: Object.freeze([scope("onion", 40), scope("onion", 100), scope("onion", 400)]),
    2: Object.freeze([scope("onion", 400), scope("cheek", 400), scope("elodea", 400), scope("bacteria", 400)]),
    3: Object.freeze([scope("cheek", 400), scope("onion", 400), scope("elodea", 400), scope("bacteria", 400)]),
    4: Object.freeze([cell("none"), cell("lysosomes"), cell("mitochondria"), cell("golgi")])
  });
  // What each part measures and compares: onion cells across the field, the length of one cell (µm), the number of
  // the three parts found (nucleus, cell wall, chloroplasts), or protein sent out per hour.
  const MEASURE = Object.freeze({1: "across", 2: "size", 3: "parts", 4: "out"});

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
  // One run: the cell length on each slide (µm), the healthy protein output (per hour) and the focus target of every
  // microscope row (parts 1 to 3), from 25 to 75 on a knob that goes from 0 to 100.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed), size = {};
    Object.keys(SLIDES).forEach(key => { const s = SLIDES[key]; size[key] = s.min + s.step * Math.floor(rand() * s.steps); });
    const protein = P_MIN + P_STEP * Math.floor(rand() * P_STEPS);
    const focus = {};
    [1, 2, 3].forEach(n => { focus[n] = PARTS[n].map(() => FOCUS_MIN + Math.floor(rand() * FOCUS_SPAN)); });
    return {seed, size: Object.freeze(size), protein, focus: Object.freeze(focus)};
  }
  function check(trial) {
    if (!trial || !(trial.kind === "scope" && trial.slide in SLIDES && trial.mag in FIELD || trial.kind === "cell" && trial.broken in ORGANELLES))
      throw new Error("Unknown trial");
    return trial;
  }
  // Whether the knob position brings row i of part n into focus, and how blurry the view is (0 when sharp).
  function sharp(run, n, i, knob) { return Math.abs(knob - run.focus[n][i]) <= FOCUS_TOLERANCE; }
  function blur(run, n, i, knob) { return Math.min(8, Math.max(0, Math.abs(knob - run.focus[n][i]) - FOCUS_TOLERANCE) / 4); }
  // The measured values of a trial:
  //   scope: field (µm), size (µm, one cell), across (cells that fit across the field, rounded), nucleus, wall,
  //          chloroplasts (true or false), parts (how many of those three), kind (plant, animal or prokaryotic)
  //   cell:  out (protein sent out per hour), atp ("high" or "low"), buildup ("none", "wastes" or "protein")
  function result(run, trial) {
    check(trial);
    if (trial.kind === "scope") {
      const s = SLIDES[trial.slide], field = FIELD[trial.mag], size = run.size[trial.slide];
      return {kind: "scope", slide: trial.slide, mag: trial.mag, field, size, across: Math.round(field / size),
        nucleus: s.nucleus, wall: s.wall, chloroplasts: s.chloroplasts, parts: [s.nucleus, s.wall, s.chloroplasts].filter(Boolean).length, type: s.kind};
    }
    const o = ORGANELLES[trial.broken];
    return {kind: "cell", broken: trial.broken, out: Math.round(run.protein * o.out), atp: o.atp, buildup: o.buildup};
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

  const api = Object.freeze({FIELD, SLIDES, ORGANELLES, PARTS, MEASURE, FOCUS_TOLERANCE,
    normalizeSeed, random, generate, sharp, blur, result, measure, direction, rowDirection});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="microscope-lab"]');
  if (root) root.addEventListener("zsa-vm:request-model", event => event.detail.receive(api));
}());
