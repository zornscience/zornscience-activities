"use strict";
// Crucible Oxide Lab: the run generator, constant mass, the stop check, the ratio and its mistakes, and the page's text
// and wiring. Expected ratios are computed here from the masses with the molar masses written out, not with the
// model's own results().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../crucible-oxide-lab/model.js");
const data = require("../../crucible-oxide-lab/data.js");
const lc = require("../../crucible-oxide-lab/labcheck.js");
const {teacherKey, keyMatch} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const MOLAR = {Mg: 24.31, Sn: 118.71, O: 16.00};
// The ratio a careful student gets from the readings (milligrams) with a calculator.
function ratioFrom(empty, withMetal, product, symbol) {
  const metal = (withMetal - empty) / 1000, oxygen = (product - withMetal) / 1000;
  return (oxygen / MOLAR.O) / (metal / MOLAR[symbol]);
}
const OPTIONS = [{mode: 1}, {mode: 2, metal: "mg"}, {mode: 2, metal: "sn"}, {mode: 2, metal: "mg", smoke: true}];

test("crucible: every run is valid over 4,000 seeds in every mode", () => {
  for (const seed of SEEDS) {
    const base = m.generate(seed, {mode: 1});
    for (const o of OPTIONS) {
      const r = m.generate(seed, o), tag = "seed " + seed + " " + JSON.stringify(o);
      // The crucible and the metal masses do not depend on the mode or the error.
      assert.equal(r.empty, base.empty, tag);
      if (r.metal === "mg") assert.equal(r.metalMass, base.metalMass, tag);
      assert.ok(Number.isInteger(r.empty) && r.empty >= 24000 && r.empty <= 31999, tag);
      assert.equal(r.withMetal, r.empty + r.metalMass, tag);
      if (r.metal === "mg") assert.ok(r.metalMass >= 200 && r.metalMass <= 320, tag);
      else assert.ok(r.metalMass >= 600 && r.metalMass <= 1000, tag);
      r.heatings.forEach(h => assert.ok(Number.isInteger(h) && h > r.withMetal, tag));
      if (r.mode === 1) { assert.equal(r.heatings.length, 1, tag); continue; }
      assert.equal(r.heatings.length, m.MAX_HEATINGS, tag);
      // Before the reaction is complete each reading rises by at least 0.004 g, so constant mass is never seen early;
      // after it, readings stay within 0.002 g of each other.
      for (let k = 1; k < r.complete; k++) assert.ok(r.heatings[k] - r.heatings[k - 1] >= 4, tag);
      for (let k = r.complete; k < m.MAX_HEATINGS; k++) assert.ok(Math.abs(r.heatings[k] - r.heatings[r.complete - 1]) <= 1, tag);
      assert.equal(m.constantAt(r), r.complete + 1, tag);
    }
  }
});

test("crucible: the ratios come out as the chemistry says, from the readings alone", () => {
  const range = {};
  for (const seed of SEEDS) {
    for (const o of OPTIONS) {
      const r = m.generate(seed, o), key = JSON.stringify(o);
      const n = r.mode === 1 ? 1 : m.constantAt(r);
      const ratio = ratioFrom(r.empty, r.withMetal, r.heatings[n - 1], r.symbol);
      assert.ok(Math.abs(m.results(r, r.heatings[n - 1]).ratio - ratio) < 1e-9, key);
      range[key] = range[key] || [Infinity, -Infinity];
      range[key] = [Math.min(range[key][0], ratio), Math.max(range[key][1], ratio)];
    }
  }
  const [one, mg, sn, smoke] = OPTIONS.map(o => range[JSON.stringify(o)]);
  assert.ok(one[0] > 0.99 && one[1] < 1.01, "Mode 1 " + one);
  assert.ok(mg[0] > 0.98 && mg[1] < 1.02, "Mode 2 magnesium " + mg);
  assert.ok(sn[0] > 1.97 && sn[1] < 2.03, "Mode 2 tin " + sn);
  assert.ok(smoke[0] > 0.70 && smoke[1] < 0.90, "error run " + smoke);
  // Every right ratio rounds to the right formula with the lesson's rule, and the smoke run's does not give MgO.
  for (const seed of SEEDS.slice(0, 500)) {
    for (const o of OPTIONS.slice(0, 3)) {
      const r = m.generate(seed, o), n = r.mode === 1 ? 1 : m.constantAt(r), w = m.results(r, r.heatings[n - 1]);
      assert.deepEqual(m.subscripts(w.ratio), [1, r.perMetal]);
      assert.equal(m.formulaOf(r.symbol, 1, r.perMetal), r.formula);
      // The three mistakes are far from the right ratio and from each other (the choices never look alike).
      const all = [w.ratio, w.massRatio, w.o2Ratio, w.oxideRatio].map(v => v.toFixed(2));
      assert.equal(new Set(all).size, 4, seed + " " + all);
    }
  }
});

