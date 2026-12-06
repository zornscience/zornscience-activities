(function () {
  "use strict";
  // Meiosis and Crossing Over Lab: the science, with no DOM. Each run is one model cell, drawn from a seed
  // (mulberry32): how many pairs of chromosomes it has, how many gametes out of 100 show new combinations of alleles
  // after crossing over, and which chromosome pair fails to separate in Part 4. A teacher opens the same run with
  // ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the "zsa-ms:request-model" event
  // on the root. No random numbers of its own, no clock and no storage.
  //
  // Matching Biology Unit 10 (Meiosis; Chromosomal Disorders and Karyotypes) and Unit 7 (Mitosis):
  //   Part 1, Halving the chromosomes: follow one diploid cell (2n = 4, 6 or 8) through meiosis. The DNA is copied once
  //     (the chromosome number stays the same), meiosis I separates the homologous chromosomes (the number is cut in
  //     half) and meiosis II separates the copies (the number stays at n). One cell becomes four haploid cells.
  //   Part 2, Independent assortment: each pair sorts on its own, so a cell with p pairs can make 2^p kinds of gametes.
  //   Part 3, Crossing over: two genes on the same chromosome, A and B (one parent's chromosome carries A and B, the
  //     other's a and b). One crossover lands at a random place along a chromosome 50 squares long in each meiosis.
  //     When it lands between the genes, two of the four gametes get a new combination (Ab or aB). So out of 100
  //     gametes, about one per square of distance has a new combination. The farther apart the genes, the more new
  //     combinations.
  //   Part 4, Nondisjunction: one pair fails to separate. In meiosis I all four gametes get the wrong number of
  //     chromosomes (two have one extra, two have one fewer); in meiosis II two of the four do.
  //
  // Parts 1 to 4 each have four rows. Row 1 is the worked example. Each later row changes one thing from the row above,
  // and the prediction compares the measured value with the row above: more (up), the same or fewer (down).

  const STAGES = Object.freeze(["start", "copied", "meiosis1", "meiosis2"]);
  const ERRORS = Object.freeze(["none", "meiosis2", "meiosis1"]);
  const LENGTH = 50; // squares along the model chromosome in Part 3
  const P_MIN = 2, P_STEPS = 3; // pairs in the Part 1 and Part 4 cell: 2 to 4 (2n = 4 to 8)

  const stage = name => Object.freeze({kind: "stage", stage: name});
  const pairs = n => Object.freeze({kind: "pairs", pairs: n});
  const genes = distance => Object.freeze({kind: "genes", distance});
  const split = error => Object.freeze({kind: "split", error});
  const PARTS = Object.freeze({
    1: Object.freeze(STAGES.map(stage)),
    2: Object.freeze([pairs(1), pairs(2), pairs(3), pairs(4)]),
    3: Object.freeze([genes(10), genes(20), genes(40), genes(4)]),
    4: Object.freeze([split("none"), split("meiosis2"), split("meiosis1"), split("none")])
  });
  // What each part measures and compares: the chromosomes in each cell, the kinds of gametes, the gametes (out of 100)
  // with a new combination of alleles, or the gametes (out of 4) with the wrong number of chromosomes.
  const MEASURE = Object.freeze({1: "chromosomes", 2: "kinds", 3: "recombinant", 4: "wrong"});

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
  // One run: the pairs of chromosomes in the cell; for each Part 3 row, how far the count of new combinations is from
  // the distance (-2, 0 or +2: new combinations come two at a time); and which pair fails to separate in Part 4.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const pairCount = P_MIN + Math.floor(rand() * P_STEPS);
    const offsets = Object.freeze(PARTS[3].map(() => 2 * (Math.floor(rand() * 3) - 1)));
    const stuck = 1 + Math.floor(rand() * pairCount);
    return {seed, pairs: pairCount, offsets, stuck};
  }
  function check(trial) {
    const ok = trial && (trial.kind === "stage" && STAGES.includes(trial.stage)
      || trial.kind === "pairs" && Number.isInteger(trial.pairs) && trial.pairs >= 1 && trial.pairs <= 23
      || trial.kind === "genes" && Number.isInteger(trial.distance) && trial.distance >= 0 && trial.distance <= LENGTH
      || trial.kind === "split" && ERRORS.includes(trial.error));
    if (!ok) throw new Error("Unknown trial");
    return trial;
  }
  // The measured values of a trial:
  //   stage:  stage, cells (how many cells), chromosomes (in each cell), copies (copies of each chromosome: 1 or 2),
  //           dna (DNA in each cell, in units: 2 before copying)
  //   pairs:  pairs, kinds (different kinds of gametes, 2 to the power of pairs)
  //   genes:  distance (squares between gene A and gene B), recombinant (of 100 gametes, with Ab or aB), parental (of
  //           100, with AB or ab)
  //   split:  error, gametes (chromosomes in each of the 4 gametes), wrong (how many gametes have the wrong number),
  //           extra (gametes with one extra), fewer (gametes with one fewer), stuck (the pair that failed, 0 if none)
  function result(run, trial) {
    check(trial);
    const n = run.pairs, diploid = 2 * n;
    if (trial.kind === "stage") {
      const k = STAGES.indexOf(trial.stage);
      return {kind: "stage", stage: trial.stage, cells: [1, 1, 2, 4][k], chromosomes: k < 2 ? diploid : n, copies: [1, 2, 2, 1][k], dna: [2, 4, 2, 1][k]};
    }
    if (trial.kind === "pairs") return {kind: "pairs", pairs: trial.pairs, kinds: Math.pow(2, trial.pairs)};
    if (trial.kind === "genes") {
      const i = PARTS[3].findIndex(g => g.distance === trial.distance);
      const offset = i >= 0 ? run.offsets[i] : 0;
      const recombinant = Math.max(0, Math.min(100, trial.distance + offset));
      return {kind: "genes", distance: trial.distance, recombinant, parental: 100 - recombinant};
    }
    const gametes = trial.error === "meiosis1" ? [n + 1, n + 1, n - 1, n - 1] : trial.error === "meiosis2" ? [n + 1, n - 1, n, n] : [n, n, n, n];
    return {kind: "split", error: trial.error, gametes, wrong: gametes.filter(c => c !== n).length,
      extra: gametes.filter(c => c > n).length, fewer: gametes.filter(c => c < n).length, stuck: trial.error === "none" ? 0 : run.stuck};
  }
  // The number a part compares, from a result.
  function measure(part, r) { return r[MEASURE[part]]; }
  // How a value compares with the one before it: "up" (more), "same" or "down" (fewer).
  function direction(before, after) { return after > before ? "up" : after < before ? "down" : "same"; }
  // The direction of row i (from 1) of a part compared with the row above. Row 0 is the worked example and has none.
  function rowDirection(run, part, i) {
    if (i < 1) return null;
    const rows = PARTS[part];
    return direction(measure(part, result(run, rows[i - 1])), measure(part, result(run, rows[i])));
  }

  const api = Object.freeze({STAGES, ERRORS, LENGTH, PARTS, MEASURE,
    normalizeSeed, random, generate, result, measure, direction, rowDirection});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="meiosis-lab"]');
  if (root) root.addEventListener("zsa-ms:request-model", event => event.detail.receive(api));
}());
