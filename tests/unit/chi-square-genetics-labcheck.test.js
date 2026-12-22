// The Chi-Square Genetics Lab check (chi-square-genetics-lab/labcheck.js): every number, resolved from the lab's model and
// checked against the run worked out here; the question data; the CSLC registry entry (id 69) and every first-try
// pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../chi-square-genetics-lab/model.js");
const data = require("../../chi-square-genetics-lab/data.js");
const lc = require("../../chi-square-genetics-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("chi-square-genetics-lab/lab.js");
const ID = 69, EXAMPLE = "CSLC-02R2-SG02-2RR1-150D-F";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const check = data.check, en = s => s, es = s => has(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("chi-square-genetics-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("chi-square-genetics-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("CSLC values match the answer key", () => {
  assert.deepEqual(labels("testear"), {right: "100 kernels", nine: "225 kernels", half: "200 kernels", sixteenth: "25 kernels"});
  assert.deepEqual(labels("chi"), {right: "2.50", obs: "2.58", abs: "0.30", sq: "250"});
  assert.equal(labels("conclude").right, "Do not reject the null hypothesis: the counts fit 1:1:1:1");
  assert.deepEqual(labels("rf"), {right: "5.4% (5.4 map units)", par: "94.6% (94.6 map units)", ratio: "5.7% (5.7 map units)", one: "2.3% (2.3 map units)"});
  assert.equal(labels("order").right, "Between b and cn: b, pr, cn, vg");
  assert.equal(resolved("chi").question, "The test cross ear has 96 purple, smooth; 107 purple, wrinkled; 89 yellow, smooth and 108 yellow, wrinkled kernels. The expected count is 100 for each kind. What is χ²?");
  assert.equal(resolved("rf").explanation, "(23 + 31) ÷ 1000 × 100% = 5.4%, so b and pr are about 5.4 map units apart.");
  assert.equal(resolved("order").feedback.far, "If pr were on the far side of b, pr to cn would be about 5.4 + 9.4 = 14.8 map units, not 3.");
  const notes = teacherKey("chi-square-genetics-lab");
  for (const s of ["| 1. Test cross ear (400 kernels) | 100 kernels", "| 2. χ² for the test cross | 2.50", "| 3. Conclusion | Do not reject",
    "| 4. Purple eyes (1000 flies) | 5.4%", "| 5. Where is pr? | Between b and cn"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the numbers written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  // A test cross ear of 400 kernels: 1/4 × 400 = 100 of each kind.
  assert.deepEqual([r.check.ear.N, r.check.ear.counts, r.check.ear.expected], [400, [96, 107, 89, 108], [100, 100, 100, 100]]);
  // (16 + 49 + 121 + 64) ÷ 100 = 2.50, under 7.81.
  assert.equal((16 + 49 + 121 + 64) / 100, 2.5);
  // b and pr: 23 + 31 = 54 recombinants of 1000, 5.4%.
  assert.deepEqual([r.check.bpr.N, r.check.bpr.counts], [1000, {ww: 491, mm: 455, wm: 23, mw: 31}]);
  assert.equal((23 + 31) / 1000 * 100, 5.4);
  // b to cn in this run's cross 2: 9.4, so pr (5.4 from b, about 3 from cn) is between b and cn.
  assert.equal((r.flies.bcn.rf).toFixed(1), "9.4");
});

test("CSLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["testear", "chi", "conclude", "rf", "order"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1}, {part: 1}, {part: 1}, {part: 2}, {part: 3}]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bkernels\b|\boffspring\b|\bmap units\b|\bBetween\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{cRight}"), false);
  assert.equal(lc.words("{right} kernels"), true);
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

test("the CSLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("CSLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "chi-square-genetics-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Chi-Square Genetics Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "CSLC", version: "1.0.0", day: 355, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^CSLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "CSLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-22");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 22, 2026 (day 355).
  const all = {testear: 1, chi: 1, conclude: 1, rf: 1, order: 1};
  const example = codes.encode({activity: "chi-square-genetics-lab", version: "1.0.0", day: 355, items: 5, totals: all,
    results: Object.assign({}, all, {rf: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "chi-square-genetics-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/chi-square-genetics-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| CSLC \\| Chi-Square Genetics Lab \\| built"));
});

test("CSLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "CSLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "CSLC" && p.indexOf("CSLC") !== 0 && "CSLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("PGLC-02R2-SG02-2RR1-140C-D", 8191).activity.id, 68);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-csq:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-csq:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|answer|tries|picks)\b\s*=|startCounting\(|startSorting\(|(counted|sorted|mapped)\s*=\s*true|\w+\[[^\]]+\]\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-csq:language"\)\);/);
  const adapter = read("chi-square-genetics-lab/labcheck.js");
  assert.match(adapter, /activity: "CSLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /\b100\b|2\.50|5\.4|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
