// The Hardy-Weinberg Lab check (hardy-weinberg-lab/labcheck.js): every number, resolved from the lab's model and
// checked against the run worked out here; the question data; the HWLC registry entry (id 65) and every first-try
// pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../hardy-weinberg-lab/model.js");
const data = require("../../hardy-weinberg-lab/data.js");
const lc = require("../../hardy-weinberg-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("hardy-weinberg-lab/lab.js");
const ID = 65, EXAMPLE = "HWLC-02R2-SG02-2RG1-110P-7";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const check = data.check, en = s => s, es = s => has(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234, and its Field C is short of pink plants", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("hardy-weinberg-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("hardy-weinberg-lab/TEACHER_NOTES.md"), /always opens run 2026/);
  // Question 5's choices are words: they are right only because run 2026's Field C is the inbred kind.
  const r = m.generate(2026), c = m.field(r, "C");
  assert.equal(r.cType, "inbred");
  assert.ok(c.chi2 > 5.99 && c.counts[1] < c.expected[1] && c.counts[2] > c.expected[2] && Math.abs(c.p - r.packet) < 0.03);
});

test("HWLC values match the answer key", () => {
  assert.deepEqual(labels("patchp"), {right: "0.559", dom: "0.308", double: "1.118", plants: "0.810"});
  assert.deepEqual(labels("patchpink"), {right: "197", pq: "99", freq: "0.493", dom: "322"});
  assert.deepEqual(labels("garden"), {right: "0.48", zero: "0.00", pq: "0.24", half: "0.50"});
  assert.deepEqual(labels("chi"), {right: "19.31", nosq: "0.93", pct: "9.65", nodiv: "1446.00"});
  assert.equal(labels("conclude").right, "Reject: fewer pink plants than expected, as when flowers pollinate themselves");
  assert.equal(resolved("patchp").question, "Count the south patch of Meadow X. What is p, the frequency of the R allele?");
  assert.equal(resolved("patchp").explanation, "The south patch has 123 red (RR), 201 pink (RW) and 76 white (WW) plants. Each RR plant has two R alleles and each RW plant has one: p = (2 × 123 + 201) ÷ 800 = 0.559.");
  assert.equal(resolved("garden").explanation, "60 red founders have 120 R alleles out of 200, so p = 0.600 and q = 0.400. With random pollination the pink share is 2pq = 2(0.600)(0.400) = 0.48.");
  assert.equal(resolved("chi").explanation, "Field C has o = 64, 69, 67 (RR, RW, WW). The packet's p = 0.50 gives e = 50, 100, 50. χ² = Σ(o − e)² ÷ e = 19.31.");
  assert.equal(resolved("patchp", es).question, "Cuenta la parcela sur de la Pradera X. ¿Cuánto vale p, la frecuencia del alelo R?");
  const notes = teacherKey("hardy-weinberg-lab");
  for (const s of ["Run 2026: Meadow X has p = 0.55, the seed packet says p = 0.50, and Field C is the inbred kind. The check uses the south patch (123, 201, 76), 60 red founders and Field C (64, 69, 67).",
    "| 1. Allele frequency in a new patch | 0.559 | 0.308 (p², red share), 1.118 (÷ 400), 0.810 (plants with an R) |",
    "| 2. Expected pink plants | 197 | 99 (pq), 0.493 (2pq without × 400), 322 (p² + 2pq) |",
    "| 3. Pink seedlings (60 red founders) | 0.48 | 0.00 (no pink founders), 0.24 (pq), 0.50 (p = 0.5) |",
    "| 4. Chi-square for Field C | 19.31 | 0.93 (no square), 9.65 (percents), 1446.00 (no ÷ e) |",
    "| 5. Field C's conclusion | Reject: fewer pink plants than expected, as when flowers pollinate themselves | fail to reject, beetles, red pollen |"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the counts written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.meadowP, r.packet, r.cpatch, r.cfounders], [0.55, 0.5, "south", 60]);
  assert.deepEqual(m.patch(r, "south").counts, [123, 201, 76]);
  assert.equal(((2 * 123 + 201) / 800).toFixed(3), "0.559");
  assert.equal(String(Math.round(2 * 0.55875 * 0.44125 * 400)), "197");
  assert.equal((2 * 0.6 * 0.4).toFixed(2), "0.48");
  assert.deepEqual(m.field(r, "C").counts, [64, 69, 67]);
  assert.equal((14 * 14 / 50 + 31 * 31 / 100 + 17 * 17 / 50).toFixed(2), "19.31");
});

test("HWLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["patchp", "patchpink", "garden", "chi", "conclude"]);
  assert.deepEqual(check.questions.map(x => x.setup.part), [1, 1, 2, 4, 4]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bpatch\b|\bfield\b|\bplants\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{kRight}"), false);
  assert.equal(lc.words("Count alleles, not plants."), true);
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

test("the HWLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("HWLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "hardy-weinberg-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Hardy-Weinberg Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "HWLC", version: "1.0.0", day: 354, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^HWLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "HWLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-21");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 21, 2026 (day 354).
  const all = {patchp: 1, patchpink: 1, garden: 1, chi: 1, conclude: 1};
  const example = codes.encode({activity: "hardy-weinberg-lab", version: "1.0.0", day: 354, items: 5, totals: all,
    results: Object.assign({}, all, {chi: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "hardy-weinberg-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/hardy-weinberg-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| HWLC \\| Hardy-Weinberg Lab \\| built"));
});

test("HWLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "HWLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "HWLC" && p.indexOf("HWLC") !== 0 && "HWLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("CGLC-02R2-SG02-2RG1-100A-V", 8191).activity.id, 64);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-hw:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-hw:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries)\b\s*=|counted\[|fieldsCounted\[|sims\[|gardenMax\[|startCount|startField|pollinate|record\w*\(/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-hw:language"\)\);/);
  const adapter = read("hardy-weinberg-lab/labcheck.js");
  assert.match(adapter, /activity: "HWLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /0\.559|197|0\.48|19\.31|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
