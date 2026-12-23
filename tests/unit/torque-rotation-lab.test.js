"use strict";
// Torque and Rotation Lab: the balance (torques about a pivot, the stick's own weight), the rotor (a falling mass,
// τ = Iα), the ramp (rolling energy, v² = 2gh ÷ (1 + β)), the worked answers and their common mistakes, the run
// generator, and the page's text and wiring. Expected values are worked out here with g, the masses and the distances
// written out, not with the model's own massX(), spin() or roll().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../torque-rotation-lab/model.js");
const data = require("../../torque-rotation-lab/data.js");
const lc = require("../../torque-rotation-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const G = 9.8;
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const r3 = x => Number(x.toPrecision(3));

test("torque: the balance marks make the torques equal, and the stick's weight acts at its center", () => {
  assert.equal(m.G, G);
  assert.deepEqual([m.XPOS, m.PIVOT_A, m.CW_A, m.PIVOT_B, m.CW_B], [20, 50, 100, 30, 200]);
  for (const x of m.XMASSES) {
    const p = m.balanceA(x);
    // (100 g)(p − 50) = x(30): every Mass X balances on a whole mark, inside the stick.
    assert.equal(100 * (p - 50), x * 30, String(x));
    assert.ok(p > 50 && p <= 100);
    assert.equal(m.tilt(m.torqueA(x, p)), 0);
    assert.equal(m.tilt(m.torqueA(x, p - 1)), -1, "slider too near the pivot: the left end goes down");
    assert.equal(m.tilt(m.torqueA(x, p + 1)), 1);
    const X = m.massX(p);
    assert.equal(X.right, x + " g"); assert.equal(X.value, x);
    assert.equal(new Set([X.right, X.flip, X.marks, X.same]).size, 4, String(x));
  }
  for (const s of m.STICKS) {
    const p = m.balanceB(s);
    // (200 g)(30 − p) = s(50 − 30): the stick's weight acts at the 50 cm mark, 20 cm from the pivot.
    assert.equal(200 * (30 - p), s * 20, String(s));
    assert.ok(p >= 0 && p < 30);
    assert.equal(m.tilt(m.torqueB(s, p)), 0);
    const M = m.stickMass(p);
    assert.equal(M.right, s + " g");
    assert.equal(new Set([M.right, M.end, M.pivot, M.flip]).size, 4, String(s));
  }
  // The torque of a 60 g Mass X: (0.060 kg)(9.8)(0.300 m) = 0.176 N·m.
  assert.deepEqual(m.torqueX(60), {right: "0.176 N·m", cm: "17.6 N·m", nog: "0.0180 kg·m", mark: "0.118 N·m"});
  assert.equal(r3(0.06 * G * 0.3), 0.176);
});

test("torque: the rotor follows a = mgr² ÷ (I + mr²), and the steps follow from the rounded time", () => {
  assert.deepEqual([m.R_SPOOL, m.DROP, m.M_SLIDE], [0.03, 0.5, 0.1]);
  for (const seed of SEEDS.slice(0, 300)) {
    const run = m.generate(seed);
    Object.values(run.timer).forEach(e => assert.ok(Math.abs(e - 1) <= 0.005));
    for (const mg of m.HANG) {
      for (const R of m.RADII) {
        const s = m.spin(run, mg, R), I = run.core + 2 * 0.1 * Math.pow(R / 100, 2), kg = mg / 1000;
        const a = kg * G * 0.03 * 0.03 / (I + kg * 0.03 * 0.03);
        assert.ok(Math.abs(s.aTrue - a) < 1e-12);
        // The timer's reading error (at most 0.5%) and then rounding to 3 significant figures (0.005 s).
        assert.ok(Math.abs(s.t - Math.sqrt(1 / a)) <= 0.005 * Math.sqrt(1 / a) + 0.0051, seed + " " + mg + " " + R);
        assert.equal(s.a, r3(1 / (s.t * s.t)));
        assert.equal(s.alpha, r3(s.a / 0.03));
        assert.equal(s.tau, r3(kg * (G - s.a) * 0.03));
        // τ ÷ α gives back I within 2% even from rounded readings.
        assert.ok(Math.abs(s.tau / s.alpha - I) / I < 0.02, seed + " " + mg + " " + R);
        const st = m.steps(s);
        for (const k of ["a", "alpha", "tau", "inertia"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
      }
    }
    // Moving the masses out always makes the fall longer.
    const times = m.RADII.map(R => m.spin(run, 60, R).t);
    times.slice(1).forEach((t, i) => assert.ok(t > times[i], seed + " " + times));
    // The best-fit slope of α against τ at 15 cm, from all five hanging masses, gives I within 2%.
    const f = m.fit(m.HANG.map(g => { const s = m.spin(run, g, 15); return [s.tau, s.alpha]; }));
    assert.ok(Math.abs(1 / f.slope / m.inertia(run, 15) - 1) < 0.02 && f.r2 > 0.999, String(seed));
  }
  const f = m.fit([[0, 1], [1, 3], [2, 5]]);
  assert.ok(Math.abs(f.slope - 2) < 1e-12 && Math.abs(f.intercept - 1) < 1e-12 && f.r2 === 1);
});

test("torque: rolling speeds follow v² = 2gh ÷ (1 + β) within 1%, and Object X's slope names its shape", () => {
  assert.deepEqual(m.SHAPES, {sphere: 0.4, cylinder: 0.5, shell: 2 / 3, hoop: 1});
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed);
    Object.values(run.speed).forEach(e => assert.ok(Math.abs(e - 1) <= 0.01));
    for (const k of ["sphere", "cylinder", "hoop", "x"]) {
      const beta = m.SHAPES[k === "x" ? run.objx : k];
      for (const h of m.HEIGHTS) {
        const v = m.roll(run, k, h).v, ideal = Math.sqrt(2 * G * h / 100 / (1 + beta));
        assert.ok(Math.abs(v / ideal - 1) <= 0.0101 + 0.005 / v, seed + " " + k + " " + h);
      }
    }
    // Four heights are enough: the slope of Object X's line always names the right shape.
    const f = m.fit([10, 20, 40, 60].map(h => [h / 100, m.roll(run, "x", h).v2]));
    assert.equal(m.nearest(m.betaFrom(f.slope)), run.objx, String(seed));
    // At every height the sphere beats the cylinder, which beats the hoop.
    for (const h of m.HEIGHTS) assert.ok(m.roll(run, "sphere", h).v > m.roll(run, "cylinder", h).v && m.roll(run, "cylinder", h).v > m.roll(run, "hoop", h).v);
  }
  assert.equal(m.rotShare(1), 0.5); assert.equal(m.rotShare(0.5), 1 / 3);
  assert.equal(m.nearest(0.62), "shell"); assert.equal(m.nearest(0.44), "sphere"); assert.equal(m.nearest(0.46), "cylinder");
});

test("torque: over 4,000 seeds every run is a fair one", () => {
  const xs = new Map(), shapes = new Map();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.XMASSES.includes(r.x) && r.x !== 100);
    assert.ok(m.STICKS.includes(r.stick) && m.CORES.includes(r.core));
    assert.ok(m.CHECK_M.includes(r.cm) && m.CHECK_R.includes(r.cr) && r.cr !== 15 && m.CHECK_H.includes(r.ch));
    xs.set(r.x, (xs.get(r.x) || 0) + 1);
    shapes.set(r.objx, (shapes.get(r.objx) || 0) + 1);
  }
  for (const x of m.XMASSES) assert.ok(xs.get(x) > 300 && xs.get(x) < 500, x + ": " + xs.get(x));
  for (const k of m.SHAPE_KEYS) assert.ok(shapes.get(k) > 850 && shapes.get(k) < 1150, k + ": " + shapes.get(k));
});

