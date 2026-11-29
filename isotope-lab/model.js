(function () {
  "use strict";
  // Isotope Sorting Lab: the science and the checks, with no DOM. Each sample comes from a seed (mulberry32), so a
  // teacher can open the same sample with ?seed=. Runs in Node (module.exports) for the unit tests and in the page
  // through the one-use "isotope-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A sample: one made-up element with three stable isotopes. Each isotope has a mass number, an exact mass in amu
  // (3 decimal places, a little below the mass number, as real isotopes are) and a natural percent abundance (2 decimal
  // places, adding up to exactly 100.00%). The periodic table value is the weighted average of the natural abundances.
  // The student's sample is about 100 atoms drawn at random from those abundances, so its own average is close to the
  // periodic table value but not equal to it. That difference is what the larger samples in step 5 show.

  // Made-up elements. None of these symbols is a real element symbol (the unit test checks against all 118).
  const ELEMENTS = Object.freeze([
    Object.freeze({key: "zornium", symbol: "Zo"}),
    Object.freeze({key: "quintium", symbol: "Qn"}),
    Object.freeze({key: "vexium", symbol: "Vx"}),
    Object.freeze({key: "lumenium", symbol: "Lm"}),
    Object.freeze({key: "kalorium", symbol: "Kz"}),
    Object.freeze({key: "nebulium", symbol: "Nq"})
  ]);
  const MIN_ATOMS = 90, MAX_ATOMS = 115;        // sample size; 100 is skipped so percents are not just the counts
  const MIN_COUNT = 4;                           // every isotope shows up in the student's sample at least this often
  const HAND_SORTS = 30;                         // atoms sorted by hand before "Sort the rest for me" appears
  const BIG_SAMPLES = Object.freeze([1000, 10000]);
  // Tolerances (see README "Checking answers").
  const TOL = Object.freeze({percent: 0.0051, decimal: 0.000051, product: 0.0051, sum: 0.011, final: 0.03});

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
  function round(value, places) { const f = Math.pow(10, places); return Math.round((value + Number.EPSILON * Math.sign(value)) * f) / f; }

  // Draw one isotope index from abundances given in hundredths of a percent (they add up to 10000).
  function draw(rand, hundredths) {
    let r = rand() * 10000;
    for (let i = 0; i < hundredths.length; i++) { r -= hundredths[i]; if (r < 0) return i; }
    return hundredths.length - 1;
  }
  function countOf(atoms, n) { const c = new Array(n).fill(0); atoms.forEach(i => { c[i] += 1; }); return c; }
  // Weighted average from counts: the exact average mass of the atoms counted.
  function averageFromCounts(isotopes, counts) {
    const total = counts.reduce((a, b) => a + b, 0);
    return isotopes.reduce((sum, iso, i) => sum + iso.mass * counts[i], 0) / total;
  }
  // Weighted average from natural abundances (hundredths of a percent): the periodic table value.
  function averageFromAbundance(isotopes) {
    return isotopes.reduce((sum, iso) => sum + iso.mass * iso.natural / 10000, 0);
  }

  // Which isotope a mass sits closest to.
  function closest(isotopes, value) {
    let best = 0;
    isotopes.forEach((iso, i) => { if (Math.abs(iso.mass - value) < Math.abs(isotopes[best].mass - value)) best = i; });
    return best;
  }
  function biggest(list) { return list.indexOf(Math.max.apply(null, list)); }

  // Isotopes whose periodic table value sits closest to the most abundant isotope, as the lesson teaches. (With three
  // isotopes and a rare middle one, the average could land nearest the rare one, which would contradict the lesson.)
  function makeIsotopes(rand) {
    for (;;) {
      const isotopes = drawIsotopes(rand);
      if (closest(isotopes, averageFromAbundance(isotopes)) === biggest(isotopes.map(iso => iso.natural))) return isotopes;
    }
  }
  function drawIsotopes(rand) {
    // Mass numbers: A, then steps of 1 or 2 (like Mg-24, 25, 26 or Ni-58, 60, 62).
    const a1 = int(rand, 24, 88);
    const numbers = [a1];
    numbers.push(numbers[0] + int(rand, 1, 2));
    numbers.push(numbers[1] + int(rand, 1, 2));
    // Exact masses sit a little below the mass number, more so for heavier atoms (Mg-24 23.985, Cl-35 34.969,
    // Cu-63 62.930). Always 3 decimal places.
    const masses = numbers.map(n => round(n - (0.012 + (n - 24) * 0.0009 + int(rand, 0, 8) / 1000), 3));
    // Natural abundances in hundredths of a percent: one isotope has 50% to 80%, each of the others at least 7%.
    const major = int(rand, 0, 2);
    const majorShare = int(rand, 5000, 8000);
    const rest = 10000 - majorShare;
    const first = int(rand, 700, rest - 700);
    const shares = [];
    let minorsLeft = [first, rest - first];
    for (let i = 0; i < 3; i++) shares.push(i === major ? majorShare : minorsLeft.shift());
    return numbers.map((n, i) => Object.freeze({massNumber: n, mass: masses[i], natural: shares[i]}));
  }

  // The whole sample for a seed.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const element = ELEMENTS[int(rand, 0, ELEMENTS.length - 1)];
    let size;
    do { size = int(rand, MIN_ATOMS, MAX_ATOMS); } while (size === 100);
    // A sample is kept when every isotope appears at least MIN_COUNT times, its most abundant isotope is the natural
    // one, and its own average sits closest to that isotope. Rarely no draw passes; then new isotopes are drawn.
    let isotopes, atoms, counts;
    for (let round = 0; ; round++) {
      if (round > 50) throw new Error("No valid sample for seed " + seed);
      isotopes = Object.freeze(makeIsotopes(rand));
      const hundredths = isotopes.map(iso => iso.natural), major = biggest(hundredths);
      let found = false;
      for (let tries = 0; tries < 100 && !found; tries++) {
        atoms = [];
        for (let k = 0; k < size; k++) atoms.push(draw(rand, hundredths));
        counts = countOf(atoms, 3);
        found = counts.every(c => c >= MIN_COUNT) && biggest(counts) === major && counts.filter(c => c === counts[major]).length === 1 &&
          closest(isotopes, averageFromCounts(isotopes, counts)) === major;
      }
      if (found) break;
    }
    const sampleAverage = averageFromCounts(isotopes, counts);
    const naturalAverage = averageFromAbundance(isotopes);
    return Object.freeze({
      seed, element, isotopes, size,
      atoms: Object.freeze(atoms.slice()),
      counts: Object.freeze(counts.slice()),
      percents: Object.freeze(counts.map(c => c / size * 100)),
      sampleAverage,
      naturalAverage,
      periodicValue: round(naturalAverage, 2),
      major: counts.indexOf(Math.max.apply(null, counts))
    });
  }

  // A bigger sample drawn by the "lab robot" in step 5: the same element, n atoms, its own fixed stream of draws.
  function bigSample(sample, n) {
    const rand = random((sample.seed ^ Math.imul(n, 0x9E3779B1)) >>> 0);
    const hundredths = sample.isotopes.map(iso => iso.natural);
    const counts = [0, 0, 0];
    for (let k = 0; k < n; k++) counts[draw(rand, hundredths)] += 1;
    return {size: n, counts, percents: counts.map(c => c / n * 100), average: averageFromCounts(sample.isotopes, counts)};
  }

  // ---- Reading typed numbers ----
  // Accepts "35.58", " 35.58 % ", "+35.58" and a decimal comma ("35,58"). Returns {value, decimals} or null.
  function parse(text) {
    if (text === null || text === undefined) return null;
    let s = String(text).trim().replace(/\s+/g, "").replace(/%$/, "").replace(/amu$/i, "");
    if (/^[+]/.test(s)) s = s.slice(1);
    if (/^\d*,\d+$/.test(s)) s = s.replace(",", ".");
    if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    const value = Number(s);
    if (!Number.isFinite(value)) return null;
    const dot = s.indexOf(".");
    return {value, decimals: dot < 0 ? 0 : s.length - dot - 1};
  }
  const near = (a, b, tol) => Math.abs(a - b) <= tol + 1e-12;

  // ---- Checks. Each returns {ok, key, ...}; key names the feedback message in data.js. ----

  // Step 2: counts. typed: three counts and a total (numbers or null). bins: the counts in the student's bins.
  // wrongBins: how many atoms sit in the wrong bin.
  function judgeCounts(sample, typed, bins, wrongBins) {
    const rows = sample.counts.map((truth, i) => {
      const v = typed.counts[i];
      if (v === null || v === undefined || !Number.isInteger(v)) return {ok: false, key: "count-empty"};
      if (v === truth) return {ok: true, key: "count-ok"};
      if (v === bins[i] && wrongBins > 0) return {ok: false, key: "count-bins-wrong"};
      return {ok: false, key: Math.abs(v - bins[i]) <= 3 ? "count-recount-close" : "count-recount"};
    });
    let total;
    const t = typed.total, sum = typed.counts.every(Number.isInteger) ? typed.counts.reduce((a, b) => a + b, 0) : null;
    if (t === null || t === undefined || !Number.isInteger(t)) total = {ok: false, key: "total-empty"};
    else if (t === sample.size) total = {ok: true, key: "total-ok"};
    else if (sum !== null && t !== sum) total = {ok: false, key: "total-add"};
    else total = {ok: false, key: "total-wrong"};
    return {ok: rows.every(r => r.ok) && total.ok, rows, total};
  }

  // Step 3: percent abundance of isotope i, typed as text.
  function judgePercent(sample, i, text) {
    const p = parse(text);
    if (!p) return {ok: false, key: "percent-empty"};
    const v = p.value, c = sample.counts[i], n = sample.size, exact = c / n * 100;
    if (near(v, exact, TOL.percent)) return {ok: true, key: "percent-ok", value: v};
    if (near(v, Math.floor(exact * 100) / 100, 1e-9) && !near(v, round(exact, 2), 1e-9)) return {ok: false, key: "percent-truncated"};
    if (near(v, exact, 0.051)) return {ok: false, key: "percent-round"};
    if (n !== 100 && near(v, c, 0.005)) return {ok: false, key: "percent-count"};
    if (near(v, exact, 0.51)) return {ok: false, key: "percent-close"};
    if (near(v, exact / 100, 0.00051)) return {ok: false, key: "percent-decimal"};
    if (near(v, n / c, 0.051) || near(v, n / c * 100, 0.51)) return {ok: false, key: "percent-flipped"};
    for (let j = 0; j < 3; j++) if (j !== i && near(v, sample.counts[j] / n * 100, TOL.percent)) return {ok: false, key: "percent-row"};
    return {ok: false, key: "percent-wrong"};
  }
  // The typed percents, once each is right, add up to 100% (or 99.99% or 100.01% from rounding).
  function percentSum(values) { return round(values.reduce((a, b) => a + b, 0), 2); }

  // Step 4a: decimal abundance from the student's own (correct) percent.
  function judgeDecimal(percent, text) {
    const p = parse(text);
    if (!p) return {ok: false, key: "decimal-empty"};
    const v = p.value, exact = percent / 100;
    if (near(v, exact, TOL.decimal)) return {ok: true, key: "decimal-ok", value: v};
    if (near(v, percent, 0.0051)) return {ok: false, key: "decimal-percent"};
    if (near(v, percent / 1000, 0.0000051) || near(v, percent / 10, 0.00051)) return {ok: false, key: "decimal-places"};
    if (near(v, exact, 0.0051)) return {ok: false, key: "decimal-round"};
    return {ok: false, key: "decimal-wrong"};
  }

  // Step 4b: mass times decimal abundance, from the student's own (correct) decimal.
  function judgeProduct(iso, decimal, percent, count, text) {
    const p = parse(text);
    if (!p) return {ok: false, key: "product-empty"};
    const v = p.value, exact = iso.mass * decimal;
    if (near(v, exact, TOL.product)) return {ok: true, key: "product-ok", value: v};
    if (near(v, iso.mass * percent, 0.51)) return {ok: false, key: "product-percent"};
    if (near(v, iso.massNumber * decimal, TOL.product)) return {ok: false, key: "product-mass-number"};
    if (near(v, iso.mass * count, 0.051)) return {ok: false, key: "product-count"};
    if (near(v, exact, 0.06)) return {ok: false, key: "product-round"};
    return {ok: false, key: "product-wrong"};
  }

  // Step 4c: the sum of the student's own (correct) products, with significant figures.
  // The answer keeps 2 decimal places: the largest product is at least 10, so it keeps 2 decimal places (4 significant
  // figures), and a sum keeps as many decimal places as the term with the fewest.
  function judgeSum(isotopes, products, text) {
    const p = parse(text);
    if (!p) return {ok: false, key: "sum-empty"};
    const v = p.value, exact = products.reduce((a, b) => a + b, 0);
    const masses = isotopes.map(iso => iso.mass);
    if (near(v, exact, TOL.sum)) {
      if (p.decimals < 2) return {ok: false, key: "sum-few-places"};
      if (p.decimals > 2) return {ok: true, key: "sum-many-places", value: v, rounded: round(v, 2)};
      return {ok: true, key: "sum-ok", value: v};
    }
    // Right, but rounded to fewer than 2 decimal places (65.5 for 65.53).
    if (p.decimals < 2 && near(v, exact, 0.5 * Math.pow(10, -p.decimals))) return {ok: false, key: "sum-few-places"};
    if (near(v, exact, 0.051)) return {ok: false, key: "sum-round"};
    if (near(v, masses.reduce((a, b) => a + b, 0) / 3, 0.011)) return {ok: false, key: "sum-simple"};
    if (near(v, exact * 100, 1.1)) return {ok: false, key: "sum-percent"};
    if (v < Math.min.apply(null, masses) || v > Math.max.apply(null, masses)) return {ok: false, key: "sum-range"};
    return {ok: false, key: "sum-add"};
  }

  // Step 5: the student's answer against the true value for this sample (the exact weighted average of the atoms).
  function judgeFinal(sample, answer) {
    const diff = answer - sample.sampleAverage;
    return {ok: Math.abs(diff) <= TOL.final, diff, truth: sample.sampleAverage};
  }

  const api = Object.freeze({ELEMENTS, MIN_ATOMS, MAX_ATOMS, MIN_COUNT, HAND_SORTS, BIG_SAMPLES, TOL,
    normalizeSeed, random, round, generate, bigSample, averageFromCounts, averageFromAbundance, countOf, parse,
    judgeCounts, judgePercent, percentSum, judgeDecimal, judgeProduct, judgeSum, judgeFinal, closest});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="isotope-lab"]');
  if (root) root.addEventListener("isotope-model", event => event.detail.receive(api));
}());
