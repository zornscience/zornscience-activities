// The Is This Water Safe? Lab check (water-safe-lab/labcheck.js): every number and tap letter, resolved from the lab's
// model and checked against the run worked out here; the question data; the WSLC registry entry (id 58) and every
// first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../water-safe-lab/model.js");
const data = require("../../water-safe-lab/data.js");
const lc = require("../../water-safe-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("water-safe-lab/lab.js");
const ID = 58, EXAMPLE = "WSLC-02R2-SG02-2N01-0T0H-4";
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("water-safe-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("water-safe-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("WSLC values match the answer key", () => {
  assert.deepEqual(labels("limit"), {right: "2.0 × 10⁻⁵ M", mg: "2.0 × 10⁻² M", times: "8.3 × 10⁻² M", grams: "1.3 × 10⁻³ M"});
  assert.deepEqual(labels("step1"), {right: "1.00 × 10⁻³ M", flipped: "1.00 × 10⁻¹ M", added: "9.09 × 10⁻⁴ M", water: "1.11 × 10⁻³ M"});
  assert.deepEqual(labels("trap"), {right: "6.80 × 10⁻⁵ M", forgot: "1.36 × 10⁻⁵ M", divided: "2.72 × 10⁻⁶ M", four: "5.44 × 10⁻⁵ M"});
  assert.deepEqual(labels("verdict"), {right: "Taps A, B and D", forgot: "Only taps A and D", overrange: "Only taps A and B, the ones that read Over range", all: "All four taps"});
  assert.match(resolved("trap").question, /^Test tap B\. It reads Over range.*It reads 1\.36 × 10⁻⁵ M\./);
  assert.equal(resolved("verdict").explanation, "Taps A, B and D are above 2.0 × 10⁻⁵ M once each diluted reading is multiplied by 5.00. Tap C, at 1.14 × 10⁻⁵ M, is safe.");
  const notes = teacherKey("water-safe-lab");
  for (const s of ["2.0 × 10⁻⁵ M (1.3 mg/L ÷ 1000 mg/g ÷ 63.55 g/mol)", "1.00 × 10⁻³ M (0.0100 M × 10.00 mL ÷ 100.0 mL)",
    "6.80 × 10⁻⁵ M (1.36 × 10⁻⁵ M × 5.00)", "Taps A, B and D", "2.0 × 10⁻², 8.3 × 10⁻², 1.3 × 10⁻³ M", "1.00 × 10⁻¹, 9.09 × 10⁻⁴, 1.11 × 10⁻³ M",
    "1.36 × 10⁻⁵, 2.72 × 10⁻⁶, 5.44 × 10⁻⁵ M"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the constants written out, not with the model's own results().
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual(r.taps.map(x => [x.tap, x.role, x.reading, x.diluted]), [["A", "high", null, 270], ["B", "trap", null, 136], ["C", "safe", 114, null], ["D", "over", 261, null]]);
  const limit = 1.3 / 1000 / 63.55;
  assert.equal(slots.limit, m.fmt.molar(limit, 2));
  assert.equal(slots.c, m.fmt.molar(136e-7 * 25.00 / 5.00));
  // Without the factor, tap B looks safe; with it, it is above the limit. Tap C is safe, D and A are above.
  assert.ok(136e-7 < limit && 136e-7 * 5 > limit && 114e-7 < limit && 261e-7 > limit && 270e-7 * 5 > limit);
  assert.deepEqual([slots.f1, slots.f2, slots.f3, slots.safe], ["A", "B", "D", "C"]);
});

test("WSLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["limit", "step1", "pipet", "trap", "verdict"]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text);
      assert.equal(r.choices.length, 4, x.id);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, x.id);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, x.id);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, x.id + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], x.id + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), x.id);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, x.id + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, x.id);
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bTap\b|\bOver range\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(resolved("trap", es).title, "La llave que parece segura");
  assert.equal(resolved("verdict", es).choices[0][1], "Las llaves A, B y D");
  // A label that is only a number and its unit is not looked up for Spanish.
  assert.equal(lc.words("{c}"), false);
  assert.equal(lc.words("{limit}"), false);
  assert.equal(lc.words("All four taps"), true);
});

test("the WSLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("WSLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "water-safe-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Is This Water Safe? Copper Dilution Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "WSLC", version: "1.0.0", day: 340, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^WSLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "WSLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-07");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 7, 2026 (day 340).
  const all = {limit: 1, step1: 1, pipet: 1, trap: 1, verdict: 1};
  const example = codes.encode({activity: "water-safe-lab", version: "1.0.0", day: 340, items: 5, totals: all,
    results: Object.assign({}, all, {trap: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "water-safe-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/water-safe-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| WSLC \\| Is This Water Safe\\? Copper Dilution Lab \\| built"));
});

test("WSLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "WSLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "WSLC" && p.indexOf("WSLC") !== 0 && "WSLC".indexOf(p) !== 0, p);
  // Codes made before WSLC was registered read the same.
  assert.equal(codes.encode({activity: "GAS", version: "1.1.2", day: 300, items: 6, totals: {predict: 6, test: 6, explain: 6},
    results: {predict: 4, test: 5, explain: 3}, show: 2, hints: 1}), "GAS-0ME0-442B-093D-C");
  assert.equal(codes.decode("MVLC-0378-SG02-2M01-0K0H-7", 8191).activity.id, 51);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-ws:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup() {"), lab.indexOf("root.addEventListener(\"zsa-ws:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(done|value|result|tries)\b\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-ws:language"\)\);/);
  const adapter = read("water-safe-lab/labcheck.js");
  assert.match(adapter, /activity: "WSLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /6\.80|1\.36|2026|innerHTML|Math\.random|"[A-D]"/, "no answer, seed, tap letter or random number written in the adapter");
});
