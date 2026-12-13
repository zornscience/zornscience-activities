// The Building Elements Lab check (building-elements-lab/labcheck.js): every element, isotope and configuration,
// resolved from the lab's model and checked against the run written out here; the question data; the BELC registry
// entry (id 60) and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../building-elements-lab/model.js");
const data = require("../../building-elements-lab/data.js");
const lc = require("../../building-elements-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("building-elements-lab/lab.js");
const ID = 60, EXAMPLE = "BELC-03EV-SG02-2N81-0W0R-T";
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text, s) => lc.resolve(q(id), s || slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("building-elements-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("building-elements-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

// The run written out here: nitrogen-14, phosphorus-31, gallium-69.
test("the right answers agree with the Lab check run and the answer key", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.first.symbol, r.first.mass, r.second.symbol, r.third.symbol], ["N", 14, "P", "Ga"]);
  assert.deepEqual(labels("isotope"), {right: "Nitrogen-15, an isotope of nitrogen", element: "Oxygen-15, a different element",
    ion: "A nitrogen ion with a 1− charge", same: "Nitrogen-14: neutrons do not change the mass number"});
  assert.equal(resolved("isotope").question, "Start the lab and build nitrogen-14. You add one more neutron. What do you have now?");
  assert.equal(resolved("hund").question, "A classmate draws nitrogen as 1s [↑↓], 2s [↑↓], 2p [↑↓] [↑] [ ]. Which rule does the diagram break?");
  assert.match(resolved("hund").explanation, /2p \[↑\] \[↑\] \[↑\]\.$/);
  assert.deepEqual(labels("config"), {right: "1s² 2s² 2p⁶ 3s² 3p³", count: "1s² 2s² 2p⁶ 3s² 3p²", order: "1s² 2s² 2p⁶ 3p⁵", overfill: "1s² 2s² 2p⁸ 3p³"});
  assert.equal(resolved("config").feedback.count, "Those superscripts add up to 14 electrons, but phosphorus has 15.");
  assert.deepEqual(labels("noble"), {right: "[Ar] 4s² 3d¹⁰ 4p¹", double: "[Ar] 3s² 3p⁶ 4s² 3d¹⁰ 4p¹", small: "[Ne] 4s² 3d¹⁰ 4p¹", after: "[Kr] 4s² 3d¹⁰ 4p¹"});
  const notes = teacherKey("building-elements-lab");
  for (const s of ["Nitrogen-15, an isotope of nitrogen", "2p [↑↓] [↑] [ ]", "1s² 2s² 2p⁶ 3s² 3p³", "1s² 2s² 2p⁶ 3s² 3p²", "1s² 2s² 2p⁶ 3p⁵",
    "1s² 2s² 2p⁸ 3p³", "[Ar] 4s² 3d¹⁰ 4p¹", "[Ar] 3s² 3p⁶ 4s² 3d¹⁰ 4p¹", "[Ne] 4s² 3d¹⁰ 4p¹", "[Kr] 4s² 3d¹⁰ 4p¹"]) assert.ok(keyHas(notes, s), s);
});

test("BELC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["isotope", "hund", "config", "noble", "exception"]);
  const spanish = lc.values(m, check.seed, es);
  for (const [text, s] of [[en, slots], [es, spanish]]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text, s);
      assert.equal(r.choices.length, 4, x.id);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, x.id);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, x.id);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, x.id + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], x.id + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), x.id);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, x.id + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, x.id);
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bNitrogen\b|\bGallium\b|\bPhosphorus\b|\bthe\b/, x.id + " is in Spanish");
    }
  }
  assert.equal(resolved("isotope", es, spanish).choices[0][1], "Nitrógeno-15, un isótopo del nitrógeno");
  assert.equal(resolved("hund", es, spanish).title, "Qué regla no se cumple");
  // A label that is only a configuration is not looked up for Spanish.
  assert.equal(lc.words("{c2}"), false);
  assert.equal(lc.words("{noble}"), false);
  assert.equal(lc.words("Hund's rule"), true);
});

test("the BELC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("BELC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "building-elements-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Building Elements Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "BELC", version: "1.0.0", day: 341, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^BELC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "BELC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-08");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 2 wrong first, then Show me), December 8, 2026 (day 341).
  const all = {isotope: 1, hund: 1, config: 1, noble: 1, exception: 1};
  const example = codes.encode({activity: "building-elements-lab", version: "1.0.0", day: 341, items: 5, totals: all,
    results: Object.assign({}, all, {hund: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "building-elements-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/building-elements-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| BELC \\| Building Elements Lab \\| built"));
});

test("BELC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "BELC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "BELC" && p.indexOf("BELC") !== 0 && "BELC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("WSLC-02R2-SG02-2N01-0T0H-4", 8191).activity.id, 58);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-be:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup() {"), lab.indexOf("root.addEventListener(\"zsa-be:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(done|value|result|tries|boxes)\b\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-be:language"\)\);/);
  const adapter = read("building-elements-lab/labcheck.js");
  assert.match(adapter, /activity: "BELC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /2026|innerHTML|Math\.random|Nitrogen|Gallium|Phosphorus|3p³|4p¹/, "no answer, seed or random number written in the adapter");
});
