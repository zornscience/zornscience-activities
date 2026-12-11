// The Homeostasis Feedback Loop Lab check (homeostasis-lab/labcheck.js): every value, resolved from the lab's model and
// checked against run 2026; the question data; the HFLC registry entry (id 54) and every first-try pattern; the lab's
// wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../homeostasis-lab/model.js");
const data = require("../../homeostasis-lab/data.js");
const lc = require("../../homeostasis-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("homeostasis-lab/lab.js");
const check = data.check, ES = data.copy.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  const notes = read("homeostasis-lab/TEACHER_NOTES.md");
  assert.match(notes, /worksheet and its answer key use `\?seed=1234`/);
  assert.match(notes, /always opens run 2026/);
  assert.notDeepEqual([m.generate(1234).sugar, m.generate(1234).temp], [m.generate(2026).sugar, m.generate(2026).temp]);
});

test("HFLC values match run 2026 and the answer key", () => {
  const run = m.generate(check.seed);
  assert.deepEqual([run.sugar, run.temp], [90, 367]);
  assert.deepEqual(slots, {low90: "77", cold: "36.7", on3: "99", off3: "205", diff: "106", peakDiff: "90", hot: "39.2", chill: "34.7", base: "36.7"});
  assert.equal(right("insulin"), "The pancreas released insulin, which lowered blood sugar.");
  assert.equal(resolved("glucagon").question, "Run Part 2. After 90 minutes of exercise, blood sugar fell only to 77 mg/dL. What kept it from falling more?");
  assert.equal(right("cold"), "Shivering: muscles shake and make heat.");
  assert.equal(resolved("cold").question, "Run Row 2 of Part 3. In the 10 °C room, body temperature after 1 hour was 36.7 °C, the same as in Row 1. Which response kept it there?");
  assert.deepEqual(labels("sugarOff"), {right: "106 mg/dL", peak: "90 mg/dL", value: "205 mg/dL", zero: "0 mg/dL"});
  assert.deepEqual(labels("tempOff"), {right: "It rose to 39.2 °C, because no signal turned on sweating.", stay: "It stayed at 36.7 °C, because sweating still turned on.",
    fell: "It fell to 34.7 °C, because shivering turned on.", shiver: "It rose to 39.2 °C, because the hot room turned on shivering."});
  const notes = teacherKey("homeostasis-lab");
  for (const s of ["blood sugar fell only to 77 mg/dL", "stayed at 36.7 °C because of shivering", "99 mg/dL with the sensor on and 205 mg/dL with it off, so 106 mg/dL higher",
    "rose to 39.2 °C because no signal turned on sweating", "Run 2026: blood sugar 90 mg/dL and body temperature 36.7 °C at rest."]) {
    assert.ok(keyHas(notes, s), s);
  }
});

test("over many runs, every slot fills and the choices stay different", () => {
  for (let seed = 0; seed < 600; seed++) {
    const v = lc.values(m, seed);
    for (const [k, val] of Object.entries(v)) assert.ok(val !== "" && val !== "NaN" && !/undefined|null/.test(val), seed + " " + k);
    assert.equal(new Set([v.diff, v.peakDiff, v.off3, "0"]).size, 4, String(seed));
    assert.equal(new Set([v.hot, v.base, v.chill]).size, 3, String(seed));
    assert.equal(Number(v.diff), Number(v.off3) - Number(v.on3));
    assert.equal(v.cold, v.base, "the cold room keeps the resting temperature");
  }
});

test("HFLC questions: one right choice, four different labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["insulin", "glucagon", "cold", "sugarOff", "tempOff"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1}, {part: 2}, {part: 3}, {part: 4}, {part: 5}]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " keeps the decimal point");
      const ans = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(ans), name + " feedback names the answer"));
    }
  }
  assert.equal(right("insulin", es), "El páncreas liberó insulina, que bajó el azúcar en la sangre.");
  assert.equal(right("tempOff", es), "Subió a 39.2 °C, porque ninguna señal activó la sudoración.");
});

test("Spanish has every Lab check string, with the same {slots}; the shared labels match the other lab checks", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slotsOf = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slotsOf(ES[s]), slotsOf(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
  }
  assert.equal(lc.words("{diff} mg/dL"), false);
  assert.equal(lc.words("0 mg/dL"), false);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
});

test("the HFLC entry is id 54 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("HFLC");
  assert.equal(spec.id, 54); assert.equal(spec.slug, "homeostasis-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Homeostasis Feedback Loop Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("homeostasis-lab").prefix, "HFLC");
  assert.equal(codes.activity(54).prefix, "HFLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  const version = read("homeostasis-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.0.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "HFLC", version, day: 338, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^HFLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "HFLC"); assert.equal(d.activity.id, 54);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-05");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 5, 2026 (day 338).
  const all = {insulin: 1, glucagon: 1, cold: 1, sugarOff: 1, tempOff: 1};
  const example = codes.encode({activity: "homeostasis-lab", version: "1.0.0", day: 338, items: 5, totals: all,
    results: Object.assign({}, all, {sugarOff: 0}), show: 1, hints: 0});
  assert.equal(example, "HFLC-02R2-SG02-2MG1-0P0K-2");
  for (const f of ["TEACHERS.md", "shared/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/homeostasis-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 54 \| HFLC \| Homeostasis Feedback Loop Lab \| built/);
});

test("HFLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "HFLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "HFLC" && p.indexOf("HFLC") !== 0 && "HFLC".indexOf(p) !== 0, p);
  assert.ok(!codes.ACTIVITIES.some(a => a.id === 54 && a.prefix !== "HFLC"));
  assert.equal(codes.decode("BMLC-02R2-SG02-2MG1-0N0S-2", 8191).activity.id, 53);
  assert.equal(codes.decode("HLC-0378-SG02-2F0S-AGV", 8191).activity.prefix, "HLC");
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-hm:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-hm:request-lab\""));
  assert.ok(setup.length > 50);
  assert.doesNotMatch(setup, /done\[|preds/, "setup runs nothing and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-hm:language"\)\);/);
  const adapter = read("homeostasis-lab/labcheck.js");
  assert.match(adapter, /activity: "HFLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /2026|\b106\b|39\.2|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
