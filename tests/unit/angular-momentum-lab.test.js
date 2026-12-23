"use strict";
// Angular Momentum Lab: the pulls on the wheel and their areas, ω from rest and the slope of ω against angular
// impulse, pulling the masses in on the turntable, the ring drops, the worked answers and their common mistakes, the
// run generator, and the page's text and wiring. Expected values are worked out here with the formulas written out,
// not with the model's helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../angular-momentum-lab/model.js");
const data = require("../../angular-momentum-lab/data.js");
const lc = require("../../angular-momentum-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 2000}, (_, i) => i * 7919 + 13);
const distinct = list => new Set(list).size === list.length;
const I_T = 0.03, M = 0.2, r = 0.05;
// A reading to 3 significant figures with a reading error of at most `noise`: how far it can be from the true value.
const tol = (v, noise) => v * noise + (v >= 10 ? 0.05 : v >= 1 ? 0.005 : 0.0005) + 1e-9;

test("angular-momentum: each pull's force graph is a trapezoid, and its area is F(t_hold + 0.10 s)", () => {
  assert.deepEqual(m.PULLS, {gentle: {F: 4, hold: 0.2}, medium: {F: 6, hold: 0.3}, hard: {F: 8, hold: 0.4}, long: {F: 4, hold: 0.9}});
  assert.deepEqual([m.R_SPOOL, m.RAMP_T], [0.05, 0.1]);
  for (const k of m.PULL_KEYS) {
    const {F, hold} = m.PULLS[k], end = hold + 0.2;
    assert.ok(Math.abs(m.pullTime(k) - end) < 1e-12, k);
    // The rise, the flat top and the fall, read off the force function.
    assert.equal(m.force(k, 0), 0); assert.ok(Math.abs(m.force(k, 0.05) - F / 2) < 1e-9, k + " rising");
    assert.ok(Math.abs(m.force(k, 0.1 + hold / 2) - F) < 1e-9, k + " flat"); assert.ok(Math.abs(m.force(k, end - 0.05) - F / 2) < 1e-9, k + " falling");
    assert.equal(m.force(k, end + 0.1), 0);
    // A Riemann sum of the force agrees with F(t_hold + 0.10 s).
    let sum = 0;
    for (let t = 0; t < end; t += 0.0001) sum += m.force(k, t + 0.00005) * 0.0001;
    assert.ok(Math.abs(sum - F * (hold + 0.1)) < 1e-6, k + " area " + sum);
  }
  // The hard and long gentle pulls have the same area, 4.00 N·s.
  assert.equal(8 * (0.4 + 0.1), 4); assert.equal(4 * (0.9 + 0.1), 4);
});

test("angular-momentum: ω from rest is the angular impulse ÷ I, within the tachometer's 1%, and the slope gives I", () => {
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    assert.ok(m.WHEELS.includes(run.wheel), seed + " wheel");
    const pts = [];
    for (const k of m.PULL_KEYS) {
      const p = m.pull(run, k), J = r * m.PULLS[k].F * (m.PULLS[k].hold + 0.1);
      assert.ok(Math.abs(p.J - J) < 1e-12);
      assert.ok(Math.abs(p.w - J / run.wheel) <= tol(J / run.wheel, 0.01), seed + " " + k + " " + p.w);
      pts.push([p.J, p.w]);
    }
    const f = m.fitOrigin(pts);
    assert.ok(Math.abs(1 / f.slope / run.wheel - 1) < 0.015, seed + " slope gives I");
    const st = m.wheelSteps(m.pull(run, "medium"));
    assert.ok(distinct(Object.values(st.inertia)), seed + " inertia choices");
    const si = m.slopeInertia(f.slope);
    assert.ok(distinct([si.right, si.slope, si.times, si.over]), seed + " slope choices");
  }
});

