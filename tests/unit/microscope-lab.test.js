"use strict";
// Virtual Microscope and Cell Structure Lab: the rows of each part, the slide generator, the values and directions, the
// focus knob, and the page's text and wiring. Expected directions and cell parts are written out here from the
// biology (onion, cheek, Elodea and bacteria cells; a pancreas cell's organelles), not taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../microscope-lab/model.js");
const data = require("../../microscope-lab/data.js");
const lc = require("../../microscope-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const DIRS = {1: ["down", "down"], 2: ["down", "up", "down"], 3: ["up", "up", "down"], 4: ["same", "down", "down"]};

// ---- The science --------------------------------------------------------------------------------------------------
test("microscope: each part's rows, and each row changes one thing from the row above", () => {
  const short = tr => tr.kind === "scope" ? tr.slide + "@" + tr.mag : tr.broken;
  assert.deepEqual([1, 2, 3, 4].map(n => m.PARTS[n].map(short)), [
    ["onion@40", "onion@100", "onion@400"], ["onion@400", "cheek@400", "elodea@400", "bacteria@400"],
    ["cheek@400", "onion@400", "elodea@400", "bacteria@400"], ["none", "lysosomes", "mitochondria", "golgi"]]);
  for (const n of [1, 2, 3, 4]) {
    for (let i = 1; i < m.PARTS[n].length; i++) {
      const a = m.PARTS[n][i - 1], b = m.PARTS[n][i];
      const changed = ["slide", "mag", "broken"].filter(k => a[k] !== b[k]);
      assert.equal(changed.length, 1, n + " row " + (i + 1) + ": " + changed);
    }
  }
  // A school microscope: the field of view shrinks as magnification grows (field number 18 mm).
  assert.deepEqual([40, 100, 400].map(x => m.FIELD[x] * x / 10), [18000, 18000, 18000]);
});

test("microscope: the directions, cell parts and organelle effects match the biology for 4,000 runs", () => {
  const PARTS = {cheek: [true, false, false, 1, "animal"], onion: [true, true, false, 2, "plant"], elodea: [true, true, true, 3, "plant"], bacteria: [false, true, false, 1, "prokaryotic"]};
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    assert.ok(run.size.onion >= 200 && run.size.onion <= 250, String(seed));
    assert.ok(run.size.cheek >= 50 && run.size.cheek <= 70, String(seed));
    assert.ok(run.size.elodea >= 80 && run.size.elodea <= 110, String(seed));
    assert.ok(run.size.bacteria >= 2 && run.size.bacteria <= 4, String(seed));
    assert.ok(run.protein >= 40 && run.protein <= 50, String(seed));
    for (const n of [1, 2, 3, 4]) {
      assert.equal(m.rowDirection(run, n, 0), null);
      assert.deepEqual(m.PARTS[n].slice(1).map((_, i) => m.rowDirection(run, n, i + 1)), DIRS[n], seed + " part " + n);
    }
    for (const tr of m.PARTS[3]) {
      const r = m.result(run, tr);
      assert.deepEqual([r.nucleus, r.wall, r.chloroplasts, r.parts, r.type], PARTS[tr.slide], seed + " " + tr.slide);
    }
    const cell = m.PARTS[4].map(tr => m.result(run, tr));
    assert.deepEqual(cell.map(r => r.atp), ["high", "high", "low", "high"]);
    assert.deepEqual(cell.map(r => r.buildup), ["none", "wastes", "none", "protein"]);
    assert.equal(cell[0].out, run.protein);
    assert.ok(cell[2].out > 0 && cell[2].out < cell[0].out / 5);
    assert.equal(cell[3].out, 0);
    // The focus knob: targets from 25 to 75; sharp only within 5 of the target, and no blur when sharp.
    for (const n of [1, 2, 3]) run.focus[n].forEach((target, i) => {
      assert.ok(target >= 25 && target <= 75, seed + " focus");
      assert.equal(m.sharp(run, n, i, 0), false);
      assert.equal(m.sharp(run, n, i, target + 5), true);
      assert.equal(m.sharp(run, n, i, target - 6), false);
      assert.equal(m.blur(run, n, i, target), 0);
      assert.ok(m.blur(run, n, i, 0) > 4);
    });
  }
});