test("crucible: stopping is judged on the last two readings", () => {
  const r = m.generate(1234, {mode: 2, metal: "sn"});
  assert.deepEqual(r.heatings.slice(0, 4), [25536, 25588, 25623, 25624]);
  assert.equal(m.judgeStop(r, 1).key, "stop-one");
  assert.equal(m.judgeStop(r, 2).key, "stop-early");
  assert.equal(m.judgeStop(r, 3).key, "stop-early");
  const ok = m.judgeStop(r, 4);
  assert.deepEqual([ok.ok, ok.key, ok.a, ok.b, ok.diff], [true, "stop-ok", 25623, 25624, 1]);
  // Any later stop is fine too: the readings after the reaction is complete agree.
  for (let n = 5; n <= m.MAX_HEATINGS; n++) assert.ok(m.judgeStop(r, n).ok);
});

test("crucible: the worksheet run (seed 1234) matches the answer key", () => {
  const notes = teacherKey("crucible-oxide-lab");
  const one = m.generate(1234, {mode: 1});
  assert.deepEqual([one.empty, one.withMetal, one.heatings[0]], [24586, 24871, 25059]);
  keyMatch(notes, /\| Mode 1, magnesium \| 24\.586 \| 24\.871 \| 25\.059 \|/);
  const tin = m.generate(1234, {mode: 2, metal: "sn"});
  assert.equal(m.results(tin, tin.heatings[3]).ratio.toFixed(2), "2.01");
  keyMatch(notes, /25\.536, 25\.588, 25\.623, 25\.624/);
  const smoke = m.generate(1234, {mode: 2, metal: "mg", smoke: true});
  assert.equal(m.results(smoke, smoke.heatings[m.constantAt(smoke) - 1]).ratio.toFixed(2), "0.79");
  keyMatch(notes, /\| 0\.79 \|/);
});

test("crucible: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed, {mode: 2, metal: "sn"}), m.generate(seed, {mode: 2, metal: "sn"}));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  // Options outside the modes fall back safely: tin never has the smoke error, and Mode 1 is always magnesium.
  assert.equal(m.generate(5, {mode: 2, metal: "sn", smoke: true}).smoke, false);
  assert.equal(m.generate(5, {mode: 1, metal: "sn", smoke: true}).metal, "mg");
  assert.equal(m.generate(5, {mode: 1, smoke: true}).smoke, false);
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("crucible-oxide-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
  assert.equal(m.subscripts(0.5).join(), "2,1");
  assert.equal(m.subscripts(0.66).join(), "3,2");
  assert.equal(m.subscripts(1.33).join(), "3,4");
  assert.equal(m.formulaOf("Sn", 1, 2), "SnO2");
  assert.equal(m.formulaOf("Mg", 3, 2), "Mg3O2");
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("crucible: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("crucible-oxide-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("crucible-oxide-lab/index.html");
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
});

test("crucible: Style Kit and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["crisol", "tapa", "balanza", "mechero bunsen", "desecador", "masa constante", "relación molar", "fórmula empírica",
    "triángulo de porcelana", "pinzas para crisol", "cinta de magnesio", "granalla de estaño", "lija", "humo blanco", "óxido de estaño(iv)",
    "por diferencia", "número de ensayo", "compuesto iónico"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /\bión\b/, "ion has no accent");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Crucible Oxide Lab \(crucible-oxide-lab 1\.0\.0\)/);
  for (const term of ["tapa del crisol", "triángulo de porcelana", "pinzas para crisol", "cinta de magnesio", "granalla de estaño", "humo blanco", "óxido de estaño(IV)"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("crucible: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("crucible-oxide-lab/" + f), /[—–]/, f);
  }
  const html = read("crucible-oxide-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.1"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.1"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.1"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.1">/);
  assert.match(read("crucible-oxide-lab/README.md"), /^Version: 1\.0\.1$/m);
  assert.match(html, /connect-src 'none'/);
  // The Lab check loads after the lab, which answers its zsa-cox:request-lab event.
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-cox-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/crucible-oxide-lab\/\?lang=es"/);
  // About this activity links the three lessons.
  for (const lesson of ["unit-3-ionic-bonding/binary-compounds/", "unit-6-stoichiometry/empirical-formulas/", "unit-6-stoichiometry/gravimetric-analysis/"]) {
    assert.ok(html.includes("https://zornscience.org/science/chemistry/" + lesson), lesson);
  }
  const lab = read("crucible-oxide-lab/lab.js");
  assert.match(lab, /1: "https:\/\/zornscience\.org\/science\/chemistry\/unit-3-ionic-bonding\/binary-compounds\/"/);
  assert.match(lab, /2: "https:\/\/zornscience\.org\/science\/chemistry\/unit-6-stoichiometry\/empirical-formulas\/"/);
  // No typed answer boxes: the lab has no text inputs or text areas, only buttons, radios and one checkbox.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode/);
  assert.match(read("index.html"), /<a href="crucible-oxide-lab\/">Crucible Oxide Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "crucible-oxide-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("crucible-oxide-lab").prefix, "COLC");
});
