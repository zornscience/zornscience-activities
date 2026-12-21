"use strict";
// Fluid Flow Lab: the pipe bench (continuity, gate times, standpipes), the tank (Torricelli and the reading error),
// the worked answers and their common mistakes, the run generator, and the page's text and wiring. Expected values are
// worked out here with ρ, g and the areas written out, not with the model's own pipe() or tank().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../fluid-flow-lab/model.js");
const data = require("../../fluid-flow-lab/data.js");
const lc = require("../../fluid-flow-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const RHO = 1000, G = 9.8;
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const r3 = x => Number(x.toPrecision(3));
const area = d => Math.PI * Math.pow(d / 200, 2);

test("fluid flow: continuity, gate times and standpipes follow A₁v₁ = A₂v₂ and Bernoulli", () => {
  assert.equal(m.RHO, RHO); assert.equal(m.G, G); assert.equal(m.GATE, 0.2); assert.equal(m.LEVEL, 40);
  for (const q of m.FLOWS) {
    for (const d of m.THROATS.concat(m.MYSTERY)) {
      const p = m.pipe(q, d), v1 = q / 1000 / area(4), v2 = q / 1000 / area(d);
      assert.ok(Math.abs(p.v1 - v1) < 1e-12 && Math.abs(p.v2 - v2) < 1e-12, q + " " + d);
      assert.ok(Math.abs(area(4) * p.v1 - area(d) * p.v2) < 1e-15, "continuity");
      assert.equal(p.t1, r3(0.2 / v1)); assert.equal(p.t2, r3(0.2 / v2));
      assert.equal(p.m1, r3(0.2 / p.t1)); assert.equal(p.m2, r3(0.2 / p.t2));
      assert.equal(p.h1, 40);
      assert.equal(p.h2, Math.round((40 - (v2 * v2 - v1 * v1) / (2 * G) * 100) * 10) / 10);
      assert.ok(p.h2 >= 5, "the narrow standpipe never empties: " + q + " " + d);
      // The dye's speeds recover the size to 0.1 cm at every flow rate, and the three mistakes differ from it.
      const D = m.diameter(p.m1, p.m2);
      assert.equal(D.value, d, q + " " + d);
      if (d !== 4) assert.equal(new Set([D.right, D.noroot, D.flip, D.square]).size, 4, q + " " + d);
    }
  }
  // 0.50 L/s with the 2.0 cm section (part 2): Δh = 12.1 cm and the pressure difference both ways.
  const P = m.pressure(0.5, 2.0);
  assert.deepEqual([P.h1, P.h2, P.dh, P.m1, P.m2], ["40.0 cm", "27.9 cm", "12.1 cm", "0.398 m/s", "1.59 m/s"]);
  assert.equal(P.right, "1.19 × 10³ Pa"); assert.equal(Math.round(RHO * G * 0.121), 1186);
  assert.deepEqual([P.cm, P.nog, P.h2only], ["1.19 × 10⁵ Pa", "121 Pa", "2.73 × 10³ Pa"]);
  assert.equal(P.bern, "1.18 × 10³ Pa"); assert.equal(Math.round(0.5 * RHO * (1.59 * 1.59 - 0.398 * 0.398)), 1185);
  assert.deepEqual([P.diffsq, P.nohalf, P.only2], ["710 Pa", "2.37 × 10³ Pa", "1.26 × 10³ Pa"]);
  // Doubling the flow makes Δh 4 times bigger (0.30 to 0.60 L/s, the 2.0 cm section), within the 0.1 cm reading.
  assert.ok(Math.abs(m.pipe(0.6, 2.0).dh / m.pipe(0.3, 2.0).dh - 4) < 0.1);
});

test("fluid flow: the tank follows v = √(2gh) within 1%, and the jet lands where x = v√(2y₀ ÷ g) says", () => {
  for (const seed of SEEDS.slice(0, 500)) {
    const run = m.generate(seed);
    run.errors.forEach(e => assert.ok(Math.abs(e - 1) <= 0.01));
    m.DEPTHS.forEach((h, i) => {
      // The reading error is at most 1%, then the gate rounds to 3 significant figures.
      const t = m.tank(run, h), ideal = Math.sqrt(2 * G * h / 100);
      assert.ok(Math.abs(t.v - ideal * run.errors[i]) <= 0.00501, seed + " " + h);
      assert.equal(t.x, Math.round(t.v * Math.sqrt(2 * 0.5 / G) * 100) / 100);
    });
    const f = m.fit(m.DEPTHS.map(h => [h / 100, m.tank(run, h).v2]));
    assert.ok(Math.abs(f.slope / (2 * G) - 1) < 0.035 && f.r2 > 0.99, String(seed));
  }
  assert.deepEqual(m.exit(60), {right: "3.43 m/s", half: "2.42 m/s", noroot: "11.8 m/s", outside: "2.66 m/s"});
  assert.deepEqual(m.gravity(19.6), {right: "9.80 m/s²", slope: "19.6 m/s²", root: "4.43 m/s²", double: "39.2 m/s²", value: 9.8});
  assert.deepEqual(m.gateSpeed(0.628), {right: "0.318 m/s", flip: "3.14 m/s", cm: "31.8 m/s", alone: "1.59 m/s"});
  const f = m.fit([[0, 1], [1, 3], [2, 5]]);
  assert.ok(Math.abs(f.slope - 2) < 1e-12 && Math.abs(f.intercept - 1) < 1e-12 && f.r2 === 1);
});

test("fluid flow: over 4,000 seeds every run is a fair one", () => {
  const xs = new Map();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.MYSTERY.includes(r.x) && !m.THROATS.includes(r.x));
    assert.ok([0.3, 0.4, 0.5, 0.6].includes(r.cq));
    assert.ok([0.3, 0.4, 0.6].includes(r.pq), "never part 2's 0.50 L/s");
    assert.ok(m.EXITS.includes(r.eh) && r.eh !== 50);
    const E = m.exit(r.eh);
    assert.equal(new Set([E.right, E.half, E.noroot, E.outside]).size, 4);
    xs.set(r.x, (xs.get(r.x) || 0) + 1);
  }
  for (const x of m.MYSTERY) assert.ok(xs.get(x) > 400 && xs.get(x) < 750, x + ": " + xs.get(x));
});