test("microscope: the worksheet run, run 2026 and the other runs match the answer key", () => {
  const notes = teacherKey("microscope-lab");
  const at = (run, n, key) => m.PARTS[n].map(tr => m.result(run, tr)[key]);
  const ws = m.generate(1234);
  assert.deepEqual([ws.size.onion, ws.size.cheek, ws.size.elodea, ws.size.bacteria, ws.protein], [200, 65, 110, 4, 40]);
  const rows = [["1. Field width (µm)", at(ws, 1, "field").map(x => x.toLocaleString("en-US"))], ["1. Onion cells across (about)", at(ws, 1, "across")],
    ["2. Length of one cell (µm)", at(ws, 2, "size")], ["2. Cells across the field (about)", at(ws, 2, "across")], ["3. Parts found", at(ws, 3, "parts")],
    ["4. Protein sent out (per hour)", at(ws, 4, "out")]];
  for (const [label, values] of rows) {
    const row = "| " + label + " | " + values.join(" | ") + " |" + (values.length === 3 ? " |" : "");
    assert.ok(keyHas(notes, row), row);
  }
  for (const seed of [1234, 2026, 1, 4, 5]) {
    const r = m.generate(seed), s = r.size;
    const row = "| " + seed + " | " + [s.onion, s.cheek, s.elodea, s.bacteria].join(", ") + " | " + at(r, 1, "across").join(", ") + " | " +
      at(r, 2, "across").join(", ") + " | " + at(r, 4, "out").join(", ") + " |";
    assert.ok(keyHas(notes, row), row);
  }
  const word = {1: {down: "↓ Fewer"}, 2: {down: "↓ Smaller", up: "↑ Bigger"}, 3: {up: "↑ More", down: "↓ Fewer"}, 4: {same: "→ Same", down: "↓ Less"}};
  for (const n of [1, 2, 3, 4]) {
    const text = "part " + n + " " + DIRS[n].map(d => word[n][d]).join(", ");
    assert.ok(keyHas(notes, text), text);
  }
});

test("microscope: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  assert.throws(() => m.result(m.generate(1), {kind: "scope", slide: "frog", mag: 400}));
  assert.throws(() => m.result(m.generate(1), {kind: "cell", broken: "nucleus"}));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("microscope-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("microscope: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("microscope-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("microscope-lab/index.html");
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
  const keys = [...read("microscope-lab/data.js").matchAll(/^ {4}"((?:[^"\\]|\\.)*)":/gm)].map(x => x[1]);
  assert.equal(new Set(keys).size, keys.length);
});

test("microscope: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["núcleo", "organelo", "pared celular", "cloroplastos", "mitocondrias", "aparato de golgi", "lisosomas", "procariota", "eucariota",
    "aumento", "campo visual", "tornillo de enfoque", "epidermis de cebolla", "células de la mejilla", "hoja de elodea", "bacterias del yogur",
    "barra de escala", "enfocado", "desenfocado", "platina", "número de ensayo", "ejemplo resuelto", "predicción"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /orgánulo|magnificación|procarionte|yogurt/, "organelo, aumento, procariota and yogur");
  assert.equal(es["Virtual Microscope and Cell Structure Lab"], "Laboratorio de microscopio virtual y estructura celular");
  assert.equal(es["Lab check"], "Comprobación del laboratorio");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Virtual Microscope and Cell Structure Lab \(microscope-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de microscopio virtual y estructura celular", "aumento", "campo visual", "tornillo de enfoque", "epidermis de cebolla",
    "células de la mejilla", "hoja de elodea", "bacterias del yogur"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("microscope: the design for low-reading freshmen and English learners is in place", () => {
  const lab = read("microscope-lab/lab.js");
  assert.match(lab, /\["up", "same", "down"\]\.forEach/);
  assert.match(lab, /disabled: !o\.value/);
  assert.equal((lab.match(/t\("Run the example trial \(Row 1\)"\)/g) || []).length, 1);
  const terms = lab.slice(lab.indexOf("const TERMS = ["), lab.indexOf("];", lab.indexOf("const TERMS = [")));
  const count = (terms.match(/^\s*\["/gm) || []).length;
  assert.ok(count >= 4 && count <= 6, String(count));
  for (const match of terms.matchAll(/w\("([^"]+)"\), w\("([^"]+)"\)/g)) {
    assert.ok(match[2].split(" ").length <= 16, "a short gloss: " + match[2]);
    assert.ok(Object.hasOwn(data.copy.es, match[1]), match[1]);
  }
  for (const n of [1, 2, 3, 4]) assert.ok(m.PARTS[n].length >= 3 && m.PARTS[n].length <= 5, String(n));
  assert.ok(lab.includes('w("Only the magnification changes. The slide stays the same.")'));
});

test("microscope: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("microscope-lab/" + f), /[—–]/, f);
  }
  const html = read("microscope-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("microscope-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("microscope-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-vm-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/microscope-lab\/\?lang=es"/);
  const lab = read("microscope-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/biology\/unit-6-cells-and-homeostasis\/prokaryotic-and-eukaryotic-cells\/";/);
  // The only input is the focus knob, a slider; nothing is typed.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "number"/);
  assert.equal((lab.match(/type: "range"/g) || []).length, 1);
  assert.match(read("index.html"), /<a href="microscope-lab\/">Virtual Microscope and Cell Structure Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "microscope-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("microscope-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("microscope-lab").prefix, "VMLC");
});