test("torque: the worksheet run (seed 1234) matches the answer key", () => {
  const r = m.generate(1234);
  assert.deepEqual([r.x, r.stick, r.core, r.objx], [60, 140, 0.0032, "hoop"]);
  assert.deepEqual([m.balanceA(r.x), m.balanceB(r.stick)], [68, 16]);
  assert.deepEqual(m.massX(68), {right: "60 g", flip: "167 g", marks: "340 g", same: "100 g", value: 60});
  assert.deepEqual(m.stickMass(16), {right: "140 g", end: "56 g", pivot: "93 g", flip: "286 g", value: 140});
  const s = m.spin(r, 60, 15);
  assert.deepEqual([s.t, s.a, s.alpha, s.tau], [3.82, 0.0685, 2.28, 0.0175]);
  assert.deepEqual(m.steps(s).a, {right: "0.0685 m/s²", half: "0.0343 m/s²", nosq: "0.262 m/s²", flip: "14.6 s²/m"});
  assert.deepEqual(m.RADII.map(R => m.spin(r, 60, R).t), [2.65, 3.16, 3.82, 4.61]);
  const rows = m.HANG.map(g => m.spin(r, g, 15));
  assert.deepEqual(rows.map(x => x.t), [6.63, 4.68, 3.82, 3.33, 2.96]);
  const f = m.fit(rows.map(x => [x.tau, x.alpha]));
  assert.equal(m.fix(f.slope, 3), "130");
  assert.equal(m.slopeInertia(f.slope, 15, 60).right, "7.66 × 10⁻³ kg·m²");
  const speeds = h => ["sphere", "cylinder", "hoop", "x"].map(k => m.fix(m.roll(r, k, h).v, 3));
  assert.deepEqual(speeds(30), ["2.04", "1.98", "1.71", "1.73"]);
  const fx = m.fit([10, 20, 40, 60].map(h => [h / 100, m.roll(r, "x", h).v2]));
  assert.equal(m.fix(fx.slope, 3), "9.72"); assert.equal(m.betaFrom(fx.slope).toFixed(2), "1.02");
  const notes = teacherKey("torque-rotation-lab");
  for (const line of ["Mass X is 60 g and the meter stick is 140 g", "| A | 68 cm | 60 g | 167 g (distances swapped), 340 g (marks, not distances), 100 g (equal masses) |",
    "| B | 16 cm | 140 g | 56 g (50 cm arm), 93 g (30 cm arm), 286 g (distances swapped) |",
    "| 60 g | 15 cm | 3.82 | 0.0685 | 2.28 | 0.0175 |", "I = 1 ÷ slope = 7.66 × 10⁻³ kg·m²", "| 30 | 2.04 | 1.98 | 1.71 | 1.73 |",
    "Object X is a hoop"]) assert.ok(keyHas(notes, line), line);
  for (const [seed, row] of [[4, "| 4 |"], [42, "| 42 |"], [2026, "| 2026 |"]]) {
    const g = m.generate(seed);
    const shape = {sphere: "solid sphere", cylinder: "solid cylinder", shell: "hollow sphere", hoop: "hoop"}[g.objx];
    const line = row + " " + g.x + " g | " + m.balanceA(g.x) + " cm | " + g.stick + " g | " + m.balanceB(g.stick) + " cm | " + shape + " |";
    assert.ok(keyHas(notes, line), line);
  }
});

