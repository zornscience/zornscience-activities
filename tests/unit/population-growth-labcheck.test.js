// The Population Growth Lab check (population-growth-lab/labcheck.js): every number, resolved from the lab's model and
// checked against the run worked out here; the question data; the PGLC registry entry (id 68) and every first-try
// pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../population-growth-lab/model.js");
const data = require("../../population-growth-lab/data.js");
const lc = require("../../population-growth-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("population-growth-lab/lab.js");
const ID = 68, EXAMPLE = "PGLC-02R2-SG02-2RR1-140C-D";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const check = data.check, en = s => s, es = s => has(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("population-growth-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("population-growth-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("PGLC values match the answer key", () => {
  assert.deepEqual(labels("double"), {right: "4 days", a: "2 days", b: "3 days", c: "6 days"});
  assert.deepEqual(labels("perday"), {right: "95 new fronds a day", total: "595 new fronds a day", divide: "2632 new fronds a day", double: "1000 new fronds a day"});
  assert.deepEqual(labels("hemo"), {right: "60 million cells per mL", nofive: "300 million cells per mL", nodil: "6 million cells per mL", noq: "240 million cells per mL"});
  assert.deepEqual(labels("over"), {right: "−54 deer per year", positive: "54 deer per year", expo: "270 deer per year", zero: "0 deer per year"});
  assert.equal(labels("wolves").right, "Density-dependent: they take a larger share where deer are crowded");
  assert.equal(resolved("hemo").question, "At hour 8, a drop from the 2% sugar flask was diluted 1 in 10 and counted on a hemocytometer. Its 5 squares held 24 + 24 + 24 + 23 + 25 = 120 cells. Use millions of cells per mL = (cells ÷ 5) × dilution × 0.25. How many millions of cells per mL were in the flask?");
  assert.equal(resolved("over").explanation, "(K − N)/K = (500 − 600)/500 = −0.20, so dN/dt = 0.45 × 600 × (−0.20) ≈ −54 deer per year. The herd shrinks back toward K.");
  assert.match(resolved("wolves").question, /kill 4% of the deer on Island A, 8% on Island B and 14% on Island C/);
  const notes = teacherKey("population-growth-lab");
  for (const s of ["| 1. Doubling time | 4 days", "| 2. New fronds per day at 500 fronds | 95", "| 3. Hemocytometer count | 60 million cells per mL",
    "| 4. Above carrying capacity (600 deer) | −54 deer per year", "| 5. Wolves (4%, 8%, 14%) | Density-dependent"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the numbers written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  // The pond doubles every 4 days: r = 2^(1/4) − 1 = 0.1892, and 24 fronds on day 0 make 48 on day 4.
  assert.equal(r.pond.T, 4);
  assert.equal((Math.pow(2, 1 / 4) - 1).toFixed(4), "0.1892");
  assert.deepEqual([r.pond.counts[0], r.pond.counts[4], r.pond.counts[8]], [24, 48, 96]);
  // 0.19 × 500 = 95.
  assert.equal(Math.round(0.19 * 500), 95);
  // The 2% flask at hour 8: 120 cells at 1 in 10, (120 ÷ 5) × 10 × 0.25 = 60, the value in the table.
  const s8 = r.yeast.samples.high.find(x => x.h === 8);
  assert.deepEqual([s8.cells, s8.dil, s8.n], [120, 10, 60]);
  // K 500 and r_max 0.45: at 600 deer, 0.45 × 600 × (500 − 600)/500 = −54.
  assert.deepEqual([r.island.K, r.island.r], [500, 0.45]);
  assert.equal(0.45 * 600 * (500 - 600) / 500, -54);
  assert.deepEqual(["A", "B", "C"].map(n => r.islands[n].wolves), [4, 8, 14]);
});

test("PGLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["double", "perday", "hemo", "over", "wolves"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1}, {part: 1}, {part: 2}, {part: 3}, {part: 4}]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = lc.resolve(x, slots, text);
      assert.equal(r.choices.length, 4, x.id);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, x.id);
      assert.equal(r.choices[0][2], null, x.id + " right choice first in the data (the runner shuffles)");
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, x.id);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, x.id + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], x.id + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), [...new Set(r.choices.filter(c => c[2] !== null).map(c => c[2]))].sort(), x.id);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, x.id + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, x.id);
      assert.doesNotMatch(all, /\w_\w/, x.id + " has no subscript marks");
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bdeer\b|\bfronds\b|\bdays\b|\bIsland\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{dRight}"), false);
  assert.equal(lc.words("{dRight} days"), true);
});

test("every run gives four different labels for each question", () => {
  for (let i = 0; i < 3000; i++) {
    const seed = i * 7919 + 13, sl = lc.values(m, seed);
    for (const x of check.questions) {
      const r = lc.resolve(x, sl, en);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, seed + " " + x.id);
      assert.doesNotMatch(JSON.stringify(r), /\{\w+\}|undefined|NaN/, seed + " " + x.id);
    }
  }
});

test("the PGLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("PGLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "population-growth-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Population Growth Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "PGLC", version: "1.0.0", day: 355, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^PGLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "PGLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-22");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 22, 2026 (day 355).
  const all = {double: 1, perday: 1, hemo: 1, over: 1, wolves: 1};
  const example = codes.encode({activity: "population-growth-lab", version: "1.0.0", day: 355, items: 5, totals: all,
    results: Object.assign({}, all, {over: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "population-growth-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/population-growth-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| PGLC \\| Population Growth Lab \\| built"));
});

test("PGLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "PGLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "PGLC" && p.indexOf("PGLC") !== 0 && "PGLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("GELC-02R2-SG02-2RR1-1304-M", 8191).activity.id, 67);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-pop:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-pop:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|answer|tries|picks)\b\s*=|grow\w*\(|runWinter\(|(day|hour|year)\s*=|\w+\[[^\]]+\]\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-pop:language"\)\);/);
  const adapter = read("population-growth-lab/labcheck.js");
  assert.match(adapter, /activity: "PGLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /\b95\b|\b60\b|−54|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
