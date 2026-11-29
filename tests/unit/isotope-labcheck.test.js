// The Isotope Sorting Lab check (isotope-lab/labcheck.js): every number, resolved from the lab's model and checked
// against the atoms of the Lab check sample counted here; the question data; the ISLC registry entry (the first
// extended id, past 31) and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../isotope-lab/model.js");
const data = require("../../isotope-lab/data.js");
const lc = require("../../isotope-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("isotope-lab/lab.js"), html = read("isotope-lab/index.html");
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed, en);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), text === es ? lc.values(m, check.seed, es) : slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check sample is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("isotope-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  const s = m.generate(check.seed);
  assert.deepEqual([s.element.key, s.element.symbol, s.size], ["vexium", "Vx", 98]);
});

test("ISLC values match the brief", () => {
  assert.deepEqual(labels("isotope"), {right: "Vx-65", lighter: "Vx-64", heavier: "Vx-66", element: "A different element, not vexium"});
  assert.deepEqual(labels("count"), {right: "65", total: "98", second: "25", massNumber: "66"});
  assert.deepEqual(labels("percent"), {right: "8.16%", count: "8.00%", flipped: "1225.00%", third: "33.33%"});
  assert.deepEqual(labels("average"), {right: "65.53 amu", simple: "64.95 amu", common: "65.95 amu", percent: "6552.95 amu"});
  assert.equal(resolved("isotope").question, "Put atom 1 on the balance. If you already sorted it, open its bin with Look inside. Which isotope is atom 1?");
  assert.equal(resolved("isotope").feedback.lighter, "Vx-64 atoms read 63.951 amu. Atom 1 reads 64.949 amu. Find the bin that matches all three decimal places.");
  assert.equal(resolved("isotope").feedback.heavier, "Vx-66 atoms read 65.947 amu. Atom 1 reads 64.949 amu. Find the bin that matches all three decimal places.");
  assert.equal(resolved("sample").question, "In step 5, have the robot sort bigger samples. Its 10,000 atom average, 65.55 amu, is closer to the periodic table value, 65.55 amu, than this sample's 65.53 amu. Why?");
  assert.equal(resolved("percent").explanation, "8 ÷ 98 × 100 = 8.16%. Vx-64 is the least common isotope in this sample.");
});

// The sample's atoms counted and averaged here, not with the model's own functions.
test("the right answers agree with the atoms of the sample", () => {
  const s = m.generate(check.seed), counts = [0, 0, 0];
  s.atoms.forEach(i => { counts[i]++; });
  const total = s.atoms.reduce((sum, i) => sum + s.isotopes[i].mass, 0);
  assert.equal(slots.commonCount, String(Math.max(...counts)));
  assert.equal(slots.rareCount, String(Math.min(...counts)));
  assert.equal(slots.rarePct, (Math.min(...counts) / s.atoms.length * 100).toFixed(2));
  assert.equal(slots.avg, (total / s.atoms.length).toFixed(2));
  // Atom 1 is the middle isotope, so the two wrong isotopes are one lighter and one heavier.
  assert.equal(s.atoms[Number(slots.n) - 1], 1);
  assert.equal(slots.mass, s.isotopes[1].mass.toFixed(3));
  // A careful student's rounded work (percents to 2 places, decimals, products to 4, sum to 2) gives the same answer,
  // and the lab's own checks accept it, so question 4 matches what step 4 says is right.
  const pct = counts.map(c => Number((c / s.atoms.length * 100).toFixed(2)));
  const products = pct.map((p, i) => Number((s.isotopes[i].mass * p / 100).toFixed(4)));
  const sum = products.reduce((a, b) => a + b, 0).toFixed(2);
  assert.equal(sum, slots.avg);
  assert.equal(m.judgeSum(s.isotopes, products, sum).key, "sum-ok");
  assert.ok(m.judgeFinal(s, Number(sum)).ok);
  // The mistakes are what the lab's own checks call them.
  assert.equal(m.judgeSum(s.isotopes, products, slots.simple).key, "sum-simple");
  assert.equal(m.judgeSum(s.isotopes, products, slots.percentSum).key, "sum-percent");
  // Question 5: the robot's 10,000 atom sample is closer to the periodic table value than this sample.
  const big = m.bigSample(s, 10000).average;
  assert.ok(Math.abs(big - s.periodicValue) < Math.abs(s.sampleAverage - s.periodicValue));
  assert.equal(slots.robot, big.toFixed(2)); assert.equal(slots.periodic, s.periodicValue.toFixed(2));
});

test("ISLC questions: steps 1 to 5, one right choice, four different values and labels, feedback for each wrong choice, every slot filled", () => {
  assert.deepEqual(check.questions.map(x => x.setup.step), [1, 2, 3, 4, 5]);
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
  // In Spanish the element name is the Spanish one and the numbers keep the decimal point.
  assert.equal(Object.fromEntries(resolved("isotope", es).choices.map(c => [c[0], c[1]])).element, "Otro elemento, no vexio");
  assert.match(resolved("average", es).explanation, /65\.53 amu/);
});

test("the ISLC entry is id 41 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("ISLC");
  assert.equal(spec.id, 41); assert.equal(spec.slug, "isotope-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Isotope Sorting Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "ISLC", version: "1.1.0", day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^ISLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "ISLC");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.1"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The code from the browser run in the brief: 4 of 5 (question 2 wrong first), no Show me, November 29, 2026.
  assert.equal(codes.encode({activity: "isotope-lab", version: "1.1.0", day: 332, items: 5, totals: {isotope: 1, count: 1, percent: 1, average: 1, sample: 1},
    results: {isotope: 1, count: 0, percent: 1, average: 1, sample: 1}, show: 0, hints: 0}), "ISLC-03EV-SG00-2K09-090W-3");
});

test("ISLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "ISLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "ISLC" && p.indexOf("ISLC") !== 0 && "ISLC".indexOf(p) !== 0, p);
  // Codes made before ISLC was registered read the same.
  assert.equal(codes.encode({activity: "GAS", version: "1.1.2", day: 300, items: 6, totals: {predict: 6, test: 6, explain: 6},
    results: {predict: 4, test: 5, explain: 3}, show: 2, hints: 1}), "GAS-0ME0-442B-093D-C");
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14]].forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model and a setup that only changes the step, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-iso:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /newSample\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf("root.addEventListener(\"zsa-iso:request-lab\""));
  assert.match(setup, /goTo\(n, \{keepFocus: true\}\)/);
  assert.doesNotMatch(setup, /state\.(counts|total|percents|decimals|products|sum|answers|bins|place)\b/, "setup fills in nothing");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-iso:language"\)\);/);
  const adapter = read("isotope-lab/labcheck.js");
  assert.match(adapter, /activity: "ISLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /65\.53|8\.16|Vx-6|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
