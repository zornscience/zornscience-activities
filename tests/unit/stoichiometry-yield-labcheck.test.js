// The Stoichiometry Yield Lab check (stoichiometry-yield-lab/labcheck.js): every number, resolved from the lab's model
// and checked against the masses of the Lab check run worked out here; the question data; the SYLC registry entry
// (id 50) and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../stoichiometry-yield-lab/model.js");
const data = require("../../stoichiometry-yield-lab/data.js");
const lc = require("../../stoichiometry-yield-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("stoichiometry-yield-lab/lab.js");
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("stoichiometry-yield-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("stoichiometry-yield-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("SYLC values match the answer key", () => {
  assert.equal(labels("limiting").right, "Aluminum. It can make only 0.0123 mol of copper, less than the 0.0172 mol the copper(II) chloride can make.");
  assert.equal(labels("limiting").mass, "Aluminum, because its mass (0.221 g) is smaller than the mass of the copper(II) chloride (2.308 g).");
  assert.deepEqual(labels("theoretical"), {right: "0.781 g", excess: "1.091 g", molar: "1.652 g", same: "0.221 g"});
  assert.deepEqual(labels("percent"), {right: "91.5%", flipped: "109.3%", paper: "149.4%", reactant: "43.2%", excess: "57.8%"});
  assert.equal(resolved("percent").explanation, "Actual yield = 2.063 g − 0.800 g = 1.263 g. 1.263 g ÷ 1.381 g × 100% = 91.5%.");
  assert.match(resolved("wet").question, /comes out 110\.4%/);
  assert.match(resolved("wet").explanation, /this run gives 91\.1%/);
  assert.match(resolved("evidence").explanation, /0\.0217 mol of copper and the iron 0\.0344 mol/);
  const notes = teacherKey("stoichiometry-yield-lab");
  for (const s of ["0.221 g ÷ 26.98 g/mol × 3/2 = 0.0123 mol Cu", "0.0172 mol from 2.308 g", "0.781 g (0.0123 mol × 63.55 g/mol)",
    "91.5% (2.063 g − 0.800 g = 1.263 g; 1.263 g ÷ 1.381 g × 100%)", "(110.4%; dried to constant mass the same run gives 91.1%)",
    "(0.0217 mol Cu from CuCl₂, 0.0344 mol from iron)"]) assert.ok(keyHas(notes, s), s);
});

// The masses of the run worked out here with the molar masses and coefficients written out, not with the model's own
// stoich().
test("the right answers agree with the masses of the run", () => {
  const al = m.generate(check.seed, {metal: "al"});
  const cuFromCucl2 = al.cucl2 / 1000 / 134.45, cuFromAl = al.metalMass / 1000 / 26.98 * 3 / 2;
  assert.ok(cuFromAl < cuFromCucl2, "aluminum is limiting in run 2026");
  assert.equal(slots.alCuM, cuFromAl.toPrecision(3) + " mol");
  assert.equal(slots.alTheory, (cuFromAl * 63.55).toFixed(3) + " g");
  const fe = m.generate(check.seed, {metal: "fe"});
  const feCuC = fe.cucl2 / 1000 / 134.45, feCuM = fe.metalMass / 1000 / 55.85;
  assert.ok(feCuC < feCuM, "copper(II) chloride is limiting with iron in run 2026, so iron is left over");
  assert.equal(fe.metalLeft, true);
  // Constant mass: the first reading within 0.002 g of the one before it, found here by hand.
  let k = 1;
  while (Math.abs(fe.dryings[k] - fe.dryings[k - 1]) > 2) k++;
  assert.ok(m.judgeStop(fe, k + 1).ok);
  const actual = (fe.dryings[k] - fe.paper) / 1000;
  assert.equal(slots.fePercent, (actual / (feCuC * 63.55) * 100).toFixed(1) + "%");
  // The error run weighs the wet copper once, so its percent yield is over 100%.
  const wet = m.generate(check.seed, {metal: "al", wet: true});
  const wetPercent = (wet.dryings[0] - wet.paper) / 1000 / (cuFromAl * 63.55) * 100;
  assert.equal(slots.wetPercent, wetPercent.toFixed(1) + "%");
  assert.ok(wetPercent > 100);
});

test("SYLC questions: one right choice, different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.setup), [{metal: "al", wet: false}, {metal: "al", wet: false}, {metal: "fe", wet: false},
    {metal: "fe", wet: false}, {metal: "al", wet: true}]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), n = r.choices.length;
      assert.equal(n, x.id === "percent" ? 5 : 4, x.id);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, x.id);
      assert.equal(new Set(r.choices.map(c => c[0])).size, n, x.id);
      assert.equal(new Set(r.choices.map(c => c[1])).size, n, x.id + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], x.id + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), x.id);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, x.id + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, x.id);
      if (text === es) assert.doesNotMatch(all, /\d,\d/, x.id + " keeps the decimal point");
    }
  }
  assert.equal(resolved("wet", es).title, "Mayor que 100%");
  assert.match(resolved("percent", es).explanation, /Rendimiento real = 2\.063 g − 0\.800 g = 1\.263 g/);
});

test("the SYLC entry is id 50 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("SYLC");
  assert.equal(spec.id, 50); assert.equal(spec.slug, "stoichiometry-yield-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Stoichiometry Yield Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "SYLC", version: "1.0.0", day: 336, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^SYLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "SYLC"); assert.equal(d.activity.id, 50);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-03");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 3, 2026 (day 336).
  const all = {limiting: 1, theoretical: 1, evidence: 1, percent: 1, wet: 1};
  const example = codes.encode({activity: "stoichiometry-yield-lab", version: "1.0.0", day: 336, items: 5, totals: all,
    results: Object.assign({}, all, {evidence: 0}), show: 1, hints: 0});
  assert.equal(example, "SYLC-0378-SG02-2M01-0J03-X");
  for (const f of ["TEACHERS.md", "shared/README.md", "stoichiometry-yield-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/stoichiometry-yield-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 50 \| SYLC \| Stoichiometry Yield Lab \| built/);
});

test("SYLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  // MRLC, IRLC and LPLC (ids 47 to 49) are labs in other open pull requests, not yet on main.
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "SYLC").map(a => a.prefix).concat(reserved, ["MRLC", "IRLC", "LPLC"]));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "SYLC" && p.indexOf("SYLC") !== 0 && "SYLC".indexOf(p) !== 0, p);
  assert.ok(codes.ACTIVITIES.every(a => a.id !== 50 || a.prefix === "SYLC"));
  // Codes made before SYLC was registered read the same.
  assert.equal(codes.encode({activity: "GAS", version: "1.1.2", day: 300, items: 6, totals: {predict: 6, test: 6, explain: 6},
    results: {predict: 4, test: 5, explain: 3}, show: 2, hints: 1}), "GAS-0ME0-442B-093D-C");
  assert.equal(codes.decode("COLC-0378-SG02-2KG1-0C0V-5", 8191).activity.id, 44);
});

test("the lab hands the check its model and a setup that only changes the metal and error, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-sy:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /seed = checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned;/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf("root.addEventListener(\"zsa-sy:request-lab\""));
  assert.match(setup, /useConfig\(setup\)/);
  assert.doesNotMatch(setup, /\.(done|stopped|stop|value|result|limiting|theory|percent|reason)\b\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-sy:language"\)\);/);
  const adapter = read("stoichiometry-yield-lab/labcheck.js");
  assert.match(adapter, /activity: "SYLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /0\.781|91\.5|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
