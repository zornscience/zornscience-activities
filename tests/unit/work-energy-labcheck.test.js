// The Work and Energy Lab check (work-energy-lab/labcheck.js): every number, resolved from the lab's model and checked
// against the run worked out here; the question data; the WELC registry entry (id 63) and every first-try pattern; the
// lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../work-energy-lab/model.js");
const data = require("../../work-energy-lab/data.js");
const lc = require("../../work-energy-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("work-energy-lab/lab.js");
const ID = 63, EXAMPLE = "WELC-02R2-SG02-2RG1-0Z0G-V";
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("work-energy-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("work-energy-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("WELC values match the answer key", () => {
  assert.deepEqual(labels("spring"), {right: "224 N/m", half: "112 N/m", nosq: "8.98 N/m", cm: "0.0224 N/m"});
  assert.deepEqual(labels("thermal"), {right: "0.397 J", all: "1.47 J", final: "1.07 J", cm: "39.7 J"});
  assert.deepEqual(labels("friction"), {right: "0.20", h: "0.55", height: "0.27", m: "0.10"});
  assert.deepEqual(labels("power"), {right: "5.00 W", work: "7.84 J", nog: "0.510 kg·m/s", times: "12.3 W"});
  assert.deepEqual(labels("work"), {right: "+0.180 J", zero: "0 J", neg: "−0.180 J", twice: "+0.359 J"});
  assert.equal(resolved("spring").question, "Set the cart to 750 g and push the spring in 4 cm, and launch the cart. What is the spring constant, k?");
  assert.equal(resolved("spring").explanation, "The speed gate reads v = 0.692 m/s. ½kx² = ½mv², so k = mv² ÷ x² = (0.750 kg)(0.692 m/s)² ÷ (0.040 m)² = 224 N/m.");
  assert.equal(resolved("friction").explanation, "mgH − μmgd = mgh gives μ = (H − h) ÷ d = (30 cm − 21.9 cm) ÷ 40 cm = 0.20.");
  assert.equal(resolved("power").explanation, "The timer reads t = 1.57 s, so v = 0.800 m ÷ 1.57 s = 0.510 m/s, and P = mgv = (1.000 kg)(9.8 m/s²)(0.510 m/s) = 5.00 W.");
  const notes = teacherKey("work-energy-lab");
  for (const s of ["Run 2026: k = 220 N/m, μ = 0.20 and Motor X is 5.0 W. The check uses the 750 g cart with a 4 cm push, a 30 cm release over 40 cm of sandpaper (h = 21.9 cm), and a 1.0 kg load (t = 1.57 s).",
    "| 1. Spring constant (v = 0.692 m/s) | 224 N/m | 112 N/m (½ on one side), 8.98 N/m (x not squared), 0.0224 N/m (centimeters) |",
    "| 2. Thermal energy (h = 21.9 cm) | 0.397 J | 1.47 J (mgH), 1.07 J (mgh), 39.7 J (centimeters) |",
    "| 3. μ of the sandpaper | 0.20 | 0.55 (h ÷ d), 0.27 (÷ H), 0.10 (× m) |",
    "| 4. Motor X's power (v = 0.510 m/s) | 5.00 W | 7.84 J (the work mgd), 0.510 kg·m/s (no g), 12.3 W (work × time) |",
    "| 5. Work by the spring on the cart alone | +0.180 J | 0 J (spring inside), −0.180 J (negative), +0.359 J (mv²) |"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with g, the masses and the distances written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.k, r.mu, r.P, r.cm, r.cx, r.cH, r.cd, r.cl], [220, 0.2, 5, 750, 4, 30, 40, 1000]);
  assert.equal((0.75 * 0.692 * 0.692 / (0.04 * 0.04)).toPrecision(3), "224");
  assert.ok(Math.abs(0.04 * Math.sqrt(220 / 0.75) - 0.692) < 0.01 * 0.692 + 0.0005);
  assert.equal((0.5 * 9.8 * 0.081).toPrecision(3), "0.397");
  assert.ok(Math.abs(21.9 - (30 - 0.2 * 40)) <= 0.2);
  assert.equal((0.081 / 0.4).toFixed(2), "0.20");
  assert.ok(Math.abs(1.57 - 0.8 / (5 / 9.8)) <= 0.005 * 1.57 + 0.005);
  assert.equal((1 * 9.8 * 0.8 / 1.57).toPrecision(3), "4.99");
  assert.equal((0.5 * 0.75 * 0.692 * 0.692).toPrecision(3), "0.180");
});

test("WELC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["spring", "thermal", "friction", "power", "work"]);
  assert.deepEqual(check.questions.map(x => x.setup.part), [1, 2, 2, 3, 1]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bspring\b|\bsandpaper\b|E_th\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{kRight}"), false);
  assert.equal(lc.words("Divide by d, do not multiply."), true);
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

test("the WELC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("WELC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "work-energy-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Work and Energy Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "WELC", version: "1.0.0", day: 354, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^WELC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "WELC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-21");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 21, 2026 (day 354).
  const all = {spring: 1, thermal: 1, friction: 1, power: 1, work: 1};
  const example = codes.encode({activity: "work-energy-lab", version: "1.0.0", day: 354, items: 5, totals: all,
    results: Object.assign({}, all, {power: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "work-energy-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/work-energy-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| WELC \\| Work and Energy Lab \\| built"));
});

test("WELC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "WELC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "WELC" && p.indexOf("WELC") !== 0 && "WELC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("TQLC-02R2-SG02-2RG1-0Y06-J", 8191).activity.id, 62);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-we:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-we:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries)\b\s*=|launches\.push|hills\.push|lifts\.push|startLaunch|startSlide|startLift|recordLaunch|recordHill|recordLift/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-we:language"\)\);/);
  const adapter = read("work-energy-lab/labcheck.js");
  assert.match(adapter, /activity: "WELC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /224|0\.397|4\.99|0\.180|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
