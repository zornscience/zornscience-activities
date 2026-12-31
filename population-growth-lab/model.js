(function () {
  "use strict";
  // Population Growth Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same pond, flasks and islands with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through
  // the "zsa-pop:request-model" event on the root. No random numbers of its own, no clock, no storage.
  //
  // Population growth (AP® Biology 8.3 and 8.4, as on the lesson pages): dN/dt = B − D, the per capita rate
  // r = (B − D) ÷ N, exponential growth dN/dt = r_max N (a J-shaped curve) when resources are unlimited, and logistic
  // growth dN/dt = r_max N (K − N)/K (an S-shaped curve) that is fastest near N = K/2 and stops at the carrying
  // capacity K. Density-dependent factors take a larger share of a crowded population; density-independent factors
  // take the same share at any density.
  //
  // Part 1, duckweed: a few duckweed fronds in a large outdoor pond, counted every day for 12 days. Each frond buds new
  // fronds at the same per capita rate however many there are: N(d + 1) = N(d) + N(d) × r × (1 ± 8%), rounded to whole
  // fronds. r comes from a doubling time of 2, 3 or 4 days (r = 2^(1/T) − 1), so the count makes a J-shaped curve and
  // new fronds per day against N is a straight line through 0 with slope r.
  // Part 2, yeast: two flasks of broth, 1% and 2% sugar, sampled every 2 hours for 24 hours. N(t) = K ÷ (1 + (K − N0) ÷
  // N0 × e^(−rt)) with N0 = 2 million cells per mL, the same r in both flasks and K in the 2% flask twice K in the 1%
  // flask. A sample is counted in 5 squares of a hemocytometer, diluted 1 in 1, 10 or 100 so a square holds about 6 to 60 cells:
  // millions of cells per mL = (cells in 5 squares ÷ 5) × dilution × 0.25. Each count scatters by up to 4%.
  // Part 3, island deer: 12 deer released on an island, followed for 40 years. Each year the herd grows by
  // r_max N (K − N)/K (± 15%) and drifts by up to 3% of N; two hard winters after the herd has leveled off (years 23 to 26
  // and 33 to 36) kill 30% to 45% of it, whatever its size.
  // Part 4, crowded islands: three islands of 10 km² with few, more and many deer per km² go through the same winter.
  // Disease and starvation (density-dependent) take a larger share where deer are crowded; a hard freeze and a flood
  // (density-independent) take about the same share on every island. Each percent is the deer lost out of that island's
  // deer, counted in whole deer. Wolves (in the Lab check) are density-dependent.

  // ---- Part 1: duckweed ----
  const DAYS = 12;
  const DOUBLINGS = Object.freeze([2, 3, 4]);                            // days
  const FRONDS = Object.freeze({2: Object.freeze([4, 5]), 3: Object.freeze([10, 12, 14]), 4: Object.freeze([20, 24, 28])});
  const BUD_NOISE = 0.08;
  const RATE_DAY = 6;                                                    // part 1 step 2 uses days 6 and 7
  // ---- Part 2: yeast ----
  const HOURS = 24, STEP_H = 2;
  const SUGARS = Object.freeze(["low", "high"]);                         // 1% and 2% sugar
  const YEAST_K = Object.freeze([100, 120, 140, 160, 180]);             // millions of cells per mL in 1% sugar
  const YEAST_R = Object.freeze([0.40, 0.45, 0.50, 0.55]);              // per hour
  const YEAST_N0 = 2;                                                    // millions of cells per mL
  const COUNT_NOISE = 0.04;
  // ---- Part 3: island deer ----
  const YEARS = 40;
  const DEER_K = Object.freeze([300, 350, 400, 450, 500]);
  const DEER_R = Object.freeze([0.35, 0.40, 0.45]);                     // per year
  const DEER_N0 = 12;
  const GROWTH_NOISE = 0.15, DRIFT = 0.03;
  // ---- Part 4: three islands ----
  const AREA = 10;                                                       // km²
  const ISLANDS = Object.freeze(["A", "B", "C"]);
  const DENSITY = Object.freeze({A: Object.freeze([4, 5, 6]), B: Object.freeze([14, 16, 18]), C: Object.freeze([30, 35, 40])});
  const CAUSES = Object.freeze(["disease", "starve", "freeze", "flood"]);
  const DEPENDENT = Object.freeze({disease: true, starve: true, freeze: false, flood: false});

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
  const pick = (rand, list) => list[int(rand, 0, list.length - 1)];
  const spread = (rand, by) => (rand() * 2 - 1) * by;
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
  // Up to two decimals, without trailing zeros (2, 2.5, 2.05).
  const g2 = x => String(Math.round(x * 100) / 100);
  const round10 = x => Math.round(x / 10) * 10;
  const rate = T => Math.pow(2, 1 / T) - 1;

  // ---- Part 1: duckweed ----
  // counts[d] is the number of fronds on day d (0 to 12). Each day every frond buds at r, with a little scatter.
  function pond(seed) {
    const rand = stream(seed, "pond"), T = pick(rand, DOUBLINGS), r = rate(T), counts = [pick(rand, FRONDS[T])];
    for (let d = 1; d <= DAYS; d++) {
      const n = counts[d - 1];
      counts.push(n + Math.max(1, Math.round(n * r * (1 + spread(rand, BUD_NOISE)))));
    }
    return {T, r, counts};
  }
  // Where each frond floats, in a pond of radius 1 (x and y from −1 to 1): the first fronds spread out, and each new
  // frond buds beside a parent, so the duckweed grows in clumps. frond i appears on the first day the count passes i.
  function frondLayout(run) {
    const rand = stream(run.seed, "layout"), n = run.pond.counts[DAYS], list = [];
    const inside = (x, y) => x * x + y * y < 0.86;
    for (let i = 0; i < n; i++) {
      let x, y, tries = 0;
      do {
        if (i < run.pond.counts[0]) { const a = rand() * Math.PI * 2, d = 0.15 + rand() * 0.7; x = Math.cos(a) * d; y = Math.sin(a) * d; }
        else { const p = list[int(rand, 0, i - 1)], a = rand() * Math.PI * 2, d = 0.045 + rand() * 0.035; x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; }
        tries++;
      } while (!inside(x, y) && tries < 40);
      if (!inside(x, y)) { const a = rand() * Math.PI * 2, d = rand() * 0.9; x = Math.cos(a) * d; y = Math.sin(a) * d; }
      const day = run.pond.counts.findIndex(c => c > i);
      list.push({x, y, angle: Math.round(rand() * 180), day, size: 0.85 + rand() * 0.3});
    }
    return list;
  }
  // New fronds per day, from each day to the next: [{day, n, gain}].
  const gains = counts => counts.slice(0, -1).map((n, d) => ({day: d, n, gain: counts[d + 1] - n}));
  // Part 1, step 2: the per capita rate from days 6 and 7, and three common mistakes.
  function rateSteps(run) {
    const c = run.pond.counts, a = c[RATE_DAY], b = c[RATE_DAY + 1], gain = b - a;
    return {a, b, day: RATE_DAY, gain, right: f2(gain / a), ratio: f2(b / a), raw: String(gain), late: f2(gain / b)};
  }
  // The Lab check's doubling time and new fronds per day at a larger N (using r_max to two decimals).
  function pondSteps(run, N) {
    const T = run.pond.T, r = Number(f2(run.pond.r)), c = run.pond.counts;
    return {T, r: f2(r), N, a: c[0], b: c[T], right: f0(r * N), total: f0(N * (1 + r)), divide: f0(N / r), double: f0(2 * N)};
  }

  // ---- Part 2: yeast ----
  const logistic = (K, r, N0, t) => K / (1 + (K - N0) / N0 * Math.exp(-r * t));
  const dilutionFor = n => n <= 15 ? 1 : n <= 150 ? 10 : 100; // keeps the 5 squares near 300 cells or fewer
  // A hemocytometer count: the cells in 5 squares, split into the squares. Each square holds 0.000004 mL, so millions
  // of cells per mL = cells per square × dilution × 0.25.
  function hemo(rand, n) {
    const dil = dilutionFor(n), cells = Math.max(5, Math.round(n * (1 + spread(rand, COUNT_NOISE)) * 20 / dil));
    const squares = [], weights = [0, 1, 2, 3, 4].map(() => 0.85 + rand() * 0.3), sum = weights.reduce((s, x) => s + x, 0);
    let left = cells;
    weights.forEach((wt, i) => { const k = i === 4 ? left : Math.round(cells * wt / sum); squares.push(k); left -= k; });
    if (squares[4] < 0) { squares[3] += squares[4]; squares[4] = 0; }
    return {cells, dil, squares, n: cells * dil / 20};
  }
  function flasks(seed) {
    const rand = stream(seed, "yeast"), K = pick(rand, YEAST_K), r = pick(rand, YEAST_R);
    const out = {r, K: {low: K, high: 2 * K}, samples: {low: [], high: []}};
    SUGARS.forEach(s => {
      const rs = stream(seed, "count:" + s);
      for (let h = 0; h <= HOURS; h += STEP_H) out.samples[s].push(Object.assign({h, model: logistic(out.K[s], r, YEAST_N0, h)}, hemo(rs, logistic(out.K[s], r, YEAST_N0, h))));
    });
    return out;
  }
  // Growth per hour between samples: [{h, h2, n (the middle), gain}], in millions of cells per mL per hour.
  const yeastGains = list => list.slice(0, -1).map((s, i) => ({h: s.h, h2: list[i + 1].h, n: (s.n + list[i + 1].n) / 2, gain: (list[i + 1].n - s.n) / STEP_H}));
  // Part 2, step 1: K in 1% sugar, read from the last three samples, and three common mistakes.
  function capacitySteps(run) {
    const list = run.yeast.samples.low, last = list.slice(-3).reduce((s, x) => s + x.n, 0) / 3, right = round10(last);
    const fastest = Math.max(...yeastGains(list).map(x => x.gain));
    return {right: String(right), half: String(round10(right / 2)), twice: String(2 * right), rate: f0(fastest)};
  }
  // Part 2, step 3: when the 2% flask grew fastest, and three other times.
  function fastestSteps(run) {
    const list = yeastGains(run.yeast.samples.high), best = list.reduce((b, x, i) => x.gain > list[b].gain ? i : b, 0);
    const alt = best + 3 < list.length - 1 ? best + 3 : best - 3;
    const label = i => ({a: list[i].h, b: list[i].h2});
    const s = run.yeast.samples.high;
    return {best, right: label(best), start: label(0), end: label(list.length - 1), later: label(alt), n: f0(list[best].n), K: String(run.yeast.K.high),
      half: String(run.yeast.K.high / 2), from: g2(s[best].n), to: g2(s[best + 1].n), gain: f1(list[best].gain)};
  }
  // The Lab check's hemocytometer count: the 2% flask at the first sample with a 1 in 10 dilution after hour 8.
  function hemoSteps(run) {
    const s = run.yeast.samples.high.find(x => x.dil === 10 && x.h >= 8) || run.yeast.samples.high.find(x => x.dil === 10);
    const per = s.cells / 5;
    return {h: s.h, cells: s.cells, dil: s.dil, squares: s.squares, right: g2(per * s.dil * 0.25), nofive: g2(s.cells * s.dil * 0.25),
      nodil: g2(per * 0.25), noquarter: g2(per * s.dil)};
  }

  // ---- Part 3: island deer ----
  // The first hard winter comes after the herd has leveled off (at least 85% of K the year before), so the herd grows
  // faster after it than just before it. A run that misses this is drawn again from the same stream.
  function island(seed) {
    const rand = stream(seed, "deer"), K = pick(rand, DEER_K), r = pick(rand, DEER_R);
    for (let tries = 0; tries < 200; tries++) {
      const winters = [int(rand, 23, 26), int(rand, 33, 36)], kills = [int(rand, 30, 45), int(rand, 30, 45)];
      const herd = [DEER_N0], events = {};
      for (let y = 1; y <= YEARS; y++) {
        const n = herd[y - 1];
        let next = n + r * n * (K - n) / K * (1 + spread(rand, GROWTH_NOISE)) + n * spread(rand, DRIFT);
        const w = winters.indexOf(y);
        if (w >= 0) { events[y] = kills[w]; next *= 1 - kills[w] / 100; }
        herd.push(Math.max(2, Math.round(next)));
      }
      const y = winters[0], before = herd[y - 1] - herd[y - 2], after = herd[y + 1] - herd[y];
      if (herd[y - 1] >= 0.85 * K && after >= before + 10 && herd[winters[1] - 1] >= 0.85 * K) return {K, r, herd, winters, kills, events};
    }
    throw new Error("No island for seed " + seed);
  }
  // Growth per year: [{year, n, gain}].
  const deerGains = herd => herd.slice(0, -1).map((n, y) => ({year: y, n, gain: herd[y + 1] - n}));
  // Part 3, step 1: K, and three common mistakes (half of K, twice K, and the fastest yearly growth).
  function islandSteps(run) {
    const K = run.island.K, fastest = Math.max(...deerGains(run.island.herd).filter(g => g.year < run.island.winters[0]).map(g => g.gain));
    return {right: String(K), half: String(K / 2), twice: String(2 * K), rate: String(fastest)};
  }
  // dN/dt = r_max N (K − N)/K by hand at a chosen N, and the common mistakes (no (K − N)/K factor, the factor upside
  // down as N/K, and r_max (K − N) without N).
  function logisticSteps(r, K, N) {
    const v = r * N * (K - N) / K;
    return {r: f2(r), K: String(K), N: String(N), factor: f2((K - N) / K), right: f0(v), expo: f0(r * N), flip: f0(r * N * N / K), noN: f0(r * (K - N))};
  }
  const deerRateSteps = run => logisticSteps(run.island.r, run.island.K, run.island.K / 5);
  // The Lab check's overshoot: the herd above K, so dN/dt is negative.
  function overshootSteps(run) {
    const K = run.island.K, N = K + K / 5, s = logisticSteps(run.island.r, K, N);
    return Object.assign(s, {positive: f0(Math.abs(Number(s.right))), zero: "0"});
  }
  // Part 3, step 3: the first hard winter, the herd before and after, and the growth the year before and after.
  function winterSteps(run) {
    const y = run.island.winters[0], h = run.island.herd;
    return {year: y, before: h[y - 1], after: h[y], gainBefore: h[y - 1] - h[y - 2], gainAfter: h[y + 1] - h[y]};
  }

  // ---- Part 4: three islands ----
  function islands(seed) {
    const rand = stream(seed, "islands");
    const kd = pick(rand, [0.35, 0.4, 0.45, 0.5]), d0 = int(rand, 1, 2), ks = pick(rand, [0.012, 0.013, 0.014, 0.015]);
    const freeze = int(rand, 10, 18), flood = int(rand, 4, 8), kw = pick(rand, [0.3, 0.35, 0.4]), w0 = int(rand, 1, 3);
    const out = {};
    ISLANDS.forEach(name => {
      const density = pick(rand, DENSITY[name]), deer = density * AREA;
      const pct = {disease: Math.round(d0 + kd * density), starve: Math.max(1, Math.round(ks * density * density)),
        freeze: freeze + int(rand, -1, 1), flood: flood + int(rand, -1, 1)};
      const lost = {};
      // Whole deer die, so the percent shown is worked out from the count: 2 of 50 deer is 4%, whatever was drawn.
      CAUSES.forEach(c => { lost[c] = Math.round(deer * pct[c] / 100); pct[c] = Math.round(100 * lost[c] / deer); });
      out[name] = {density, deer, pct, lost, wolves: Math.round(w0 + kw * density)};
    });
    return out;
  }
  // Is a cause density-dependent in this run? Its share rises from island A to C by at least 4 points.
  const risesWithDensity = (run, cause) => run.islands.C.pct[cause] - run.islands.A.pct[cause] >= 4;

  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    return {seed, pond: pond(seed), yeast: flasks(seed), island: island(seed), islands: islands(seed)};
  }

  const api = Object.freeze({DAYS, DOUBLINGS, FRONDS, BUD_NOISE, RATE_DAY, HOURS, STEP_H, SUGARS, YEAST_K, YEAST_R, YEAST_N0, COUNT_NOISE,
    YEARS, DEER_K, DEER_R, DEER_N0, GROWTH_NOISE, DRIFT, AREA, ISLANDS, DENSITY, CAUSES, DEPENDENT,
    normalizeSeed, random, f0, f1, f2, g2, round10, rate, frondLayout, gains, rateSteps, pondSteps, logistic, dilutionFor, yeastGains,
    capacitySteps, fastestSteps, hemoSteps, deerGains, islandSteps, logisticSteps, deerRateSteps, overshootSteps, winterSteps,
    risesWithDensity, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="population-growth-lab"]');
  if (root) root.addEventListener("zsa-pop:request-model", event => event.detail.receive(api));
}());