test("torque: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("torque-rotation-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("torque: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("torque-rotation-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  Object.values(lc.SHAPES).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("torque-rotation-lab/index.html");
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
  }
});

test("torque: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["torca", "pivote", "brazo de palanca", "inercia rotacional", "aceleración angular", "segunda ley de newton en forma rotacional",
    "rodar sin deslizar", "esfera sólida", "cilindro sólido", "esfera hueca", "aro", "rampa", "carrete", "masa colgante", "nivel de burbuja",
    "masas móviles", "regla de un metro", "fotocompuerta", "pendiente", "línea de mejor ajuste", "banco de palabras", "afirmación", "evidencia", "razonamiento"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /\btorque\b|momento de torsión|husillo|nivel de mano|fotopuerta|cilindro macizo/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Torque and Rotation Lab \(torque-rotation-lab 1\.0\.2\)/);
  for (const term of ["Laboratorio de torca y rotación", "pivote", "carrete", "masa colgante", "esfera hueca", "nivel de burbuja", "masas móviles", "tope"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("torque: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("torque-rotation-lab/" + f), /[—–]/, f);
  }
  assert.doesNotMatch(read("torque-rotation-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("torque-rotation-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("torque-rotation-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.2"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.2"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.2"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.2"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.2">/);
  assert.match(read("torque-rotation-lab/README.md"), /^Version: 1\.0\.2$/m);
  assert.match(read("torque-rotation-lab/README.md"), /## Build gate/);
  assert.match(read("torque-rotation-lab/TESTING.md"), /^Version: 1\.0\.2$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-tq-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/torque-rotation-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/physics-1/unit-5-torque-and-rotational-dynamics/5-5-rotational-equilibrium-and-newtons-first-law-in-rotational-form/";
  assert.ok(html.includes(lesson));
  const lab = read("torque-rotation-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("torque-rotation-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="torque-rotation-lab\/">Torque and Rotation Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "torque-rotation-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("torque-rotation-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("torque-rotation-lab").prefix, "TQLC");
});
