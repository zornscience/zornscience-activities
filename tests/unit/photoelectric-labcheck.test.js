// The Photoelectric Effect Lab check (photoelectric-lab/labcheck.js): every number and metal, resolved from the lab's
// model and checked against the run worked out here; the question data; the PELC registry entry (id 59) and every
// first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../photoelectric-lab/model.js");
const data = require("../../photoelectric-lab/data.js");
const lc = require("../../photoelectric-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("photoelectric-lab/lab.js");
const ID = 59, EXAMPLE = "PELC-02R2-SG02-2N81-0V0W-J";
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("photoelectric-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("photoelectric-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("PELC values match the answer key", () => {
  assert.deepEqual(labels("threshold"), {right: "5.71 × 10¹⁴ s⁻¹", flip: "1.75 × 10⁻¹⁵ s⁻¹", times: "1.57 × 10² s⁻¹", nm: "5.71 × 10⁵ s⁻¹"});
  assert.deepEqual(labels("metal"), {right: "Sodium", w1: "Cesium", w2: "Barium", w3: "Calcium"});
  assert.deepEqual(labels("kinetic"), {right: "2.06 × 10⁻¹⁹ J", forgot: "5.84 × 10⁻¹⁹ J", added: "9.63 × 10⁻¹⁹ J", swap: "−2.06 × 10⁻¹⁹ J"});
  assert.equal(resolved("threshold").explanation, "Electrons come out at 525 nm but not at 526 nm, so λ = 5.25 × 10⁻⁷ m and ν₀ = c ÷ λ = 5.71 × 10¹⁴ s⁻¹.");
  assert.equal(resolved("metal").feedback.w1, "The threshold frequency of cesium is 5.18 × 10¹⁴ s⁻¹, not 5.71 × 10¹⁴ s⁻¹.");
  assert.equal(resolved("kinetic").question, "Go to part 3. Light of 340 nm shines on Metal X. What is the kinetic energy of each electron that comes out?");
  assert.equal(resolved("below").explanation, "At 610 nm, ν = 4.91 × 10¹⁴ s⁻¹, which is below ν₀ = 5.71 × 10¹⁴ s⁻¹. Each photon is too weak to free an electron, however many there are.");
  const notes = teacherKey("photoelectric-lab");
  for (const s of ["Metal X is sodium (threshold 525 nm), part 3 uses 340 nm and the long wavelength is 610 nm",
    "5.71 × 10¹⁴ s⁻¹ (λ = 5.25 × 10⁻⁷ m)", "1.75 × 10⁻¹⁵, 1.57 × 10², 5.71 × 10⁵ s⁻¹",
    "Cesium (5.18 × 10¹⁴), Barium (6.09 × 10¹⁴), Calcium (6.94 × 10¹⁴ s⁻¹)",
    "2.06 × 10⁻¹⁹ J (ν = 8.82 × 10¹⁴ s⁻¹, ν − ν₀ = 3.11 × 10¹⁴ s⁻¹)", "5.84 × 10⁻¹⁹, 9.63 × 10⁻¹⁹, −2.06 × 10⁻¹⁹ J",
    "4.91 × 10¹⁴ s⁻¹ is below ν₀"]) assert.ok(keyHas(notes, s), s);
});

// The run worked out here with the constants written out, not with the model's own light() or kinetic().
test("the right answers agree with the Lab check run", () => {
  const C = 2.998e8, H = 6.626e-34;
  assert.deepEqual(m.generate(check.seed), {seed: 2026, metal: "na", test: 340, long: 610});
  // Sodium: 2.36 eV, λ₀ = 1239.84 ÷ 2.36 = 525 nm. ν₀ = c ÷ 5.25 × 10⁻⁷ m = 5.71 × 10¹⁴ s⁻¹.
  assert.equal(Math.round(1239.84 / 2.36), 525);
  const nu0 = Number((C / 525e-9).toPrecision(3)), nu = Number((C / 340e-9).toPrecision(3));
  assert.equal(nu0, 5.71e14); assert.equal(nu, 8.82e14);
  assert.equal((H * (nu - nu0)).toPrecision(3), "2.06e-19");
  assert.equal((H * nu).toPrecision(3), "5.84e-19");
  // 610 nm is past the threshold.
  assert.ok(C / 610e-9 < C / 525e-9);
  assert.equal(slots.nu0, "5.71 × 10¹⁴ s⁻¹");
  assert.equal(slots.keRight, "2.06 × 10⁻¹⁹ J");
});

test("PELC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["bright", "threshold", "metal", "kinetic", "below"]);
  assert.deepEqual(check.questions.map(x => x.setup.part), [1, 2, 2, 3, 3]);
  for (const text of [en, es]) {
    const sl = lc.values(m, check.seed, text);
    for (const x of check.questions) {
      const r = lc.resolve(x, sl, text);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d|\bSodium\b|\bcesium\b|\bThe\b/, x.id + " is in Spanish with the decimal point");
    }
  }
  const sl = lc.values(m, check.seed, es);
  assert.equal(lc.resolve(q("metal"), sl, es).choices[0][1], "Sodio");
  assert.equal(lc.resolve(q("metal"), sl, es).feedback.w1, "La frecuencia umbral del cesio es 5.18 × 10¹⁴ s⁻¹, no 5.71 × 10¹⁴ s⁻¹.");
  assert.equal(lc.resolve(q("kinetic"), sl, es).title, "Energía cinética de un electrón");
  // A label that is only a number and its unit is not looked up for Spanish.
  assert.equal(lc.words("{keRight}"), false);
  assert.equal(lc.words("{nu0}"), false);
  assert.equal(lc.words("{aCap}"), false);
  assert.equal(lc.words("Electrons come out, but very slowly."), true);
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

test("the PELC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("PELC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "photoelectric-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Photoelectric Effect Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "PELC", version: "1.0.0", day: 341, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^PELC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "PELC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-08");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 8, 2026 (day 341).
  const all = {bright: 1, threshold: 1, metal: 1, kinetic: 1, below: 1};
  const example = codes.encode({activity: "photoelectric-lab", version: "1.0.0", day: 341, items: 5, totals: all,
    results: Object.assign({}, all, {kinetic: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "photoelectric-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/photoelectric-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| PELC \\| Photoelectric Effect Lab \\| built"));
});

test("PELC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "PELC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "PELC" && p.indexOf("PELC") !== 0 && "PELC".indexOf(p) !== 0, p);
  // Codes made before PELC was registered read the same.
  assert.equal(codes.decode("WSLC-02R2-SG02-2N01-0T0H-4", 8191).activity.id, 58);
  assert.equal(codes.decode("GDLC-0378-SG02-2M01-0M0F-M", 8191).activity.id, 52);
});

test("the lab hands the check its model and a setup that only brings back the Lab check run, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-pe:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-pe:request-lab\""));
  assert.match(setup, /useSeed\(CHECK_SEED\)/);
  assert.doesNotMatch(setup, /\.(value|result|tries)\b\s*=|trials\.push/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-pe:language"\)\);/);
  const adapter = read("photoelectric-lab/labcheck.js");
  assert.match(adapter, /activity: "PELC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /5\.71|2\.06|525|340|610|2026|innerHTML|Math\.random/, "no answer, wavelength, seed or random number written in the adapter");
});
