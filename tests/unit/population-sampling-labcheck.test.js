// The Population Sampling Lab check (population-sampling-lab/labcheck.js): every count, estimate and percent resolved
// from the lab's models and checked against run 2026; the question data; the PSLC registry entry (id 40) and every
// first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../population-sampling-lab/model.js");
const data = require("../../population-sampling-lab/data.js");
const lc = require("../../population-sampling-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("population-sampling-lab/lab.js");
const check = data.check, ES = data.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), lc.values(m, check.seed, text || en), text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("population-sampling-lab/TEACHER_NOTES.md"), /always opens run\s+2026/);
});

test("PSLC values match run 2026 and the answer key", () => {
  const meadow = m.meadow(2026);
  assert.equal(meadow.total, 634); assert.equal(m.pond(2026), 314);
  const v = lc.values(m, check.seed);
  assert.deepEqual([v.c1, v.c2, v.c3, v.avg, v.est, v.total, v.pct], ["5", "1", "0", "2", "200", "634", "68"]);
  assert.deepEqual(lc.randomSquares(m, 2026, 3).map(c => String.fromCharCode(65 + Math.floor(c / 10)) + (c % 10 + 1)), ["H9", "A6", "C1"]);
  assert.equal(right("meadow"), "200 plants");
  assert.deepEqual(labels("meadow"), {right: "200 plants", sum: "6 plants", avg: "2 plants", big: "800 plants"});
  assert.deepEqual(labels("error"), {right: "68%", est: "217%", ratio: "32%", diff: "434%"});
  assert.equal(resolved("error").explanation, "The difference is 434 plants. 434 ÷ 634 × 100 = 68%. The 3 squares caught few of the plants because the plants grow in clumps.");
  assert.deepEqual(labels("recap"), {right: "200 fish", inv: "2 fish", prod: "800 fish", mc: "400 fish"});
  assert.equal(resolved("recap").explanation, "Estimate = M × C ÷ R = 20 × 20 ÷ 2 = 200 fish.");
  assert.equal(v.small, "200, 400, 400, 400, 133"); assert.equal(v.large, "229, 200, 229, 267, 200");
  assert.equal(right("spread"), "The large catches. Their estimates range from 200 to 267.");
  assert.deepEqual([v.offR, v.onR], ["11", "9"]);
  assert.equal(right("wear"), "The estimates are usually too high. Fewer tagged fish are recaptured, so R is smaller.");
  const notes = teacherKey("population-sampling-lab");
  for (const s of ["the meadow has 634 plants, the pond has 314 fish", "H9, A6 and C1", "| 1. Estimate the meadow | 1. Count the Plants, Random | 200 plants", "| 2. Off by | 1. Count the Plants | 68% (434 ÷ 634 × 100)", "small 133 to 400, large 200 to 267", "(11 with the problem off, 9 on)"]) assert.ok(keyHas(notes, s), s);
});

test("the claims the questions make are true in the models", () => {
  const meadow = m.meadow(2026), cells = lc.randomSquares(m, 2026, 3);
  // The lab's Random method gives these squares: no repeats, each from the squares not used yet.
  assert.equal(new Set(cells).size, 3);
  assert.equal(m.quadratEstimate(cells.map(c => meadow.counts[c])), 200);
  const small = lc.series(m, 2026, 20), large = lc.series(m, 2026, 40);
  assert.equal(small[0].M, 20); assert.equal(small[0].C, 20); assert.equal(small[0].R, 2); assert.equal(small[0].estimate, 200);
  assert.ok(small.every(r => r.estimate !== null) && large.every(r => r.estimate !== null));
  const spread = list => Math.max(...list.map(r => r.estimate)) - Math.min(...list.map(r => r.estimate));
  assert.ok(spread(large) < spread(small) / 2, "the large catches are closer together");
  const off = lc.series(m, 2026, 30, "off", 100), on = lc.series(m, 2026, 30, "wear", 100);
  const total = list => list.reduce((a, r) => a + r.R, 0);
  assert.ok(total(on) < total(off), "fewer tagged fish are recaptured when tags fall off");
  on.forEach((r, i) => assert.ok(r.R <= off[i].R, "trial " + (i + 1) + " never recaptures more with the problem on"));
  // Every trial the check quotes is the one the lab runs: trial = number of trials already done, M = C = 20, 40 or 30.
  assert.deepEqual(small.map(r => r.trial), [0, 1, 2, 3, 4]);
});

