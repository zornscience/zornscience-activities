"use strict";
// Meiosis and Crossing Over Lab: the rows of each part, the model cell generator, the values and directions, and the
// page's text and wiring. Expected directions are written out here from the biology (DNA copied once and two divisions,
// independent assortment, crossing over between linked genes, nondisjunction in meiosis I and II), not taken from the
// model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../meiosis-lab/model.js");
const data = require("../../meiosis-lab/data.js");
const lc = require("../../meiosis-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const DIRS = {1: ["same", "down", "same"], 2: ["up", "up", "up"], 3: ["up", "up", "down"], 4: ["up", "up", "down"]};

// ---- The science --------------------------------------------------------------------------------------------------
test("meiosis: each part's rows, and each row changes one thing from the row above", () => {
  const short = tr => tr.kind === "stage" ? tr.stage : tr.kind === "pairs" ? "p" + tr.pairs : tr.kind === "genes" ? "d" + tr.distance : tr.error;
  assert.deepEqual([1, 2, 3, 4].map(n => m.PARTS[n].map(short)), [
    ["start", "copied", "meiosis1", "meiosis2"], ["p1", "p2", "p3", "p4"], ["d10", "d20", "d40", "d4"], ["none", "meiosis2", "meiosis1", "none"]]);
  for (const n of [1, 2, 3, 4]) {
    for (let i = 1; i < m.PARTS[n].length; i++) {
      const a = m.PARTS[n][i - 1], b = m.PARTS[n][i];
      const changed = ["stage", "pairs", "distance", "error"].filter(k => a[k] !== b[k]);
      assert.equal(changed.length, 1, n + " row " + (i + 1) + ": " + changed);
    }
  }
  assert.equal(m.LENGTH, 50);
});

test("meiosis: halving, assortment, crossing over and nondisjunction hold for 4,000 runs", () => {
  for (const seed of SEEDS) {
    const run = m.generate(seed), n = run.pairs;
    assert.ok(n >= 2 && n <= 4, String(seed));
    assert.ok(run.stuck >= 1 && run.stuck <= n, String(seed));
    for (const k of [1, 2, 3, 4]) {
      assert.equal(m.rowDirection(run, k, 0), null);
      assert.deepEqual(m.PARTS[k].slice(1).map((_, i) => m.rowDirection(run, k, i + 1)), DIRS[k], seed + " part " + k);
    }
    // Part 1: copied once (DNA 2 to 4, chromosomes stay 2n), then two divisions: 2n, 2n, n, n in 1, 1, 2, 4 cells.
    const stages = m.PARTS[1].map(tr => m.result(run, tr));
    assert.deepEqual(stages.map(r => r.chromosomes), [2 * n, 2 * n, n, n]);
    assert.deepEqual(stages.map(r => r.cells), [1, 1, 2, 4]);
    assert.deepEqual(stages.map(r => r.dna), [2, 4, 2, 1]);
    assert.deepEqual(stages.map(r => r.copies), [1, 2, 2, 1]);
    // Part 2: each pair sorts on its own, 2 ways each.
    assert.deepEqual(m.PARTS[2].map(tr => m.result(run, tr).kinds), [2, 4, 8, 16]);
    // Part 3: about one new combination per square of distance, in twos, never more than half.
    for (const tr of m.PARTS[3]) {
      const r = m.result(run, tr);
      assert.ok(Math.abs(r.recombinant - tr.distance) <= 2 && r.recombinant % 2 === 0 && r.recombinant >= 0 && r.recombinant <= 50, seed + " " + tr.distance);
      assert.equal(r.recombinant + r.parental, 100);
    }
    // Part 4: meiosis I error, all four wrong (two extra, two fewer); meiosis II, two wrong; the gametes still hold 4n.
    const split = m.PARTS[4].map(tr => m.result(run, tr));
    assert.deepEqual(split.map(r => r.wrong), [0, 2, 4, 0]);
    assert.deepEqual(split.map(r => [r.extra, r.fewer]), [[0, 0], [1, 1], [2, 2], [0, 0]]);
    for (const r of split) assert.equal(r.gametes.reduce((a, b) => a + b, 0), 4 * n);
    assert.deepEqual(split[3], split[0]);
  }
});

test("meiosis: the worksheet run, run 2026 and the other runs match the answer key", () => {
  const notes = teacherKey("meiosis-lab");
  const at = (run, n, key) => m.PARTS[n].map(tr => m.result(run, tr)[key]);
  const ws = m.generate(1234);
  assert.equal(ws.pairs, 2);
  const rows = [["1. Cells", at(ws, 1, "cells")], ["1. Chromosomes in each cell", at(ws, 1, "chromosomes")], ["1. DNA in each cell (units)", at(ws, 1, "dna")],
    ["2. Kinds of gametes", at(ws, 2, "kinds")], ["3. New combinations (of 100)", at(ws, 3, "recombinant")],
    ["4. Chromosomes in each gamete", at(ws, 4, "gametes").map(g => g.join(", "))], ["4. Gametes with the wrong number", at(ws, 4, "wrong")]];
  for (const [label, values] of rows) {
    const row = "| " + label + " | " + values.join(" | ") + " |";
    assert.ok(keyHas(notes, row), row);
  }
  for (const seed of [1234, 2026, 1, 4, 5]) {
    const r = m.generate(seed);
    const row = "| " + seed + " | " + r.pairs + " (" + 2 * r.pairs + ") | " + at(r, 3, "recombinant").join(", ") + " | " + m.result(r, m.PARTS[4][2]).gametes.join(", ") + " |";
    assert.ok(keyHas(notes, row), row);
  }
  const word = {up: "↑ More", same: "→ Same", down: "↓ Fewer"};
  for (const n of [1, 2, 3, 4]) {
    const text = "part " + n + " " + DIRS[n].map(d => word[d]).join(", ");
    assert.ok(keyHas(notes, text), text);
  }
});

test("meiosis: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  assert.throws(() => m.result(m.generate(1), {kind: "stage", stage: "meiosis3"}));
  assert.throws(() => m.result(m.generate(1), {kind: "genes", distance: 60}));
  assert.throws(() => m.result(m.generate(1), {kind: "split", error: "mitosis"}));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("meiosis-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("meiosis: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("meiosis-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("meiosis-lab/index.html");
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
    assert.notEqual(sp.trim(), "", en);
  }
  // No key is written twice in data.js (a second one would silently replace the first).
  const keys = [...read("meiosis-lab/data.js").matchAll(/^ {4}"((?:[^"\\]|\\.)*)":/gm)].map(x => x[1]);
  assert.equal(new Set(keys).size, keys.length);
  // "{measure}" follows "cómo será" with no article, so each Spanish measure brings its own.
  assert.match(es["Predict: compared with Row {prev} ({before}), what will the {measure} be in Row {n}?"], /¿cómo será \{measure\}/);
  for (const k of ["number of chromosomes in each cell", "number of kinds of gametes", "number of gametes with a new combination", "number of gametes with the wrong number"]) assert.match(es[k], /^(el|la) /, k);
});

