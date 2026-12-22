"use strict";
// Water Potential and Transpiration Lab: ΨS = −iCRT, the four dialysis bags, the onion cells and their 50% point, the
// potometer, the leaf peels, the worked answers and their common mistakes, the run generator, and the page's text and
// wiring. Expected values are worked out here with the formulas written out, not with the model's helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../water-potential-lab/model.js");
const data = require("../../water-potential-lab/data.js");
const lc = require("../../water-potential-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 3000}, (_, i) => i * 7919 + 13);
const num = s => Number(String(s).replace("−", "-").replace("+", ""));
const psi = (i, c, tC) => -i * c * 0.0831 * (tC + 273);

test("water-potential: ΨS = −iCRT in bars, and each set of choices has four different values", () => {
  assert.deepEqual([m.R, m.KELVIN, m.TEMPS, m.SOLUTES], [0.0831, 273, [20, 22, 25], {water: 0, sucrose: 1, nacl: 2}]);
  // Worked by hand: 0.20 M NaCl at 22 °C is −(2)(0.20)(0.0831)(295) = −9.8058 bars.
  assert.ok(Math.abs(m.psiS(2, 0.2, 22) - -9.8058) < 1e-9);
  assert.deepEqual(m.psiChoices(2, 0.2, 22), {right: "−9.8", celsius: "−0.7", positive: "9.8", ion: "−4.9"});
  assert.deepEqual(m.psiChoices(1, 0.3, 25), {right: "−7.4", celsius: "−0.6", positive: "7.4", ion: "−14.9"});
  assert.equal(m.f1(-0.04), "0.0", "no −0.0");
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed), b = m.bagSteps(run), c = m.cellSteps(run);
    for (const st of [b.outA, b.inD, b.outD, c.psi, c.turgor, c.slide25, c.c50]) assert.equal(new Set(Object.values(st)).size, 4, seed + " " + JSON.stringify(st));
  }
});

test("water-potential: A loses water, B gains, C hardly changes, and D gains although its beaker has the higher molarity", () => {
  assert.deepEqual([m.BASES, m.BAGS, m.K_BAG, m.BAG_NOISE, m.SOAK_MIN], [[0.10, 0.12, 0.14, 0.16, 0.18, 0.20], ["A", "B", "C", "D"], 0.12, 0.02, 30]);
  for (const seed of SEEDS.slice(0, 1500)) {
    const run = m.generate(seed), c = run.base, T = run.temp;
    const bags = Object.fromEntries(m.BAGS.map(n => [n, m.bag(run, n)]));
    const sides = {A: [0, 3 * c], B: [psi(1, 2 * c, T), 0], C: [psi(2, c, T), psi(1, 2 * c, T)], D: [psi(2, c, T), psi(1, 1.5 * c, T)]};
    sides.A[1] = psi(1, 3 * c, T);
    for (const n of m.BAGS) {
      const b = bags[n];
      assert.ok(Math.abs(b.inside.psi - sides[n][0]) < 1e-9 && Math.abs(b.outside.psi - sides[n][1]) < 1e-9, seed + " " + n);
      assert.ok(b.m0 >= 15 && b.m0 <= 20 && Math.abs(b.m0 * 10 - Math.round(b.m0 * 10)) < 1e-9, seed + " " + n + " start mass");
      // 0.12 g per bar of difference, plus at most 0.02 g of scatter (and rounding to 0.01 g).
      assert.ok(Math.abs(b.dm - 0.12 * (sides[n][1] - sides[n][0])) <= 0.0251, seed + " " + n + " " + b.dm);
      assert.ok(Math.abs(b.m1 - b.m0 - b.dm) < 1e-9);
    }
    assert.ok(bags.A.dm < 0 && bags.B.dm > 0 && Math.abs(bags.C.dm) <= 0.02 && bags.D.dm > 0, String(seed));
    const D = m.bagContents(run, "D");
    assert.ok(D.outside.c > D.inside.c && D.inside.psi < D.outside.psi, "Bag D: higher molarity outside, lower Ψ inside");
  }
});

