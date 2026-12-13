// The Biomolecules Food Testing Lab check (biomolecules-lab/labcheck.js): every food, nutrient set and color, resolved
// from the lab's model and checked against run 2026; the question data; the BMLC registry entry (id 53) and every
// first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../biomolecules-lab/model.js");
const data = require("../../biomolecules-lab/data.js");
const lc = require("../../biomolecules-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("biomolecules-lab/lab.js");
const check = data.check, ES = data.copy.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), text === es ? lc.values(m, check.seed, es) : slots, text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  const notes = read("biomolecules-lab/TEACHER_NOTES.md");
  assert.match(notes, /worksheet and its answer key use `\?seed=1234`/);
  assert.match(notes, /always opens run 2026/);
  assert.notDeepEqual(m.generate(1234).foods, m.generate(2026).foods);
});

test("BMLC values match run 2026 and the answer key", () => {
  const run = m.generate(check.seed);
  assert.deepEqual(run.foods, {a: "avocado", b: "yogurt", c: "beans"});
  assert.equal(right("control"), "It shows what a negative result looks like, so you can compare the other rows with it.");
  assert.equal(right("sugar"), "Brick red");
  // Brick red is the 2% glucose tube, the most glucose in part 1, and every other choice is a color part 1 shows.
  const colors = m.ROWS.sugar.map(s => m.result(s, "sugar"));
  assert.equal(colors.reduce((a, b) => (b.level > a.level ? b : a)).color, "brick red");
  for (const c of ["green", "yellow", "blue"]) assert.ok(colors.some(r => r.color === c), c);
  assert.equal(right("starch"), "Benedict's solution finds simple sugars, not long chains like starch.");
  assert.equal(m.result("starch1", "sugar").color, "blue");
  assert.deepEqual(labels("foodA"), {right: "Fat only", w1: "Simple sugar and fat", w2: "Starch and fat", w3: "Protein and fat"});
  assert.equal(resolved("foodA").feedback.w1, "Look again at the sugar test: blue (no simple sugar).");
  assert.equal(resolved("foodA").feedback.w3, "Look again at the protein test: blue (no protein).");
  assert.equal(resolved("foodA").explanation, "Mystery food A results: sugar test: blue (no simple sugar); starch test: yellow-brown (no starch); protein test: blue (no protein); fat test: see-through spot (fat). Its nutrients: Fat only.");
  assert.deepEqual(labels("foodB"), {right: "Nonfat yogurt", f1: "Potato", f2: "Banana", f3: "Tortilla chips"});
  assert.equal(resolved("foodB").feedback.f1, "Potato: sugar test, blue (no simple sugar). Mystery food B: yellow (some simple sugar).");
  assert.equal(resolved("foodB").feedback.f2, "Banana: starch test, dark blue (starch). Mystery food B: yellow-brown (no starch).");
  assert.equal(resolved("foodB").explanation, "Mystery food B contains simple sugar and protein. Nonfat yogurt gives the same four results.");
  assert.deepEqual(m.judgeNutrients(run, "a", ["fat"]), {ok: true});
  const notes = teacherKey("biomolecules-lab");
  for (const s of ["| 2 | The most sugar | Part 1 | Brick red |", "| 4 | Nutrients in Mystery food A | Part 5, Mystery food A | Fat only |",
    "| 5 | Name Mystery food B | Part 5, Mystery food B | Nonfat yogurt (the other choices are potato, banana and tortilla chips) |"]) {
    assert.ok(keyHas(notes, s), s);
  }
});

test("over many runs, every slot fills, each wrong choice is ruled out by a test, and the choices stay different", () => {
  for (let seed = 0; seed < 600; seed++) {
    const v = lc.values(m, seed), run = m.generate(seed);
    for (const [k, val] of Object.entries(v)) assert.ok(val !== "" && val !== "null" && val !== undefined && !/undefined/.test(val), seed + " " + k);
    assert.equal(new Set([v.aSet, v.w1Set, v.w2Set, v.w3Set]).size, 4, String(seed));
    assert.equal(new Set([v.bFood, v.f1, v.f2, v.f3]).size, 4, String(seed));
    // Each wrong food gives a different result from Mystery food B on the test named.
    for (const i of [1, 2, 3]) assert.notEqual(v["f" + i + "Result"], v["f" + i + "Mine"], seed + " f" + i);
    assert.ok(m.FOODS.includes(run.foods.b));
  }
});

test("BMLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["control", "sugar", "starch", "foodA", "foodB"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1}, {part: 1}, {part: 2}, {part: 5, food: "a"}, {part: 5, food: "b"}]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " keeps the decimal point");
      // No feedback gives the right answer away.
      const ans = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(ans), name + " feedback names the answer"));
    }
  }
  assert.equal(right("foodA", es), "Solo grasa");
  assert.equal(right("foodB", es), "Yogur descremado");
  assert.match(resolved("foodA", es).feedback.w1, /prueba de azúcares/);
  // Over many runs, every Spanish slot is translated (no English food, test or color left).
  for (let seed = 0; seed < 300; seed++) {
    const v = lc.values(m, seed, es);
    for (const [k, val] of Object.entries(v)) {
      assert.doesNotMatch(val, /\b(sugar|starch|protein|fat|test|blue|yellow|brown|spot|juice|beans|chips|only|and)\b/i, seed + " " + k + ": " + val);
    }
  }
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
  assert.equal(lc.words("{aSet}"), false);
  assert.equal(lc.words("{bFood}"), false);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
});

test("the BMLC entry is id 53 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("BMLC");
  assert.equal(spec.id, 53); assert.equal(spec.slug, "biomolecules-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Biomolecules Food Testing Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("biomolecules-lab").prefix, "BMLC");
  assert.equal(codes.activity(53).prefix, "BMLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  const version = read("biomolecules-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.0.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "BMLC", version, day: 338, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^BMLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "BMLC"); assert.equal(d.activity.id, 53);
      assert.equal(d.activity.name, "Biomolecules Food Testing Lab");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-05");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 5, 2026 (day 338).
  const all = {control: 1, sugar: 1, starch: 1, foodA: 1, foodB: 1};
  const example = codes.encode({activity: "biomolecules-lab", version: "1.0.0", day: 338, items: 5, totals: all,
    results: Object.assign({}, all, {foodA: 0}), show: 1, hints: 0});
  assert.equal(example, "BMLC-02R2-SG02-2MG1-0N0S-2");
  for (const f of ["TEACHERS.md", "shared/README.md", "biomolecules-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/biomolecules-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 53 \| BMLC \| Biomolecules Food Testing Lab \| built/);
});

test("BMLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "BMLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "BMLC" && p.indexOf("BMLC") !== 0 && "BMLC".indexOf(p) !== 0, p);
  assert.ok(!codes.ACTIVITIES.some(a => a.id === 53 && a.prefix !== "BMLC"));
  // Codes made before BMLC was registered read the same.
  assert.equal(codes.decode("GDLC-0378-SG02-2M01-0M0F-M", 8191).activity.id, 52);
  assert.equal(codes.decode("COLC-0378-SG02-2KG1-0C0V-5", 8191).activity.id, 44);
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-bm:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-bm:request-lab\""));
  assert.ok(setup.length > 50);
  assert.doesNotMatch(setup, /done\[|done\.|preds|ident|picks|\.result\s*=|\.food\s*=/, "setup runs nothing and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-bm:language"\)\);/);
  const adapter = read("biomolecules-lab/labcheck.js");
  assert.match(adapter, /activity: "BMLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /"Fat only"|"Nonfat yogurt", null|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
