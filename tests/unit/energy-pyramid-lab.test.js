"use strict";
// Energy Pyramid and Trophic Cascade Lab: the rows of each part, the ecosystem generator, the values and directions,
// and the page's text and wiring. Expected directions are written out here from the biology (the 10 percent rule,
// producers setting the energy for the chain, the sea otter cascade and Paine's sea stars), not taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../energy-pyramid-lab/model.js");
const data = require("../../energy-pyramid-lab/data.js");
const lc = require("../../energy-pyramid-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const DIRS = {1: ["down", "down", "down"], 2: ["down", "up", "down"], 3: ["down", "up", "up"], 4: ["down", "down", "up"]};

// ---- The science --------------------------------------------------------------------------------------------------
test("energy pyramid: each part's rows, and each row changes one thing from the row above", () => {
  const short = tr => tr.kind === "level" ? "L" + tr.level : tr.kind === "year" ? tr.year : tr.kind === "bay" ? "otters" + tr.otters : tr.removed;
  assert.deepEqual([1, 2, 3, 4].map(n => m.PARTS[n].map(short)), [
    ["L1", "L2", "L3", "L4"], ["normal", "drought", "wet", "verydry"], ["otters20", "otters0", "otters6", "otters20"], ["none", "snails", "seastars", "seaweed"]]);
  for (const n of [1, 2, 3, 4]) {
    for (let i = 1; i < m.PARTS[n].length; i++) {
      const a = m.PARTS[n][i - 1], b = m.PARTS[n][i];
      const changed = ["level", "year", "otters", "removed"].filter(k => a[k] !== b[k]);
      assert.equal(changed.length, 1, n + " row " + (i + 1) + ": " + changed);
    }
  }
  assert.deepEqual(m.LEVELS, ["grass", "grasshoppers", "mice", "snakes"]);
  assert.deepEqual(m.YEARS, {normal: 1, drought: 0.5, wet: 1.5, verydry: 0.2});
});

test("energy pyramid: the 10 percent rule, the directions and the cascade hold for 4,000 runs", () => {
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    assert.ok(run.grass >= 6000 && run.grass <= 15000 && run.grass % 1000 === 0, String(seed));
    assert.ok(run.urchins >= 40 && run.urchins <= 60, String(seed));
    assert.ok(run.species >= 14 && run.species <= 18, String(seed));
    assert.ok(run.count.seastars >= 2 && run.count.seastars <= 4, String(seed));
    assert.ok(run.count.snails >= 150 && run.count.snails > 30 * run.count.seastars, String(seed));
    for (const n of [1, 2, 3, 4]) {
      assert.equal(m.rowDirection(run, n, 0), null);
      assert.deepEqual(m.PARTS[n].slice(1).map((_, i) => m.rowDirection(run, n, i + 1)), DIRS[n], seed + " part " + n);
    }
    // Part 1: each level stores exactly a tenth of the level below; the rest (90%) is not passed on.
    const levels = m.PARTS[1].map(tr => m.result(run, tr));
    assert.deepEqual(levels.map(r => r.energy), [run.grass, run.grass / 10, run.grass / 100, run.grass / 1000]);
    assert.deepEqual(levels.map(r => r.share), [100, 10, 1, 0.1]);
    assert.deepEqual(levels.map(r => r.lost), [run.grass * 9 / 10, run.grass * 9 / 100, run.grass * 9 / 1000, null]);
    // Part 2: the mice get a hundredth of the grass energy, whatever the year, in whole kcal.
    for (const tr of m.PARTS[2]) {
      const r = m.result(run, tr);
      assert.equal(r.mice * 100, r.grass, seed + " " + tr.year);
      assert.ok(Number.isInteger(r.mice), seed + " " + tr.year);
      assert.equal(r.grass, run.grass * m.YEARS[tr.year]);
    }
    // Part 3: fewer otters, more urchins, less kelp; the same otters give the same bay.
    const bay = m.PARTS[3].map(tr => m.result(run, tr));
    assert.ok(bay[1].urchins > bay[2].urchins && bay[2].urchins > bay[0].urchins, String(seed));
    assert.deepEqual(bay[3], bay[0]);
    assert.equal(bay[1].urchins, run.urchins);
    // Part 4: only the sea stars are a keystone: about half the species are lost, and mussels take over.
    const shore = m.PARTS[4].map(tr => m.result(run, tr));
    assert.deepEqual(shore.map(r => r.species), [run.species, run.species - 1, Math.ceil(run.species / 2), run.species - 1]);
    assert.deepEqual(shore.map(r => r.takeover), ["none", "none", "mussels", "none"]);
    assert.deepEqual(shore.map(r => r.count), [0, run.count.snails, run.count.seastars, run.count.seaweed]);
  }
});

