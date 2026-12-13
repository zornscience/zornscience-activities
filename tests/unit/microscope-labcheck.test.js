// The Virtual Microscope and Cell Structure Lab check (microscope-lab/labcheck.js): every value, resolved from the
// lab's model and checked against run 2026; the question data; the VMLC registry entry (id 55) and every first-try
// pattern; the lab's setup hook.
"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../microscope-lab/model.js");
const data = require("../../microscope-lab/data.js");
const lc = require("../../microscope-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("microscope-lab/lab.js");
const check = data.check, ES = data.copy.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  const notes = read("microscope-lab/TEACHER_NOTES.md");
  assert.match(notes, /worksheet and its answer key use `\?seed=1234`/);
  assert.match(notes, /always opens run 2026/);
  assert.notDeepEqual(m.generate(1234).size, m.generate(2026).size);
});

test("VMLC values match run 2026 and the answer key", () => {
  const run = m.generate(check.seed);
  assert.deepEqual([run.size.onion, run.size.cheek, run.size.elodea, run.size.bacteria, run.protein], [220, 55, 100, 3, 40]);
  assert.deepEqual(slots, {a40: "20", a100: "8", a400: "2", field100: "1800", onion: "220", cheek: "55", bact: "3", fit: "18", mult: "165", minus: "52",
    healthy: "40", mito: "4", half: "20"});
  assert.deepEqual(labels("power"), {right: "8", low: "20", high: "2", field: "1800"});
  assert.deepEqual(labels("fit"), {right: "18", times: "165", minus: "52", length: "55"});
  assert.equal(right("prokaryote"), "Yogurt bacteria");
  assert.equal(right("plant"), "It has a cell wall and chloroplasts.");
  assert.deepEqual(labels("mito"), {right: "4", healthy: "40", zero: "0", half: "20"});
  assert.equal(resolved("fit").explanation, "A cheek cell is 55 µm across and a bacterium is 3 µm long. 55 ÷ 3 is about 18, so about 18 bacteria fit across one cheek cell.");
  const notes = teacherKey("microscope-lab");
  for (const s of ["about 8 onion cells fit across the field at 100x", "55 ÷ 3 is about 18", "the yogurt bacteria, the only cells with no nucleus",
    "the Elodea cell has a cell wall and chloroplasts", "4 packages per hour. Wrong choices: 40 (healthy), 0 (Golgi apparatus stopped) and 20 (half).",
    "Run 2026: onion cell 220 µm, cheek cell 55 µm, Elodea cell 100 µm, bacterium 3 µm; healthy output 40 packages per hour."]) {
    assert.ok(keyHas(notes, s), s);
  }
});

test("over many runs, every slot fills and the choices stay different", () => {
  for (let seed = 0; seed < 600; seed++) {
    const v = lc.values(m, seed);
    for (const [k, val] of Object.entries(v)) assert.ok(val !== "" && val !== "NaN" && !/undefined|null/.test(val), seed + " " + k);
    assert.equal(new Set([v.a100, v.a40, v.a400, v.field100]).size, 4, String(seed));
    assert.equal(new Set([v.fit, v.mult, v.minus, v.cheek]).size, 4, String(seed));
    assert.equal(new Set([v.mito, v.healthy, "0", v.half]).size, 4, String(seed));
    assert.equal(Number(v.fit), Math.round(Number(v.cheek) / Number(v.bact)));
  }
});

test("VMLC questions: one right choice, four different labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["power", "fit", "prokaryote", "plant", "mito"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1}, {part: 2}, {part: 3}, {part: 3}, {part: 4}]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " keeps the decimal point");
      const ans = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(ans), name + " feedback names the answer"));
    }
  }
  assert.equal(right("prokaryote", es), "Bacterias del yogur");
  assert.equal(right("plant", es), "Tiene pared celular y cloroplastos.");
});

test("Spanish has every Lab check string, with the same {slots}; the shared labels match the other lab checks", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slotsOf = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slotsOf(ES[s]), slotsOf(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
  }
  assert.equal(lc.words("{a100}"), false);
  assert.equal(lc.words("0"), false);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
});

test("the VMLC entry is id 54 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("VMLC");
  assert.equal(spec.id, 55); assert.equal(spec.slug, "microscope-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Virtual Microscope and Cell Structure Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("microscope-lab").prefix, "VMLC");
  assert.equal(codes.activity(55).prefix, "VMLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  const version = read("microscope-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.0.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "VMLC", version, day: 338, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^VMLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "VMLC"); assert.equal(d.activity.id, 55);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-05");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 5, 2026 (day 338).
  const all = {power: 1, fit: 1, prokaryote: 1, plant: 1, mito: 1};
  const example = codes.encode({activity: "microscope-lab", version: "1.0.0", day: 338, items: 5, totals: all,
    results: Object.assign({}, all, {plant: 0}), show: 1, hints: 0});
  assert.equal(example, "VMLC-02R2-SG02-2MG1-0Q05-6");
  for (const f of ["TEACHERS.md", "shared/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/microscope-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 55 \| VMLC \| Virtual Microscope and Cell Structure Lab \| built/);
});

test("VMLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "VMLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "VMLC" && p.indexOf("VMLC") !== 0 && "VMLC".indexOf(p) !== 0, p);
  assert.ok(!codes.ACTIVITIES.some(a => a.id === 55 && a.prefix !== "VMLC"));
  assert.equal(codes.decode("BMLC-02R2-SG02-2MG1-0N0S-2", 8191).activity.id, 53);
  assert.equal(codes.decode("HFLC-02R2-SG02-2MG1-0P0K-2", 8191).activity.id, 54);
  assert.equal(codes.decode("HLC-0378-SG02-2F0S-AGV", 8191).activity.prefix, "HLC");
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-vm:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-vm:request-lab\""));
  assert.ok(setup.length > 50);
  assert.doesNotMatch(setup, /done\[|preds/, "setup runs nothing and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-vm:language"\)\);/);
  const adapter = read("microscope-lab/labcheck.js");
  assert.match(adapter, /activity: "VMLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /2026|\b165\b|\b1800\b|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