test("meiosis: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["meiosis i", "meiosis ii", "mitosis", "cromosomas homólogos", "diploide", "haploide", "gameto", "cigoto", "óvulo", "espermatozoide",
    "alelos", "entrecruzamiento", "distribución independiente", "fecundación", "no disyunción", "trisomía 21", "copiado", "unidades de adn",
    "progenitor", "célula modelo", "combinación nueva", "combinaciones originales", "cuadros", "seguimiento de la meiosis",
    "número de ensayo", "ejemplo resuelto", "predicción"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /sobrecruzamiento|crossing|recombinación genética|no-disyunción|fertilización|gametas/, "the lesson terms");
  assert.equal(es["Meiosis and Crossing Over Lab"], "Laboratorio de meiosis y entrecruzamiento");
  assert.equal(es["Lab check"], "Comprobación del laboratorio");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Meiosis and Crossing Over Lab \(meiosis-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de meiosis y entrecruzamiento", "célula modelo", "combinación nueva", "cuadros",
    "seguimiento de la meiosis", "copiado"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("meiosis: the design for low-reading freshmen and English learners is in place", () => {
  const lab = read("meiosis-lab/lab.js");
  assert.match(lab, /\["up", "same", "down"\]\.forEach/);
  assert.match(lab, /disabled: !o\.value/);
  assert.equal((lab.match(/t\("Run the example trial \(Row 1\)"\)/g) || []).length, 1);
  const terms = lab.slice(lab.indexOf("const TERMS = ["), lab.indexOf("];", lab.indexOf("const TERMS = [")));
  const count = (terms.match(/^\s*\["/gm) || []).length;
  assert.ok(count >= 4 && count <= 6, String(count));
  for (const match of terms.matchAll(/w\("([^"]+)"\), w\("([^"]+)"\)/g)) {
    assert.ok(match[2].split(" ").length <= 17, "a short gloss: " + match[2]);
    assert.ok(Object.hasOwn(data.copy.es, match[1]), match[1]);
  }
  for (const n of [1, 2, 3, 4]) assert.ok(m.PARTS[n].length >= 3 && m.PARTS[n].length <= 5, String(n));
  assert.ok(lab.includes('w("Only the stage changes. It is the same cell the whole time.")'));
});

test("meiosis: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("meiosis-lab/" + f), /[—–]/, f);
  }
  const html = read("meiosis-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("meiosis-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("meiosis-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-ms-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/meiosis-lab\/\?lang=es"/);
  const lab = read("meiosis-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/biology\/unit-10-heredity\/meiosis\/";/);
  // Nothing is typed and there are no other inputs: every control is a button.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "number"|type: "range"/);
  // The landing page card sits right after Mitosis Detective.
  const home = read("index.html");
  assert.match(home, /<a href="meiosis-lab\/">Meiosis and Crossing Over Lab<\/a>/);
  assert.ok(home.indexOf('href="meiosis-lab/"') > home.indexOf('href="mitosis-lab/"'));
  assert.equal(home.slice(home.indexOf('href="mitosis-lab/"'), home.indexOf('href="meiosis-lab/"')).split('<li class="zsa-home-card">').length, 2);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "meiosis-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("meiosis-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("meiosis-lab").prefix, "MELC");
});
