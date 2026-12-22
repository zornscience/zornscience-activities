// The Gel Electrophoresis and Restriction Mapping Lab check (gel-electrophoresis-lab/labcheck.js): every number,
// resolved from the lab's model and checked against the run worked out here; the question data; the GELC registry
// entry (id 67) and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../gel-electrophoresis-lab/model.js");
const data = require("../../gel-electrophoresis-lab/data.js");
const lc = require("../../gel-electrophoresis-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("gel-electrophoresis-lab/lab.js");
const ID = 67, EXAMPLE = "GELC-02R2-SG02-2RR1-1304-M";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const check = data.check, en = s => s, es = s => has(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("gel-electrophoresis-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("gel-electrophoresis-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("GELC values match the answer key", () => {
  assert.deepEqual(labels("time"), {right: "11.0 mm", same: "33.5 mm", twothirds: "22.3 mm", half: "16.8 mm"});
  assert.deepEqual(labels("sizeA"), {right: "850 bp", near: "1000 bp", flip: "1750 bp", tenfold: "8500 bp"});
  assert.deepEqual(labels("holds"), {right: "4400 bp", other: "1100 bp", sum: "5500 bp", split: "700 bp"});
  assert.deepEqual(labels("match"), {right: "Suspect 2", relative: "Suspect 1", other1: "Suspect 3", other2: "Suspect 4"});
  assert.equal(labels("bright").right, "Both copies of that region have the same length, so they run together");
  assert.equal(resolved("time").question, "After 45 minutes, Sample A had moved 33.5 mm from its well. Run a new gel for 15 minutes with the wells at the black (−) electrode and stain it. How far did Sample A move?");
  assert.equal(resolved("holds").explanation, "The BamHI piece of 4400 bp is missing from the double digest: EcoRI cut it into 700 bp and 3700 bp, which add up to 4400 bp. So it holds the EcoRI site.");
  assert.match(resolved("bright").explanation, /At region 3 both of the evidence's copies are about 400 bp long/);
  const notes = teacherKey("gel-electrophoresis-lab");
  for (const s of ["| 1. A 15-minute run: Sample A moved 33.5 mm in 45 minutes | 11.0 mm | 33.5 (same), 22.3 (two thirds), 16.8 (half) |",
    "| 2. Sample A's size (33.5 mm on the standard curve) | 850 bp | 1000 (nearest ladder band), 1750 (from the far end), 8500 (ten times) |",
    "| 3. The BamHI piece that holds the EcoRI site | 4400 bp", "| 4. Whose DNA matches | Suspect 2 | Suspect 1 (the relative), Suspects 3 and 4 |",
    "| 5. The bright band at region 3 |"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the numbers written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.slope, r.top, r.samples, r.plasmid], [22, 4.45, {A: 850, B: 7000, C: 5000}, {L: 5500, bam: [700, 1800]}]);
  // 22 × (4.45 − log10 850) = 33.45 mm in 45 minutes and 11.15 mm in 15, read to the nearest 0.5 mm with a little scatter.
  assert.equal((22 * (4.45 - Math.log10(850))).toFixed(2), "33.45");
  assert.equal((22 * (4.45 - Math.log10(850)) / 3).toFixed(2), "11.15");
  assert.deepEqual([m.sampleDistance(r, "A", 45), m.sampleDistance(r, "A", 15)], [33.5, 11]);
  // The BamHI pieces: 1800 − 700 = 1100 and 5500 − 1100 = 4400; the 4400 piece runs from 1800 around through 0 to 700.
  assert.deepEqual(m.digest(r.plasmid, "bam"), [4400, 1100]);
  assert.deepEqual(m.digest(r.plasmid, "both"), [3700, 1100, 700]);
  assert.equal(r.prints.match, 2);
  assert.equal(r.prints.homo, 2);
  assert.equal(m.REGIONS[2][r.prints.evidence[2][0]], 380);
});

test("GELC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["time", "sizeA", "holds", "match", "bright"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1, time: 15}, {part: 2}, {part: 3}, {part: 4}, {part: 4}]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bSuspect\b|\bSample\b|\bwell\b|\bbp\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{tRight}"), false);
  assert.equal(lc.words("Suspect {mRight}"), true);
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

test("the GELC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("GELC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "gel-electrophoresis-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Gel Electrophoresis and Restriction Mapping Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "GELC", version: "1.0.0", day: 355, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^GELC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "GELC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-22");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 22, 2026 (day 355).
  const all = {time: 1, sizeA: 1, holds: 1, match: 1, bright: 1};
  const example = codes.encode({activity: "gel-electrophoresis-lab", version: "1.0.0", day: 355, items: 5, totals: all,
    results: Object.assign({}, all, {match: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "gel-electrophoresis-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/gel-electrophoresis-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| GELC \\| Gel Electrophoresis and Restriction Mapping Lab \\| built"));
});

test("GELC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "GELC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "GELC" && p.indexOf("GELC") !== 0 && "GELC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("WPLC-02R2-SG02-2RG1-120J-K", 8191).activity.id, 66);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-ge:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-ge:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries|picks)\b\s*=|start(Run|Stain|Measure|Go)\(|(measured|digested|printed)\s*=|\w+\[[^\]]+\]\s*=/, "setup fills in nothing");
  assert.match(setup, /freshGel\(s\.time, "neg"\)/, "the 15-minute question pours a fresh, unrun gel");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-ge:language"\)\);/);
  const adapter = read("gel-electrophoresis-lab/labcheck.js");
  assert.match(adapter, /activity: "GELC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /11\.0|850|4400|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