test("energy pyramid: the worksheet run, run 2026 and the other runs match the answer key", () => {
  const notes = teacherKey("energy-pyramid-lab");
  const at = (run, n, key) => m.PARTS[n].map(tr => m.result(run, tr)[key]);
  const ws = m.generate(1234);
  assert.deepEqual([ws.grass, ws.urchins, ws.species, ws.count.snails, ws.count.seastars, ws.count.seaweed], [6000, 54, 18, 250, 2, 30]);
  const fmt = x => typeof x === "number" ? x.toLocaleString("en-US") : x;
  const rows = [["1. Energy stored (kcal)", at(ws, 1, "energy").map(fmt)], ["1. Not passed on (kcal)", at(ws, 1, "lost").map(x => x === null ? "Top level" : fmt(x))],
    ["2. Grass energy (kcal)", at(ws, 2, "grass").map(fmt)], ["2. Energy reaching the mice (kcal)", at(ws, 2, "mice")],
    ["3. Sea urchins", at(ws, 3, "urchins")], ["3. Kelp plants", at(ws, 3, "kelp")], ["4. Species left after 3 years", at(ws, 4, "species")]];
  for (const [label, values] of rows) {
    const row = "| " + label + " | " + values.join(" | ") + " |";
    assert.ok(keyHas(notes, row), row);
  }
  for (const seed of [1234, 2026, 1, 4, 5]) {
    const r = m.generate(seed);
    const row = "| " + seed + " | " + r.grass + " | " + at(r, 2, "mice").join(", ") + " | " + at(r, 3, "urchins").join(", ") + " | " +
      at(r, 3, "kelp").join(", ") + " | " + at(r, 4, "species").join(", ") + " |";
    assert.ok(keyHas(notes, row), row);
  }
  const word = {1: {down: "↓ Less"}, 2: {down: "↓ Less", up: "↑ More"}, 3: {up: "↑ More", down: "↓ Fewer"}, 4: {up: "↑ More", down: "↓ Fewer"}};
  for (const n of [1, 2, 3, 4]) {
    const text = "part " + n + " " + DIRS[n].map(d => word[n][d]).join(", ");
    assert.ok(keyHas(notes, text), text);
  }
});

test("energy pyramid: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  assert.throws(() => m.result(m.generate(1), {kind: "level", level: 5}));
  assert.throws(() => m.result(m.generate(1), {kind: "shore", removed: "mussels"}));
  assert.throws(() => m.result(m.generate(1), {kind: "year", year: "flood"}));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("energy-pyramid-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("energy pyramid: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("energy-pyramid-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("energy-pyramid-lab/index.html");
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
  const keys = [...read("energy-pyramid-lab/data.js").matchAll(/^ {4}"((?:[^"\\]|\\.)*)":/gm)].map(x => x[1]);
  assert.equal(new Set(keys).size, keys.length);
  // "{measure}" follows "cómo será" with no article, so each Spanish measure brings its own.
  assert.match(es["Predict: compared with Row {prev} ({before}), what will the {measure} be in Row {n}?"], /¿cómo será \{measure\}/);
  for (const k of ["energy stored", "energy reaching the mice", "number of kelp plants", "number of species"]) assert.match(es[k], /^(el|la) /, k);
});

test("energy pyramid: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["nivel trófico", "productores", "consumidores primarios", "consumidores secundarios", "consumidores terciarios", "pirámide de energía",
    "cadena alimenticia", "respiración celular", "cascada trófica", "especie clave", "nutrias marinas", "erizos de mar", "kelp", "estrellas de mar",
    "mejillones", "costa rocosa", "pasto", "saltamontes", "ratones", "serpientes", "depredadores del tope", "año de sequía", "año lluvioso",
    "área de estudio", "caracoles", "algas marinas", "bosque de kelp", "número de ensayo", "ejemplo resuelto", "predicción"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /cadena trófica|red trófica|pirámide energética|especie piedra angular|sargazo|quelpo/, "the lesson terms");
  assert.equal(es["Energy Pyramid and Trophic Cascade Lab"], "Laboratorio de pirámide de energía y cascada trófica");
  assert.equal(es["Lab check"], "Comprobación del laboratorio");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Energy Pyramid and Trophic Cascade Lab \(energy-pyramid-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de pirámide de energía y cascada trófica", "año de sequía", "año lluvioso", "área de estudio", "caracoles",
    "algas marinas", "bosque de kelp"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("energy pyramid: the design for low-reading freshmen and English learners is in place", () => {
  const lab = read("energy-pyramid-lab/lab.js");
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
  assert.ok(lab.includes('w("Only the trophic level changes. The grass stays the same.")'));
});

test("energy pyramid: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("energy-pyramid-lab/" + f), /[—–]/, f);
  }
  const html = read("energy-pyramid-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("energy-pyramid-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("energy-pyramid-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-ep-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/energy-pyramid-lab\/\?lang=es"/);
  const lab = read("energy-pyramid-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/biology\/unit-1-matter-and-energy-in-ecosystems\/energy-pyramids\/";/);
  // Nothing is typed and there are no other inputs: every control is a button.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "number"|type: "range"/);
  assert.match(read("index.html"), /<a href="energy-pyramid-lab\/">Energy Pyramid and Trophic Cascade Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "energy-pyramid-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("energy-pyramid-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("energy-pyramid-lab").prefix, "EPLC");
});