test("PSLC questions: one right choice, different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["meadow", "error", "recap", "spread", "wear"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{mode: "quadrat", method: "random"}, {mode: "quadrat", method: "random"},
    {mode: "recapture", series: "small"}, {mode: "recapture", series: "large"}, {mode: "problems", problem: "wear"}]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.ok(r.choices.length >= 3 && r.choices.length <= 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, r.choices.length, name);
      assert.equal(new Set(r.choices.map(c => c[1])).size, r.choices.length, name + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " keeps the decimal point");
      const ans = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(ans), name + " feedback names the answer"));
    }
  }
  assert.equal(right("meadow", es), "200 plantas");
  assert.equal(right("recap", es), "200 peces");
  assert.equal(right("spread", es), "Las capturas grandes. Sus estimaciones van de 200 a 267.");
  assert.match(resolved("error", es).question, /Tu estimación de la pradera es de 200 plantas\. El total real es de 634 plantas\./);
});

test("Spanish has every Lab check string, with the same {slots}; the shared labels match the other lab checks", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]),
    ["{count} plants", "{count} fish", "No estimate"]);
  const slotsOf = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.equal(slotsOf(ES[s]), slotsOf(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    if (s !== "Off by") assert.notEqual(ES[s], s, s);
  }
  assert.equal(lc.words("{estL}"), false);
  assert.equal(lc.words("{pct}%"), false);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  for (const v of Object.values(lc.values(m, check.seed, es))) assert.doesNotMatch(v, /\b(plants|fish|estimate)\b/i, v);
});

test("the PSLC entry is id 40 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("PSLC");
  assert.equal(spec.id, 40); assert.equal(spec.slug, "population-sampling-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Population Sampling Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("population-sampling-lab").prefix, "PSLC");
  assert.equal(codes.activity(40).prefix, "PSLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.equal(codes.payloadLength(spec), 15);
  const version = read("population-sampling-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.5.2");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "PSLC", version, day: 339, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^PSLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "PSLC"); assert.equal(d.activity.id, 40);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.5"); assert.equal(d.date, "2026-12-06");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  const all = {meadow: 1, error: 1, recap: 1, spread: 1, wear: 1};
  const example = codes.encode({activity: "population-sampling-lab", version: "1.5.0", day: 339, items: 5, totals: all,
    results: Object.assign({}, all, {spread: 0}), show: 1, hints: 0});
  assert.equal(example, "PSLC-02R2-SG02-2MS9-080G-2");
  for (const f of ["TEACHERS.md", "shared/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 40 \| PSLC \| Population Sampling Lab \| built/);
});

test("PSLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "PSLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "PSLC" && p.indexOf("PSLC") !== 0 && "PSLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("PLC-02R2-SG02-2F0S-9CD", 8191).activity.prefix, "PLC");
});

test("the lab hands the check its model and a setup that only opens an investigation, never a sample, a catch or an answer", () => {
  assert.match(lab, /root\.addEventListener\("population-sampling-labcheck-lab", event => event\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = checkData\.check\.seed;/);
  assert.match(lab, /const seed = checking \? CHECK_SEED : value === null/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf("root.addEventListener(\"population-sampling-labcheck-lab\""));
  assert.ok(setup.length > 50);
  assert.doesNotMatch(setup, /samples|records|capture|estimates|prediction|focus\(/, "setup runs nothing, fills in nothing and keeps focus");
  assert.match(lab, /root\.dispatchEvent\(new Event\("population-sampling-labcheck-language"\)\);/);
  const adapter = read("population-sampling-lab/labcheck.js");
  assert.match(adapter, /activity: "PSLC"/);
  assert.match(adapter, /!== "1"\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /2026|innerHTML|Math\.random|634|"200/, "no answer, seed or random number written in the adapter");
  const html = read("population-sampling-lab/index.html");
  for (const f of ["../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js", "../shared/zsa-labcheck.css"]) assert.ok(html.includes('"' + f + "?v=1.5.2"), f);
  assert.ok(html.indexOf("lab.js?v") < html.indexOf("labcheck.js?v"));
  assert.ok(html.indexOf('id="zsa-ps-work"') < html.indexOf('id="zsa-ps-labcheck"') && html.indexOf('id="zsa-ps-labcheck"') < html.indexOf('id="zsa-ps-panel-ladybug"'), "the Lab check sits inside the Population Sampling tab");
  assert.equal([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]).filter((v, i, a) => a.indexOf(v) === i).join(), "1.5.2");
});
