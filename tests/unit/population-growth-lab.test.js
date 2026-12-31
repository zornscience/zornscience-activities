"use strict";
// Population Growth Lab: the duckweed pond's exponential growth, the yeast flasks' logistic growth and hemocytometer
// counts, the island herd and its hard winters, the three crowded islands, the worked answers and their common mistakes,
// the run generator, and the page's text and wiring. Expected values are worked out here with the formulas written
// out, not with the model's helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../population-growth-lab/model.js");
const data = require("../../population-growth-lab/data.js");
const lc = require("../../population-growth-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 2000}, (_, i) => i * 7919 + 13);
const distinct = list => new Set(list).size === list.length;

test("population-growth: the duckweed grows exponentially, so new fronds per day are r × N", () => {
  assert.deepEqual([m.DAYS, m.DOUBLINGS, m.BUD_NOISE, m.RATE_DAY], [12, [2, 3, 4], 0.08, 6]);
  // r from the doubling time: 2^(1/3) − 1 = 0.2599.
  assert.equal(m.rate(3).toFixed(4), "0.2599");
  assert.equal(m.rate(2).toFixed(4), "0.4142");
  for (const seed of SEEDS) {
    const p = m.generate(seed).pond, r = Math.pow(2, 1 / p.T) - 1;
    assert.equal(p.counts.length, 13);
    assert.ok(m.FRONDS[p.T].includes(p.counts[0]), seed + " starting fronds");
    for (let d = 1; d <= 12; d++) {
      const n = p.counts[d - 1], gain = p.counts[d] - n;
      assert.ok(gain >= 1 && gain >= Math.round(n * r * 0.92) && gain <= Math.round(n * r * 1.08) + 1, seed + " day " + d + " gain " + gain);
    }
    // The count doubles in about T days: day T is 1.7 to 2.3 times day 0 (a few fronds round to whole numbers).
    assert.ok(Math.abs(p.counts[p.T] / p.counts[0] - 2) <= 0.3, seed + " doubles in T days");
    // A J shape: the last day's growth is several times the first day's.
    assert.ok(p.counts[12] - p.counts[11] > 3 * (p.counts[1] - p.counts[0]), seed + " J-shaped");
  }
});

test("population-growth: the yeast follows the logistic curve, and each count reads back from the hemocytometer", () => {
  assert.deepEqual([m.HOURS, m.STEP_H, m.YEAST_K, m.YEAST_R, m.YEAST_N0, m.COUNT_NOISE], [24, 2, [100, 120, 140, 160, 180], [0.4, 0.45, 0.5, 0.55], 2, 0.04]);
  // Worked by hand: K = 100, r = 0.5, N0 = 2 at 10 hours: 100 ÷ (1 + 49 e^−5) = 75.18.
  assert.equal(m.logistic(100, 0.5, 2, 10).toFixed(2), "75.18");
  assert.deepEqual([m.dilutionFor(15), m.dilutionFor(15.1), m.dilutionFor(150), m.dilutionFor(150.1)], [1, 10, 10, 100]);
  for (const seed of SEEDS) {
    const y = m.generate(seed).yeast;
    assert.equal(y.K.high, 2 * y.K.low);
    for (const s of ["low", "high"]) {
      assert.equal(y.samples[s].length, 13);
      for (const x of y.samples[s]) {
        const exact = y.K[s] / (1 + (y.K[s] - 2) / 2 * Math.exp(-y.r * x.h));
        assert.ok(Math.abs(x.n - exact) <= exact * 0.04 + 2.5 * x.dil / 20 * 2, seed + " " + s + " " + x.h);
        assert.ok(Math.abs(x.n - x.cells / 5 * x.dil * 0.25) < 1e-9, "millions per mL = (cells ÷ 5) × dilution × 0.25");
        assert.ok(x.cells >= 20 && x.cells <= 320, seed + " " + s + " " + x.h + " cells " + x.cells);
        assert.equal(x.squares.length, 5);
        assert.equal(x.squares.reduce((a, b) => a + b, 0), x.cells);
        assert.ok(x.squares.every(k => k >= 0));
      }
    }
    // The first hours match: the same r_max and the same start.
    assert.ok(Math.abs(y.samples.low[2].n - y.samples.high[2].n) <= y.samples.low[2].n * 0.2, seed + " hour 4 nearly matches (each count scatters up to 4%)");
  }
});

test("population-growth: the island herd levels off near K, and grows faster after a hard winter than before it", () => {
  assert.deepEqual([m.YEARS, m.DEER_K, m.DEER_R, m.DEER_N0, m.GROWTH_NOISE, m.DRIFT], [40, [300, 350, 400, 450, 500], [0.35, 0.4, 0.45], 12, 0.15, 0.03]);
  for (const seed of SEEDS) {
    const i = m.generate(seed).island;
    assert.equal(i.herd.length, 41);
    assert.equal(i.herd[0], 12);
    assert.ok(i.winters[0] >= 23 && i.winters[0] <= 26 && i.winters[1] >= 33 && i.winters[1] <= 36, seed + " winters");
    i.winters.forEach((y, k) => {
      assert.ok(i.herd[y - 1] >= 0.85 * i.K, seed + " the herd had leveled off before winter " + (k + 1));
      assert.ok(i.kills[k] >= 30 && i.kills[k] <= 45);
      assert.ok(i.herd[y] < i.herd[y - 1] * 0.8, seed + " the winter knocked the herd down");
    });
    const w = m.winterSteps({island: i});
    assert.ok(w.gainAfter >= w.gainBefore + 10, seed + " faster after the winter");
    assert.ok(Math.max(...i.herd) <= i.K * 1.15, seed + " never far above K");
  }
});

test("population-growth: logistic growth by hand, with its common mistakes", () => {
  // r_max 0.4, K 400, N 80: (400 − 80) ÷ 400 = 0.8, so dN/dt = 0.4 × 80 × 0.8 = 25.6.
  assert.deepEqual(m.logisticSteps(0.4, 400, 80), {r: "0.40", K: "400", N: "80", factor: "0.80", right: "26", expo: "32", flip: "6", noN: "128"});
  // Above K the growth is negative: N 480, (400 − 480) ÷ 400 = −0.2, 0.4 × 480 × −0.2 = −38.4.
  assert.deepEqual(m.overshootSteps({island: {r: 0.4, K: 400}}), {r: "0.40", K: "400", N: "480", factor: "-0.20", right: "-38", expo: "192",
    flip: "230", noN: "-32", positive: "38", zero: "0"});
  for (const seed of SEEDS) {
    const run = m.generate(seed), d = m.deerRateSteps(run), o = m.overshootSteps(run);
    assert.ok(distinct([d.right, d.expo, d.flip, d.noN]), seed + " dN/dt choices");
    assert.ok(distinct([o.right, o.positive, o.expo, "0"]), seed + " overshoot choices");
    assert.ok(Number(o.right) < 0, seed + " shrinks above K");
    const k = m.islandSteps(run);
    assert.ok(distinct([k.right, k.half, k.twice, k.rate]), seed + " K choices");
    const c = m.capacitySteps(run);
    assert.ok(distinct([c.right, c.half, c.twice, c.rate]), seed + " yeast K choices");
    assert.ok(Math.abs(Number(c.right) - run.yeast.K.low) <= 10, seed + " the flask levels off near its K");
    const f = m.fastestSteps(run);
    assert.ok(distinct([f.right, f.start, f.end, f.later].map(x => x.a)), seed + " fastest choices");
    // The tallest point on the growth graph is in the steep middle of the S (the counts scatter, so not always astride K/2).
    assert.ok(Number(f.from) <= run.yeast.K.high * 0.75 && Number(f.to) >= run.yeast.K.high * 0.25, seed + " fastest in the middle of the S");
    const r = m.rateSteps(run);
    assert.ok(distinct([r.right, r.ratio, r.raw, r.late]), seed + " rate choices");
    const p = m.pondSteps(run, 500);
    assert.ok(distinct([p.right, p.total, p.divide, p.double]), seed + " new fronds choices");
    const h = m.hemoSteps(run);
    assert.equal(h.dil, 10);
    assert.ok(distinct([h.right, h.nofive, h.nodil, h.noquarter]), seed + " hemocytometer choices");
  }
});

test("population-growth: disease and starvation rise with crowding, the freeze and the flood do not, and the wolves do", () => {
  assert.deepEqual([m.AREA, m.ISLANDS, m.CAUSES], [10, ["A", "B", "C"], ["disease", "starve", "freeze", "flood"]]);
  for (const seed of SEEDS) {
    const run = m.generate(seed), is = run.islands;
    assert.ok(is.A.density < is.B.density && is.B.density < is.C.density);
    for (const name of ["A", "B", "C"]) {
      assert.equal(is[name].deer, is[name].density * 10);
      for (const c of m.CAUSES) assert.equal(is[name].pct[c], Math.round(100 * is[name].lost[c] / is[name].deer), seed + " percent of the deer on " + name + ": " + c);
    }
    assert.ok(m.risesWithDensity(run, "disease") && m.risesWithDensity(run, "starve"), seed + " density-dependent");
    assert.ok(!m.risesWithDensity(run, "freeze") && !m.risesWithDensity(run, "flood"), seed + " density-independent");
    // Whole deer on a small herd move a share by up to a point or so, so 3 points apart is still about the same share.
    for (const c of ["freeze", "flood"]) assert.ok(Math.abs(is.C.pct[c] - is.A.pct[c]) <= 3, seed + " " + c);
    for (const c of ["disease", "starve"]) assert.ok(is.A.pct[c] <= is.B.pct[c] && is.B.pct[c] < is.C.pct[c], seed + " " + c);
    assert.ok(is.A.wolves <= is.B.wolves && is.B.wolves < is.C.wolves && is.C.wolves - is.A.wolves >= 4, seed + " wolves");
    // The flood still kills more deer on Island C, which is why its percent is what counts.
    assert.ok(is.C.lost.flood > is.A.lost.flood, seed + " more deer lost on C");
  }
});

test("population-growth: the worksheet run (seed 1234) matches the answer key", () => {
  const run = m.generate(1234);
  assert.deepEqual(run.pond.counts, [12, 15, 19, 24, 30, 38, 48, 60, 76, 94, 117, 148, 188]);
  assert.equal(run.pond.T, 3);
  assert.deepEqual(m.rateSteps(run), {a: 48, b: 60, day: 6, gain: 12, right: "0.25", ratio: "1.25", raw: "12", late: "0.20"});
  assert.deepEqual([run.yeast.r, run.yeast.K], [0.4, {low: 180, high: 360}]);
  assert.equal(m.capacitySteps(run).right, "180");
  assert.deepEqual(m.fastestSteps(run).right, {a: 12, b: 14});
  assert.deepEqual([run.island.K, run.island.r, run.island.winters], [450, 0.35, [26, 34]]);
  assert.deepEqual(m.deerRateSteps(run), {r: "0.35", K: "450", N: "90", factor: "0.80", right: "25", expo: "31", flip: "6", noN: "126"});
  assert.deepEqual(m.winterSteps(run), {year: 26, before: 457, after: 278, gainBefore: 12, gainAfter: 36});
  assert.deepEqual(["A", "B", "C"].map(n => run.islands[n].density), [5, 14, 30]);
  assert.deepEqual(run.islands.A.lost, {disease: 2, starve: 1, freeze: 8, flood: 3});
  assert.deepEqual(run.islands.A.pct, {disease: 4, starve: 2, freeze: 16, flood: 6});
  assert.deepEqual(run.islands.B.pct, {disease: 7, starve: 3, freeze: 14, flood: 5});
  assert.deepEqual(run.islands.C.pct, {disease: 13, starve: 13, freeze: 14, flood: 6});
  const key = teacherKey("population-growth-lab");
  for (const s of ["| Part 1, step 2 | 0.25 per day", "| Part 2, step 1 | 180 million cells per mL", "| Part 3, step 1 | 450 deer",
    "| Part 3, step 2 | 25 deer per year"]) assert.ok(keyHas(key, s), s);
});

test("population-growth: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("population-growth-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
  const layout = m.frondLayout(m.generate(1234));
  assert.equal(layout.length, 188);
  assert.ok(layout.every(f => f.x * f.x + f.y * f.y < 0.86), "every frond floats on the pond");
});

