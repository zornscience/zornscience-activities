// The Meiosis and Crossing Over Lab check (meiosis-lab/labcheck.js): every value, resolved from the lab's model and
// checked against run 2026; the question data; the MELC registry entry (id 57) and every first-try pattern; the lab's
// setup hook.
"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../meiosis-lab/model.js");
const data = require("../../meiosis-lab/data.js");
const lc = require("../../meiosis-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("meiosis-lab/lab.js");
const check = data.check, ES = data.copy.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const slotsEn = lc.values(m, check.seed, "en"), slotsEs = lc.values(m, check.seed, "es");
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), text === es ? slotsEs : slotsEn, text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const labels = (id, text) => Object.fromEntries(resolved(id, text).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  const notes = read("meiosis-lab/TEACHER_NOTES.md");
  assert.match(notes, /worksheet and its answer key use `\?seed=1234`/);
  assert.match(notes, /always opens run 2026/);
  assert.notDeepEqual(m.generate(1234), m.generate(2026));
});

test("MELC values match run 2026 and the answer key, the same in both languages", () => {
  const run = m.generate(check.seed);
  assert.equal(run.pairs, 3);
  assert.deepEqual(slotsEn, {diploid: "6", half: "3", double: "12", cells: "4", k3: "8", pairs3: "3", six: "6", nine: "9",
    r1: "8", r3: "40", old3: "60", r4: "2", wrong1: "4", wrong2: "2", n: "3", more: "4", less: "2"});
  assert.deepEqual(slotsEs, slotsEn);
  assert.deepEqual(labels("halve"), {right: "3", start: "6", double: "12", cells: "4"});
  assert.equal(right("when"), "Meiosis I, when the homologous chromosomes separate");
  assert.deepEqual(labels("assort"), {right: "8", six: "6", pairs: "3", nine: "9"});
  assert.deepEqual(labels("crossing"), {right: "40", old: "60", close: "8", near: "2"});
  assert.deepEqual(labels("nondis"), {right: "4", two: "2", one: "1", zero: "0"});
  assert.equal(resolved("halve").explanation, "The cell copies its DNA once and divides twice. Meiosis I cuts the number from 6 to 3, and meiosis II keeps it at 3. Each of the four cells is haploid.");
  assert.equal(resolved("nondis").explanation, "In meiosis I, both chromosomes of the pair went into the same cell. So two gametes have 4 chromosomes and two have 2. All 4 have the wrong number; each should have 3.");
  const notes = teacherKey("meiosis-lab");
  for (const s of ["Run 2026: 3 pairs (2n = 6); new combinations 8, 20, 40 and 2 out of 100.",
    "3. Wrong choices: 6 (before meiosis), 12 (double, the copied DNA idea) and 4 (the number of cells).",
    "8 for 3 pairs. Wrong choices: 6 (2 × 3), 3 (the pairs) and 9 (3 × 3).",
    "40 new combinations with the genes 40 squares apart. Wrong choices: 60 (the old combinations), 8 (Row 1) and 2 (Row 4).",
    "4 of the 4 gametes after an error in meiosis I (two with 4 chromosomes, two with 2)."]) {
    assert.ok(keyHas(notes, s), s);
  }
});

test("over many runs, every slot fills and the counted choices stay different", () => {
  for (let seed = 0; seed < 600; seed++) {
    const v = lc.values(m, seed, "en");
    assert.deepEqual(lc.values(m, seed, "es"), v);
    for (const [k, val] of Object.entries(v)) assert.ok(val !== "" && val !== "NaN" && !/undefined|null/.test(val), seed + " " + k);
    assert.equal(new Set([v.k3, v.six, v.pairs3, v.nine]).size, 4, String(seed));
    assert.equal(new Set([v.r3, v.old3, v.r1, v.r4]).size, 4, String(seed));
    assert.equal(new Set([v.wrong1, v.wrong2, "1", "0"]).size, 4, String(seed));
    assert.equal(new Set([v.half, v.diploid, v.double]).size, 3, String(seed));
    assert.equal(Number(v.diploid), 2 * Number(v.half));
  }
});

test("MELC questions: one right choice, four different labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["halve", "when", "assort", "crossing", "nondis"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1}, {part: 1}, {part: 2}, {part: 3}, {part: 4}]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d/, name + " keeps commas out of Spanish numbers");
      const ans = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!new RegExp("(^|[^\\d])" + ans.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^\\d])").test(fb), name + " feedback names the answer"));
    }
  }
  assert.equal(right("when", es), "En la meiosis I, cuando se separan los cromosomas homólogos");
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
  assert.equal(lc.words("{k3}"), false);
  assert.equal(lc.words("1"), false);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
});

test("the MELC entry is id 57 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("MELC");
  assert.equal(spec.id, 57); assert.equal(spec.slug, "meiosis-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Meiosis and Crossing Over Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("meiosis-lab").prefix, "MELC");
  assert.equal(codes.activity(57).prefix, "MELC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  const version = read("meiosis-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.0.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "MELC", version, day: 338, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^MELC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "MELC"); assert.equal(d.activity.id, 57);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-05");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 5, 2026 (day 338).
  const all = {halve: 1, when: 1, assort: 1, crossing: 1, nondis: 1};
  const example = codes.encode({activity: "meiosis-lab", version: "1.0.0", day: 338, items: 5, totals: all,
    results: Object.assign({}, all, {crossing: 0}), show: 1, hints: 0});
  assert.equal(example, "MELC-02R2-SG02-2MG1-0S0D-K");
  for (const f of ["TEACHERS.md", "shared/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/meiosis-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 57 \| MELC \| Meiosis and Crossing Over Lab \| built/);
});

test("MELC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "MELC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "MELC" && p.indexOf("MELC") !== 0 && "MELC".indexOf(p) !== 0, p);
  assert.ok(!codes.ACTIVITIES.some(a => a.id === 57 && a.prefix !== "MELC"));
  assert.equal(codes.decode("EPLC-02R2-SG02-2MG1-0R0W-Q", 8191).activity.id, 56);
  assert.equal(codes.decode("MLC-0378-SG02-2F0H-P11", 8191).activity.prefix, "MLC");
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-ms:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-ms:request-lab\""));
  assert.ok(setup.length > 50);
  assert.doesNotMatch(setup, /done\[|preds/, "setup runs nothing and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-ms:language"\)\);/);
  const adapter = read("meiosis-lab/labcheck.js");
  assert.match(adapter, /activity: "MELC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
