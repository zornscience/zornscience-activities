// The Circular Motion and Gravity Lab check (circular-gravity-lab/labcheck.js): every number, resolved from the lab's
// model and checked against the run worked out here; the question data; the CGLC registry entry (id 64) and every
// first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../circular-gravity-lab/model.js");
const data = require("../../circular-gravity-lab/data.js");
const lc = require("../../circular-gravity-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("circular-gravity-lab/lab.js");
const ID = 64, EXAMPLE = "CGLC-02R2-SG02-2RG1-100A-V";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const check = data.check, en = s => s, es = s => has(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("circular-gravity-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("circular-gravity-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("CGLC values match the answer key", () => {
  assert.deepEqual(labels("puck"), {right: "0.255 kg", nog: "0.0260 kg", nosq: "0.316 kg", grams: "255 kg"});
  assert.deepEqual(labels("speed"), {right: "3.13 m/s", full: "4.64 m/s", oneR: "3.96 m/s", nohalf: "2.21 m/s"});
  assert.deepEqual(labels("cart"), {right: "0.305 kg", plus: "0.164 kg", nog: "0.213 kg", weight: "0.705 kg"});
  assert.deepEqual(labels("planet"), {right: "6.97 × 10²⁴ kg", hours: "9.03 × 10³¹ kg", nopi: "1.77 × 10²³ kg", r2: "2.32 × 10¹⁷ kg"});
  assert.deepEqual(labels("kepler"), {right: "37.6 h", double: "26.6 h", quad: "53.2 h", root: "18.8 h"});
  assert.equal(resolved("puck").question, "Set the hanging mass to 200 g and the radius to 20 cm, and start the puck. What is Puck X's mass?");
  assert.equal(resolved("puck").explanation, "The light gate reads T = 1.01 s, so v = 2πr ÷ T = 1.24 m/s and the centripetal acceleration is v² ÷ r = 7.69 m/s². The tension, (0.200 kg)(9.8 m/s²) = 1.96 N, is the net force, so the mass is 1.96 N ÷ 7.69 m/s² = 0.255 kg.");
  assert.equal(resolved("cart").explanation, "The speed gate reads 3.12 m/s and the force sensor reads N = 6.91 N. N + mg = mv² ÷ R gives m = N ÷ (v² ÷ R − g) = 6.91 N ÷ ((3.12 m/s)² ÷ 0.300 m − 9.8 m/s²) = 0.305 kg.");
  assert.equal(resolved("kepler").explanation, "T² grows with r³, so twice the radius gives 2³ = 8 times T², and T is √8 = 2√2, about 2.83 times as long: 2.83 × 13.3 h = 37.6 h.");
  const notes = teacherKey("circular-gravity-lab");
  for (const s of ["Run 2026: Puck X is 250 g, Cart X is 300 g and Planet X is 7.0 × 10²⁴ kg. The check uses a 200 g hanging mass at 20 cm (T = 1.01 s), a 110 cm release (3.12 m/s and 6.91 N at the top), and an orbit of 3.0 × 10⁷ m (T = 13.3 h).",
    "| 1. Puck X's mass (T = 1.01 s) | 0.255 kg | 0.0260 kg (no g), 0.316 kg (v ÷ r for a_c), 255 kg (grams) |",
    "| 2. Speed at the top (h = 110 cm) | 3.13 m/s | 4.64 m/s (all of h), 3.96 m/s (h − R), 2.21 m/s (no 2) |",
    "| 3. Cart X's mass (3.12 m/s, 6.91 N) | 0.305 kg | 0.164 kg (+ g), 0.213 kg (gravity left out), 0.705 kg (N ÷ g) |",
    "| 4. Planet X's mass (T = 13.3 h) | 6.97 × 10²⁴ kg | 9.03 × 10³¹ kg (T in hours), 1.77 × 10²³ kg (no 4π²), 2.32 × 10¹⁷ kg (r² for r³) |",
    "| 5. Period at twice the radius | 37.6 h | 26.6 h (2 times), 53.2 h (4 times), 18.8 h (√2 times) |"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with g, G, the masses and the distances written out, not with the model's helpers.
test("the right answers agree with the Lab check run", () => {
  const r = m.generate(check.seed);
  assert.deepEqual([r.puck, r.cart, r.planet, r.ch, r.cr, r.chh, r.co], [250, 300, 7, 200, 20, 110, 3.0]);
  assert.ok(Math.abs(1.01 - 2 * Math.PI * Math.sqrt(0.25 * 0.2 / (0.2 * 9.8))) <= 0.005 * 1.01 + 0.005);
  assert.equal((2 * Math.PI * 0.2 / 1.01).toPrecision(3), "1.24");
  assert.equal((1.24 * 1.24 / 0.2).toPrecision(3), "7.69");
  assert.equal((0.2 * 9.8 / 7.69).toPrecision(3), "0.255");
  assert.equal(Math.sqrt(2 * 9.8 * 0.5).toPrecision(3), "3.13");
  assert.ok(Math.abs(6.91 - 0.3 * (2 * 9.8 * 0.5 / 0.3 - 9.8)) <= 0.01 * 6.91 + 0.005);
  assert.equal((6.91 / (3.12 * 3.12 / 0.3 - 9.8)).toPrecision(3), "0.305");
  const T = 2 * Math.PI * Math.sqrt(Math.pow(3e7, 3) / (6.67e-11 * 7e24)) / 3600;
  assert.ok(Math.abs(13.3 - T) <= 0.005 * 13.3 + 0.05);
  const Ts = 13.3 * 3600;
  assert.equal((4 * Math.PI * Math.PI * Math.pow(3e7, 3) / (6.67e-11 * Ts * Ts) / 1e24).toPrecision(3), "6.97");
  assert.equal((13.3 * Math.pow(2, 1.5)).toPrecision(3), "37.6");
});

test("CGLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["puck", "speed", "cart", "planet", "kepler"]);
  assert.deepEqual(check.questions.map(x => x.setup.part), [1, 2, 2, 3, 3]);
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
      // The shared runner shows plain text, so no m_h or a_c in the Lab check.
      assert.doesNotMatch(all, /\w_\w/, x.id + " has no subscript marks");
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bThe\b|\bpuck\b|\bloop\b|\bspeed gate\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  assert.equal(lc.words("{kRight}"), false);
  assert.equal(lc.words("Square the period, do not double it."), true);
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

test("the CGLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("CGLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "circular-gravity-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Circular Motion and Gravity Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "CGLC", version: "1.0.0", day: 354, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^CGLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "CGLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-21");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 21, 2026 (day 354).
  const all = {puck: 1, speed: 1, cart: 1, planet: 1, kepler: 1};
  const example = codes.encode({activity: "circular-gravity-lab", version: "1.0.0", day: 354, items: 5, totals: all,
    results: Object.assign({}, all, {planet: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "circular-gravity-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/circular-gravity-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| CGLC \\| Circular Motion and Gravity Lab \\| built"));
});

test("CGLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "CGLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "CGLC" && p.indexOf("CGLC") !== 0 && "CGLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("WELC-02R2-SG02-2RG1-0Z0G-V", 8191).activity.id, 63);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-cg:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-cg:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries)\b\s*=|whirls\.push|loops\.push|orbits\.push|startWhirl|startLoop|startOrbit|record\w*\(/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-cg:language"\)\);/);
  const adapter = read("circular-gravity-lab/labcheck.js");
  assert.match(adapter, /activity: "CGLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /0\.255|3\.13|0\.305|6\.97|37\.6|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
