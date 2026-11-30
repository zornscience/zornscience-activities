"use strict";
// Freezing Point Depression Lab: the run generator, the cooling curves, the checks and the strings. Expected values
// are computed here from Kf, the moles and the particle counts, not with the model's own helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../freezing-point-lab/model.js");
const data = require("../../freezing-point-lab/data.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const runs = SEEDS.map(seed => m.generate(seed));
const r1 = v => Math.round(v * 10) / 10;

test("freezing point: every run is physically sensible over 4,000 seeds", () => {
  for (const run of runs) {
    const tag = "seed " + run.seed;
    assert.equal(run.waterGrams, 20.0, tag);
    assert.ok(m.MOLES.includes(run.moles), tag);
    assert.ok(Math.abs(run.molality - run.moles / 0.0200) < 1e-12, tag);
    assert.ok(m.OFFSETS.includes(run.offset), tag);
    assert.deepEqual(run.trials.map(t => t.id), ["water", "sucrose", "nacl", "cacl2"], tag);
    for (const t of run.trials) {
      // The true drop is i × 1.86 × m, and the freezing point read is the true one rounded to 0.1 °C.
      const i = {water: 0, sucrose: 1, nacl: 2, cacl2: 3}[t.id];
      assert.ok(Math.abs(t.trueDrop - i * 1.86 * run.molality) < 1e-9, tag);
      assert.equal(t.freezingPoint, r1(run.offset - i * 1.86 * run.molality) || 0, tag + " " + t.id);
      // Grams of solute are moles × molar mass.
      if (i) assert.equal(t.grams, Math.round(run.moles * t.sample.molarMass * 100) / 100, tag);
      // 61 readings every 10 s, each to 0.1 °C. It starts near room temperature and cools toward the bath.
      assert.equal(t.points.length, 61, tag);
      t.points.forEach((p, k) => { assert.equal(p.t, 10 * k, tag); assert.equal(r1(p.temp), p.temp, tag); assert.ok(p.temp > -10 && p.temp < 22, tag); });
      assert.ok(t.startReading >= 20 && t.startReading <= 21.5, tag);
      // Liquid cooling falls every reading until the dip.
      const dipIndex = t.dipTime / 10;
      for (let k = 1; k <= dipIndex; k++) assert.ok(t.points[k].temp <= t.points[k - 1].temp, tag);
      // The dip (supercooling) is 0.5 to 1.2 °C below the freezing point, then the curve jumps back up to it.
      assert.equal(t.freezeTime, t.dipTime + 10, tag);
      assert.ok(t.freezingPoint - t.dipReading >= 0.4 && t.freezingPoint - t.dipReading <= 1.3, tag);
      assert.equal(t.points[dipIndex + 1].temp, t.freezingPoint, tag);
      // The freezing point is the highest reading after the dip, and there are at least 25 readings of freezing.
      assert.ok(t.freezeTime <= 360, tag);
      assert.equal(Math.max(...t.points.slice(dipIndex + 1).map(p => p.temp)), t.freezingPoint, tag);
      // Pure water holds level; a solution drifts down slowly (never up).
      const after = t.points.slice(dipIndex + 1).map(p => p.temp);
      if (t.id === "water") assert.ok(after.every(v => v === t.freezingPoint), tag);
      else for (let k = 1; k < after.length; k++) assert.ok(after[k] <= after[k - 1], tag);
      // The start, dip and end readings never equal the freezing point, so the hints can tell the slips apart.
      assert.notEqual(t.dipReading, t.freezingPoint, tag);
      assert.notEqual(t.startReading, t.freezingPoint, tag);
    }
  }
});
test("freezing point: the drops come out about 1 : 2 : 3, and more particles always give a lower freezing point", () => {
  for (const run of runs) {
    const fp = run.trials.map(t => t.freezingPoint);
    assert.ok(fp[0] > fp[1] && fp[1] > fp[2] && fp[2] > fp[3], "seed " + run.seed);
    const drops = fp.slice(1).map(v => m.dropOf(fp[0], v));
    const two = m.ratioOf(drops[1], drops[0]), three = m.ratioOf(drops[2], drops[0]);
    assert.ok(two >= 1.8 && two <= 2.2, "seed " + run.seed + " ratio " + two);
    assert.ok(three >= 2.8 && three <= 3.2, "seed " + run.seed + " ratio " + three);
    // The sugar tube always has the most solute by mass, but the smallest drop.
    const g = run.trials.slice(1).map(t => t.grams);
    assert.ok(g[0] > g[1] && g[0] > g[2], "seed " + run.seed);
  }
});
test("freezing point: the same seed gives the same run, and seeds normalize", () => {
  assert.deepEqual(m.generate(1234), m.generate(1234));
  assert.equal(m.normalizeSeed("-1"), 4294967295);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.equal(m.normalizeSeed(4294967296 + 5), 5);
  assert.throws(() => m.generate("x"));
});
test("freezing point: parsing typed numbers", () => {
  assert.deepEqual(m.parse("-1.4"), {value: -1.4, decimals: 1});
  assert.deepEqual(m.parse("−1.4 °C"), {value: -1.4, decimals: 1});
  assert.deepEqual(m.parse(" 0.7C "), {value: 0.7, decimals: 1});
  assert.deepEqual(m.parse("+2"), {value: 2, decimals: 0});
  assert.deepEqual(m.parse("1,9"), {value: 1.9, decimals: 1});
  assert.deepEqual(m.parse("-0.0"), {value: 0, decimals: 1});
  for (const bad of ["", "abc", "1.2.3", "--1", "1,000.5", null, undefined]) assert.equal(m.parse(bad), null, String(bad));
});
test("freezing point: reading checks name each slip", () => {
  const run = m.generate(1234);
  const [water, sugar, salt] = run.trials;
  assert.equal(m.judgeFreezing(sugar, String(sugar.freezingPoint)).ok, true);
  assert.equal(m.judgeFreezing(sugar, String(sugar.freezingPoint).replace("-", "−") + " °C").ok, true);
  assert.equal(m.judgeFreezing(sugar, String(sugar.dipReading)).key, "freeze-dip");
  assert.equal(m.judgeFreezing(sugar, String(sugar.startReading)).key, "freeze-start");
  assert.equal(m.judgeFreezing(sugar, String(-sugar.freezingPoint)).key, "freeze-sign");
  assert.equal(m.judgeFreezing(salt, String(salt.endReading)).key, "freeze-end");
  assert.equal(m.judgeFreezing(sugar, "5").key, "freeze-read");
  assert.equal(m.judgeFreezing(sugar, "cold").key, "number");
  // Seed 1234's thermometer reads pure water as 0.1 °C, so 0 is the "assumed zero" slip.
  assert.equal(water.freezingPoint, 0.1);
  assert.equal(m.judgeFreezing(water, "0").key, "freeze-zero");
  assert.equal(m.judgeFreezing(water, "0.1").ok, true);
});
test("freezing point: drop, particle, ratio and conclusion checks", () => {
  // Water reads 0.1 °C and salt −1.4 °C: the drop is 1.5 °C.
  assert.equal(m.dropOf(0.1, -1.4), 1.5);
  assert.equal(m.judgeDrop(0.1, -1.4, "1.5").ok, true);
  assert.equal(m.judgeDrop(0.1, -1.4, "-1.5").key, "drop-sign");
  assert.equal(m.judgeDrop(0.1, -1.4, "1.4").key, "drop-zero");
  assert.equal(m.judgeDrop(0.1, -1.4, "-1.3").key, "drop-subtract");
  assert.equal(m.judgeDrop(0.1, -1.4, "3").key, "drop-check");
  assert.equal(m.judgeDrop(0, -1.4, "1.4").ok, true);
  // Particles per formula unit.
  assert.equal(m.judgeParticles("sucrose", 1).ok, true);
  assert.equal(m.judgeParticles("sucrose", 2).key, "particles-sugar");
  assert.equal(m.judgeParticles("nacl", 2).ok, true);
  assert.equal(m.judgeParticles("nacl", 1).key, "particles-nacl-whole");
  assert.equal(m.judgeParticles("nacl", 3).key, "particles-nacl-many");
  assert.equal(m.judgeParticles("cacl2", 3).ok, true);
  assert.equal(m.judgeParticles("cacl2", 2).key, "particles-cacl2-two");
  assert.equal(m.judgeParticles("cacl2", 1).key, "particles-cacl2-whole");
  assert.equal(m.judgeParticles("cacl2", 4).key, "particles-cacl2-four");
  assert.equal(m.judgeParticles("cacl2", null).key, "particles-pick");
  // Ratios to 1 decimal place.
  assert.equal(m.ratioOf(1.5, 0.7), 2.1);
  assert.equal(m.judgeRatio(1.5, 0.7, "2.1").ok, true);
  assert.equal(m.judgeRatio(1.5, 0.7, "0.5").key, "ratio-flip");
  assert.equal(m.judgeRatio(1.5, 0.7, "0.8").key, "ratio-subtract");
  assert.equal(m.judgeRatio(1.5, 0.7, "2").key, "ratio-round");
  assert.equal(m.judgeRatio(1.5, 0.7, "4").key, "ratio-check");
  // Conclusion.
  assert.equal(m.judgeConclusion("particles").ok, true);
  for (const c of ["mass", "ions-only", "kind"]) assert.equal(m.judgeConclusion(c).key, "conclude-" + c);
  assert.equal(m.judgeConclusion(null).key, "conclude-pick");
  // Prediction for a 4-particle salt at seed 1234 (0.40 mol/kg): 4 × 1.86 × 0.40 = 2.976, about 3.0 °C.
  assert.equal(m.predictedDrop(m.generate(1234), 4), 3.0);
});
test("freezing point: every feedback key the model can return has a message", () => {
  const keys = read("freezing-point-lab/model.js").match(/key: "([a-z0-9-]+)"/g).map(k => k.slice(6, -1));
  const dynamic = ["particles-ok-sucrose", "particles-ok-nacl", "particles-ok-cacl2", "conclude-mass", "conclude-ions-only", "conclude-kind", "freeze-show"];
  for (const k of keys.concat(dynamic).filter(k => !/-ok-$|^particles-ok-$|^conclude-$/.test(k))) assert.ok(Object.hasOwn(data.messages, k), k);
});

test("freezing point: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("freezing-point-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*[^?]+\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); used.add(match[3]); }
  for (const match of lab.matchAll(/rich\([^,]+,\s*"((?:[^"\\]|\\.)*)"/g)) used.add(match[1]);
  for (const match of lab.matchAll(/nextButton\([^,]+,\s*\d,\s*"([^"]+)"\)/g)) used.add(match[1]);
  // Strings that reach t() through a variable: the steps, short names, table heads and answer choices.
  for (const name of ["STEPS", "SHORT"]) {
    const start = lab.indexOf("const " + name + " =");
    const block = lab.slice(start, lab.indexOf(";", start));
    for (const match of block.matchAll(/"((?:[^"\\]|\\.){2,})"/g)) if (!/^(water|sucrose|nacl|cacl2)$/.test(match[1])) used.add(match[1]);
  }
  for (const match of lab.matchAll(/\[(?:\["[a-z-]+", "[^"]+"\],?\s*)+\]/g)) for (const pair of match[0].matchAll(/\["[a-z-]+", "([^"]+)"\]/g)) used.add(pair[1]);
  for (const match of lab.matchAll(/\[((?:"[^"]+",\s*)+"[^"]+")\]\.forEach\(h =>/g)) match[1].split(/",\s*"/).forEach(x => used.add(x.replace(/^"|"$/g, "")));
  m.SAMPLES.forEach(s => used.add(s.name));
  Object.values(data.messages).forEach(x => used.add(x));
  data.questions.forEach(q => { used.add(q.q); used.add(q.starter); used.add(q.model); });
  for (const s of [...used]) if (!/[A-Za-z]{3}/.test(s) || /^(#|true$|false$)/.test(s)) used.delete(s);
  const missing = [...used].filter(s => !Object.hasOwn(es, s));
  assert.deepEqual(missing, []);
  // Every Spanish entry is used (no leftovers), except the shared header and lab kit strings.
  const page = read("freezing-point-lab/index.html");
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
test("freezing point: Style Kit glossary terms are used in the Spanish", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["punto de congelación", "descenso del punto de congelación", "curva de enfriamiento", "sobreenfriamiento", "baño de hielo y sal", "termómetro digital",
    "partículas disueltas", "unidad fórmula", "tubos de ensayo", "soluto", "disolvente", "propiedad coligativa", "ion de sodio", "ion cloruro", "cloruro de calcio", "sacarosa", "iónico"]) {
    assert.ok(all.includes(term), term);
  }
  // Style Kit: ion has no accent, a solution is solución (not disolución), and the graph is gráfica.
  assert.doesNotMatch(all, /\bión\b|\bdisolución\b|\bgráfico\b|\bjulios\b/);
});
test("freezing point: house rules", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    const text = read("freezing-point-lab/" + f);
    assert.doesNotMatch(text, /[–—]/, f + " has an en or em dash");
    if (/\.js$/.test(f)) { assert.doesNotMatch(text, /innerHTML|Math\.random|localStorage|sessionStorage|fetch\(|XMLHttpRequest/, f); assert.match(text, /^\(function \(\) \{\n  "use strict";/, f); }
  }
  const html = read("freezing-point-lab/index.html");
  assert.doesNotMatch(html, /\sstyle="|<script>|\son[a-z]+="/);
  const version = html.match(/name="zsa-version" content="([\d.]+)"/)[1];
  for (const v of html.matchAll(/\?v=([\d.]+)/g)) assert.equal(v[1], version);
  assert.match(read("freezing-point-lab/README.md"), new RegExp("Version: " + version.replace(/\./g, "\\.")));
  assert.match(read("index.html"), /<a href="freezing-point-lab\/">Freezing Point Depression Lab<\/a>/);
});