test("angular-momentum: pulling the masses in keeps Iω and raises ½Iω² by I₁ ÷ I₂", () => {
  assert.deepEqual([m.I_T, m.M_SLIDE, m.RADII, m.SPEEDS], [0.03, 0.2, [5, 10, 15, 20, 25], [2, 3, 4]]);
  for (const seed of SEEDS.slice(0, 300)) {
    const run = m.generate(seed);
    for (const w0 of m.SPEEDS.concat(m.CHECK_W0)) for (const a of m.RADII) for (const b of m.RADII) {
      if (a === b) continue;
      const s = m.pullIn(run, w0, a, b), Ii = I_T + 2 * M * (a / 100) ** 2, If = I_T + 2 * M * (b / 100) ** 2;
      assert.ok(Math.abs(s.Ii - Ii) < 1e-12 && Math.abs(s.If - If) < 1e-12);
      assert.ok(Math.abs(s.w - Ii * w0 / If) <= tol(Ii * w0 / If, 0.005), seed + " " + w0 + " " + a + " " + b);
      assert.ok(Math.abs(s.Lf / s.Li - 1) < 0.01, "L stays the same");
      const st = m.pullSteps(s);
      assert.ok(Math.abs(st.factor - Ii / If) < 1e-12);
      assert.ok(distinct(Object.values(st.w)), seed + " ω choices " + JSON.stringify(st.w));
    }
  }
});

test("angular-momentum: a dropped ring shares L, loses kinetic energy and slides for I_T I_R ω₀ ÷ (τ(I_T + I_R))", () => {
  assert.deepEqual([m.RINGS, m.DROP_SPEEDS, m.FRICTION], [{A: 0.015, B: 0.03}, [4, 6, 8], 0.1]);
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    assert.ok(m.RING_X.includes(run.ringx), seed + " Ring X");
    for (const key of ["A", "B", "X"]) for (const w0 of m.DROP_SPEEDS) {
      const d = m.drop(run, key, w0), Ir = key === "X" ? run.ringx : m.RINGS[key], wf = I_T * w0 / (I_T + Ir);
      assert.ok(Math.abs(d.w - wf) <= tol(wf, 0.005), seed + " " + key + " " + w0);
      assert.ok(Math.abs(d.slide - I_T * Ir * w0 / (0.1 * (I_T + Ir))) < 1e-12);
      // At the end of the slide the turntable and the ring turn together at the shared ω.
      const end = m.dropAt(d, d.slide);
      assert.ok(Math.abs(end.table - wf) < 1e-9 && Math.abs(end.ring - wf) < 1e-9, "they meet");
      assert.ok(d.Kf < d.Ki, "kinetic energy is lost");
    }
    const x = m.ringSteps(m.drop(run, "X", 6));
    assert.ok(distinct([x.right, x.flip, x.over, x.total]), seed + " Ring X choices");
    assert.ok(Math.abs(x.value / run.ringx - 1) < 0.08, seed + " Ring X from one drop " + x.value);
  }
});

