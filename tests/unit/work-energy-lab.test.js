"use strict";
// Work and Energy Lab: the launch (½kx² = ½mv²), the hill (h = H − μd, ΔE_th = mg(H − h) = f·d), the lift (P = mgv),
// the bar chart squares, the worked answers and their common mistakes, the run generator, and the page's text and
// wiring. Expected values are worked out here with g, the masses and the distances written out, not with the model's
// own launch(), hill() or lift().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../work-energy-lab/model.js");
const data = require("../../work-energy-lab/data.js");
const lc = require("../../work-energy-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const G = 9.8;
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const r3 = x => Number(x.toPrecision(3));

test("work-energy: the launch follows ½kx² = ½mv² within the speed gate's 1%, and the slope of v² against x² gives k", () => {
  assert.equal(m.G, G);
  assert.deepEqual([m.CARTS, m.PUSHES, m.V_NOISE], [[250, 500, 750], [2, 4, 6, 8, 10], 0.01]);
  for (const seed of SEEDS.slice(0, 500)) {
    const run = m.generate(seed);
    Object.values(run.speed).forEach(e => assert.ok(Math.abs(e - 1) <= 0.01));
    for (const mg of m.CARTS) {
      for (const x of m.PUSHES) {
        const s = m.launch(run, mg, x), ideal = (x / 100) * Math.sqrt(run.k / (mg / 1000));
        // The reading error (at most 1%) and then rounding to 3 significant figures.
        assert.ok(Math.abs(s.v / ideal - 1) <= 0.0101 + 0.005 / s.v, seed + " " + mg + " " + x);
        assert.equal(s.v, r3(s.v));
      }
      // Twice the push, twice the speed (within the reading error).
      assert.ok(Math.abs(m.launch(run, mg, 8).v / m.launch(run, mg, 4).v - 2) < 0.05);
    }
    // The page asks the steps for the 500 g, 8 cm launch only: its four choices always differ.
    const st = m.launchSteps(m.launch(run, 500, 8));
    for (const k of ["K", "k"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
    // The best-fit slope of v² against x² for the 500 g cart, from all five pushes, gives k within 3%.
    const f = m.fit(m.PUSHES.map(x => { const s = m.launch(run, 500, x); return [s.x2, s.v2]; }));
    assert.ok(Math.abs(m.slopeSpring(f.slope, 500).value / run.k - 1) < 0.03 && f.r2 > 0.998, String(seed));
  }
  const f = m.fit([[0, 1], [1, 3], [2, 5]]);
  assert.ok(Math.abs(f.slope - 2) < 1e-12 && Math.abs(f.intercept - 1) < 1e-12 && f.r2 === 1);
});

test("work-energy: the hill follows h = H − μd within the marker's 0.2 cm, and the slope of h against d gives μ", () => {
  assert.deepEqual([m.BLOCK, m.HILLS, m.STRIPS, m.MUS, m.H_NOISE], [500, [20, 30, 40, 50], [0, 10, 20, 30, 40], [0.15, 0.2, 0.25, 0.3, 0.35], 0.2]);
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed);
    for (const H of m.HILLS) {
      for (const d of m.STRIPS) {
        const s = m.hill(run, H, d), ideal = H - run.mu * d;
        assert.ok(Math.abs(s.h - ideal) <= 0.2501 && s.h <= H && s.h > 0, seed + " " + H + " " + d);
        assert.equal(s.h, Math.round(s.h * 10) / 10);
        // ΔE_th = mg(H − h) and f = ΔE_th ÷ d, from the reading.
        assert.equal(s.Eth, r3(0.5 * G * (H - s.h) / 100));
        if (d) assert.equal(s.f, r3(s.Eth / (d / 100)));
      }
    }
    // The page asks the steps for the 40 cm, 30 cm slide only: its four choices always differ.
    const st = m.hillSteps(m.hill(run, 40, 30));
    for (const k of ["Eth", "f", "W"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
    // The best-fit slope of h against d at H = 40 cm, from four strips, gives μ within 0.02.
    const f = m.fit([0, 10, 20, 30].map(d => [d, m.hill(run, 40, d).h]));
    assert.ok(Math.abs(m.slopeFriction(f.slope).value - run.mu) <= 0.02, String(seed));
  }
  // Chart C's squares: one square per 5 cm, and either whole number is accepted when h ÷ 5 is not near one.
  assert.deepEqual(m.hillSquares(30.9), {exact: 30.9 / 5, ug: [6, 7]});
  assert.deepEqual(m.hillSquares(30.4).ug, [6]);
  assert.deepEqual(m.hillSquares(29.6).ug, [6]);
});

test("work-energy: the lift follows v = P ÷ mg within the timer's 0.5%, and the slope of v against 1/m gives P", () => {
  assert.deepEqual([m.LOADS, m.GATES, m.T_NOISE], [[200, 400, 600, 800, 1000], 0.8, 0.005]);
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed);
    for (const mg of m.LOADS) {
      const s = m.lift(run, mg), v = run.P / (mg / 1000 * G);
      assert.ok(Math.abs(s.t / (0.8 / v) - 1) <= 0.005 + 0.005 / s.t, seed + " " + mg);
      assert.equal(s.v, r3(0.8 / s.t));
      assert.ok(Math.abs(mg / 1000 * G * s.v / run.P - 1) < 0.01);
    }
    const st = m.liftSteps(m.lift(run, 400));
    for (const k of ["v", "P"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
    const f = m.fit([200, 400, 600].map(mg => { const s = m.lift(run, mg); return [s.inv, s.v]; }));
    assert.ok(Math.abs(m.slopePower(f.slope).value / run.P - 1) < 0.02, String(seed));
  }
});

test("work-energy: over 4,000 seeds every run is a fair one", () => {
  const ks = new Map(), mus = new Map(), ps = new Map();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.SPRINGS.includes(r.k) && m.MUS.includes(r.mu) && m.POWERS.includes(r.P));
    assert.ok(m.CHECK_M.includes(r.cm) && r.cm !== 500 && m.CHECK_X.includes(r.cx) && r.cx !== 8);
    assert.ok(m.CHECK_H.includes(r.cH) && r.cH !== 40 && m.CHECK_D.includes(r.cd) && r.cd !== 30 && m.CHECK_L.includes(r.cl) && r.cl !== 400);
    ks.set(r.k, (ks.get(r.k) || 0) + 1); mus.set(r.mu, (mus.get(r.mu) || 0) + 1); ps.set(r.P, (ps.get(r.P) || 0) + 1);
  }
  for (const k of m.SPRINGS) assert.ok(ks.get(k) > 450 && ks.get(k) < 700, k + ": " + ks.get(k));
  for (const mu of m.MUS) assert.ok(mus.get(mu) > 650 && mus.get(mu) < 950, mu + ": " + mus.get(mu));
  for (const P of m.POWERS) assert.ok(ps.get(P) > 450 && ps.get(P) < 700, P + ": " + ps.get(P));
});

test("work-energy: the worksheet run (seed 1234) matches the answer key", () => {
  const r = m.generate(1234);
  assert.deepEqual([r.k, r.mu, r.P], [150, 0.3, 6]);
  const L = m.launch(r, 500, 8);
  assert.equal(L.v, 1.38);
  assert.deepEqual(m.launchSteps(L), {K: {right: "0.476 J", nohalf: "0.952 J", nosq: "0.345 J", grams: "476 J"},
    k: {right: "149 N/m", nohalf: "74.4 N/m", nosq: "11.9 N/m", cm: "0.0149 N/m"}});
  assert.equal(r3(0.5 * 0.5 * 1.38 * 1.38), 0.476);
  assert.equal(r3(2 * 0.476 / (0.08 * 0.08)), 149);
  const H = m.hill(r, 40, 30);
  assert.equal(H.h, 30.9);
  assert.deepEqual(m.hillSteps(H), {Eth: {right: "0.446 J", all: "1.96 J", final: "1.51 J", cm: "44.6 J"},
    f: {right: "1.49 N", times: "0.134 J·m", cm: "0.0149 N", weight: "4.90 N"}, W: {right: "−0.446 J", pos: "0.446 J", zero: "0 J", all: "−1.96 J"}});
  assert.equal(r3(0.5 * G * 0.091), 0.446);
  const T = m.lift(r, 400);
  assert.deepEqual([T.t, T.v], [0.524, 1.53]);
  assert.deepEqual(m.liftSteps(T).P, {right: "6.00 W", nog: "0.612 kg·m/s", work: "3.14 J", inv: "2.56 N·s/m"});
  const fl = m.fit(m.PUSHES.map(x => { const s = m.launch(r, 500, x); return [s.x2, s.v2]; }));
  assert.equal(m.slopeSpring(fl.slope, 500).right, "153 N/m");
  const fh = m.fit(m.STRIPS.map(d => [d, m.hill(r, 40, d).h]));
  assert.equal(m.slopeFriction(fh.slope).right, "0.30");
  const ft = m.fit(m.LOADS.map(mg => { const s = m.lift(r, mg); return [s.inv, s.v]; }));
  assert.equal(m.slopePower(ft.slope).right, "5.97 W");
  const notes = teacherKey("work-energy-lab");
  for (const line of ["The spring is k = 150 N/m, the sandpaper's μ = 0.30 and Motor X is 6.0 W.", "| 500 g | 8 cm | 1.38 | 0.0064 | 1.90 |",
    "| K = ½mv² | 0.476 J | 0.952 J (no ½), 0.345 J (v not squared), 476 J (grams) |", "so k = m × slope = 153 N/m",
    "| 40 cm | 40.0 cm | 37.2 cm | 33.9 cm | 30.9 cm | 28.1 cm |", "| ΔE_th = mg(H − h) | 0.446 J | 1.96 J (mgH), 1.51 J (mgh), 44.6 J (centimeters) |",
    "| 0.400 kg | 2.50 | 0.524 | 1.53 |", "| P = mgv | 6.00 W |", "so P = g × slope = 5.97 W", "| 6 or 7 | 0 | 2 or 1 (8 − U_g,f) |"]) assert.ok(keyHas(notes, line), line);
  for (const seed of [4, 42, 2026]) {
    const g = m.generate(seed);
    const line = "| " + seed + " | " + g.k + " N/m | " + m.fix(g.mu, 2) + " | " + m.fix(g.P, 2) + " W |";
    assert.ok(keyHas(notes, line), line);
  }
});

test("work-energy: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("work-energy-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("work-energy: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("work-energy-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("work-energy-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s.replace(/&#39;/g, "'"))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    // The thermal energy symbol is ΔE_tér in Spanish, as on the Spanish lesson 3.4.
    assert.doesNotMatch(sp, /E_th\b/, sp);
    if (/ΔE_th\b/.test(en)) assert.match(sp, /ΔE_tér/, en);
  }
});

test("work-energy: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["energía cinética", "energía potencial gravitacional", "energía potencial elástica", "constante del resorte", "ley de hooke",
    "trabajo externo", "energía térmica", "energía mecánica", "fricción cinética", "coeficiente de fricción cinética", "potencia", "sistema",
    "gráficas de barras de energía", "carrito", "lanzador de resorte", "tira de lija", "bloque", "marcador", "altura de salida", "fin de carrera",
    "torre", "fotocompuerta", "sensor de rapidez", "cronómetro", "carga", "cámara lenta", "pendiente", "línea de mejor ajuste", "banco de palabras",
    "afirmación", "evidencia", "razonamiento", "cuadros"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /muelle|papel de lija|fotopuerta|calor generado|energía calorífica|interruptor de parada|interruptor de paro|constante elástica/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Work and Energy Lab \(work-energy-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de trabajo y energía", "lanzador de resorte", "tira de lija", "bloque", "marcador", "altura de salida", "interruptor de fin de carrera", "cuadro"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("work-energy: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("work-energy-lab/" + f), /[—–]/, f);
  }
  assert.doesNotMatch(read("work-energy-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("work-energy-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("work-energy-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("work-energy-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("work-energy-lab/README.md"), /## Build gate/);
  assert.match(read("work-energy-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-we-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/work-energy-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/physics-1/unit-3-work-energy-and-power/3-4-conservation-of-energy/";
  assert.ok(html.includes(lesson));
  const lab = read("work-energy-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("work-energy-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="work-energy-lab\/">Work and Energy Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "work-energy-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("work-energy-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("work-energy-lab").prefix, "WELC");
});