test("water-potential: the cells plasmolyze when their sap is weaker than the slide, and the 50% point is interpolated", () => {
  assert.deepEqual([m.SLIDES, m.CELL_N, m.CELL_SD, m.SAP], [[0, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30], 50, 0.03, [0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17]]);
  for (const seed of SEEDS.slice(0, 1500)) {
    const run = m.generate(seed), s = m.cells(run);
    assert.ok(s, seed + " found a clean set of slides");
    const counts = s.slides.map(x => x.count);
    assert.equal(counts[0], 0);
    assert.ok(counts.every((n, k) => k === 0 || n >= counts[k - 1]), seed + " never falls");
    assert.ok(!counts.includes(25) && counts[6] > 25, seed + " " + counts);
    for (const x of s.slides) {
      assert.equal(x.sap.length, 50);
      assert.equal(x.count, x.sap.filter(v => v < x.c).length);
    }
    const k = counts.findIndex(n => n > 25), lo = s.slides[k - 1], hi = s.slides[k];
    const c50 = lo.c + (50 - lo.count * 2) / (hi.count * 2 - lo.count * 2) * (hi.c - lo.c);
    assert.ok(Math.abs(c50 - s.c50) < 1e-9 && Math.abs(c50 - run.sap) <= 0.015, seed + " " + c50);
    const st = m.cellSteps(run), p = num(st.psi.right);
    assert.equal(st.turgor.right, (p < 0 ? "+" : "") + (-p).toFixed(1), seed + " ΨP = −ΨS");
  }
});

test("water-potential: the potometer rises to the 30-minute value and the conditions rank as they should", () => {
  assert.deepEqual([m.CONDITIONS, m.TIMES.length, m.PIPETTE, m.SQUARES], [["room", "fan", "lamp", "humid", "jellyLow", "jellyUp"], 11, 1, [80, 110]]);
  assert.deepEqual(m.FACTORS, {fan: [1.8, 2.4], lamp: [1.4, 1.7], humid: [0.30, 0.45], jellyLow: [0.15, 0.25], jellyUp: [0.85, 0.95]});
  for (const seed of SEEDS) {
    const run = m.generate(seed), v = {}, rate = {};
    for (const k of m.CONDITIONS) {
      const s = m.transpiration(run, k), factor = k === "room" ? 1 : run.factors[k];
      assert.equal(s.readings[0], 0); assert.equal(s.readings[10], s.v30);
      assert.ok(s.readings.every((x, i) => i === 0 || x >= s.readings[i - 1]), seed + " " + k + " never falls");
      assert.ok(s.v30 < m.PIPETTE, seed + " " + k + " stays on the pipette");
      // Read to 0.01 mL: within half a step of rate × area × 30 min.
      assert.ok(Math.abs(s.v30 - run.baseRate * factor * run.squares / 10000 * 30) <= 0.005 + 1e-9, seed + " " + k);
      assert.ok(Math.abs(s.perArea - s.v30 / 30 / (run.squares / 10000)) < 1e-12);
      v[k] = s.v30; rate[k] = s.perArea;
    }
    assert.ok(v.fan > v.lamp && v.lamp > v.room && v.room > v.jellyUp && v.jellyUp > v.humid && v.humid > v.jellyLow, seed + " " + JSON.stringify(v));
    const st = m.transSteps(m.transpiration(run, "room"));
    assert.equal(new Set(Object.values(st)).size, 4, String(seed));
  }
});