test("population-growth: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("population-growth-lab/lab.js");
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const page = read("population-growth-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !has(es, s.replace(/&#39;/g, "'"))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
});

test("population-growth: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["capacidad de carga", "crecimiento exponencial", "crecimiento logístico", "en forma de s", "en forma de j", "tasa de crecimiento per cápita",
    "factores dependientes de la densidad", "independiente de la densidad", "retroalimentación negativa", "aglomerada", "helada fuerte", "inundación",
    "lenteja de agua", "fronda", "hemocitómetro", "cámara de neubauer", "dilución 1 en", "matraz", "agitador", "caldo", "levadura", "inanición", "invierno crudo",
    "venados", "manada", "lobos", "tiempo de duplicación", "banco de palabras", "afirmación", "evidencia", "razonamiento"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /lentejilla|lenteja acuática|hemacitómetro|ciervo|inanición extrema|frasco erlenmeyer|disolución 1/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Population Growth Lab \(population-growth-lab 1\.0\.2\)/);
  for (const term of ["Laboratorio de crecimiento de poblaciones", "lenteja de agua", "fronda", "hemocitómetro", "dilución 1 en 10", "matraz; agitador",
    "inanición", "invierno crudo", "helada fuerte; inundación", "tiempo de duplicación", "Aglomeración"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("population-growth: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("population-growth-lab/" + f), /[—–]/, f);
    assert.doesNotMatch(read("population-growth-lab/" + f), /Object\.hasOwn\(/, f);
  }
  assert.doesNotMatch(read("population-growth-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("population-growth-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("population-growth-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.3"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.3"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.3"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.3"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.3">/);
  assert.match(read("population-growth-lab/README.md"), /^Version: 1\.0\.3$/m);
  assert.match(read("population-growth-lab/README.md"), /## Build gate/);
  assert.match(read("population-growth-lab/TESTING.md"), /^Version: 1\.0\.3$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-pop-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/population-growth-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/college-biology/unit-8-ecology/8-4-effect-of-density-on-populations/";
  assert.ok(html.includes(lesson));
  const lab = read("population-growth-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("population-growth-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="population-growth-lab\/">Population Growth Lab<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "population-growth-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("population-growth-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("population-growth-lab").prefix, "PGLC");
});
