"use strict";
// Metals Reactivity Lab: the run generator, the order of reactivity, the atom facts, what a trial looks like, and the
// page's text and wiring. Expected atom facts are written out here from the lessons, not taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../metals-reactivity-lab/model.js");
const data = require("../../metals-reactivity-lab/data.js");
const lc = require("../../metals-reactivity-lab/labcheck.js");
const {teacherKey, keyHas, keyMatch} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);

test("metals reactivity: every run keeps the real order over 4,000 seeds", () => {
  for (const seed of SEEDS) {
    const r = m.generate(seed), t = r.times;
    for (const k of m.ORDER) {
      const range = m.TRIALS[k].time;
      if (range === null) { assert.equal(t[k], null, seed + " " + k); continue; }
      assert.ok(t[k] >= range[0] / 10 && t[k] <= range[1] / 10, seed + " " + k);
      assert.equal(Math.round(t[k] * 10), t[k] * 10, "tenths of a second");
    }
    // Down group 1: K is fastest, then Na, then Li. Across period 3: only Na finishes in water, Mg beats Al in acid.
    assert.ok(t["k|water"] < t["na|water"] && t["na|water"] < t["li|water"], String(seed));
    assert.ok(t["mg|acid"] < t["al|acid"], String(seed));
    assert.deepEqual(m.rank(r, m.GROUP, "water"), ["k", "na", "li"]);
    assert.deepEqual(m.rank(r, m.PERIOD, "water")[0], "na");
    assert.deepEqual(m.rank(r, ["mg", "al"], "acid"), ["mg", "al"]);
    // Aluminum's slow start (the oxide layer) is always well before it finishes.
    assert.ok(r.delays["al|acid"] >= 40 && r.delays["al|acid"] <= 70 && r.delays["al|acid"] < t["al|acid"] - 60);
  }
});

test("metals reactivity: the atom facts match the lessons", () => {
  const facts = {li: [3, 2, 1, 2, 152, 520, 520], na: [11, 10, 1, 3, 186, 496, 496], k: [19, 18, 1, 4, 227, 419, 419],
    mg: [12, 10, 2, 3, 160, 738, 2189], al: [13, 10, 3, 3, 143, 578, 5140]};
  for (const [id, f] of Object.entries(facts)) {
    const a = m.atom(id);
    assert.deepEqual([a.z, a.core, a.zeff, a.level, a.radius, a.ieFirst, a.ieAll], f, id);
    assert.equal(a.shells.reduce((x, y) => x + y, 0), a.z, id + " is neutral");
  }
  // The two lesson trends: down group 1 Zeff stays at +1 and the radius grows; across period 3 Zeff grows and the
  // radius shrinks. Aluminum's first ionization energy dips below magnesium's, but all its valence electrons cost more.
  assert.deepEqual(m.GROUP.map(id => m.atom(id).zeff), [1, 1, 1]);
  assert.deepEqual(m.PERIOD.map(id => m.atom(id).zeff), [1, 2, 3]);
  assert.ok(m.atom("al").ieFirst < m.atom("mg").ieFirst && m.atom("al").ieAll > m.atom("mg").ieAll);
  assert.equal(m.allowed("na", "acid"), false);
  assert.equal(m.allowed("k", "acid"), false);
  assert.equal(m.allowed("mg", "acid"), true);
});

test("metals reactivity: what a trial looks like at each moment", () => {
  const r = m.generate(1234);
  const na = m.state(r, "na", "water", 5);
  assert.equal(na.floats, true); assert.equal(na.melted, true); assert.equal(na.bubbling, "fast"); assert.ok(na.pink > 0);
  assert.equal(m.state(r, "na", "water", 20).finished, true);
  assert.equal(m.state(r, "k", "water", 1).flame, true);
  assert.equal(m.state(r, "k", "water", 10).flame, false);
  assert.equal(m.state(r, "li", "water", 10).melted, false);
  const mg = m.state(r, "mg", "water", 300);
  assert.equal(mg.finished, false); assert.equal(mg.done, true); assert.equal(mg.bubbling, "few"); assert.ok(mg.pink > 0 && mg.pink <= 0.25);
  const al = m.state(r, "al", "water", 300);
  assert.equal(al.bubbling, "none"); assert.equal(al.pink, 0);
  assert.equal(m.state(r, "al", "acid", 20).bubbling, "none", "the oxide layer delays the bubbles");
  assert.equal(m.state(r, "al", "acid", 100).bubbling, "steady");
  assert.equal(m.state(r, "mg", "acid", 10).pink, 0, "no indicator in the acid");
});