test("water-potential: each peel's count is the density × 0.16 mm², and the stomata do not overlap", () => {
  assert.deepEqual([m.FOV, m.FOV_D, m.LOWER, m.UPPER], [0.16, 0.45, [180, 280], [20, 50]]);
  for (const seed of SEEDS.slice(0, 1500)) {
    const run = m.generate(seed);
    const lo = m.peel(run, "lower"), up = m.peel(run, "upper");
    for (const [s, d] of [[lo, run.lower], [up, run.upper]]) {
      assert.equal(s.count, Math.round(d * 0.16), seed + " " + s.surface);
      assert.equal(s.spots.length, s.count);
      for (const [x, y] of s.spots) assert.ok(x * x + y * y <= 0.81 + 1e-9);
      for (let i = 0; i < s.spots.length; i++) for (let j = 0; j < i; j++) {
        const [a, b] = s.spots[i], [c, e] = s.spots[j];
        assert.ok((a - c) * (a - c) + (b - e) * (b - e) > 0.022);
      }
      assert.equal(new Set(Object.values(m.peelSteps(s))).size, 4, seed + " " + s.surface);
    }
    assert.ok(lo.density > 3 * up.density);
    assert.equal(new Set(Object.values(m.ratioSteps(lo, up))).size, 4, String(seed));
  }
});

test("water-potential: the worksheet run (seed 1234) matches the answer key", () => {
  const r = m.generate(1234);
  assert.deepEqual([r.temp, r.base, r.sap, r.baseRate, r.squares, r.lower, r.upper], [20, 0.18, 0.17, 1.2, 83, 230, 30]);
  assert.deepEqual(m.BAGS.map(n => { const b = m.bag(r, n); return [b.m0, b.m1]; }), [[17, 15.41], [16.4, 17.44], [18.5, 18.5], [18.4, 18.67]]);
  // Bag A's beaker: −(1)(0.54)(0.0831)(293) = −13.148; inside Bag D: −(2)(0.18)(0.0831)(293) = −8.766.
  assert.equal(psi(1, 0.54, 20).toFixed(1), "-13.1"); assert.equal(psi(2, 0.18, 20).toFixed(1), "-8.8");
  assert.deepEqual(m.bagSteps(r).outA, {right: "−13.1", celsius: "−0.9", positive: "13.1", ion: "−26.3"});
  assert.deepEqual(m.bagSteps(r).inD, {right: "−8.8", celsius: "−0.6", positive: "8.8", ion: "−4.4"});
  const c = m.cells(r);
  assert.deepEqual(c.slides.map(x => x.count), [0, 0, 0, 12, 45, 49, 50]);
  assert.equal((0.15 + (50 - 24) / (90 - 24) * 0.05).toFixed(3), "0.170");
  assert.deepEqual(m.cellSteps(r).c50, {right: "0.170", lower: "0.150", upper: "0.200", half: "0.085"});
  assert.equal(psi(2, 0.17, 20).toFixed(1), "-8.3");
  assert.deepEqual(m.cellSteps(r).turgor, {right: "+8.3", zero: "0.0", neg: "−8.3", double: "+16.6"});
  const v = m.CONDITIONS.map(k => m.transpiration(r, k).v30);
  assert.deepEqual(v, [0.3, 0.54, 0.42, 0.09, 0.07, 0.27]);
  assert.equal((0.3 / 30 / 0.0083).toFixed(2), "1.20");
  assert.deepEqual(m.transSteps(m.transpiration(r, "room")), {right: "1.20", notime: "36.1", noarea: "0.010", hours: "72.3"});
  const lo = m.peel(r, "lower"), up = m.peel(r, "upper");
  assert.deepEqual([lo.count, up.count], [37, 5]);
  assert.deepEqual(m.peelSteps(lo), {right: "231", times: "5.92", diam: "82", raw: "37"});
  assert.deepEqual(m.peelSteps(up), {right: "31", times: "0.80", diam: "11", raw: "5"});
  const notes = teacherKey("water-potential-lab");
  for (const line of ["| A | distilled water | 0.0 | 0.54 M sucrose | −13.1 | 17.0 | 15.41 | −1.59 | −9.4 | out |",
    "| D | 0.18 M NaCl | −8.8 | 0.27 M sucrose | −6.6 | 18.4 | 18.67 | +0.27 | +1.5 | in |",
    "| Plasmolyzed (of 50) | 0 | 0 | 0 | 12 | 45 | 49 | 50 |", "| Fan | 0.54 | 2.17 |",
    "| Rate in room air = 0.30 mL ÷ 30 min ÷ 0.0083 m² | 1.20 mL/(min·m²) | 36.1 (no ÷ time), 0.010 (no ÷ area), 72.3 (hours) |",
    "| Lower surface | 37 | 231 |", "| Upper surface | 5 | 31 |"]) assert.ok(keyHas(notes, line), line);
  for (const seed of [4, 42, 2026]) {
    const x = m.generate(seed);
    const line = "| " + seed + " | " + x.temp + " | " + x.base.toFixed(2) + " | " + m.f3(m.cells(x).c50) + " | " + m.cellSteps(x).psi.right + " |";
    assert.ok(keyHas(notes, line), line);
  }
});

