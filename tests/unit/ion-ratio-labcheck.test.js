// The Ion Ratio Lab check (ion-ratio-lab/labcheck.js): every formula, resolved from the lab's model; the question data;
// the IRLC registry entry (id 48) and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../ion-ratio-lab/model.js");
const data = require("../../ion-ratio-lab/data.js");
const lc = require("../../ion-ratio-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("ion-ratio-lab/lab.js");
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const right = id => resolved(id).choices.find(c => c[2] === null)[1];

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("ion-ratio-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("ion-ratio-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("IRLC values come from the model and agree with the right answers and the answer key", () => {
  assert.deepEqual(slots, {mgcl: "MgCl₂", mgn: "Mg₃N₂", cao: "CaO", alo: "Al₂O₃"});
  assert.equal(right("cao"), "CaO");
  assert.ok(right("mgcl").startsWith(String(m.ratio("mg-cl").x) + ","));
  assert.ok(right("mgn").startsWith(m.electrons("mg-n") + ":"));
  const r = m.ratio("al-o");
  assert.equal(right("alo"), r.m + " aluminum ions and " + r.x + " oxide ions");
  assert.equal(resolved("cao").explanation, "One Ca²⁺ has 2 tabs and one O²⁻ has 2 notches, so one of each fits: (+2) + (−2) = 0. The formula is CaO.");
  // Every charge check written in the feedback is the model's own.
  const all = check.questions.map(x => Object.values(x.feedback).join(" ") + " " + x.explanation).join(" ");
  for (const [pair, mm, xx] of [["ca-o", 1, 2], ["ca-o", 2, 1], ["ca-o", 1, 1], ["al-o", 3, 2], ["al-o", 1, 1], ["al-o", 6, 6], ["al-o", 2, 3]]) {
    const c = m.chargeCheck(pair, mm, xx).replace(/^\(/, "(");
    assert.ok(all.includes(c), c);
  }
  const notes = teacherKey("ion-ratio-lab");
  for (const s of ["(MgCl₂)", "(Mg₃N₂)", "| CaO (two of each fit too", "(Al₂O₃)"]) assert.ok(keyHas(notes, s), s);
});

test("IRLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1, pair: "mg-cl"}, {part: 1, pair: "mg-n"}, {part: 2, pair: "ca-o"}, {part: 2, pair: "al-o"}, {part: 4}]);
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
    }
  }
  assert.equal(resolved("zero", es).title, "Por qué las cargas suman cero");
  assert.match(resolved("alo", es).explanation, /La fórmula es Al₂O₃\.$/);
});

test("the IRLC entry is id 48 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("IRLC");
  assert.equal(spec.id, 48); assert.equal(spec.slug, "ion-ratio-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Ion Ratio Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "IRLC", version: "1.0.0", day: 336, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^IRLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "IRLC"); assert.equal(d.activity.id, 48);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-03");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 3, 2026 (day 336).
  const all = {mgcl: 1, mgn: 1, cao: 1, alo: 1, zero: 1};
  const example = codes.encode({activity: "ion-ratio-lab", version: "1.0.0", day: 336, items: 5, totals: all,
    results: Object.assign({}, all, {cao: 0}), show: 1, hints: 0});
  assert.equal(example, "IRLC-0378-SG02-2M01-0G0B-2");
  for (const f of ["TEACHERS.md", "shared/README.md", "ion-ratio-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/ion-ratio-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 48 \| IRLC \| Ion Ratio Lab \| built/);
});

test("IRLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "IRLC").map(a => a.prefix).concat(reserved, ["MRLC"]));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "IRLC" && p.indexOf("IRLC") !== 0 && "IRLC".indexOf(p) !== 0, p);
  // Codes made before IRLC was registered read the same.
  assert.equal(codes.decode("COLC-0378-SG02-2KG1-0C0V-5", 8191).activity.id, 44);
  assert.equal(codes.decode("CCLC-0378-SG02-2K8S-0E0N-9", 8191).activity.id, 46);
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-ir:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-ir:request-lab\""));
  assert.doesNotMatch(setup, /model\.move|\.done\s*=|\.value\s*=|\.result\s*=|picks|\.m\s*=|\.x\s*=/, "setup moves no electron and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-ir:language"\)\);/);
  const adapter = read("ion-ratio-lab/labcheck.js");
  assert.match(adapter, /activity: "IRLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /MgCl|Mg₃N₂|Al₂O₃|CaO|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
