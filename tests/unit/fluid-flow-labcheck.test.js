// The Fluid Flow Lab check (fluid-flow-lab/labcheck.js): every number, resolved from the lab's model and checked
// against the run worked out here; the question data; the FFLC registry entry (id 61) and every first-try pattern; the
// lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../fluid-flow-lab/model.js");
const data = require("../../fluid-flow-lab/data.js");
const lc = require("../../fluid-flow-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("fluid-flow-lab/lab.js");
const ID = 61, EXAMPLE = "FFLC-0378-SG02-2RG1-0X0N-P";
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("fluid-flow-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("fluid-flow-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("FFLC values match the answer key", () => {
  assert.deepEqual(labels("throat"), {right: "0.565 m/s", linear: "0.424 m/s", same: "0.318 m/s", inverse: "0.179 m/s"});
  assert.deepEqual(labels("pipex"), {right: "2.6 cm", noroot: "1.7 cm", flip: "6.2 cm", square: "0.71 cm"});
  assert.deepEqual(labels("pressure"), {right: "764 Pa", cm: "7.64 × 10⁴ Pa", nog: "78.0 Pa", h2only: "3.16 × 10³ Pa"});
  assert.deepEqual(labels("exit"), {right: "3.43 m/s", half: "2.42 m/s", noroot: "11.8 m/s", outside: "2.66 m/s"});
  assert.deepEqual(labels("slope"), {right: "19.6 m/s²", g: "9.8 m/s²", root: "4.43 m/s²", four: "39.2 m/s²"});
  assert.equal(resolved("pressure").explanation, "Δh = 40.0 cm − 32.2 cm = 7.8 cm = 0.078 m, so P₁ − P₂ = ρgΔh = (1000 kg/m³)(9.8 m/s²)(0.078 m) = 764 Pa.");
  assert.equal(resolved("exit").explanation, "v = √(2gh) = √(2 × 9.8 m/s² × 0.60 m) = 3.43 m/s. The speed gate reads 3.46 m/s, within its 1% reading error.");
  assert.equal(resolved("throat").question, "Set 0.40 L/s and the 3.0 cm section. The dye gives v₁ = 0.318 m/s in the wide pipe. Use continuity: what is the speed in the narrow section?");
  const notes = teacherKey("fluid-flow-lab");
  for (const s of ["Pipe X is 2.6 cm across; the check uses 0.40 L/s for the 3.0 cm section, 0.40 L/s for the 2.0 cm section and 60 cm for the tank.",
    "| 0.565 m/s | 0.424 (ratio not squared), 0.318 (same speed), 0.179 m/s (upside down) |", "| 2.6 cm | 1.7 (no root), 6.2 (upside down), 0.71 cm (squared) |",
    "| 764 Pa | 7.64 × 10⁴ Pa (cm), 78.0 Pa (no g), 3.16 × 10³ Pa (ρgh₂) |", "| 3.43 m/s (the speed gate reads 3.46 m/s) |",
    "| 19.6 m/s² | 9.8 (g), 4.43 (√(2g)), 39.2 m/s² (4g) |"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the areas, ρ and g written out, not with the model's narrow(), pressure() or exit().
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.x, r.cq, r.pq, r.eh], [2.6, 0.4, 0.4, 60]);
  const A = d => Math.PI * Math.pow(d / 200, 2), v1 = 0.4e-3 / A(4);
  const m1 = Number((0.2 / Number((0.2 / v1).toPrecision(3))).toPrecision(3));
  assert.equal(m1, 0.318);
  assert.equal((m1 * 16 / 9).toPrecision(3), "0.565");
  const v2 = 0.4e-3 / A(2), dh = Math.round((v2 * v2 - v1 * v1) / (2 * 9.8) * 1000) / 1000; // m, to 0.1 cm
  assert.equal(dh, 0.078);
  assert.equal(Math.round(1000 * 9.8 * dh), 764);
  assert.equal(Math.sqrt(2 * 9.8 * 0.6).toPrecision(3), "3.43");
  assert.equal((2 * 9.8).toPrecision(3), "19.6");
});

test("FFLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["throat", "pipex", "pressure", "exit", "slope"]);
  assert.deepEqual(check.questions.map(x => x.setup.part), [1, 1, 2, 3, 3]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bpipe\b|\bspeed\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.resolve(q("pipex"), slots, es).title, "Tamaño de la Tubería X");
  assert.equal(lc.words("{xRight}"), false);
  assert.equal(lc.words("Take the square root of v₁ ÷ v₂, do not square it."), true);
});

test("every run gives four different labels for each question", () => {
  for (let i = 0; i < 2000; i++) {
    const seed = i * 7919 + 13, sl = lc.values(m, seed);
    for (const x of check.questions) {
      const r = lc.resolve(x, sl, en);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, seed + " " + x.id);
      assert.doesNotMatch(JSON.stringify(r), /\{\w+\}|undefined|NaN/, seed + " " + x.id);
    }
  }
});

test("the FFLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("FFLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "fluid-flow-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Fluid Flow Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "FFLC", version: "1.0.0", day: 354, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^FFLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "FFLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-21");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 21, 2026 (day 354).
  const all = {throat: 1, pipex: 1, pressure: 1, exit: 1, slope: 1};
  const example = codes.encode({activity: "fluid-flow-lab", version: "1.0.0", day: 354, items: 5, totals: all,
    results: Object.assign({}, all, {pressure: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "fluid-flow-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/fluid-flow-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| FFLC \\| Fluid Flow Lab \\| built"));
});

test("FFLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "FFLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "FFLC" && p.indexOf("FFLC") !== 0 && "FFLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("PELC-02R2-SG02-2N81-0V0W-J", 8191).activity.id, 59);
  assert.equal(codes.decode("BELC-03EV-SG02-2N81-0W0R-T", 8191).activity.id, 60);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-ff:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-ff:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries)\b\s*=|trials\.push|drains\.push|releaseDye|recordPipe|recordTank/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-ff:language"\)\);/);
  const adapter = read("fluid-flow-lab/labcheck.js");
  assert.match(adapter, /activity: "FFLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /0\.565|2\.6 cm|764|3\.43|19\.6|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
