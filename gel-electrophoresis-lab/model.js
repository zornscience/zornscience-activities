(function () {
  "use strict";
  // Gel Electrophoresis and Restriction Mapping Lab: the science, with no DOM. Each run comes from a seed (mulberry32),
  // so a teacher can open the same samples, plasmid and suspects with ?seed=. Runs in Node (module.exports) for the
  // unit tests and in the page through the "zsa-ge:request-model" event on the root. No random numbers of its own, no
  // clock, no storage.
  //
  // Gel electrophoresis (AP® Biology 6.8, as on the lesson page): DNA's phosphate groups give it a negative charge, so
  // in an electric field it moves from the wells at the negative (black) electrode toward the positive (red) electrode.
  // The agarose is a mesh of pores, so short fragments move farther than long ones in the same time. A DNA ladder of
  // known sizes run beside the samples gives a standard curve.
  //
  // The model: in a 1% agarose gel at 100 V, a fragment of n base pairs moves at a steady speed, so after t minutes it
  // has moved d = s × (a − log10 n) × t ÷ 45 millimeters from its well. s (20 to 24 mm for each tenfold change in size)
  // and a (4.45 to 4.55) are seeded; with them, log10 n falls in a straight line as d rises over the ladder's range
  // (250 to 10000 bp), which is why the standard curve is drawn with size on a log scale. A distance is read off a
  // ruler to the nearest 0.5 mm, with a little scatter (up to 0.4 mm) from where the band's middle seems to be.
  //
  // Part 1, run a gel: a DNA ladder and three PCR samples (A, B and C). With the wells at the positive electrode the
  // DNA leaves the wells the wrong way and is lost in the buffer. The run time is 15, 30 or 45 minutes.
  // Part 2, the standard curve: the 45-minute gel, measured. The best-fit line of log10(size) against distance gives
  // each sample's size.
  // Part 3, restriction mapping: Plasmid X (4000 to 7000 bp, circular) cut with EcoRI, with BamHI and with both.
  // EcoRI cuts it once (the map's 0), BamHI twice. A circle cut at k sites gives k pieces, and the pieces add up to
  // the plasmid's length. The double digest places the BamHI sites. A map and its mirror image give the same gel, so
  // maps are read clockwise from EcoRI with the nearer BamHI site first.
  // Part 4, DNA fingerprint: PCR copies of three regions where a short sequence repeats a different number of times in
  // different people (tandem repeats). Each region has three lengths in this population, and a person has two copies
  // of each region, so one or two bands for each region. The evidence matches exactly one of four suspects; one other
  // suspect (a relative) matches it at two of the three regions.

  const LADDER = Object.freeze([10000, 8000, 6000, 4000, 3000, 2000, 1500, 1000, 500, 250]); // bp
  const GEL_MM = 60;                                                     // wells to the far end of the gel, mm
  const RUN_MIN = 45;                                                    // a full run at 100 V, minutes
  const TIMES = Object.freeze([15, 30, 45]);
  const SLOPES = Object.freeze([20, 21, 22, 23, 24]);                    // mm for each tenfold change in size
  const TOPS = Object.freeze([4.45, 4.50, 4.55]);                        // log10 of a size that would stay in the well
  const READ_NOISE = 0.4;                                                // mm
  const SAMPLES = Object.freeze(["A", "B", "C"]);
  // Sample sizes: none is within 12% of a ladder band, so reading the curve and rounding to a band give different sizes.
  const SAMPLE_SIZES = Object.freeze([400, 600, 700, 850, 1200, 1300, 1700, 2300, 2600, 3500, 5000, 7000]);
  const PLASMID_SIZES = Object.freeze([4000, 4500, 5000, 5500, 6000, 6500, 7000]);
  const DIGESTS = Object.freeze(["eco", "bam", "both"]);
  const REGIONS = Object.freeze([Object.freeze([3000, 2300, 1800]), Object.freeze([1400, 1100, 850]), Object.freeze([650, 500, 380])]);
  const SUSPECTS = Object.freeze([1, 2, 3, 4]);
  const RARITY = Object.freeze([8, 10, 12, 15, 20, 25]);                 // a region's pattern is found in 1 in this many people
  const PRESET = Object.freeze({wells: "neg", time: 45});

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
  function shuffle(rand, list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = int(rand, 0, i); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  // Each part draws from its own stream, so changing one setting never changes another part's numbers.
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const stream = (seed, tag) => random((seed ^ hash(tag)) >>> 0);

  // ---- Numbers ----
  const f0 = x => String(Math.round(x));
  const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
  const round50 = x => Math.round(x / 50) * 50;
  const round100 = x => Math.round(x / 100) * 100;
  // Two sizes are told apart when one is at least 8% bigger than the other.
  const apart = (x, y, by) => Math.max(x, y) / Math.min(x, y) >= (by || 1.08);
  const allApart = (list, by) => list.every((x, i) => list.every((y, j) => i === j || apart(x, y, by)));

  // ---- The gel ----
  // The true distance a fragment has moved after `minutes`, and the distance read off the ruler (to 0.5 mm). The
  // reading's scatter is seeded by the band's tag and the run time, so the same band always reads the same.
  const distance = (run, bp, minutes) => run.slope * (run.top - Math.log10(bp)) * (minutes === undefined ? RUN_MIN : minutes) / RUN_MIN;
  function measured(run, tag, bp, minutes) {
    const t = minutes === undefined ? RUN_MIN : minutes, rand = stream(run.seed, "mm:" + tag + ":" + t);
    const d = distance(run, bp, t) + (rand() * 2 - 1) * READ_NOISE;
    return Math.max(0.5, Math.round(d * 2) / 2);
  }
  const ladderBands = run => LADDER.map(bp => ({bp, d: measured(run, "ladder:" + bp, bp)}));
  // The standard curve: the least-squares line of log10(size) against distance through the ten ladder bands.
  function fit(run) {
    const pts = ladderBands(run).map(b => [b.d, Math.log10(b.bp)]);
    const n = pts.length, sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0);
    const sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
    const m = (n * sxy - sx * sy) / (n * sxx - sx * sx), c = (sy - m * sx) / n;
    const mean = sy / n, ssTot = pts.reduce((s, p) => s + (p[1] - mean) * (p[1] - mean), 0);
    const ssRes = pts.reduce((s, p) => s + Math.pow(p[1] - (c + m * p[0]), 2), 0);
    return {m, c, r2: 1 - ssRes / ssTot};
  }
  const estimate = (line, d) => Math.pow(10, line.c + line.m * d);
  // A lane's bands, read off the ruler, each with its size from the standard curve (to 50 bp). The reading depends only
  // on the gel and the size, so fragments of the same size line up across the lanes of a gel.
  function lane(run, gel, sizes) {
    const line = fit(run);
    return sizes.map(bp => { const d = measured(run, gel + ":" + bp, bp); return {bp, d, est: round50(estimate(line, d))}; });
  }
  const nearestLadder = bp => LADDER.reduce((best, x) => Math.abs(Math.log10(x / bp)) < Math.abs(Math.log10(best / bp)) ? x : best, LADDER[0]);

  // ---- Parts 1 and 2: the samples ----
  const sampleDistance = (run, name, minutes) => measured(run, "sample:" + name, run.samples[name], minutes);
  // The choices for a sample's size: read from the curve (right), rounded to the nearest ladder band (near), measured
  // from the far end of the gel instead of the well (flip), and a tenfold slip reading the log scale (tenfold).
  function sizeSteps(run, name) {
    const line = fit(run), d = sampleDistance(run, name), est = estimate(line, d);
    const right = round50(est);
    return {d, est, right: String(right), near: String(nearestLadder(est)), flip: String(round50(estimate(line, GEL_MM - d))), tenfold: String(right * 10)};
  }
  // The sample that moves farthest (the shortest DNA), asked about in the Lab check's run-time question.
  const fastest = run => SAMPLES.reduce((best, n) => run.samples[n] < run.samples[best] ? n : best, SAMPLES[0]);
  // The Lab check's run-time question: how far a sample moved in 15 minutes against 45 minutes.
  function timeSteps(run, name) {
    const d45 = sampleDistance(run, name, 45), d15 = sampleDistance(run, name, 15);
    return {name, d45: f1(d45), right: f1(d15), same: f1(d45), twothirds: f1(d45 * 2 / 3), half: f1(d45 / 2)};
  }
  function goodSamples(run) {
    const sizes = SAMPLES.map(n => run.samples[n]);
    if (!allApart(sizes, 1.4)) return false;
    // A and B are asked about (B on the page, A in the Lab check), so their four choices must be told apart.
    return ["A", "B"].every(n => {
      const s = sizeSteps(run, n), list = [s.right, s.near, s.flip, s.tenfold].map(Number);
      return list.every(x => x >= 50) && allApart(list, 1.1) && Math.abs(Number(s.right) - run.samples[n]) / run.samples[n] < 0.08;
    }) && new Set(Object.values(timeSteps(run, fastest(run))).slice(2)).size === 4;
  }

  // ---- Part 3: Plasmid X ----
  // The pieces of a circle of L bp cut at the given sites (bp from EcoRI at 0, clockwise), largest first.
  function pieces(L, sites) {
    const s = sites.slice().sort((x, y) => x - y);
    if (s.length < 2) return [L];
    return s.map((x, i) => i ? x - s[i - 1] : L - s[s.length - 1] + x).sort((x, y) => y - x);
  }
  function digest(map, kind) {
    if (kind === "eco") return pieces(map.L, [0]);
    if (kind === "bam") return pieces(map.L, map.bam);
    return pieces(map.L, [0].concat(map.bam));
  }
  // Two maps give the same gel when every lane has the same number of bands of about the same sizes.
  function sameGel(a, b) {
    return DIGESTS.every(k => {
      const x = digest(a, k), y = digest(b, k);
      return x.length === y.length && x.every((v, i) => !apart(v, y[i], 1.08));
    });
  }
  // The three wrong maps: both BamHI sites shifted so they sit evenly around the EcoRI site (mid), one BamHI site
  // only (one), and the double digest's sizes used as positions (lengths).
  function mapChoices(map) {
    const L = map.L, [p1, p2] = map.bam, b = p2 - p1, q = round100((L - b) / 2);
    const both = digest(map, "both");
    let lengths = [both[1], both[0]].sort((x, y) => x - y);
    if (lengths[1] >= L) lengths = [both[2], both[1]].sort((x, y) => x - y);
    return {right: map.bam.slice(), mid: [q, q + b], one: [p1], lengths};
  }
  function goodPlasmid(map) {
    const L = map.L, [p1, p2] = map.bam, b = p2 - p1, f3 = L - p2;
    const both = [p1, b, f3];
    if (both.some(x => x < 500) || !allApart(both, 1.3) || !apart(b, L - b, 1.4) || p1 >= f3 || !apart(p1, f3, 1.4)) return false;
    const ch = mapChoices(map);
    const maps = Object.keys(ch).map(k => ({L, bam: ch[k]}));
    if (ch.lengths[0] <= 0 || ch.lengths[1] >= L || ch.lengths[0] === ch.lengths[1]) return false;
    // Every wrong map gives a different gel from the right one and from each other.
    return maps.every((x, i) => maps.every((y, j) => i === j || !sameGel(x, y)));
  }
  const bandSizes = (run, kind) => digest(run.plasmid, kind);
  function plasmidSteps(run) {
    const L = run.plasmid.L, [p1, p2] = run.plasmid.bam, b = p2 - p1;
    return {
      sites: {right: "1", zero: "0", two: "2", half: "4"},
      length: {right: String(L), all: String(3 * L), bam: String(Math.max(b, L - b)), half: String(L / 2)},
      map: mapChoices(run.plasmid),
      // The Lab check: the BamHI piece that holds the EcoRI site is the one the double digest cuts in two.
      holds: {right: String(L - b), other: String(b), sum: String(L), split: String(p1)}
    };
  }

  // ---- Part 4: DNA fingerprint ----
  // A person is three regions, each two lengths (indexes into REGIONS[r], smallest index first).
  const sameRegion = (x, y) => x[0] === y[0] && x[1] === y[1];
  const regionsMatched = (a, b) => a.filter((g, r) => sameRegion(g, b[r])).length;
  // The bands of one person, largest first: one band for a region with two copies of the same length (twice as bright).
  function bands(person) {
    const out = [];
    person.forEach((g, r) => {
      if (g[0] === g[1]) out.push({bp: REGIONS[r][g[0]], region: r, double: true});
      else g.forEach(i => out.push({bp: REGIONS[r][i], region: r, double: false}));
    });
    return out.sort((x, y) => y.bp - x.bp);
  }
  function makePrints(rand) {
    const genotype = () => { const x = int(rand, 0, 2), y = int(rand, 0, 2); return [Math.min(x, y), Math.max(x, y)]; };
    for (let tries = 0; tries < 2000; tries++) {
      // The evidence has two copies of the same length at exactly one region.
      const homo = int(rand, 0, 2), evidence = [0, 1, 2].map(r => {
        if (r === homo) { const x = int(rand, 0, 2); return [x, x]; }
        const x = int(rand, 0, 2); let y = int(rand, 0, 1); if (y >= x) y++;
        return [Math.min(x, y), Math.max(x, y)];
      });
      const order = shuffle(rand, [0, 1, 2, 3]), match = order[0], relative = order[1];
      const people = [];
      people[match] = evidence.map(g => g.slice());
      // The relative shares one length with the evidence at one region and matches the other two.
      const off = int(rand, 0, 2), rel = evidence.map(g => g.slice());
      const keep = rel[off][int(rand, 0, 1)];
      let other = int(rand, 0, 2);
      if (other === (rel[off][0] === keep ? rel[off][1] : rel[off][0])) other = (other + 1 + int(rand, 0, 1)) % 3;
      rel[off] = [Math.min(keep, other), Math.max(keep, other)];
      if (sameRegion(rel[off], evidence[off])) continue;
      people[relative] = rel;
      [order[2], order[3]].forEach(k => { people[k] = [genotype(), genotype(), genotype()]; });
      if (regionsMatched(people[order[2]], evidence) > 1 || regionsMatched(people[order[3]], evidence) > 1) continue;
      const keys = people.map(p => JSON.stringify(p));
      if (new Set(keys).size !== 4) continue;
      return {evidence, people, match: match + 1, relative: relative + 1, relOff: off, homo};
    }
    throw new Error("No fingerprint set");
  }
  function printSteps(run) {
    const [a, b, c] = run.rarity;
    return {abc: [a, b, c], right: String(a * b * c), sum: String(a + b + c), max: String(Math.max(a, b, c)), two: String(a * b)};
  }

  // ---- One run ----
  // Drawn in this order: the gel's slope and top, then the samples, the plasmid, the fingerprints and the three
  // rarities from their own streams. The samples and the plasmid are redrawn until their choices are all different.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const run = {seed, slope: pick(rand, SLOPES), top: pick(rand, TOPS)};
    const rs = stream(seed, "samples");
    for (let tries = 0; tries < 500 && !run.samples; tries++) {
      const list = shuffle(rs, SAMPLE_SIZES).slice(0, 3), samples = {A: list[0], B: list[1], C: list[2]};
      run.samples = samples;
      if (!goodSamples(run)) run.samples = null;
    }
    if (!run.samples) throw new Error("No samples for seed " + seed);
    const rp = stream(seed, "plasmid");
    for (let tries = 0; tries < 2000 && !run.plasmid; tries++) {
      const L = pick(rp, PLASMID_SIZES), p1 = 100 * int(rp, 5, L / 100 - 10), p2 = 100 * int(rp, p1 / 100 + 5, L / 100 - 5);
      const map = {L, bam: [p1, p2]};
      if (goodPlasmid(map)) run.plasmid = map;
    }
    if (!run.plasmid) throw new Error("No plasmid for seed " + seed);
    run.prints = makePrints(stream(seed, "prints"));
    const rr = stream(seed, "rarity");
    run.rarity = [pick(rr, RARITY), pick(rr, RARITY), pick(rr, RARITY)];
    return run;
  }

  const api = Object.freeze({LADDER, GEL_MM, RUN_MIN, TIMES, SLOPES, TOPS, READ_NOISE, SAMPLES, SAMPLE_SIZES, PLASMID_SIZES, DIGESTS,
    REGIONS, SUSPECTS, RARITY, PRESET,
    normalizeSeed, random, f0, f1, round50, apart, distance, measured, ladderBands, fit, estimate, lane, nearestLadder, sampleDistance, fastest,
    sizeSteps, timeSteps, pieces, digest, sameGel, mapChoices, bandSizes, plasmidSteps, bands, regionsMatched, printSteps, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="gel-electrophoresis-lab"]');
  if (root) root.addEventListener("zsa-ge:request-model", event => event.detail.receive(api));
}());
