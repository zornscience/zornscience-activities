"use strict";
// Circular Motion and Gravity Lab: the whirl (m_h g = Mv²/r), the loop (energy to the top, N + mg = mv²/R, leaving the
// track below 2.5R), the orbit (T² = 4π²r³/GM), the worked answers and their common mistakes, the run generator, and
// the page's text and wiring. Expected values are worked out here with g, G, the masses and the distances written
// out, not with the model's own whirl(), loop() or orbit().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../circular-gravity-lab/model.js");
const data = require("../../circular-gravity-lab/data.js");
const lc = require("../../circular-gravity-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const G = 9.8, GRAV = 6.67e-11;
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const r3 = x => Number(x.toPrecision(3));
// The most that rounding to 3 significant figures can move x, as a fraction of x.
const rnd = x => 0.5 * Math.pow(10, Math.floor(Math.log10(x)) - 2) / x;

test("circular-gravity: the whirl follows m_h g = Mv²/r within the light gate's 0.5%, and the slope of m_h g against a_c gives Puck X's mass", () => {
  assert.equal(m.G, G);
  assert.deepEqual([m.PUCKS, m.HANGS, m.RADII, m.T_NOISE], [[150, 200, 250, 300, 350, 400], [50, 100, 150, 200, 250], [20, 30, 40, 50, 60], 0.005]);
  for (const seed of SEEDS.slice(0, 500)) {
    const run = m.generate(seed);
    for (const mg of m.HANGS) {
      for (const rc of m.RADII) {
        const s = m.whirl(run, mg, rc), ideal = 2 * Math.PI * Math.sqrt((run.puck / 1000) * (rc / 100) / (mg / 1000 * G));
        assert.ok(Math.abs(s.T / ideal - 1) <= 0.0051 + rnd(s.T), seed + " " + mg + " " + rc);
        assert.equal(s.T, r3(s.T));
        assert.equal(s.v, r3(2 * Math.PI * (rc / 100) / s.T));
        assert.equal(s.F, r3(mg / 1000 * G));
        // The tension is the net force: Ma_c = m_h g within the reading error.
        assert.ok(Math.abs(run.puck / 1000 * s.a / s.F - 1) < 0.025, seed + " " + mg + " " + rc);
      }
    }
    // The page asks the steps for the 100 g, 40 cm whirl only: its four choices always differ.
    const st = m.whirlSteps(m.whirl(run, 100, 40));
    for (const k of ["v", "a", "M"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
    // The best-fit slope of m_h g against a_c at 40 cm, from all five hanging masses, gives Puck X within 3%.
    const f = m.fit(m.HANGS.map(h => { const s = m.whirl(run, h, 40); return [s.a, s.F]; }));
    assert.ok(Math.abs(m.slopePuck(f.slope).value / (run.puck / 1000) - 1) < 0.03 && f.r2 > 0.998, String(seed));
    assert.equal(new Set(Object.values(m.slopePuck(f.slope)).slice(0, 4)).size, 4);
  }
  const f = m.fit([[0, 1], [1, 3], [2, 5]]);
  assert.ok(Math.abs(f.slope - 2) < 1e-12 && Math.abs(f.intercept - 1) < 1e-12 && f.r2 === 1);
});

test("circular-gravity: the loop keeps the cart on the track from 2.5R up, reads v and N at the top, and the slope of N against v² gives Cart X's mass", () => {
  assert.deepEqual([m.CARTS, m.LOOP_R, m.HEIGHTS, m.V_NOISE, m.N_NOISE, m.MIN_H], [[200, 250, 300, 350, 400, 450, 500], 0.3, [60, 70, 80, 90, 100, 110, 120], 0.005, 0.01, 75]);
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed), M = run.cart / 1000;
    for (const h of m.HEIGHTS) {
      const s = m.loop(run, h);
      assert.equal(s.over, h >= 75, seed + " " + h);
      if (!s.over) {
        // N = 0 where mv²/R = mg cos θ: cos θ = 2(h − R) ÷ 3R, measured from the top.
        assert.ok(Math.abs(Math.cos(s.leave * Math.PI / 180) - 2 * (h / 100 - 0.3) / 0.9) < 1e-9 && s.leave > 0 && s.leave < 90);
        continue;
      }
      const v = Math.sqrt(2 * G * (h / 100 - 0.6)), N = M * (v * v / 0.3 - G);
      assert.ok(Math.abs(s.v / v - 1) <= 0.0051 + rnd(s.v), seed + " " + h);
      assert.ok(Math.abs(s.N / N - 1) <= 0.0101 + rnd(s.N), seed + " " + h);
      assert.ok(s.N > 0);
    }
    const st = m.loopSteps(m.loop(run, 100));
    for (const k of ["v", "m"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
    const f = m.fit([80, 90, 100, 110, 120].map(h => { const s = m.loop(run, h); return [s.v2, s.N]; }));
    assert.ok(Math.abs(m.slopeCart(f.slope).value / M - 1) < 0.04 && f.r2 > 0.998, String(seed));
  }
  // Drawn by hand: 2.5R is the lowest start, where N is zero at the top.
  assert.equal(m.MIN_H, 2.5 * 30);
});

test("circular-gravity: the orbit follows T² = 4π²r³/GM within the timer's 0.5% and the satellite's mass does not matter", () => {
  assert.deepEqual([m.GRAV, m.PLANETS, m.ORBITS, m.SATS, m.P_NOISE, m.HOUR], [GRAV, [3, 4, 5, 6, 7, 8, 9], [1, 1.5, 2, 2.5, 3, 4], [100, 1000], 0.005, 3600]);
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed), M = run.planet * 1e24;
    for (const o of m.ORBITS) {
      const r = o * 1e7, T = 2 * Math.PI * Math.sqrt(r * r * r / (GRAV * M)) / 3600;
      const s = m.orbit(run, o, 100);
      assert.ok(Math.abs(s.Th / T - 1) <= 0.0051 + rnd(s.Th), seed + " " + o);
      assert.equal(s.Th, r3(s.Th));
      assert.equal(m.orbit(run, o, 1000).Th, s.Th, "the 1000 kg satellite has the same period");
      assert.ok(r > m.PLANET_R, "every orbit is above the surface");
    }
    const st = m.orbitSteps(m.orbit(run, 2.0, 100));
    for (const k of ["v", "M"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
    const f = m.fit(m.ORBITS.map(o => { const s = m.orbit(run, o); return [s.r3, s.T2]; }));
    assert.ok(Math.abs(m.slopePlanet(f.slope).value / M - 1) < 0.02 && f.r2 > 0.998, String(seed));
  }
});

test("circular-gravity: over 4,000 seeds every run is a fair one", () => {
  const pucks = new Map(), carts = new Map(), planets = new Map();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.PUCKS.includes(r.puck) && m.CARTS.includes(r.cart) && m.PLANETS.includes(r.planet));
    assert.ok(m.CHECK_HANG.includes(r.ch) && r.ch !== 100 && m.CHECK_R.includes(r.cr) && r.cr !== 40);
    assert.ok(m.CHECK_H.includes(r.chh) && r.chh !== 100 && m.CHECK_O.includes(r.co) && r.co !== 2.0);
    pucks.set(r.puck, (pucks.get(r.puck) || 0) + 1); carts.set(r.cart, (carts.get(r.cart) || 0) + 1); planets.set(r.planet, (planets.get(r.planet) || 0) + 1);
  }
  for (const p of m.PUCKS) assert.ok(pucks.get(p) > 550 && pucks.get(p) < 800, p + ": " + pucks.get(p));
  for (const c of m.CARTS) assert.ok(carts.get(c) > 450 && carts.get(c) < 700, c + ": " + carts.get(c));
  for (const p of m.PLANETS) assert.ok(planets.get(p) > 450 && planets.get(p) < 700, p + ": " + planets.get(p));
});

test("circular-gravity: the worksheet run (seed 1234) matches the answer key", () => {
  const r = m.generate(1234);
  assert.deepEqual([r.puck, r.cart, r.planet], [150, 400, 9]);
  const W = m.whirl(r, 100, 40);
  assert.deepEqual([W.T, W.v, W.a, W.F], [1.55, 1.62, 6.56, 0.98]);
  assert.deepEqual(m.whirlSteps(W), {v: {right: "1.62 m/s", nopi: "0.258 m/s", half: "0.811 m/s", times: "3.90 m·s"},
    a: {right: "6.56 m/s²", nosq: "4.05 1/s", times: "1.05 m³/s²", nor: "2.62 m²/s²"},
    M: {right: "0.149 kg", nog: "0.0152 kg", times: "6.43 N·m/s²", grams: "149 kg"}});
  assert.equal(r3(2 * Math.PI * 0.4 / 1.55), 1.62);
  assert.equal(r3(1.62 * 1.62 / 0.4), 6.56);
  assert.equal(r3(0.1 * G / 6.56), 0.149);
  const L = m.loop(r, 100);
  assert.deepEqual([L.v, L.N], [2.8, 6.52]);
  assert.deepEqual(m.loopSteps(L), {v: {right: "2.80 m/s", full: "4.43 m/s", oneR: "3.70 m/s", nohalf: "1.98 m/s"},
    m: {right: "0.399 kg", plus: "0.181 kg", nog: "0.249 kg", weight: "0.665 kg"}});
  assert.equal(r3(Math.sqrt(2 * G * 0.4)), 2.8);
  assert.equal(r3(6.52 / (2.8 * 2.8 / 0.3 - G)), 0.399);
  assert.equal(Math.round(m.loop(r, 70).leave), 27);
  const O = m.orbit(r, 2.0, 100);
  assert.deepEqual([O.Th, O.v], [6.38, 5470]);
  assert.deepEqual(m.orbitSteps(O), {v: {right: "5470 m/s", hours: "1.97 × 10⁷ m/s", nopi: "871 m/s", twice: "10900 m/s"},
    M: {right: "8.97 × 10²⁴ kg", vr: "1.64 × 10²¹ kg", r2: "1.79 × 10³² kg", div: "2.24 × 10¹⁰ kg"}});
  assert.equal(r3(5470 * 5470 * 2e7 / GRAV / 1e24), 8.97);
  const fw = m.fit(m.HANGS.map(h => { const s = m.whirl(r, h, 40); return [s.a, s.F]; }));
  assert.equal(m.slopePuck(fw.slope).right, "0.149 kg");
  const fl = m.fit([80, 90, 100, 110, 120].map(h => { const s = m.loop(r, h); return [s.v2, s.N]; }));
  assert.equal(m.slopeCart(fl.slope).right, "0.401 kg");
  const fo = m.fit(m.ORBITS.map(o => { const s = m.orbit(r, o); return [s.r3, s.T2]; }));
  assert.equal(m.slopePlanet(fo.slope).right, "9.02 × 10²⁴ kg");
  const notes = teacherKey("circular-gravity-lab");
  for (const line of ["Puck X is 150 g, Cart X is 400 g and Planet X is 9.0 × 10²⁴ kg.", "| 100 g | 0.980 | 1.55 | 1.62 | 6.56 |",
    "| M = m_h g ÷ a_c | 0.149 kg | 0.0152 kg (no g), 6.43 N·m/s² (times a_c), 149 kg (grams) |", "so M = slope = 0.149 kg",
    "| 100 cm | 2.80 | 6.52 | 7.84 |", "| m = N ÷ (v² ÷ R − g) | 0.399 kg | 0.181 kg (+ g), 0.249 kg (gravity left out), 0.665 kg (N ÷ g) |",
    "so m = R × slope = 0.401 kg", "| 2.0 | 6.38 | 5470 |", "so M = 4π² ÷ (G × slope) = 9.02 × 10²⁴ kg"]) assert.ok(keyHas(notes, line), line);
  for (const seed of [4, 42, 2026]) {
    const g = m.generate(seed);
    const line = "| " + seed + " | " + g.puck + " g | " + g.cart + " g | " + g.planet.toFixed(1) + " × 10²⁴ kg |";
    assert.ok(keyHas(notes, line), line);
  }
});

test("circular-gravity: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("circular-gravity-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("circular-gravity: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("circular-gravity-lab/lab.js");
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const page = read("circular-gravity-lab/index.html");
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

test("circular-gravity: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["movimiento circular", "fuerza centrípeta", "aceleración centrípeta", "periodo", "radio", "tensión", "fuerza normal",
    "fuerza gravitacional", "tercera ley de kepler", "ingrávido", "fuerza centrífuga", "órbita", "satélite", "rizo", "mesa de aire",
    "disco x", "masa colgante", "fotocompuerta", "sensor de rapidez", "sensor de fuerza", "cronómetro", "carrito x", "planeta x",
    "cámara lenta", "cámara rápida", "pendiente", "línea de mejor ajuste", "banco de palabras", "afirmación", "evidencia", "razonamiento"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /\bpuck\b|período|lazo vertical|bucle|time-lapse|fotopuerta|constante gravitacional universal/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Circular Motion and Gravity Lab \(circular-gravity-lab 1\.0\.2\)/);
  for (const term of ["Laboratorio de movimiento circular y gravitación", "mesa de aire", "disco", "sensor de fuerza", "salirse de la pista", "cámara rápida", "fuerza centrífuga"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("circular-gravity: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("circular-gravity-lab/" + f), /[—–]/, f);
    assert.doesNotMatch(read("circular-gravity-lab/" + f), /Object\.hasOwn\(/, f);
  }
  assert.doesNotMatch(read("circular-gravity-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("circular-gravity-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("circular-gravity-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.2"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.2"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.2"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.2"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.2">/);
  assert.match(read("circular-gravity-lab/README.md"), /^Version: 1\.0\.2$/m);
  assert.match(read("circular-gravity-lab/README.md"), /## Build gate/);
  assert.match(read("circular-gravity-lab/TESTING.md"), /^Version: 1\.0\.2$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-cg-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/circular-gravity-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/physics-1/unit-2-force-and-translational-dynamics/2-9-circular-motion/";
  assert.ok(html.includes(lesson));
  const lab = read("circular-gravity-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("circular-gravity-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="circular-gravity-lab\/">Circular Motion and Gravity Lab<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "circular-gravity-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("circular-gravity-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("circular-gravity-lab").prefix, "CGLC");
});
