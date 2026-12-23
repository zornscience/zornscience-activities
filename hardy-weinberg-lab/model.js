(function () {
  "use strict";
  // Hardy-Weinberg Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the same
  // Meadow X, garden and fields with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through
  // the "zsa-hw:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // One gene for flower color with two alleles, R (red) and W (white), and incomplete dominance: RR plants are red, RW
  // plants are pink and WW plants are white, so every plant's color shows its genotype. p is the frequency of R and q
  // the frequency of W, so p + q = 1. With random mating the genotype frequencies are p², 2pq and q² (AP® Biology 7.5).
  //
  // Part 1, Meadow X: a large wild meadow whose R frequency is seeded (0.35 to 0.75). Three patches (north, south and
  // east) of 400 plants each are counted. Each plant gets two alleles drawn at random from the meadow's gene pool, so
  // the counts sit near p², 2pq and q² with real sampling scatter. Students count alleles: p = (2·RR + RW) ÷ 800.
  //
  // Part 2, the garden: 100 founders, some red (RR) and the rest white (WW), no pink. Bees carry pollen at random, so
  // each of the next generation's 1,000 seedlings gets two alleles drawn from the parents' gene pool. After one
  // generation the genotypes are near p², 2pq and q², and p stays about where it started (a large population).
  //
  // Part 3, the simulator: one condition of Hardy-Weinberg is broken at a time, for 30 generations, starting at p = 0.5
  // in equilibrium. Small population: 5 populations of 10, 50 or 500 plants (Wright-Fisher sampling of 2N alleles each
  // generation, so p drifts at random and can reach 0 or 1). Selection: beetles eat white flowers, so WW plants leave
  // half as many seeds (fitness 1, 1, 0.5). Gene flow: each generation 10% of the alleles come from a neighbor field
  // that is all red (p = 1). Self-pollination: half of the seeds come from a flower pollinating itself (nonrandom
  // mating), which makes more homozygotes but leaves p where it is. No condition broken: nothing changes. Selection,
  // gene flow, self-pollination and no change are worked for a very large population, with no chance in them.
  //
  // Part 4, the chi-square test: a seed packet says its seeds have p = 0.50, 0.60 or 0.70 (seeded). Fields A, B and C
  // were each grown from that packet, and 200 seedlings were counted. Field A was pollinated at random by bees, so its
  // counts fit p², 2pq and q² (1.0 ≤ χ² ≤ 4.0, redrawn until they do). Field B was grown under bags, so many flowers pollinated
  // themselves (inbreeding coefficient F = 0.3 to 0.5): fewer pink and more red and white plants than expected, and χ² ≥ 9. Field C is one or
  // the other (seeded); the page never checks it, so it is the Lab check's field. Expected counts come from the
  // packet's p, so df = 3 categories − 1 = 2 and the critical value at p = 0.05 is 5.99 (as in the Statistics lesson).

  const PATCH_N = 400;                                                // plants counted in each patch
  const PATCHES = Object.freeze(["north", "south", "east"]);
  const MEADOW_P = Object.freeze([0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70, 0.75]); // Meadow X's R frequency
  const FOUNDERS = Object.freeze([10, 20, 30, 40, 50, 60, 70, 80, 90]); // red founders out of 100 (the rest are white)
  const FOUNDER_N = 100;
  const SEEDLINGS = 1000;                                             // seedlings in each garden generation
  const GARDEN_GENS = 5;
  const SIZES = Object.freeze([10, 50, 500]);                         // the drift populations
  const REPS = 5;                                                     // populations run at once for drift
  const SIM_GENS = 30;
  const SIM_P0 = 0.5;
  const DRIFT_BAND = Object.freeze({10: [0.8, 1], 50: [0.3, 0.75], 500: [0, 0.25]}); // typical spread of p after 30 generations
  const CONDITIONS = Object.freeze(["none", "drift", "selection", "flow", "selfing"]);
  const W_FIT = 0.5;                                                  // white plants' fitness under beetles
  const FLOW_M = 0.10;                                                // share of plants from the neighbor field each generation
  const FLOW_P = 1.0;                                                 // the neighbor field's R frequency (all red)
  const SELF_S = 0.5;                                                 // share of seeds from self-pollination
  const PACKETS = Object.freeze([0.50, 0.60, 0.70]);                  // the seed packet's stated p
  const FIELD_N = 200;
  const FIELDS = Object.freeze(["A", "B", "C"]);
  const INBRED_F = Object.freeze([0.3, 0.4, 0.5]);
  const FIT_MIN = 1.0, FIT_MAX = 4.0, MISFIT_MIN = 9.0;                              // χ² limits for a field that fits or does not
  // Chi-square critical values at p = 0.05, df 1 to 8 (the AP® Biology formula sheet table).
  const CRITICAL = Object.freeze([3.84, 5.99, 7.81, 9.49, 11.07, 12.59, 14.07, 15.51]);
  const PRESET = Object.freeze({patch: "north", founders: 30, size: 10, field: "A"});
  const CHECK_PATCH = Object.freeze(["south", "east"]);               // the Lab check's patch (never north)
  const CHECK_FOUNDERS = Object.freeze([20, 40, 60, 80]);             // the Lab check's founders (never 30)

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
  // Each part draws from its own stream, so changing one setting never changes another part's numbers.
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const stream = (seed, tag) => random((seed ^ hash(tag)) >>> 0);

  // ---- Numbers ----
  // f3: a frequency to 3 decimal places (0.585). f2: to 2 (χ², 0.42). whole: a count of plants.
  const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3);
  const f2 = x => (Math.round(x * 100) / 100).toFixed(2);
  const whole = x => String(Math.round(x));

  // Draws n plants, each with two alleles that are R with chance p: [RR, RW, WW].
  function plants(rand, n, p) {
    const c = [0, 0, 0];
    for (let i = 0; i < n; i++) c[(rand() < p ? 0 : 1) + (rand() < p ? 0 : 1)] += 1;
    return c;
  }
  // Draws n plants from genotype frequencies [fRR, fRW, fWW].
  function plantsFrom(rand, n, f) {
    const c = [0, 0, 0];
    for (let i = 0; i < n; i++) { const u = rand(); c[u < f[0] ? 0 : u < f[0] + f[1] ? 1 : 2] += 1; }
    return c;
  }
  const pOf = c => (2 * c[0] + c[1]) / (2 * (c[0] + c[1] + c[2]));
  const hw = (p, n) => [p * p * n, 2 * p * (1 - p) * n, (1 - p) * (1 - p) * n];
  function chi2(observed, expected) { return observed.reduce((s, o, i) => s + (o - expected[i]) * (o - expected[i]) / expected[i], 0); }

  // ---- Part 1: Meadow X ----
  function patch(run, name) {
    const counts = plants(stream(run.seed, "patch:" + name), PATCH_N, run.meadowP);
    const p = pOf(counts);
    return {name, counts, n: PATCH_N, p, q: 1 - p, expected: hw(p, PATCH_N)};
  }
  // The choices for one patch. p: count alleles. pink: the expected number of pink plants, 2pqN.
  function patchSteps(s) {
    // q is 1 − p worked from the rounded p, so the p and q on the page always add to 1.000 (never 1.001 or 0.999).
    const c = s.counts, N = s.n, p = Number(f3(s.p)), q = Number(f3(1 - p));
    return {
      p: {right: f3(s.p), dom: f3(c[0] / N), double: f3((2 * c[0] + c[1]) / N), plants: f3((c[0] + c[1]) / N)},
      q: {right: f3(1 - p)},
      pink: {right: whole(2 * p * q * N), pq: whole(p * q * N), freq: f3(2 * p * q), dom: whole((p * p + 2 * p * q) * N)}
    };
  }

  // ---- Part 2: the garden ----
  // generations[0] is the founders (100 plants); generations 1 to 5 are 1,000 seedlings each.
  function garden(run, red) {
    const rand = stream(run.seed, "garden:" + red), gens = [[red, 0, FOUNDER_N - red]];
    // Each generation is a real sample of 1000 seedlings, redrawn (as Field A is) until it is a typical one, χ² ≤ FIT_MAX
    // against p², 2pq and q² for the parents' p, so the worksheet's garden never lands on a rare, lopsided draw.
    for (let g = 1; g <= GARDEN_GENS; g++) {
      const p = pOf(gens[g - 1]);
      let c = plants(rand, SEEDLINGS, p);
      for (let k = 0; k < 60 && chi2(c, hw(p, SEEDLINGS)) > FIT_MAX; k++) c = plants(rand, SEEDLINGS, p);
      gens.push(c);
    }
    return gens.map((c, g) => {
      const n = c[0] + c[1] + c[2];
      return {gen: g, counts: c, n, p: pOf(c), f: c.map(x => x / n)};
    });
  }
  function gardenSteps(red) {
    const p = red / FOUNDER_N, q = 1 - p;
    return {
      p0: {right: f3(p), half: f3(p / 2), q: f3(q), one: "1.000"},
      pink: {right: f2(2 * p * q), zero: "0.00", pq: f2(p * q), half: "0.50"}
    };
  }

  // ---- Part 3: the simulator ----
  // One generation of a very large population (no chance), from genotype frequencies f = [RR, RW, WW].
  function nextGen(f, condition) {
    const p = f[0] + f[1] / 2, q = 1 - p;
    if (condition === "selection") {
      const raw = [p * p, 2 * p * q, q * q * W_FIT], tot = raw[0] + raw[1] + raw[2];
      return raw.map(x => x / tot);
    }
    if (condition === "flow") {
      const pm = (1 - FLOW_M) * p + FLOW_M * FLOW_P;
      return [pm * pm, 2 * pm * (1 - pm), (1 - pm) * (1 - pm)];
    }
    if (condition === "selfing") {
      const o = [p * p, 2 * p * q, q * q], S = SELF_S;
      return [(1 - S) * o[0] + S * (f[0] + f[1] / 4), (1 - S) * o[1] + S * f[1] / 2, (1 - S) * o[2] + S * (f[2] + f[1] / 4)];
    }
    return [p * p, 2 * p * q, q * q];
  }
  // A run of SIM_GENS generations. For drift: REPS populations of `size` plants, each a list of p by generation. For
  // the other conditions: one very large population, with p and the pink (RW) frequency by generation.
  function simulate(run, condition, size) {
    if (condition === "drift") {
      // Each set of REPS populations is real Wright-Fisher sampling, redrawn (as the fields are) until it is a typical
      // set for its size, so the sizes always rank 10 > 50 > 500 by spread, as they do on average.
      const band = DRIFT_BAND[size] || [0, 1];
      let lines, end, lost, spread;
      for (let attempt = 0; attempt < 200; attempt++) {
        lines = [];
        for (let k = 0; k < REPS; k++) {
          const rand = stream(run.seed, "drift:" + size + ":" + k + (attempt ? ":" + attempt : "")), ps = [SIM_P0];
          let p = SIM_P0;
          for (let g = 1; g <= SIM_GENS; g++) {
            let r = 0;
            for (let i = 0; i < 2 * size; i++) if (rand() < p) r += 1;
            p = r / (2 * size);
            ps.push(p);
          }
          lines.push(ps);
        }
        end = lines.map(ps => ps[SIM_GENS]);
        lost = end.filter(p => p === 0 || p === 1).length;
        spread = Math.max(...end) - Math.min(...end);
        if (spread >= band[0] && spread <= band[1] && (size !== 10 || lost >= 1)) break;
      }
      return {condition, size, lines, lost, spread};
    }
    let f = [SIM_P0 * SIM_P0, 2 * SIM_P0 * (1 - SIM_P0), (1 - SIM_P0) * (1 - SIM_P0)];
    const ps = [SIM_P0], hs = [f[1]];
    for (let g = 1; g <= SIM_GENS; g++) { f = nextGen(f, condition); ps.push(f[0] + f[1] / 2); hs.push(f[1]); }
    return {condition, size: null, lines: [ps], pink: hs};
  }

  // ---- Part 4: the chi-square test ----
  function field(run, name) {
    const p = run.packet, expected = hw(p, FIELD_N);
    const type = name === "A" ? "fits" : name === "B" ? "inbred" : run.cType;
    const F = name === "B" ? run.bF : run.cF;
    const freqs = type === "fits" ? [p * p, 2 * p * (1 - p), (1 - p) * (1 - p)]
      : [p * p + F * p * (1 - p), 2 * p * (1 - p) * (1 - F), (1 - p) * (1 - p) + F * p * (1 - p)];
    const rand = stream(run.seed, "field:" + name);
    let counts, x2;
    for (let tries = 0; tries < 500; tries++) {
      counts = plantsFrom(rand, FIELD_N, freqs);
      x2 = chi2(counts, expected);
      if (type === "fits" ? x2 >= FIT_MIN && x2 <= FIT_MAX : x2 >= MISFIT_MIN && counts[1] < expected[1] && counts[0] > expected[0] && counts[2] > expected[2]) break;
    }
    return {name, type, F: type === "fits" ? 0 : F, counts, n: FIELD_N, packet: p, expected, chi2: x2, p: pOf(counts)};
  }
  function fieldSteps(s) {
    const o = s.counts, e = s.expected, N = s.n, p = s.packet;
    const sum = fn => o.reduce((t, x, i) => t + fn(x, e[i]), 0);
    return {
      exp: {right: e.map(whole).join(", "), even: [N / 3, N / 3, N / 3].map(whole).join(", "),
        nohet: [p * N, 0, (1 - p) * N].map(whole).join(", "), pq: [p * p * N, p * (1 - p) * N, (1 - p) * (1 - p) * N].map(whole).join(", ")},
      chi: {right: f2(s.chi2), nosq: f2(sum((a, b) => Math.abs(a - b) / b)), pct: f2(s.chi2 * 100 / N),
        nodiv: f2(sum((a, b) => (a - b) * (a - b)))},
      df: {right: "2", one: "1", three: "3", n: String(N - 1)}
    };
  }

  // ---- One run ----
  // Drawn in this order: Meadow X's p, the seed packet's p, Field B's F, Field C's type and F, then the Lab check's
  // patch and founders. The patches, the garden, the drift populations and the fields use their own streams.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const meadowP = MEADOW_P[int(rand, 0, MEADOW_P.length - 1)];
    const packet = PACKETS[int(rand, 0, PACKETS.length - 1)];
    const bF = INBRED_F[int(rand, 0, INBRED_F.length - 1)];
    const cType = rand() < 0.5 ? "fits" : "inbred";
    const cF = INBRED_F[int(rand, 0, INBRED_F.length - 1)];
    const cpatch = CHECK_PATCH[int(rand, 0, CHECK_PATCH.length - 1)];
    const cfounders = CHECK_FOUNDERS[int(rand, 0, CHECK_FOUNDERS.length - 1)];
    return {seed, meadowP, packet, bF, cType, cF, cpatch, cfounders};
  }

  const api = Object.freeze({PATCH_N, PATCHES, MEADOW_P, FOUNDERS, FOUNDER_N, SEEDLINGS, GARDEN_GENS, SIZES, REPS, SIM_GENS, SIM_P0,
    DRIFT_BAND, CONDITIONS, W_FIT, FLOW_M, FLOW_P, SELF_S, PACKETS, FIELD_N, FIELDS, INBRED_F, FIT_MIN, FIT_MAX, MISFIT_MIN, CRITICAL, PRESET,
    CHECK_PATCH, CHECK_FOUNDERS,
    normalizeSeed, random, f3, f2, whole, pOf, hw, chi2, patch, patchSteps, garden, gardenSteps, nextGen, simulate, field,
    fieldSteps, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="hardy-weinberg-lab"]');
  if (root) root.addEventListener("zsa-hw:request-model", event => event.detail.receive(api));
}());
