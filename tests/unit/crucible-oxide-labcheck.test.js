// The Crucible Oxide Lab check (crucible-oxide-lab/labcheck.js): every number, resolved from the lab's model and
// checked against the masses of the Lab check run worked out here; the question data; the COLC registry entry (id 44)
// and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../crucible-oxide-lab/model.js");
const data = require("../../crucible-oxide-lab/data.js");
const lc = require("../../crucible-oxide-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("crucible-oxide-lab/lab.js");
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("crucible-oxide-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("crucible-oxide-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("COLC values match the answer key", () => {
  assert.deepEqual(labels("oxygen"), {right: "0.156 g", oxide: "0.393 g", metal: "0.237 g", reading: "28.036 g"});
  assert.deepEqual(labels("formula"), {right: "MgO", o2: "Mg₂O", grams: "Mg₃O₂", charge: "MgO₂"});
  assert.deepEqual(labels("constant"), {right: "28.461 g", first: "28.391 g", second: "28.433 g", start: "28.288 g"});
  assert.deepEqual(labels("empirical"), {right: "SnO₂", o2: "SnO", grams: "Sn₄O", flipped: "Sn₂O"});
  assert.equal(resolved("oxygen").explanation, "The oxygen is the mass the magnesium gained: 28.036 g − 27.880 g = 0.156 g.");
  assert.equal(resolved("constant").explanation, "The readings after heating 3 and 4, 28.462 g and 28.461 g, agree within 0.002 g. The mass is constant, so all the tin has reacted. Use the last reading, 28.461 g.");
  assert.match(resolved("smoke").question, /comes out about 0\.81 instead of 1/);
  const notes = teacherKey("crucible-oxide-lab");
  for (const s of ["0.156 g (28.036 g − 27.880 g)", "28.461 g (heatings 3 and 4: 28.462 g and 28.461 g)", "0.00543 mol Sn = 1.99", "ratio about 0.81"]) assert.ok(keyHas(notes, s), s);
});

// The masses of the run worked out here with the molar masses written out, not with the model's own results().
test("the right answers agree with the masses of the run", () => {
  const one = m.generate(check.seed, {mode: 1});
  const mg = (one.withMetal - one.empty) / 1000, o = (one.heatings[0] - one.withMetal) / 1000;
  assert.equal(slots.oxygen, o.toFixed(3) + " g");
  assert.equal(Math.round((o / 16.00) / (mg / 24.31)), 1);
  const tin = m.generate(check.seed, {mode: 2, metal: "sn"});
  // Constant mass: the first reading within 0.002 g of the one before it, found here by hand.
  let k = 1;
  while (Math.abs(tin.heatings[k] - tin.heatings[k - 1]) > 2) k++;
  assert.equal(slots.last, (tin.heatings[k] / 1000).toFixed(3) + " g");
  assert.equal(k + 1, 4, "the tin takes four weighings, so the first two readings are wrong choices");
  const sn = (tin.withMetal - tin.empty) / 1000, so = (tin.heatings[k] - tin.withMetal) / 1000;
  assert.equal(Math.round((so / 16.00) / (sn / 118.71)), 2);
  // The lab's own stop check agrees, and stops too early on the wrong choices.
  assert.ok(m.judgeStop(tin, k + 1).ok);
  assert.equal(m.judgeStop(tin, 1).key, "stop-one");
  assert.equal(m.judgeStop(tin, 2).key, "stop-early");
  // The smoke run's ratio is clearly low.
  const smoke = m.generate(check.seed, {mode: 2, metal: "mg", smoke: true});
  const fin = smoke.heatings[m.constantAt(smoke) - 1];
  const r = ((fin - smoke.withMetal) / 1000 / 16.00) / ((smoke.withMetal - smoke.empty) / 1000 / 24.31);
  assert.equal(slots.smokeRatio, r.toFixed(2));
  assert.ok(r < 0.9);
});

test("COLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.setup), [{mode: 1}, {mode: 1}, {mode: 2, metal: "sn"}, {mode: 2, metal: "sn"}, {mode: 2, metal: "mg", smoke: true}]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d/, x.id + " keeps the decimal point");
    }
  }
  assert.equal(resolved("smoke", es).title, "Humo blanco");
  assert.match(resolved("empirical", es).explanation, /0\.173 g de oxígeno/);
});

test("the COLC entry is id 44 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("COLC");
  assert.equal(spec.id, 44); assert.equal(spec.slug, "crucible-oxide-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Crucible Oxide Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "COLC", version: "1.0.0", day: 334, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^COLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "COLC"); assert.equal(d.activity.id, 44);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-01");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 1, 2026 (day 334).
  const all = {oxygen: 1, formula: 1, constant: 1, empirical: 1, smoke: 1};
  const example = codes.encode({activity: "crucible-oxide-lab", version: "1.0.0", day: 334, items: 5, totals: all,
    results: Object.assign({}, all, {constant: 0}), show: 1, hints: 0});
  assert.equal(example, "COLC-0378-SG02-2KG1-0C0V-5");
  for (const f of ["TEACHERS.md", "shared/README.md", "crucible-oxide-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/crucible-oxide-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 44 \| COLC \| Crucible Oxide Lab \| built/);
});

test("COLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "COLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "COLC" && p.indexOf("COLC") !== 0 && "COLC".indexOf(p) !== 0, p);
  // Codes made before COLC was registered read the same.
  assert.equal(codes.encode({activity: "GAS", version: "1.1.2", day: 300, items: 6, totals: {predict: 6, test: 6, explain: 6},
    results: {predict: 4, test: 5, explain: 3}, show: 2, hints: 1}), "GAS-0ME0-442B-093D-C");
  assert.equal(codes.decode("NSLC-03EV-SG02-2K89-0B0V-K", 8191).activity.id, 43);
});

test("the lab hands the check its model and a setup that only changes the mode, metal and error, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-cox:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /seed = checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned;/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf("root.addEventListener(\"zsa-cox:request-lab\""));
  assert.match(setup, /useConfig\(setup\)/);
  assert.doesNotMatch(setup, /\.(done|stopped|stop|ratio|second|value|result)\b\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-cox:language"\)\);/);
  const adapter = read("crucible-oxide-lab/labcheck.js");
  assert.match(adapter, /activity: "COLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /0\.156|28\.461|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
