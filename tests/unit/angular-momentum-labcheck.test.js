"use strict";
// Angular Momentum Lab check: the run (2026, not the worksheet's 1234); the answers checked against the key and
// checked against the run worked out here; the question data; the AMLC registry entry (id 70) and every first-try
// pattern; the lab's wiring; and Spanish.
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../angular-momentum-lab/model.js");
const data = require("../../angular-momentum-lab/data.js");
const lc = require("../../angular-momentum-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("angular-momentum-lab/lab.js");
const ID = 70, EXAMPLE = "AMLC-02R2-SG02-2RR1-160C-H";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const check = data.check, en = s => s, es = s => has(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("angular-momentum-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("angular-momentum-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("AMLC values match the answer key", () => {
  assert.deepEqual(labels("impulse"), {right: "0.200 N·m·s", total: "0.240 N·m·s", diam: "0.400 N·m·s", nor: "4.00 N·s"});
  assert.deepEqual(labels("wheel"), {right: "0.0351 kg·m²", flip: "28.5 1/(kg·m²)", times: "1.14 kg·m²/s²", sq: "0.00616 kg·m²"});
  assert.deepEqual(labels("pullin"), {right: "5.94 rad/s", flip: "2.70 rad/s", radius: "16.0 rad/s", same: "4.00 rad/s"});
  assert.deepEqual(labels("energy"), {right: "1.48", one: "1.00", flip: "0.674", sq: "2.20"});
  assert.deepEqual(labels("ringx"), {right: "0.0121 kg·m²", flip: "0.0743 kg·m²", over: "0.00863 kg·m²", total: "0.0421 kg·m²"});
  assert.equal(resolved("impulse").question, "Choose the pull with 8.0 N held for 0.40 s and pull the string. What angular impulse does the string give Wheel X?");
  assert.equal(resolved("pullin").explanation, "I before = 0.0300 kg·m² + 2(0.200 kg)(0.20 m)² = 0.0460 kg·m² and I after = 0.0300 kg·m² + 2(0.200 kg)(0.05 m)² = 0.0310 kg·m². ω = (0.0460 kg·m²)(4.00 rad/s) ÷ (0.0310 kg·m²) = 5.94 rad/s. The tachometer reads 5.96 rad/s.");
  assert.equal(resolved("ringx").explanation, "The tachometer reads 5.70 rad/s. (0.0300)(8.00) = (0.0300 + I)(5.70), so I = 0.0300 × (8.00 − 5.70) ÷ 5.70 = 0.0121 kg·m².");
  const notes = teacherKey("angular-momentum-lab");
  for (const s of ["| 1. Angular impulse | 0.200 N·m·s", "| 2. Wheel X's rotational inertia | 0.0351 kg·m²", "| 3. Pulling the masses in | 5.94 rad/s",
    "| 4. Kinetic energy change | 1.48", "| 5. Ring X's rotational inertia | 0.0121 kg·m²"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the numbers written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.wheel, r.ringx, r.cpull, r.cw0, r.cfrom, r.cto, r.cdrop], [0.035, 0.012, "hard", 4, 20, 5, 8]);
  // The hard pull: 8.0 N × (0.40 + 0.10) s = 4.00 N·s, times 0.050 m = 0.200 N·m·s; ω = 0.200 ÷ 0.035 = 5.71, read 5.70.
  assert.equal((0.05 * 8 * 0.5).toFixed(3), "0.200");
  assert.equal(m.pull(r, "hard").w, 5.7);
  assert.equal((0.2 / 5.7).toFixed(4), "0.0351");
  // Masses 20 cm to 5 cm: I 0.0300 + 0.016 = 0.0460 to 0.0300 + 0.001 = 0.0310; ω = 0.046 × 4 ÷ 0.031 = 5.94; K up by 1.48.
  assert.equal((0.046 * 4 / 0.031).toFixed(2), "5.94");
  assert.equal((0.046 / 0.031).toFixed(2), "1.48");
  // Ring X at 8.00 rad/s reads 5.70: I = 0.03 × 2.30 ÷ 5.70 = 0.0121.
  assert.equal(m.drop(r, "X", 8).w, 5.7);
  assert.equal((0.03 * (8 - 5.7) / 5.7).toFixed(4), "0.0121");
});

test("AMLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["impulse", "wheel", "pullin", "energy", "ringx"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1, pull: "cp"}, {part: 1, pull: "cp"}, {part: 2, w0: "cw0", from: "cfrom", to: "cto"},
    {part: 2, w0: "cw0", from: "cfrom", to: "cto"}, {part: 3, ring: "X", drop: "cdrop"}]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bpull\b|\bWheel\b|\bRing\b|\breads\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{jRight}"), false);
  assert.equal(lc.words("{right} rad/s"), true);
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

test("the AMLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("AMLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "angular-momentum-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Angular Momentum Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "AMLC", version: "1.0.0", day: 355, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^AMLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "AMLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-22");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 22, 2026 (day 355).
  const all = {impulse: 1, wheel: 1, pullin: 1, energy: 1, ringx: 1};
  const example = codes.encode({activity: "angular-momentum-lab", version: "1.0.0", day: 355, items: 5, totals: all,
    results: Object.assign({}, all, {energy: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "angular-momentum-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/angular-momentum-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| AMLC \\| Angular Momentum Lab \\| built"));
});

test("AMLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "AMLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "AMLC" && p.indexOf("AMLC") !== 0 && "AMLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("CSLC-02R2-SG02-2RR1-150D-F", 8191).activity.id, 69);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-am:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-am:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|answer|tries|picks)\b\s*=|startPull\(|moveMasses\(|dropRing\(|record\w*\(|\.push\(|\w+\[[^\]]+\]\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-am:language"\)\);/);
  const adapter = read("angular-momentum-lab/labcheck.js");
  assert.match(adapter, /activity: "AMLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /0\.200|0\.0351|5\.94|1\.48|0\.0121|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
