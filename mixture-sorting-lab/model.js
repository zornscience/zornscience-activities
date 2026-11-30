(function () {
  "use strict";
  // Mixture Sorting Lab: the science and the checks, with no DOM. Each run comes from a seed (mulberry32), so a teacher
  // can open the same unknowns with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // one-use "msl-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // The lab: six unknown liquid mixtures, A to F. Two are solutions, two are colloids and two are suspensions. The
  // student lets each one stand, pours it through filter paper and shines a light beam through it, then sorts it.
  // What each test shows comes from particle size, as the lesson Characteristics of Solutions teaches:
  //   solution   (particles under 1 nm): never settles, passes through a filter, the beam cannot be seen;
  //   colloid    (1 to 1000 nm):         never settles, passes through a filter, the beam is visible (Tyndall effect);
  //   suspension (over 1000 nm):         settles, the filter catches the particles, stirred, the beam is visible too.
  // So the sorting rule is: settles or caught by the filter -> suspension; otherwise a visible beam -> colloid;
  // otherwise solution. A suspension scatters light while it is stirred, so the light test alone cannot tell a colloid
  // from a suspension, and looks alone cannot tell a clear colloid (gelatin, or dilute boiled starch) from a solution.
  // Every run has one clear colloid, so the reflection on "if you can see through it" always has evidence.
  //
  // Coagulation (step 4): a few drops of vinegar make the milk colloid's protein particles clump into curds, big
  // enough to settle and to be caught by the filter, so the curdled milk behaves like a suspension.

  const STAND_S = 600;              // lab seconds in "Let it stand" (10 minutes)
  const LETTERS = Object.freeze(["A", "B", "C", "D", "E", "F"]);
  const TESTS = Object.freeze(["settles", "filter", "beam"]);
  const KINDS = Object.freeze(["solution", "colloid", "suspension"]);

  // look: how the stirred mixture looks (clear or cloudy) and its color. settleTime: lab seconds for the particles to
  // reach the bottom (null when it never settles). size: the particle size the lesson gives for its kind.
  const SAMPLES = Object.freeze([
    {id: "salt", kind: "solution", name: "Salt water", clear: true, color: "colorless", settleTime: null},
    {id: "sugar", kind: "solution", name: "Sugar water", clear: true, color: "colorless", settleTime: null},
    {id: "cuso4", kind: "solution", name: "Copper(II) sulfate solution", clear: true, color: "blue", settleTime: null},
    {id: "milk", kind: "colloid", name: "Milk and water", clear: false, color: "white", settleTime: null},
    {id: "starch", kind: "colloid", name: "Boiled starch and water", clear: true, color: "colorless", settleTime: null},
    {id: "gelatin", kind: "colloid", name: "Gelatin and water", clear: true, color: "pale yellow", settleTime: null},
    {id: "sand", kind: "suspension", name: "Sand and water", clear: false, color: "tan", settleTime: 30},
    {id: "chalk", kind: "suspension", name: "Chalk powder and water", clear: false, color: "white", settleTime: 240},
    // Step 4 only: the milk after a few drops of vinegar.
    {id: "curdled", kind: "suspension", name: "Milk and water with vinegar", clear: false, color: "white", settleTime: 300}
  ].map(Object.freeze));
  const sample = id => SAMPLES.find(x => x.id === id);
  // What each test shows for each kind of mixture.
  function truth(kind) {
    return Object.freeze({settles: kind === "suspension", filter: kind === "suspension", beam: kind !== "solution"});
  }
  // The sorting rule, from the three results.
  function classify(results) {
    if (results.settles || results.filter) return "suspension";
    return results.beam ? "colloid" : "solution";
  }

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

  // The run for a seed: two of the three solutions, milk and one other colloid (boiled starch or gelatin), and both
  // suspensions, shuffled into the letters A to F.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const solutions = ["salt", "sugar", "cuso4"];
    solutions.splice(int(rand, 0, 2), 1);
    const ids = solutions.concat(["milk", rand() < 0.5 ? "starch" : "gelatin", "sand", "chalk"]);
    for (let i = ids.length - 1; i > 0; i--) { const j = int(rand, 0, i); const tmp = ids[i]; ids[i] = ids[j]; ids[j] = tmp; }
    const unknowns = ids.map((id, i) => Object.freeze({letter: LETTERS[i], id, sample: sample(id), results: truth(sample(id).kind)}));
    return Object.freeze({seed, unknowns: Object.freeze(unknowns)});
  }
  const byLetter = (run, letter) => run.unknowns.find(u => u.letter === letter);
  const byId = (run, id) => run.unknowns.find(u => u.id === id);
  const curdled = Object.freeze({letter: null, id: "curdled", sample: sample("curdled"), results: truth("suspension")});

  // How much of the solid has settled after t lab seconds of standing, 0 to 1.
  function settled(s, t) { return s.settleTime === null ? 0 : Math.max(0, Math.min(1, t / s.settleTime)); }

  // ---- Checks. Each returns {ok, key}; key names the feedback message in data.js. ----

  // Step 2: one observation, "yes" or "no". A wrong answer names the test and what to look for.
  function judgeObservation(unknown, test, answer) {
    if (answer !== "yes" && answer !== "no") return {ok: false, key: "obs-pick"};
    const yes = unknown.results[test];
    if ((answer === "yes") === yes) return {ok: true, key: "obs-ok"};
    return {ok: false, key: "obs-" + test + "-" + (yes ? "yes" : "no")};
  }
  // Step 3: the kind of mixture. A wrong answer names the result that rules the choice out.
  function judgeKind(unknown, choice) {
    if (!KINDS.includes(choice)) return {ok: false, key: "kind-pick"};
    const right = unknown.sample.kind;
    if (choice === right) return {ok: true, key: "kind-ok-" + right};
    return {ok: false, key: "kind-" + right + "-as-" + choice};
  }
  // Step 4: why the curdled milk now settles and is caught by the filter.
  const COAG = Object.freeze(["clump", "dissolve", "heavy", "smaller"]);
  function judgeCoagulation(choice) {
    if (choice === "clump") return {ok: true, key: "coag-ok"};
    if (COAG.includes(choice)) return {ok: false, key: "coag-" + choice};
    return {ok: false, key: "coag-pick"};
  }

  const api = Object.freeze({STAND_S, LETTERS, TESTS, KINDS, SAMPLES, sample, truth, classify, normalizeSeed, random,
    generate, byLetter, byId, curdled, settled, judgeObservation, judgeKind, COAG, judgeCoagulation});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="mixture-sorting-lab"]');
  if (root) root.addEventListener("msl-model", event => event.detail.receive(api));
}());
