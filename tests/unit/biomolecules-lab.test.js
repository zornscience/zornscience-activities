"use strict";
// Biomolecules Food Testing Lab: the samples and their colors, the rows of each part, the run generator, judging the
// mystery foods, and the page's text and wiring. Expected colors, directions and foods are written out here from
// common school food-test results, not taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../biomolecules-lab/model.js");
const data = require("../../biomolecules-lab/data.js");
const lc = require("../../biomolecules-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
// The nutrients in each food: [sugar, starch, protein, fat] as true or false.
const FOOD_NUTRIENTS = {milk: "sugar protein fat", applejuice: "sugar", potato: "starch", yogurt: "sugar protein", avocado: "fat",
  peanuts: "protein fat", beans: "starch protein", chips: "starch fat", banana: "sugar starch"};
const NAME = {applejuice: "Apple juice", potato: "Potato", yogurt: "Nonfat yogurt", avocado: "Avocado", peanuts: "Peanuts",
  beans: "Cooked beans", chips: "Tortilla chips", banana: "Banana"};
const SHORT = {sugar: "sugar", starch: "starch", protein: "protein", fat: "fat"};

// ---- The science --------------------------------------------------------------------------------------------------
test("biomolecules: the negatives and the color scales match the classic food tests", () => {
  assert.deepEqual(m.TESTS, ["sugar", "starch", "protein", "fat"]);
  const colors = t => Object.keys(m.COLORS[t]).map(n => m.COLORS[t][n][0]);
  assert.deepEqual(colors("sugar"), ["blue", "green", "yellow", "orange", "brick red"]);
  assert.deepEqual(colors("starch"), ["yellow-brown", "dark blue", "blue-black"]);
  assert.deepEqual(colors("protein"), ["blue", "light violet", "purple"]);
  assert.deepEqual(colors("fat"), ["no spot", "see-through spot"]);
  for (const t of m.TESTS) {
    assert.deepEqual(Object.keys(m.MEANINGS[t]), Object.keys(m.COLORS[t]), t);
    for (const hex of Object.values(m.COLORS[t]).map(c => c[1])) assert.match(hex, /^#[0-9a-f]{6}$/);
  }
  // Every level every sample uses has a color and a meaning.
  for (const [sample, levels] of Object.entries(m.SAMPLES)) {
    assert.equal(levels.length, 4, sample);
    m.TESTS.forEach((t, i) => { const r = m.result(sample, t); assert.ok(r.color && r.hex && r.meaning, sample + " " + t); assert.equal(r.level, levels[i]); assert.equal(r.positive, levels[i] > 0); });
  }
  // Water is negative for everything; starch and egg white stay blue in the sugar test; glucose stays yellow-brown with iodine.
  for (const t of m.TESTS) assert.equal(m.result("water", t).positive, false, t);
  for (const s of ["starch05", "starch1", "starch2", "egg1", "egg5", "gelatin1", "oil", "butter"]) assert.equal(m.result(s, "sugar").color, "blue", s);
  for (const s of ["glucose05", "glucose1", "glucose2", "egg1", "egg5"]) assert.equal(m.result(s, "starch").color, "yellow-brown", s);
  for (const s of ["glucose1", "starch1", "oil"]) assert.equal(m.result(s, "protein").color, "blue", s);
  // More glucose, further toward brick red; more egg white, darker violet.
  assert.deepEqual(["glucose05", "glucose1", "glucose2"].map(s => m.result(s, "sugar").color), ["green", "yellow", "brick red"]);
  assert.deepEqual(["egg1", "egg5"].map(s => m.result(s, "protein").color), ["light violet", "purple"]);
  assert.equal(m.result("starch2", "starch").color, "blue-black");
  assert.equal(m.result("oil", "fat").color, "see-through spot");
  // The foods: which tests are positive.
  for (const [food, list] of Object.entries(FOOD_NUTRIENTS)) assert.deepEqual(m.nutrients(food), list.split(" "), food);
  assert.equal(m.EXAMPLE_FOOD, "milk");
  assert.deepEqual(m.FOODS.slice().sort(), Object.keys(NAME).sort());
});

test("biomolecules: each part has five rows starting with water, and the directions match the levels", () => {
  assert.deepEqual(m.ROWS, {
    sugar: ["water", "glucose1", "glucose05", "glucose2", "starch1"],
    starch: ["water", "glucose1", "starch05", "starch2", "egg1"],
    protein: ["water", "egg5", "egg1", "gelatin1", "glucose1"],
    fat: ["water", "oil", "butter", "glucose1", "egg1"]
  });
  const DIRS = {sugar: ["up", "down", "up", "down"], starch: ["same", "up", "up", "down"], protein: ["up", "down", "same", "down"], fat: ["up", "same", "down", "same"]};
  for (const t of m.TESTS) {
    assert.equal(m.rowDirection(t, 0), null);
    assert.deepEqual([1, 2, 3, 4].map(i => m.rowDirection(t, i)), DIRS[t], t);
    assert.ok(new Set(DIRS[t]).size >= 2, t + " has more than one right answer");
  }
  // Every part has a positive and a negative after the example, so no part is all one color.
  for (const t of m.TESTS) {
    const pos = m.ROWS[t].slice(1).map(s => m.result(s, t).positive);
    assert.ok(pos.includes(true) && pos.includes(false), t);
  }
  const notes = teacherKey("biomolecules-lab");
  const word = {up: "↑ More", same: "→ Same", down: "↓ Less"};
  for (const t of m.TESTS) assert.ok(keyHas(notes, t + " test " + DIRS[t].map(d => word[d]).join(", ")), t);
});

test("biomolecules: 4,000 runs give three different mystery foods, never milk, and every food occurs", () => {
  const seen = new Set();
  for (const seed of SEEDS) {
    const run = m.generate(seed), foods = m.MYSTERY.map(id => run.foods[id]);
    assert.equal(new Set(foods).size, 3, String(seed));
    for (const f of foods) { assert.ok(m.FOODS.includes(f), f); seen.add(f); }
    assert.deepEqual(m.foodRows(run), ["milk"].concat(foods));
    assert.equal(m.foodDirection(run, 0), null);
    for (const i of [1, 2, 3]) {
      const before = m.nutrients(m.foodRows(run)[i - 1]).length, after = m.nutrients(foods[i - 1]).length;
      assert.equal(m.foodDirection(run, i), after > before ? "up" : after < before ? "down" : "same");
    }
  }
  assert.deepEqual([...seen].sort(), m.FOODS.slice().sort());
});

test("biomolecules: no two foods share a set of nutrients, and judging names the test that tells them apart", () => {
  const sets = m.FOODS.map(f => m.nutrients(f).join("+"));
  assert.equal(new Set(sets).size, sets.length);
  const all = [[], ["sugar"], ["starch"], ["protein"], ["fat"], ["sugar", "starch"], ["sugar", "protein"], ["sugar", "fat"], ["starch", "protein"],
    ["starch", "fat"], ["protein", "fat"], ["sugar", "starch", "protein"], ["sugar", "starch", "protein", "fat"]];
  for (const seed of SEEDS.slice(0, 300)) {
    const run = m.generate(seed);
    for (const id of m.MYSTERY) {
      const food = run.foods[id], right = m.nutrients(food);
      assert.deepEqual(m.judgeNutrients(run, id, right.slice().reverse()), {ok: true});
      for (const picks of all) {
        const r = m.judgeNutrients(run, id, picks);
        if (picks.join() === right.join()) { assert.deepEqual(r, {ok: true}); continue; }
        assert.equal(r.ok, false);
        assert.equal(right.includes(r.test), !picks.includes(r.test), "the named test is one the student got wrong");
        assert.equal(r.said, picks.includes(r.test));
      }
      // Wrong foods offered: never the right one, all different, and each told apart by a test.
      const others = m.otherFoods(run, id, 3, 41);
      assert.equal(new Set(others).size, 3);
      for (const f of others) { assert.notEqual(f, food); assert.ok(m.differs(f, food), f + " " + food); }
      assert.equal(m.differs(food, food), null);
      // Wrong nutrient sets: four, each one nutrient off, none right.
      const wrong = m.wrongSets(food);
      assert.equal(wrong.length, 4);
      assert.equal(new Set(wrong.map(s => s.join())).size, 4);
      for (const s of wrong) assert.equal(m.judgeNutrients(run, id, s).ok, false);
    }
  }
});

test("biomolecules: the worksheet run, run 2026 and the other runs match the answer key", () => {
  const notes = teacherKey("biomolecules-lab");
  const ws = m.generate(1234);
  assert.deepEqual(ws.foods, {a: "applejuice", b: "beans", c: "banana"});
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const setText = list => !list.length ? "None of the four nutrients" : list.length === 1 ? cap(list[0] === "sugar" ? "simple sugar" : list[0]) + " only"
    : cap(list.map(x => x === "sugar" ? "simple sugar" : x).join(" and "));
  for (const id of m.MYSTERY) {
    const food = ws.foods[id];
    const row = "| Mystery food " + id.toUpperCase() + " | " + m.TESTS.map(t => m.result(food, t).color).join(" | ") + " | " + setText(m.nutrients(food)) + " | " + NAME[food] + " |";
    assert.ok(keyHas(notes, row), row);
  }
  assert.deepEqual(m.generate(2026).foods, {a: "avocado", b: "yogurt", c: "beans"});
  assert.ok(keyHas(notes, "Run 2026: Mystery food A is avocado (fat only), Mystery food B is nonfat yogurt (simple sugar and protein) and Mystery food C is cooked beans (starch and protein)."));
  for (const seed of [1234, 2026, 1, 4, 5]) {
    const r = m.generate(seed);
    const cell = f => NAME[f] + " (" + m.nutrients(f).map(n => SHORT[n]).join(", ") + ")";
    const row = "| " + seed + " | " + m.MYSTERY.map(id => cell(r.foods[id])).join(" | ") + " |";
    assert.ok(keyHas(notes, row), row);
  }
  // The known rows and milk.
  for (const t of m.TESTS) for (const s of m.ROWS[t]) assert.ok(keyHas(notes, m.result(s, t).color), s);
  assert.ok(keyHas(notes, "sugar test yellow, starch test yellow-brown, protein test light violet, fat test see-through spot"));
  assert.deepEqual(m.TESTS.map(t => m.result("milk", t).color), ["yellow", "yellow-brown", "light violet", "see-through spot"]);
});

test("biomolecules: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  assert.throws(() => m.level("nope", "sugar"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("biomolecules-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("biomolecules: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("biomolecules-lab/lab.js"), adapter = read("biomolecules-lab/labcheck.js");
  const used = new Set();
  // t("...") is translated on the spot; w("...") marks English kept in a table and translated later with t().
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  // The Lab check adapter translates its own tables, the model's color and meaning words and a few templates.
  for (const match of adapter.matchAll(/\btext\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(match[1]);
  [lc.SAMPLES, lc.NUTRIENTS, lc.TESTS].forEach(table => Object.values(table).forEach(x => used.add(x)));
  for (const t of m.TESTS) { Object.values(m.COLORS[t]).forEach(c => used.add(c[0])); Object.values(m.MEANINGS[t]).forEach(x => used.add(x)); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("biomolecules-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k) && !shared.includes(k)), []);
  // Static text in the page.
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
});

test("biomolecules: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["azúcar simple", "almidón", "proteína", "grasa", "lípido", "glucosa", "clara de huevo", "aceite vegetal", "tubo de ensayo",
    "gradilla", "lentes de seguridad", "número de ensayo", "ejemplo resuelto", "predicción", "reactivo de benedict", "lugol", "reactivo de biuret",
    "papel estraza", "mancha translúcida", "baño maría", "rojo ladrillo", "café amarillento", "azul negro", "control negativo", "indicador",
    "alimento misterioso", "grenetina", "totopos", "cacahuates", "frijoles cocidos", "aguacate", "plátano", "papa"]) {
    assert.ok(all.includes(term), term);
  }
  assert.equal(es["Biomolecules Food Testing Lab"], "Laboratorio de biomoléculas en los alimentos");
  assert.equal(es["Lab check"], "Comprobación del laboratorio");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Biomolecules Food Testing Lab \(biomolecules-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de biomoléculas en los alimentos", "reactivo de Benedict", "reactivo de Biuret", "papel estraza", "mancha translúcida",
    "baño María", "rojo ladrillo", "café amarillento", "azul negro", "control negativo / control positivo", "alimento misterioso", "grenetina"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("biomolecules: the design for low-reading freshmen and English learners is in place", () => {
  const lab = read("biomolecules-lab/lab.js");
  // A 1-tap prediction (up, same, down) before Run, which stays disabled until one is chosen.
  assert.match(lab, /\["up", "same", "down"\]\.forEach/);
  assert.match(lab, /disabled: !o\.value/);
  // A worked Row 1 example trial button in every part.
  assert.equal((lab.match(/t\("Run the example trial \(Row 1\)"\)/g) || []).length, 2);
  // A key terms bar of 4 to 6 terms, each with a short gloss and the other language's word.
  const terms = lab.slice(lab.indexOf("const TERMS = ["), lab.indexOf("];", lab.indexOf("const TERMS = [")));
  const count = (terms.match(/^\s*\["/gm) || []).length;
  assert.ok(count >= 4 && count <= 6, String(count));
  for (const match of terms.matchAll(/w\("([^"]+)"\), w\("([^"]+)"\)/g)) {
    assert.ok(match[2].split(" ").length <= 16, "a short gloss: " + match[2]);
    assert.ok(Object.hasOwn(data.copy.es, match[1]), match[1]);
  }
  // 3 to 5 single-variable trials per part.
  for (const t of m.TESTS) assert.ok(m.ROWS[t].length - 1 >= 3 && m.ROWS[t].length <= 5, t);
  assert.ok(lab.includes('t("Only the sample changes. Everything else stays the same.")'));
});

test("biomolecules: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("biomolecules-lab/" + f), /[—–]/, f);
  }
  const html = read("biomolecules-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("biomolecules-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("biomolecules-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-bm-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/biomolecules-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/biology/unit-5-molecules-of-life/monomers-and-polymers/"));
  const lab = read("biomolecules-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/biology\/unit-5-molecules-of-life\/monomers-and-polymers\/";/);
  // No typed answer boxes: only buttons and radios.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"|type: "number"/);
  // Every swatch class the tables use has a style, and it matches the model's color.
  const css = read("biomolecules-lab/lab.css");
  for (const t of m.TESTS) for (const [n, c] of Object.entries(m.COLORS[t])) {
    assert.ok(css.includes(".zsa-bm-swatch--" + t + "-" + n + " {background:" + c[1] + ";}"), t + n);
  }
  assert.match(read("index.html"), /<a href="biomolecules-lab\/">Biomolecules Food Testing Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "biomolecules-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("biomolecules-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("biomolecules-lab").prefix, "BMLC");
});