test("metals reactivity: the worksheet run (seed 1234) matches the answer key", () => {
  const notes = teacherKey("metals-reactivity-lab");
  const r = m.generate(1234);
  assert.deepEqual(r.times, {"li|water": 45, "na|water": 13.5, "k|water": 4.7, "mg|water": null, "al|water": null, "mg|acid": 35.7, "al|acid": 153.2});
  for (const s of ["| Lithium | Water | 45.0 s |", "| Sodium | Water | 13.5 s |", "| Potassium | Water | 4.7 s |", "| Magnesium | Acid | 35.7 s |", "| Aluminum | Acid | 153.2 s (bubbles start after about 43.5 s) |"]) {
    assert.ok(keyHas(notes, s), s);
  }
  assert.equal(r.delays["al|acid"], 43.5);
  keyMatch(notes, /\| 2026 \| 50\.4 \| 11\.5 \| 4\.2 \| 31\.4 \| 162\.1 \|/);
  assert.deepEqual(m.generate(2026).times, {"li|water": 50.4, "na|water": 11.5, "k|water": 4.2, "mg|water": null, "al|water": null, "mg|acid": 31.4, "al|acid": 162.1});
});

test("metals reactivity: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("metals-reactivity-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("metals reactivity: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("metals-reactivity-lab/lab.js");
  const used = new Set();
  // t("...") is translated on the spot; w("...") marks English kept in a table and translated later with t().
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("metals-reactivity-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k) && !shared.includes(k)), []);
  // Static text in the page.
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s)), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
  // Zeff keeps its symbol in Spanish, as on the live Spanish lessons.
  assert.ok(Object.values(es).some(s => s.includes("Zeff ≈")));
});

test("metals reactivity: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["carga nuclear efectiva", "electrones internos", "electrones de valencia", "nivel de energía", "radio atómico",
    "primera energía de ionización", "ley de coulomb", "modelo de bohr", "fenolftaleína", "ácido clorhídrico", "cronómetro", "banco de palabras",
    "afirmación", "evidencia", "razonamiento", "número de ensayo", "lentes de seguridad", "charola", "reactividad", "pantalla de seguridad",
    "se derrite en una bolita", "corre por la superficie", "gas hidrógeno", "llama lila", "jalón", "capa de óxido", "hacia abajo en un grupo",
    "a lo largo de un periodo"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /período|atracción|se funde/, "periodo without an accent; jalón and se derrite as in the lesson");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Metals Reactivity Lab \(metals-reactivity-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de reactividad de los metales", "reactividad", "prueba", "pantalla de seguridad", "se derrite en una bolita brillante",
    "corre por la superficie", "sisea", "chisporrotea", "truena", "jalón", "capa de óxido"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("metals reactivity: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("metals-reactivity-lab/" + f), /[—–]/, f);
  }
  const html = read("metals-reactivity-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.1"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.1"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.1"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.1">/);
  assert.match(read("metals-reactivity-lab/README.md"), /^Version: 1\.0\.1$/m);
  assert.match(read("metals-reactivity-lab/TESTING.md"), /^Version: 1\.0\.1$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-mr-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/metals-reactivity-lab\/\?lang=es"/);
  for (const lesson of ["unit-2-quantum/periodic-trends-periods/", "unit-2-quantum/periodic-trends-groups/"]) {
    assert.ok(html.includes("https://zornscience.org/science/chemistry/" + lesson), lesson);
  }
  const lab = read("metals-reactivity-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-2-quantum\/periodic-trends-groups\/";/);
  // No typed answer boxes: only buttons and radios.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"/);
  assert.match(read("index.html"), /<a href="metals-reactivity-lab\/">Metals Reactivity Lab<\/a>/);
  assert.match(read("index.html"), /Chemistry labs <span class="zsa-home-count">33<\/span>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "metals-reactivity-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("metals-reactivity-lab").prefix, "MRLC");
});
