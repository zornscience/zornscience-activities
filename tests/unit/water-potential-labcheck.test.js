// The Water Potential and Transpiration Lab check (water-potential-lab/labcheck.js): every number, resolved from the
// lab's model and checked against the run worked out here; the question data; the WPLC registry entry (id 66) and every
// first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../water-potential-lab/model.js");
const data = require("../../water-potential-lab/data.js");
const lc = require("../../water-potential-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("water-potential-lab/lab.js");
const ID = 66, EXAMPLE = "WPLC-02R2-SG02-2RG1-120J-K";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const check = data.check, en = s => s, es = s => has(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234, and its lamp raised the rate", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("water-potential-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("water-potential-lab/TEACHER_NOTES.md"), /always opens run 2026/);
  // Question 5's choices are words: they are right only because the lamp raises the rate in every run.
  const r = m.generate(2026);
  assert.ok(m.transpiration(r, "lamp").perArea > m.transpiration(r, "room").perArea);
});

test("WPLC values match the answer key", () => {
  assert.deepEqual(labels("beaker"), {right: "−4.4", celsius: "−0.3", positive: "4.4", ion: "−8.8"});
  assert.deepEqual(labels("slide"), {right: "−12.3", celsius: "−0.9", positive: "12.3", ion: "−6.1"});
  assert.deepEqual(labels("fan"), {right: "2.02", notime: "60.5", noarea: "0.016", hours: "121.0"});
  assert.deepEqual(labels("ratio"), {right: "4.8", diff: "144", inverse: "0.21", sum: "219"});
  assert.equal(labels("lamp").right, "Light opens the stomata and warms the leaf, so more water vapor leaves");
  assert.equal(resolved("beaker").question, "Bag D's beaker holds 0.18 M sucrose. What is its solute potential at 22 °C, in bars?");
  assert.equal(resolved("beaker").explanation, "ΨS = −iCRT = −(1)(0.18)(0.0831)(295) = −4.4 bars.");
  assert.equal(resolved("fan").explanation, "With the fan the shoot took up 0.49 mL in 30 minutes. Rate = 0.49 mL ÷ 30 min ÷ 0.0081 m² = 2.02 mL/(min·m²).");
  assert.equal(resolved("ratio").explanation, "Lower: 29 ÷ 0.16 mm² = 181 per mm². Upper: 6 ÷ 0.16 mm² = 38 per mm². 181 ÷ 38 = 4.8, so the lower surface has 4.8 times as many stomata.");
  const notes = teacherKey("water-potential-lab");
  for (const s of ["| 1. ΨS of Bag D's beaker (0.18 M sucrose) | −4.4 | −0.3 (T in °C), 4.4 (no minus sign), −8.8 (i = 2) |",
    "| 2. Ψ of the 0.25 M NaCl slide | −12.3 | −0.9 (T in °C), 12.3 (no minus sign), −6.1 (i = 1) |",
    "| 3. Rate with the fan (0.49 mL in 30 min) | 2.02 | 60.5 (no ÷ time), 0.016 (no ÷ area), 121.0 (hours) |",
    "| 4. Lower density ÷ upper density | 4.8 | 144 (difference), 0.21 (upper ÷ lower), 219 (sum) |",
    "| 5. Why the lamp raised the rate (1.11 to 1.60) | Light opens the stomata and warms the leaf, so more water vapor leaves |"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the numbers written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.temp, r.base, r.squares], [22, 0.12, 81]);
  assert.equal((-1 * 0.18 * 0.0831 * 295).toFixed(1), "-4.4");
  assert.equal((-2 * 0.25 * 0.0831 * 295).toFixed(1), "-12.3");
  assert.equal(m.transpiration(r, "fan").v30, 0.49);
  assert.equal((0.49 / 30 / 0.0081).toFixed(2), "2.02");
  assert.deepEqual([m.peel(r, "lower").count, m.peel(r, "upper").count], [29, 6]);
  assert.equal(((29 / 0.16) / (6 / 0.16)).toFixed(1), "4.8");
});

test("WPLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["beaker", "slide", "fan", "ratio", "lamp"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1, bag: "D"}, {part: 2, slide: 5}, {part: 3, condition: "fan"}, {part: 4, surface: "upper"}, {part: 3, condition: "lamp"}]);
  assert.equal(m.SLIDES[5], 0.25);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = lc.resolve(x, slots, text);
      assert.equal(r.choices.length, 4, x.id);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, x.id);
      assert.equal(r.choices[0][2], null, x.id + " right choice first in the data (the runner shuffles)");
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, x.id);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, x.id + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], x.id + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), x.id);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, x.id + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, x.id);
      assert.doesNotMatch(all, /\w_\w/, x.id + " has no subscript marks");
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bbag\b|\bslide\b|\bleaf\b|\bsurface\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{dRight}"), false);
  assert.equal(lc.words("Light pushes water up the stem"), true);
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

test("the WPLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("WPLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "water-potential-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Water Potential and Transpiration Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "WPLC", version: "1.0.0", day: 354, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^WPLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "WPLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-21");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 21, 2026 (day 354).
  const all = {beaker: 1, slide: 1, fan: 1, ratio: 1, lamp: 1};
  const example = codes.encode({activity: "water-potential-lab", version: "1.0.0", day: 354, items: 5, totals: all,
    results: Object.assign({}, all, {ratio: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "water-potential-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/water-potential-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| WPLC \\| Water Potential and Transpiration Lab \\| built"));
});

test("WPLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "WPLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "WPLC" && p.indexOf("WPLC") !== 0 && "WPLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("HWLC-02R2-SG02-2RG1-110P-7", 8191).activity.id, 65);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-wp:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-wp:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries|picks)\b\s*=|start(Soak|Cells|Run|Peel)|finish(Soak|Cells|Run|Peel)|\w+\[[^\]]+\]\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-wp:language"\)\);/);
  const adapter = read("water-potential-lab/labcheck.js");
  assert.match(adapter, /activity: "WPLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /−4\.4|12\.3|2\.02|4\.8\b|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
