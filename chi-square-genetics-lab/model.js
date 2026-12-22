(function () {
  "use strict";
  // Chi-Square Genetics Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same ear of corn and the same fly crosses with ?seed=. Runs in Node (module.exports) for the unit tests and in the
  // page through the "zsa-csq:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // Dihybrid crosses and linkage (AP® Biology 5.3 and 5.4, as on the lesson pages): a cross of two dihybrids gives
  // 9 : 3 : 3 : 1 when the genes assort independently; a test cross (dihybrid × double recessive) gives 1 : 1 : 1 : 1.
  // Genes on the same chromosome are linked: parental types outnumber recombinant types, and the recombination frequency
  // (recombinant offspring ÷ total offspring × 100%) gives the distance in map units (1 map unit = 1%).
  // The chi-square test: χ² = Σ (O − E)² ÷ E, with degrees of freedom = number of classes − 1, compared with the
  // critical value at p = 0.05 (7.81 for 3 degrees of freedom).
  //
  // Part 1, corn ear: an F2 ear from selfing an F1 RrSuSu plant (purple, smooth kernels). R (purple) and Su (smooth,
  // starchy) are on different chromosomes, so every kernel is purple with probability 3/4 and smooth with probability
  // 3/4, independently. The ear has 16 rows of 22 to 28 kernels (N = 16 × kernels per row, so 9N/16 and the other
  // expected counts are whole numbers). The ear is redrawn until χ² is between 0.4 and 4.5, a clear fit, so the
  // feedback always fits the ear.
  // Part 2, fly cross: F1 females (b+ vg+ / b vg, gray with normal wings) crossed with black vestigial males (b vg / b vg).
  // Male fruit flies do not cross over, so only the mother's eggs can be recombinant. Each egg crosses over between b and
  // cn with probability 0.09 and between cn and vg with probability 0.095 (the textbook map of chromosome 2: b, cn and vg
  // at 48.5, 57.5 and 67.0). A b-vg recombinant needs an odd number of crossovers between b and vg, so the expected
  // b-vg recombination frequency is 0.09 + 0.095 − 2 × 0.09 × 0.095 = 16.8%, less than 18.5 because double crossovers
  // look parental. The model ignores interference.
  // Part 3, gene map: two more test crosses, b with cn (9%) and cn with vg (9.5%). The three crosses are redrawn until
  // b-cn is 8 to 10, cn-vg 8.5 to 10.5, b-vg 15 to 18 and b-vg at least 0.8 below b-cn + cn-vg, and b-cn and cn-vg
  // differ, so the gene order, the closest pair and the double-crossover question always read one way.
  // Lab check: a corn test cross ear (RrSusu × rrsusu, 1 : 1 : 1 : 1, χ² 0.4 to 4.5) and a test cross for b and pr
  // (purple eyes, at 54.5: 6 map units from b and 3 from cn).

  // ---- Constants ----
  const ROWS = 16, VISIBLE = 8;                                          // rows of kernels; rows seen from one side
  const PER_ROW = Object.freeze([22, 28]);                               // kernels per row, low and high
  const CORN = Object.freeze(["PS", "PW", "YS", "YW"]);                 // purple smooth, purple wrinkled, yellow smooth, yellow wrinkled
  const F2_RATIO = Object.freeze([9, 3, 3, 1]);
  const TEST_RATIO = Object.freeze([1, 1, 1, 1]);
  const CRITICAL = Object.freeze({1: 3.84, 2: 5.99, 3: 7.81, 4: 9.49});
  const FIT = Object.freeze([0.4, 4.5]);
  const FLY_QUARTERS = Object.freeze([225, 275]);                        // N = 4 × this many flies
  const MAP = Object.freeze({b: 48.5, pr: 54.5, cn: 57.5, vg: 67.0});    // chromosome 2, map units
  const R_B_CN = 0.09, R_CN_VG = 0.095, R_B_PR = 0.06, R_PR_CN = 0.03;
  // Each cross: its two genes and the crossover chances in the regions between them. A fly's class is [gene 1, gene 2],
  // each "w" (wild type) or "m" (mutant): ww and mm are parental, wm and mw recombinant.
  const CROSSES = Object.freeze({
    bvg: Object.freeze({genes: Object.freeze(["b", "vg"]), regions: Object.freeze([R_B_CN, R_CN_VG])}),
    bcn: Object.freeze({genes: Object.freeze(["b", "cn"]), regions: Object.freeze([R_B_CN])}),
    cnvg: Object.freeze({genes: Object.freeze(["cn", "vg"]), regions: Object.freeze([R_CN_VG])}),
    bpr: Object.freeze({genes: Object.freeze(["b", "pr"]), regions: Object.freeze([R_B_PR])})
  });
  const CLASSES = Object.freeze(["ww", "mm", "wm", "mw"]);

  // ---- Seeds and random numbers ----
  function normalizeSeed(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" && value.trim() === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return (Math.trunc(n) % 4294967296 + 4294967296) % 4294967296;
  }
  // mulberry32: a small, well-known seeded generator.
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
  // Each part draws from its own stream, so one part's numbers never change another's.
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const stream = (seed, tag) => random((seed ^ hash(tag)) >>> 0);

  // ---- Numbers ----
  const f0 = x => String(Math.round(x));
  const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
  const f2 = x => (Math.round(x * 100) / 100).toFixed(2);
  const distinct = list => new Set(list).size === list.length;

  // ---- Chi-square ----
  // rows: each class's O, E, O − E, (O − E)² and (O − E)² ÷ E; chi: the sum; df: classes − 1.
  function chiSquare(observed, expected) {
    const rows = observed.map((o, i) => {
      const e = expected[i], d = o - e;
      return {o, e, d, d2: d * d, part: d * d / e};
    });
    return {rows, chi: rows.reduce((s, r) => s + r.part, 0), df: observed.length - 1};
  }
  const expectedFrom = (N, ratio) => { const sum = ratio.reduce((a, b) => a + b, 0); return ratio.map(k => N * k / sum); };
  // The chi-square density, for the page's curve: x^(k/2 − 1) e^(−x/2) ÷ (2^(k/2) Γ(k/2)).
  const GAMMA_HALF = {1: Math.sqrt(Math.PI), 2: 1, 3: Math.sqrt(Math.PI) / 2, 4: 1};
  function chiDensity(x, df) {
    if (x <= 0) return df === 2 ? 0.5 : 0;
    return Math.pow(x, df / 2 - 1) * Math.exp(-x / 2) / (Math.pow(2, df / 2) * GAMMA_HALF[df]);
  }

  // ---- Part 1: the F2 ear ----
  // Kernel classes by index into CORN. layout[i] is the class of kernel i: side (0 front, 1 back), then row, then column.
  function shuffle(rand, list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  function kernelClass(rand, cross) {
    // cross "f2": each parent gives R or r, Su or su with probability 1/2. cross "test": the rrsusu parent gives r and su.
    const purple = cross === "f2" ? rand() < 0.5 || rand() < 0.5 : rand() < 0.5;
    const smooth = cross === "f2" ? rand() < 0.5 || rand() < 0.5 : rand() < 0.5;
    return (purple ? 0 : 2) + (smooth ? 0 : 1);
  }
  function earChoices(ear) {
    const s = chiSquare(ear.counts, ear.expected);
    const obs = ear.counts.reduce((a, o, i) => a + s.rows[i].d2 / o, 0);
    const abs = s.rows.reduce((a, r) => a + Math.abs(r.d) / r.e, 0);
    const sq = s.rows.reduce((a, r) => a + r.d2, 0);
    return {right: f2(s.chi), obs: f2(obs), abs: f2(abs), sq: f0(sq)};
  }
  function makeEar(rand, cross) {
    for (;;) {
      const L = int(rand, PER_ROW[0], PER_ROW[1]), N = ROWS * L, counts = [0, 0, 0, 0], cls = [];
      for (let i = 0; i < N; i++) { const c = kernelClass(rand, cross); counts[c] += 1; cls.push(c); }
      const expected = expectedFrom(N, cross === "f2" ? F2_RATIO : TEST_RATIO);
      if (counts.some(c => c === 0)) continue;
      const chi = chiSquare(counts, expected).chi;
      const ear = {cross, L, N, counts, expected, chi, layout: shuffle(rand, cls)};
      const c = earChoices(ear);
      if (chi >= FIT[0] && chi <= FIT[1] && distinct([c.right, c.obs, c.abs, c.sq])) return ear;
    }
  }

  // ---- Parts 2 and 3: fly test crosses ----
  // One egg from the F1 female: start on the wild-type or the mutant chromosome, then switch at each crossover.
  // The class is recombinant when an odd number of crossovers fell between the two genes.
  function flyClass(rand, regions) {
    const wild = rand() < 0.5;
    let switches = 0;
    regions.forEach(r => { if (rand() < r) switches += 1; });
    const second = switches % 2 ? !wild : wild;
    return (wild ? "w" : "m") + (second ? "w" : "m");
  }
  function runCross(rand, key) {
    const N = 4 * int(rand, FLY_QUARTERS[0], FLY_QUARTERS[1]), counts = {ww: 0, mm: 0, wm: 0, mw: 0};
    for (let i = 0; i < N; i++) counts[flyClass(rand, CROSSES[key].regions)] += 1;
    const rec = counts.wm + counts.mw;
    return {key, genes: CROSSES[key].genes, N, counts, rec, rf: rec / N * 100};
  }
  const inRange = (x, low, high) => x >= low && x <= high;
  function flies(seed) {
    const rand = stream(seed, "flies");
    for (;;) {
      const bvg = runCross(rand, "bvg"), bcn = runCross(rand, "bcn"), cnvg = runCross(rand, "cnvg");
      if (!inRange(bvg.rf, 15, 18) || !inRange(bcn.rf, 8, 10) || !inRange(cnvg.rf, 8.5, 10.5)) continue;
      if (Number(f1(bvg.rf)) > Number(f1(bcn.rf)) + Number(f1(cnvg.rf)) - 0.8 || f1(bcn.rf) === f1(cnvg.rf)) continue;
      const s = flyChoices(bvg);
      if (!distinct([s.right, s.par, s.ratio, s.one])) continue;
      return {bvg, bcn, cnvg};
    }
  }
  function flyChoices(cross) {
    const par = cross.counts.ww + cross.counts.mm;
    return {right: f1(cross.rf), par: f1(par / cross.N * 100), ratio: f1(cross.rec / par * 100), one: f1(cross.counts.wm / cross.N * 100)};
  }
  function checkCrosses(seed) {
    const rand = stream(seed, "check");
    let ear;
    for (;;) { ear = makeEar(rand, "test"); if (ear.counts.every((c, i) => c !== ear.expected[i])) break; }
    for (;;) {
      const bpr = runCross(rand, "bpr");
      if (!inRange(bpr.rf, 5, 7)) continue;
      const s = flyChoices(bpr);
      if (distinct([s.right, s.par, s.ratio, s.one])) return {ear, bpr};
    }
  }

  // ---- Worked answers ----
  // Part 1: the expected purple, smooth count and the chi-square choices.
  function earSteps(run) {
    const e = run.ear, s = chiSquare(e.counts, e.expected), c = earChoices(e);
    return {N: e.N, L: e.L, counts: e.counts.slice(), expected: e.expected.slice(), rows: s.rows, chi: s.chi, df: 3, crit: CRITICAL[3],
      eRight: f0(e.expected[0]), eThree: f0(3 * e.L), eQuarter: f0(4 * e.L), eHalf: f0(8 * e.L),
      cRight: c.right, cObs: c.obs, cAbs: c.abs, cSq: c.sq};
  }
  // Part 2: the chi-square test against 1 : 1 : 1 : 1 and the recombination frequency.
  function flySteps(run) {
    const x = run.flies.bvg, E = x.N / 4, O = CLASSES.map(k => x.counts[k]), s = chiSquare(O, [E, E, E, E]), c = flyChoices(x);
    return {N: x.N, counts: Object.assign({}, x.counts), observed: O, E, rows: s.rows, chi: s.chi, chiText: f1(s.chi), crit: CRITICAL[3],
      rec: x.rec, par: x.N - x.rec, rfRight: c.right, rfPar: c.par, rfRatio: c.ratio, rfOne: c.one};
  }
  // Part 3: the three distances, the order and the double-crossover gap.
  function mapSteps(run) {
    const bc = f1(run.flies.bcn.rf), cv = f1(run.flies.cnvg.rf), bv = f1(run.flies.bvg.rf);
    return {bc, cv, bv, sum: f1(Number(bc) + Number(cv)), gap: f1(Number(bc) + Number(cv) - Number(bv)), middle: "cn", closest: Number(bc) < Number(cv) ? "bcn" : "cnvg"};
  }
  // Lab check: the test cross ear and the b-pr cross.
  function testEarSteps(run) {
    const e = run.check.ear, s = chiSquare(e.counts, e.expected), c = earChoices(e);
    return {N: e.N, counts: e.counts.slice(), E: e.expected[0], chi: s.chi, right: f0(e.expected[0]), nine: f0(9 * e.N / 16), half: f0(e.N / 2), sixteenth: f0(e.N / 16),
      cRight: c.right, cObs: c.obs, cAbs: c.abs, cSq: c.sq};
  }
  function prSteps(run) {
    const x = run.check.bpr, c = flyChoices(x);
    return {N: x.N, counts: Object.assign({}, x.counts), rec: x.rec, right: c.right, par: c.par, ratio: c.ratio, one: c.one, bc: f1(run.flies.bcn.rf)};
  }

  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    return {seed, ear: makeEar(stream(seed, "ear"), "f2"), flies: flies(seed), check: checkCrosses(seed)};
  }

  const api = Object.freeze({ROWS, VISIBLE, PER_ROW, CORN, F2_RATIO, TEST_RATIO, CRITICAL, FIT, FLY_QUARTERS, MAP, R_B_CN, R_CN_VG, R_B_PR, R_PR_CN,
    CROSSES, CLASSES, normalizeSeed, random, f0, f1, f2, chiSquare, expectedFrom, chiDensity, earSteps, flySteps, mapSteps, testEarSteps, prSteps,
    flyChoices, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="chi-square-genetics-lab"]');
  if (root) root.addEventListener("zsa-csq:request-model", event => event.detail.receive(api));
}());
