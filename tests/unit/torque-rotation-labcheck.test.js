// The Torque and Rotation Lab check (torque-rotation-lab/labcheck.js): every number, resolved from the lab's model and
// checked against the run worked out here; the question data; the TQLC registry entry (id 62) and every first-try
// pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../torque-rotation-lab/model.js");
const data = require("../../torque-rotation-lab/data.js");
const lc = require("../../torque-rotation-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("torque-rotation-lab/lab.js");
const ID = 62, EXAMPLE = "TQLC-02R2-SG02-2RG1-0Y06-J";
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("torque-rotation-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("torque-rotation-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("TQLC values match the answer key", () => {
  assert.deepEqual(labels("massx"), {right: "110 g", flip: "91 g", marks: "415 g", same: "100 g"});
  assert.deepEqual(labels("stick"), {right: "120 g", end: "48 g", pivot: "80 g", flip: "333 g"});
  assert.deepEqual(labels("alpha"), {right: "2.43 rad/s²", times: "0.00219 rad/s²", diam: "1.22 rad/s²", same: "0.0730 rad/s²"});
  assert.deepEqual(labels("inertia"), {right: "4.81 × 10⁻³ kg·m²", flip: "2.08 × 10² kg·m²", nor: "1.60 × 10⁻¹ kg·m²", diam: "9.63 × 10⁻³ kg·m²"});
  assert.deepEqual(labels("objectx"), {right: "A hollow sphere (I = 2/3 mR²)", w1: "A solid sphere (I = 2/5 mR²)", w2: "A solid cylinder (I = 1/2 mR²)", w3: "A hoop (I = mR²)"});
  assert.equal(resolved("massx").explanation, "The stick is level with the 100 g mass at the 83 cm mark, 33 cm from the pivot. (100 g)(33 cm) = X(30 cm), so X = 110 g.");
  assert.equal(resolved("objectx").explanation, "The speed gate reads v = 2.19 m/s for Object X. β = 2gh ÷ v² − 1 = 2(9.8 m/s²)(0.40 m) ÷ (2.19 m/s)² − 1 = 0.63, closest to 2/3: A hollow sphere (I = 2/3 mR²).");
  assert.equal(resolved("alpha").question, "Set the hanging mass to 40 g and the sliding masses 10 cm from the axle, and release the mass. What is the rotor's angular acceleration?");
  const notes = teacherKey("torque-rotation-lab");
  for (const s of ["Run 2026: Mass X is 110 g, the stick is 120 g and Object X is a hollow sphere; the check uses 40 g at 10 cm and a 40 cm ramp.",
    "| 110 g | 91 g (distances swapped), 415 g (marks, not distances), 100 g (equal masses) |",
    "| 120 g | 48 g (50 cm arm), 80 g (30 cm arm), 333 g (distances swapped) |",
    "| 2.43 rad/s² | 0.00219 (times r), 1.22 (diameter), 0.0730 rad/s² (a, not α) |",
    "| 4.81 × 10⁻³ kg·m² | 2.08 × 10² (α ÷ τ), 1.60 × 10⁻¹ (T ÷ α), 9.63 × 10⁻³ kg·m² (diameter) |",
    "| A hollow sphere | β = 0.63 from v = 2.19 m/s at 40 cm |"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with g, the distances and the spool's radius written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.x, r.stick, r.objx, r.cm, r.cr, r.ch], [110, 120, "shell", 40, 10, 40]);
  assert.equal(50 + 110 * 30 / 100, 83);
  assert.equal(30 - 120 * 20 / 200, 18);
  const t = 3.70, a = Number((1 / (t * t)).toPrecision(3)), alpha = Number((a / 0.03).toPrecision(3));
  assert.deepEqual([a, alpha], [0.073, 2.43]);
  const tau = Number((0.04 * (9.8 - a) * 0.03).toPrecision(3));
  assert.equal(tau, 0.0117);
  assert.equal((tau / alpha).toPrecision(3), "0.00481");
  assert.equal((2 * 9.8 * 0.4 / (2.19 * 2.19) - 1).toFixed(2), "0.63");
});

test("TQLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["massx", "stick", "alpha", "inertia", "objectx"]);
  assert.deepEqual(check.questions.map(x => x.setup.part), [1, 1, 2, 2, 3]);
  for (const text of [en, es]) {
    const sl = lc.values(m, check.seed, text);
    for (const x of check.questions) {
      const r = lc.resolve(x, sl, text);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bstick\b|\bhoop\b|\bsphere\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.resolve(q("objectx"), lc.values(m, check.seed, es), es).choices[0][1], es("A hollow sphere (I = 2/3 mR²)"));
  assert.equal(lc.words("{aRight}"), false);
  assert.equal(lc.words("Divide by the radius, do not multiply."), true);
});

test("every run gives four different labels for each question, and Object X's single reading names its shape", () => {
  for (let i = 0; i < 2000; i++) {
    const seed = i * 7919 + 13, sl = lc.values(m, seed), run = m.generate(seed);
    for (const x of check.questions) {
      const r = lc.resolve(x, sl, en);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, seed + " " + x.id);
      assert.doesNotMatch(JSON.stringify(r), /\{\w+\}|undefined|NaN/, seed + " " + x.id);
    }
    assert.equal(m.nearest(Number(sl.beta)), run.objx, String(seed));
  }
});

test("the TQLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("TQLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "torque-rotation-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Torque and Rotation Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "TQLC", version: "1.0.0", day: 354, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^TQLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "TQLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-21");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 21, 2026 (day 354).
  const all = {massx: 1, stick: 1, alpha: 1, inertia: 1, objectx: 1};
  const example = codes.encode({activity: "torque-rotation-lab", version: "1.0.0", day: 354, items: 5, totals: all,
    results: Object.assign({}, all, {inertia: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "torque-rotation-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/torque-rotation-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| TQLC \\| Torque and Rotation Lab \\| built"));
});

test("TQLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "TQLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "TQLC" && p.indexOf("TQLC") !== 0 && "TQLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("FFLC-0378-SG02-2RG1-0X0N-P", 8191).activity.id, 61);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-tq:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-tq:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries)\b\s*=|spins\.push|rolls\.push|balances\.|release\(|startRace|recordSpin|recordRamp|recordBalance/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-tq:language"\)\);/);
  const adapter = read("torque-rotation-lab/labcheck.js");
  assert.match(adapter, /activity: "TQLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /110 g|120 g|2\.43|4\.81|2\.19|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
