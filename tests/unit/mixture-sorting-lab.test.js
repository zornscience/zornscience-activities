"use strict";
// Mixture Sorting Lab: the run generator, the test results, the sorting rule, the checks and the strings. Expected
// results come from particle size as the lesson Characteristics of Solutions teaches, written out here, not taken
// from the model's own helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../mixture-sorting-lab/model.js");
const data = require("../../mixture-sorting-lab/data.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const runs = SEEDS.map(seed => m.generate(seed));
const KIND = {salt: "solution", sugar: "solution", cuso4: "solution", milk: "colloid", starch: "colloid", gelatin: "colloid", sand: "suspension", chalk: "suspension"};
const EXPECT = {
  solution: {settles: false, filter: false, beam: false},
  colloid: {settles: false, filter: false, beam: true},
  suspension: {settles: true, filter: true, beam: true}
};

test("mixture sorting: every run has two of each kind, milk and both suspensions, in letters A to F, over 4,000 seeds", () => {
  const seenSets = new Set();
  for (const run of runs) {
    const tag = "seed " + run.seed;
    assert.deepEqual(run.unknowns.map(u => u.letter), ["A", "B", "C", "D", "E", "F"], tag);
    const ids = run.unknowns.map(u => u.id);
    assert.equal(new Set(ids).size, 6, tag);
    for (const kind of ["solution", "colloid", "suspension"]) assert.equal(ids.filter(id => KIND[id] === kind).length, 2, tag + " " + kind);
    for (const id of ["milk", "sand", "chalk"]) assert.ok(ids.includes(id), tag + " " + id);
    assert.ok(ids.includes("starch") !== ids.includes("gelatin"), tag);
    for (const u of run.unknowns) {
      assert.equal(u.sample.kind, KIND[u.id], tag);
      assert.deepEqual({...u.results}, EXPECT[KIND[u.id]], tag + " " + u.id);
      assert.equal(m.classify(u.results), KIND[u.id], tag);
    }
    seenSets.add(ids.slice().sort().join());
  }
  // All six possible sets of unknowns turn up, and the letters are shuffled.
  assert.equal(seenSets.size, 6);
  assert.ok(new Set(runs.map(r => r.unknowns[0].id)).size >= 7);
});
test("mixture sorting: looks alone can fool you, and settling matches the kind", () => {
  // A clear colloid (gelatin), a colored solution (copper(II) sulfate) and cloudy white suspensions that look like milk.
  assert.equal(m.sample("gelatin").clear, true);
  // Every run's second colloid (gelatin or boiled starch) is clear, so reflection 3 always has a clear colloid.
  for (const run of runs) assert.ok(run.unknowns.some(u => u.sample.kind === "colloid" && u.id !== "milk" && u.sample.clear), "seed " + run.seed);
  assert.equal(m.sample("cuso4").color, "blue");
  assert.equal(m.sample("chalk").clear, false);
  assert.equal(m.sample("chalk").color, m.sample("milk").color);
  for (const s of m.SAMPLES) {
    if (s.kind === "suspension") { assert.ok(s.settleTime > 0 && s.settleTime < m.STAND_S, s.id); assert.equal(m.settled(s, m.STAND_S), 1); assert.equal(m.settled(s, 0), 0); }
    else { assert.equal(s.settleTime, null, s.id); assert.equal(m.settled(s, m.STAND_S), 0); }
  }
  // The curdled milk behaves like a suspension.
  assert.deepEqual({...m.curdled.results}, EXPECT.suspension);
  assert.equal(m.classify(m.curdled.results), "suspension");
});
test("mixture sorting: the same seed gives the same run, and seeds normalize", () => {
  assert.deepEqual(m.generate(1234), m.generate(1234));
  assert.equal(m.normalizeSeed("-1"), 4294967295);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.equal(m.normalizeSeed(4294967296 + 5), 5);
  assert.throws(() => m.generate("x"));
  // The worksheet run.
  assert.deepEqual(m.generate(2222).unknowns.map(u => u.letter + u.id), ["Asand", "Bgelatin", "Cmilk", "Dcuso4", "Esalt", "Fchalk"]);
});
test("mixture sorting: observation, sorting and coagulation checks name each slip", () => {
  const run = m.generate(2222), u = l => m.byLetter(run, l);
  assert.equal(m.judgeObservation(u("A"), "settles", "yes").ok, true);
  assert.equal(m.judgeObservation(u("A"), "settles", "no").key, "obs-settles-yes");
  assert.equal(m.judgeObservation(u("B"), "settles", "yes").key, "obs-settles-no");
  assert.equal(m.judgeObservation(u("B"), "beam", "no").key, "obs-beam-yes");
  assert.equal(m.judgeObservation(u("D"), "beam", "yes").key, "obs-beam-no");
  assert.equal(m.judgeObservation(u("F"), "filter", "no").key, "obs-filter-yes");
  assert.equal(m.judgeObservation(u("E"), "filter", "yes").key, "obs-filter-no");
  assert.equal(m.judgeObservation(u("E"), "filter", null).key, "obs-pick");
  assert.equal(m.judgeKind(u("B"), "colloid").key, "kind-ok-colloid");
  assert.equal(m.judgeKind(u("B"), "solution").key, "kind-colloid-as-solution");
  assert.equal(m.judgeKind(u("F"), "colloid").key, "kind-suspension-as-colloid");
  assert.equal(m.judgeKind(u("D"), "colloid").key, "kind-solution-as-colloid");
  assert.equal(m.judgeKind(u("D"), "x").key, "kind-pick");
  assert.equal(m.judgeCoagulation("clump").ok, true);
  for (const c of ["dissolve", "heavy", "smaller"]) assert.equal(m.judgeCoagulation(c).key, "coag-" + c);
  assert.equal(m.judgeCoagulation(null).key, "coag-pick");
});
test("mixture sorting: every feedback key the model can return has a message, and every message is reachable", () => {
  const keys = ["obs-ok", "obs-pick", "kind-pick", "coag-ok", "coag-pick"];
  for (const t of m.TESTS) for (const v of ["yes", "no"]) keys.push("obs-" + t + "-" + v);
  for (const k of m.KINDS) { keys.push("kind-ok-" + k); for (const c of m.KINDS) if (c !== k) keys.push("kind-" + k + "-as-" + c); }
  for (const c of m.COAG) if (c !== "clump") keys.push("coag-" + c);
  assert.deepEqual(keys.slice().sort(), Object.keys(data.messages).sort());
});

test("mixture sorting: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("mixture-sorting-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  for (const match of lab.matchAll(/nextButton\([^,]+,\s*\d,\s*"([^"]+)"\)/g)) used.add(match[1]);
  // Strings that reach t() through a variable: the steps, test labels, sizes, kind names, table heads and choices.
  for (const name of ["STEPS", "TEST_LABEL", "SIZE", "WHY"]) {
    const start = lab.indexOf("const " + name + " =");
    const block = lab.slice(start, lab.indexOf(";", start));
    for (const match of block.matchAll(/"((?:[^"\\]|\\.){2,})"/g)) used.add(match[1]);
  }
  ["solution", "colloid", "suspension"].forEach(x => used.add(x));
  for (const match of lab.matchAll(/\[(?:\["[a-z-]+", "[^"]+"\],?\s*)+\]/g)) for (const pair of match[0].matchAll(/\["[a-z-]+", "([^"]+)"\]/g)) used.add(pair[1]);
  for (const match of lab.matchAll(/\[((?:"[^"]+",\s*)+"[^"]+")\]\.forEach\(h =>/g)) match[1].split(/",\s*"/).forEach(x => used.add(x.replace(/^"|"$/g, "")));
  m.SAMPLES.forEach(s => { used.add(s.name); used.add(s.color); });
  Object.values(data.messages).forEach(x => used.add(x));
  data.questions.forEach(q => { used.add(q.q); used.add(q.starter); used.add(q.model); });
  for (const s of [...used]) if (!/[A-Za-z]{2}/.test(s) || /^(#|true$|false$|settles$|filter$|beam$)/.test(s)) used.delete(s);
  const missing = [...used].filter(s => !Object.hasOwn(es, s));
  assert.deepEqual(missing, []);
  // Every Spanish entry is used (no leftovers), except the shared header and lab kit strings.
  const page = read("mixture-sorting-lab/index.html");
  const kit = require("../../shared/zsa-labkit.js").STRINGS;
  const unused = Object.keys(es).filter(k => !used.has(k) && !lab.includes(JSON.stringify(k)) && !page.includes(k.replace(/"/g, "&quot;")) && !kit.includes(k));
  assert.deepEqual(unused.filter(k => !["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."].includes(k)), []);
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
test("mixture sorting: Style Kit and live-lesson terms are used in the Spanish", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["solución", "coloide", "suspensión", "efecto tyndall", "haz de luz", "dispersar la luz", "se sedimenta", "transparente", "turbi",
    "papel filtro", "coagulación", "desconocido", "vasos de precipitados", "ensayo", "grenetina", "alumbre", "plantas potabilizadoras"]) {
    assert.ok(all.includes(term), term);
  }
  // Style Kit: ion has no accent, a solution is solución (not disolución), and the graph is gráfica.
  assert.doesNotMatch(all, /\bión\b|\bdisolución\b|\bgráfico\b/);
});
test("mixture sorting: house rules", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    const text = read("mixture-sorting-lab/" + f);
    assert.doesNotMatch(text, /[–—]/, f + " has an en or em dash");
    if (/\.js$/.test(f)) { assert.doesNotMatch(text, /innerHTML|Math\.random|localStorage|sessionStorage|fetch\(|XMLHttpRequest/, f); assert.match(text, /^\(function \(\) \{\n  "use strict";/, f); }
  }
  const html = read("mixture-sorting-lab/index.html");
  assert.doesNotMatch(html, /\sstyle="|<script>|\son[a-z]+="/);
  const version = html.match(/name="zsa-version" content="([\d.]+)"/)[1];
  for (const v of html.matchAll(/\?v=([\d.]+)/g)) assert.equal(v[1], version);
  assert.match(read("mixture-sorting-lab/README.md"), new RegExp("Version: " + version.replace(/\./g, "\\.")));
  assert.match(read("mixture-sorting-lab/TESTING.md"), new RegExp("Version: " + version.replace(/\./g, "\\.")));
  assert.match(read("index.html"), /<a href="mixture-sorting-lab\/">Mixture Sorting Lab<\/a>/);
});
