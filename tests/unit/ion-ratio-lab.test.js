"use strict";
// Ion Ratio Lab: the ions and formulas, the electron bench, the formula choices, the seeded round, and the page's text
// and wiring. Expected formulas are written out here from the lesson, not taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../ion-ratio-lab/model.js");
const data = require("../../ion-ratio-lab/data.js");
const lc = require("../../ion-ratio-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);

test("ion ratio: ions, formulas and charge checks match the lesson", () => {
  assert.deepEqual(["na", "mg", "al", "cl", "o", "n"].map(m.ion), ["Na⁺", "Mg²⁺", "Al³⁺", "Cl⁻", "O²⁻", "N³⁻"]);
  const expected = {"na-cl": "NaCl", "mg-cl": "MgCl₂", "k-s": "K₂S", "mg-n": "Mg₃N₂", "ca-o": "CaO", "al-cl": "AlCl₃", "li-n": "Li₃N", "al-o": "Al₂O₃",
    "na-o": "Na₂O", "ca-p": "Ca₃P₂", "al-n": "AlN", "al-s": "Al₂S₃", "mg-o": "MgO", "k-p": "K₃P", "ca-f": "CaF₂", "li-i": "LiI"};
  for (const [pair, f] of Object.entries(expected)) assert.equal(m.answer(pair), f, pair);
  for (const pair of m.ELECTRON_PAIRS.concat(m.CUTOUT_PAIRS, m.BANK)) {
    const r = m.ratio(pair);
    assert.equal(m.total(pair, r.m, r.x), 0, pair);
    assert.equal(m.gcd(r.m, r.x), 1, pair + " is the smallest ratio");
    assert.ok(m.split(pair).metal.metal && !m.split(pair).nonmetal.metal, pair);
  }
  assert.equal(m.chargeCheck("al-o", 2, 3), "2(+3) + 3(−2) = 0");
  assert.equal(m.chargeCheck("ca-o", 1, 2), "(+2) + 2(−2) = −2");
  assert.equal(m.chargeCheck("mg-n", 2, 3), "2(+2) + 3(−3) = −5");
  assert.equal(m.electrons("mg-n"), 6);
  assert.equal(m.electrons("na-cl"), 1);
  // Each nonmetal's charge is what it needs for an octet; each metal's is its valence electrons.
  for (const id of Object.keys(m.ELEMENTS)) {
    const e = m.ELEMENTS[id];
    assert.equal(e.metal ? e.charge : 8 - e.valence, e.metal ? e.valence : -e.charge, id);
  }
});

test("ion ratio: moving electrons one at a time balances only when lost = gained", () => {
  const s = m.bench("mg-n", 1, 1);
  assert.equal(m.status(s), "moving");
  assert.equal(m.move(s, 0, 0), "moved"); assert.equal(m.move(s, 0, 0), "moved");
  assert.equal(m.move(s, 0, 0), "empty", "magnesium has only 2 valence electrons");
  assert.equal(m.status(s), "add-metal");
  const t = m.bench("mg-n", 3, 2);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) assert.equal(m.move(t, i, i < 1 || (i === 1 && k === 0) ? 0 : 1), "moved");
  assert.equal(m.status(t), "balanced");
  assert.equal(m.lost(t), 6); assert.equal(m.gainedTotal(t), 6);
  assert.equal(m.smallest("mg-n", 3, 2), true);
  const u = m.bench("mg-cl", 1, 1);
  assert.equal(m.move(u, 0, 0), "moved");
  assert.equal(m.move(u, 0, 0), "full", "chlorine needs only 1");
  assert.equal(m.status(u), "add-nonmetal");
  // Twice the ratio balances too, but is not the smallest.
  const v = m.bench("na-cl", 2, 2);
  m.move(v, 0, 0); m.move(v, 1, 1);
  assert.equal(m.status(v), "balanced");
  assert.equal(m.smallest("na-cl", 2, 2), false);
  // Every Part 1 pair can be balanced within the atoms on the bench.
  for (const pair of m.ELECTRON_PAIRS) { const r = m.ratio(pair); assert.ok(r.m <= m.MAX_ATOMS && r.x <= m.MAX_ATOMS, pair); }
  for (const pair of m.CUTOUT_PAIRS) { const r = m.ratio(pair); assert.ok(2 * r.m <= m.MAX_PIECES || r.m <= m.MAX_PIECES, pair); }
});

test("ion ratio: every formula question has four different choices, one right, and the mistakes are named", () => {
  for (const pair of m.ELECTRON_PAIRS.concat(m.CUTOUT_PAIRS, m.BANK)) {
    const c = m.choices(pair);
    assert.equal(c.length, 4, pair);
    assert.equal(new Set(c.map(x => x.formula)).size, 4, pair);
    assert.deepEqual(c.filter(x => x.key === null).map(x => x.formula), [m.answer(pair)], pair);
    c.filter(x => x.key !== null).forEach(x => assert.notEqual(m.total(pair, x.m, x.x) === 0 && m.gcd(x.m, x.x) === 1, true, pair + " " + x.formula));
  }
  assert.deepEqual(m.choices("mg-n").map(x => [x.formula, x.key]), [["Mg₃N₂", null], ["Mg₂N₃", "swap"], ["MgN", "one"], ["Mg₆N₄", "double"]]);
  assert.deepEqual(m.choices("ca-o").map(x => x.key), [null, "unreduced", "near", "near"]);
});