test("fluid flow: the worksheet run (seed 1234) matches the answer key", () => {
  const r = m.generate(1234);
  assert.deepEqual([r.x, r.cq, r.pq, r.eh], [1.8, 0.5, 0.6, 70]);
  const p = m.pipe(0.4, 1.8);
  assert.deepEqual([m.fix(p.t1, 3), m.fix(p.t2, 3), m.fix(p.m1, 3), m.fix(p.m2, 3)], ["0.628", "0.127", "0.318", "1.57"]);
  assert.deepEqual(m.diameter(p.m1, p.m2), {right: "1.8 cm", noroot: "0.81 cm", flip: "8.9 cm", square: "0.16 cm", value: 1.8});
  const rows = m.DEPTHS.map(h => m.tank(r, h));
  assert.deepEqual(rows.map(t => m.fix(t.v, 3)), ["1.40", "1.99", "2.43", "2.82", "3.16", "3.40", "3.71", "3.92"]);
  const f = m.fit(rows.map(t => [t.h / 100, t.v2]));
  assert.equal(m.gravity(f.slope).right, "9.63 m/s²");
  const notes = teacherKey("fluid-flow-lab");
  for (const s of ["Pipe X is 1.8 cm across", "| 0.40 L/s, 2.0 cm section | 0.628 | 0.157 | 0.318 | 1.27 | 40.0 | 32.2 |",
    "| d₂ = d₁√(v₁ ÷ v₂) | 1.8 cm | 0.81 (no root), 8.9 (upside down), 0.16 cm (squared) |",
    "| P₁ − P₂ = ρgΔh | 1.19 × 10³ Pa | 1.19 × 10⁵ Pa (Δh in cm), 121 Pa (no g), 2.73 × 10³ Pa (ρgh₂) |",
    "| 0.70 | 3.71 | 13.8 | 1.19 |", "g = slope ÷ 2 = 9.63 m/s²"]) assert.ok(keyHas(notes, s), s);
  for (const [seed, row] of [[4, "| 4 | 3.4 cm | 0.454 s | 0.441 m/s |"], [42, "| 42 | 2.8 cm | 0.308 s | 0.649 m/s |"], [2026, "| 2026 | 2.6 cm | 0.265 s | 0.755 m/s |"]]) {
    const g = m.generate(seed), q = m.pipe(0.4, g.x);
    assert.equal(row, "| " + seed + " | " + g.x.toFixed(1) + " cm | " + m.fix(q.t2, 3) + " s | " + m.fix(q.m2, 3) + " m/s |");
    assert.ok(keyHas(notes, row), row);
  }
});

test("fluid flow: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("fluid-flow-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("fluid flow: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("fluid-flow-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("fluid-flow-lab/index.html");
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

test("fluid flow: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["gasto", "ecuación de bernoulli", "continuidad", "teorema de torricelli", "fluido ideal", "bomba", "pendiente", "línea de mejor ajuste",
    "tubería", "sección angosta", "rapidez", "orificio", "tanque", "tubo manométrico", "fotocompuerta", "chorro", "válvula de flotador",
    "partículas trazadoras", "sensor de rapidez", "colorante", "banco de palabras", "afirmación", "evidencia", "razonamiento", "número de ensayo"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /caudal|piezométric|velocidad de flujo|fotopuerta/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Fluid Flow Lab \(fluid-flow-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de flujo de fluidos", "tubo manométrico", "fotocompuerta", "chorro", "válvula de flotador", "partículas trazadoras"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("fluid flow: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("fluid-flow-lab/" + f), /[—–]/, f);
  }
  assert.doesNotMatch(read("fluid-flow-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("fluid-flow-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("fluid-flow-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("fluid-flow-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("fluid-flow-lab/README.md"), /## Build gate/);
  assert.match(read("fluid-flow-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-ff-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/fluid-flow-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/physics-1/unit-8-fluids/8-4-fluids-and-conservation-laws/";
  assert.ok(html.includes(lesson));
  const lab = read("fluid-flow-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("fluid-flow-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="fluid-flow-lab\/">Fluid Flow Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "fluid-flow-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("fluid-flow-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("fluid-flow-lab").prefix, "FFLC");
});