test("water-potential: over 3,000 seeds every run is a fair one", () => {
  const temps = new Map(), bases = new Map();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.TEMPS.includes(r.temp) && m.BASES.includes(r.base) && m.SAP.includes(r.sap) && m.BASE_RATES.includes(r.baseRate));
    assert.ok(r.squares >= 80 && r.squares <= 110 && r.lower >= 180 && r.lower <= 280 && r.upper >= 20 && r.upper <= 50);
    for (const [k, [lo, hi]] of Object.entries(m.FACTORS)) assert.ok(r.factors[k] >= lo - 1e-9 && r.factors[k] <= hi + 1e-9, k);
    temps.set(r.temp, (temps.get(r.temp) || 0) + 1); bases.set(r.base, (bases.get(r.base) || 0) + 1);
  }
  for (const t of m.TEMPS) assert.ok(temps.get(t) > 850 && temps.get(t) < 1150, t + ": " + temps.get(t));
  for (const b of m.BASES) assert.ok(bases.get(b) > 400 && bases.get(b) < 600, b + ": " + bases.get(b));
});

test("water-potential: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("water-potential-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("water-potential: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("water-potential-lab/lab.js");
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const page = read("water-potential-lab/index.html");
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

test("water-potential: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["potencial hídrico", "potencial osmótico", "potencial de presión", "bares", "turgente", "plasmolizadas",
    "transpiración", "estomas", "xilema", "vaso de precipitados", "portaobjetos", "campo visual", "tubo de diálisis", "potómetro",
    "vaselina", "esmalte de uñas", "impresión", "densidad estomática", "cebolla morada", "células guardianas", "envés", "haz",
    "área foliar", "savia celular", "unidad fórmula", "banco de palabras", "afirmación", "evidencia", "razonamiento"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /campo de visión|células oclusivas|células guarda\b|cebolla roja|petrolato|osmolaridad|estomata\b/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Water Potential and Transpiration Lab \(water-potential-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de potencial hídrico y transpiración", "tubo de diálisis", "potómetro", "vaselina", "esmalte de uñas transparente",
    "densidad estomática", "células guardianas", "cebolla morada", "envés (cara inferior)", "área foliar", "savia celular"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("water-potential: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("water-potential-lab/" + f), /[—–]/, f);
    assert.doesNotMatch(read("water-potential-lab/" + f), /Object\.hasOwn\(/, f);
  }
  assert.doesNotMatch(read("water-potential-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("water-potential-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("water-potential-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("water-potential-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("water-potential-lab/README.md"), /## Build gate/);
  assert.match(read("water-potential-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-wp-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/water-potential-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/college-biology/unit-2-cells/2-7-tonicity-and-osmoregulation/";
  assert.ok(html.includes(lesson));
  const lab = read("water-potential-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("water-potential-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="water-potential-lab\/">Water Potential and Transpiration Lab<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "water-potential-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("water-potential-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("water-potential-lab").prefix, "WPLC");
});