test("angular-momentum: the worksheet run (seed 1234) matches the answer key", () => {
  const run = m.generate(1234);
  assert.deepEqual([run.wheel, run.ringx], [0.02, 0.024]);
  assert.deepEqual(m.PULL_KEYS.map(k => m.pull(run, k).w), [2.97, 6.06, 10.1, 10]);
  assert.deepEqual(m.wheelSteps(m.pull(run, "medium")), {
    area: {right: "2.40 N·s", total: "3.00 N·s", hold: "1.80 N·s", half: "1.50 N·s"},
    J: {right: "0.120 N·m·s", diam: "0.240 N·m·s", divide: "48.0 N·s/m", nor: "2.40 N·s"},
    inertia: {right: "0.0198 kg·m²", flip: "50.5 1/(kg·m²)", times: "0.727 kg·m²/s²", sq: "0.00327 kg·m²"}});
  const s = m.pullIn(run, 3, 25, 5), st = m.pullSteps(s);
  assert.deepEqual([s.w, st.Ii.right, st.If.right, st.w.right, st.Ki, st.Kf], [5.35, "0.0550 kg·m²", "0.0310 kg·m²", "5.32 rad/s", 0.248, 0.439]);
  const a = m.drop(run, "A", 6), da = m.dropSteps(a);
  assert.deepEqual([a.w, da.L.right, da.w.right, da.Ki, da.Kf, da.lost], [4.01, "0.180 kg·m²/s", "4.00 rad/s", 0.54, 0.36, 0.18]);
  const x = m.drop(run, "X", 6);
  assert.deepEqual([x.w, m.ringSteps(x).right], [3.32, "0.0242 kg·m²"]);
  const key = teacherKey("angular-momentum-lab");
  for (const k of ["| Part 1, step 3 | 0.0198 kg·m²", "| Part 2, step 2 | 5.32 rad/s", "| Part 3, step 4 | 0.0242 kg·m²"]) assert.ok(keyHas(key, k), k);
});

test("angular-momentum: the run draws evenly from its lists, seeds repeat exactly and the model uses no randomness of its own", () => {
  const count = {};
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    count[run.wheel] = (count[run.wheel] || 0) + 1;
    assert.ok(m.CHECK_PULLS.includes(run.cpull) && m.CHECK_W0.includes(run.cw0) && m.CHECK_FROM.includes(run.cfrom) && m.CHECK_TO.includes(run.cto) && m.CHECK_DROP.includes(run.cdrop), seed + " Lab check settings");
  }
  for (const w of m.WHEELS) assert.ok(count[w] > SEEDS.length / m.WHEELS.length * 0.7, "wheel " + w + " " + count[w]);
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("angular-momentum-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("angular-momentum: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("angular-momentum-lab/lab.js");
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const page = read("angular-momentum-lab/index.html");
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

test("angular-momentum: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").replace(/\{\w+\}/g, "").toLowerCase();
  for (const term of ["momento angular", "impulso angular", "torca", "inercia rotacional", "velocidad angular", "brazo de palanca", "patinadora artística",
    "recoge los brazos", "colisión rotacional", "energía térmica", "energía cinética", "tornamesa", "carrete", "sensor de fuerza", "riel", "jalón",
    "tacómetro", "eje hueco", "manija para jalar", "anillo", "rueda x", "anillo x", "giro inicial", "trapecio", "línea de mejor ajuste", "pendiente",
    "banco de palabras", "afirmación", "evidencia", "razonamiento", "tu docente"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /\btorque\b|cantidad de movimiento angular|plato giratorio|plataforma giratoria|tu maestro/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Angular Momentum Lab \(angular-momentum-lab 1\.0\.1\)/);
  for (const term of ["Laboratorio de momento angular", "tacómetro", "eje hueco", "manija para jalar", "anillo", "giro inicial", "Rueda X; Anillo X"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("angular-momentum: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("angular-momentum-lab/" + f), /[—–]/, f);
    assert.doesNotMatch(read("angular-momentum-lab/" + f), /Object\.hasOwn\(/, f);
  }
  assert.doesNotMatch(read("angular-momentum-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("angular-momentum-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("angular-momentum-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.1"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.1"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.1"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.1"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.1">/);
  assert.match(read("angular-momentum-lab/README.md"), /^Version: 1\.0\.1$/m);
  assert.match(read("angular-momentum-lab/README.md"), /## Build gate/);
  assert.match(read("angular-momentum-lab/TESTING.md"), /^Version: 1\.0\.1$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-am-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/angular-momentum-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-4-conservation-of-angular-momentum/";
  assert.ok(html.includes(lesson));
  const lab = read("angular-momentum-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("angular-momentum-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="angular-momentum-lab\/">Angular Momentum Lab<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "angular-momentum-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("angular-momentum-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("angular-momentum-lab").prefix, "AMLC");
});