test("ion ratio: every round has six different compounds, each ratio shape, no metal more than twice and no Part 1 or 2 pair", () => {
  assert.equal(m.BANK.length, 40);
  for (const seed of SEEDS) {
    const r = m.generate(seed).round;
    assert.equal(r.length, m.ROUND, String(seed));
    assert.equal(new Set(r).size, 6, String(seed));
    for (const k of m.KINDS) assert.ok(r.some(p => m.kind(p) === k), seed + " " + k);
    const metals = {};
    r.forEach(p => { const id = p.split("-")[0]; metals[id] = (metals[id] || 0) + 1; });
    assert.ok(Object.values(metals).every(n => n <= 2), String(seed));
    assert.ok(r.every(p => m.ELECTRON_PAIRS.indexOf(p) < 0 && m.CUTOUT_PAIRS.indexOf(p) < 0), String(seed));
  }
});

test("ion ratio: the worksheet run (seed 1234) and the Lab check run (2026) match the answer key", () => {
  const notes = teacherKey("ion-ratio-lab");
  assert.deepEqual(m.generate(1234).round.map(m.answer), ["MgBr₂", "KF", "Li₃P", "CaI₂", "Na₃P", "Ca₃P₂"]);
  m.generate(1234).round.forEach((p, i) => {
    const r = m.ratio(p);
    assert.ok(keyHas(notes, "| " + (i + 1) + " | ") && keyHas(notes, "| " + m.answer(p) + " | " + m.chargeCheck(p, r.m, r.x) + " |"), p);
  });
  assert.deepEqual(m.generate(2026).round.map(m.answer), ["Ca₃P₂", "CaS", "MgF₂", "Li₂S", "KI", "AlI₃"]);
  assert.ok(keyHas(notes, "(Ca₃P₂, CaS, MgF₂, Li₂S, KI, AlI₃)"));
  for (const pair of m.ELECTRON_PAIRS.concat(m.CUTOUT_PAIRS)) assert.ok(keyHas(notes, "| " + m.answer(pair) + " | "), pair);
});

test("ion ratio: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("ion-ratio-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("ion ratio: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("ion-ratio-lab/lab.js");
  const used = new Set();
  // t("...") and tc("...") are translated on the spot; w("...") marks English kept in a table and translated later.
  for (const match of lab.matchAll(/\b(?:t|tc|w)\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  // The section tags (Claim, Evidence, Reasoning) are looked up capitalized in Copy my data.
  ["Claim", "Evidence", "Reasoning"].forEach(x => used.add(x));
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("ion-ratio-lab/index.html");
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
    assert.doesNotMatch(en, /[–—]/, en);
    assert.doesNotMatch(sp, /[–—]/, sp);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    // Names go in as lowercase placeholders; tc() capitalizes the whole sentence.
    assert.doesNotMatch(en + sp, /\{[A-Z]\w*\}/, en);
  }
});

test("ion ratio: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["diagramas de puntos de lewis", "electrones de valencia", "octeto", "lugar abierto", "ceder", "subíndices", "ion cloruro",
    "ion de sodio", "red cristalina", "unidad fórmula", "enlace iónico", "enlace covalente", "relación", "la relación más pequeña de números enteros",
    "recorte", "pestaña", "muesca", "los bordes encajan", "banco de palabras", "afirmación", "evidencia", "razonamiento", "número de ensayo"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /\bión\b|proporción|cociente/, "ion without an accent; relación for the ratio (Style Kit)");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Ion Ratio Lab \(ion-ratio-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de la relación de iones", "recorte", "pestaña", "muesca", "los bordes encajan"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("ion ratio: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("ion-ratio-lab/" + f), /[—–]/, f);
  }
  const html = read("ion-ratio-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("ion-ratio-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("ion-ratio-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-ir-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/ion-ratio-lab\/\?lang=es"/);
  for (const lesson of ["unit-3-ionic-bonding/lewis-structures/", "unit-3-ionic-bonding/valence-electrons-and-predicting-charge/", "unit-3-ionic-bonding/binary-compounds/"]) {
    assert.ok(html.includes("https://zornscience.org/science/chemistry/" + lesson), lesson);
  }
  const lab = read("ion-ratio-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-3-ionic-bonding\/lewis-structures\/";/);
  // No typed answer boxes: only buttons and radios.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"/);
  assert.match(read("index.html"), /<a href="ion-ratio-lab\/">Ion Ratio Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "ion-ratio-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("ion-ratio-lab").prefix, "IRLC");
});
