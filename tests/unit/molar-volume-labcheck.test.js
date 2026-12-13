// The Molar Volume of Hydrogen Lab check (molar-volume-lab/labcheck.js): every number, resolved from the lab's model
// and checked against the readings of the Lab check run worked out here; the question data; the MVLC registry entry
// (id 51) and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../molar-volume-lab/model.js");
const data = require("../../molar-volume-lab/data.js");
const lc = require("../../molar-volume-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("molar-volume-lab/lab.js");
const ID = 51, EXAMPLE = "MVLC-0378-SG02-2M01-0K0H-7";
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("molar-volume-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("molar-volume-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("MVLC values match the answer key", () => {
  assert.deepEqual(labels("moles"), {right: "0.00146 mol", h2: "0.0176 mol", times: "0.863 mol", double: "0.00292 mol"});
  assert.deepEqual(labels("pressure"), {right: "731.3 mmHg", barometer: "750.0 mmHg", added: "768.7 mmHg", standard: "741.3 mmHg"});
  assert.deepEqual(labels("stp"), {right: "32.9 mL", noVapor: "33.7 mL", celsius: "460.3 mL", flipped: "38.1 mL"});
  assert.deepEqual(labels("molar"), {right: "22.5 L/mol", room: "25.2 L/mol", milliliters: "22534 L/mol", flipped: "0.0444 L/mol"});
  assert.equal(resolved("pressure").explanation, "The gas is hydrogen plus water vapor. 750 mmHg − 18.7 mmHg (the water vapor pressure at 21 °C) = 731.3 mmHg.");
  assert.equal(resolved("stp").explanation, "21 °C + 273 = 294 K. 36.8 mL × (731.3 mmHg ÷ 760 mmHg) × (273 K ÷ 294 K) = 32.9 mL.");
  assert.match(resolved("bubble").question, /comes out about 23\.8 L\/mol instead of 22\.4 L\/mol/);
  const notes = teacherKey("molar-volume-lab");
  for (const s of ["0.00146 mol (0.0355 g ÷ 24.31 g/mol)", "731.3 mmHg (750 − 18.7)", "32.9 mL (36.8 × 731.3/760 × 273/294)",
    "22.5 L/mol (0.0329 L ÷ 0.00146 mol)", "molar volume about 23.8 L/mol", "0.0176, 0.863, 0.00292 mol", "750.0, 768.7, 741.3 mmHg",
    "33.7, 460.3, 38.1 mL", "25.2, 22534, 0.0444 L/mol"]) assert.ok(keyHas(notes, s), s);
});

// The readings of the run worked out here with the constants written out, not with the model's own results().
test("the right answers agree with the readings of the run", () => {
  const r = m.generate(check.seed, {bubble: false});
  assert.deepEqual([r.mass, r.volume, r.temp, r.bar, r.vapor], [355, 368, 21, 750, 18.7]);
  const mol = 0.0355 / 24.31, p = 750 - 18.7, stp = 36.8 * (p / 760) * (273 / 294);
  assert.equal(slots.mol, mol.toPrecision(3));
  assert.equal(slots.p, p.toFixed(1));
  assert.equal(slots.stp, stp.toFixed(1));
  // Each step goes on with the value as shown: 0.00146 mol and 32.9 mL.
  const molShown = Number(mol.toPrecision(3)), stpShown = Number(stp.toFixed(1));
  assert.equal(slots.molar, (stpShown / 1000 / molShown).toFixed(1));
  // A student who rounds each step gets the same molar volume.
  assert.equal((Number(slots.stpL) / Number(slots.mol)).toFixed(1), slots.molar);
  // The air bubble run's molar volume is clearly high.
  const b = m.generate(check.seed, {bubble: true});
  const airMolar = Number((b.volume / 10 * (p / 760) * (273 / 294)).toFixed(1)) / 1000 / molShown;
  assert.equal(slots.airMolar, airMolar.toFixed(1));
  assert.ok(airMolar > 23);
});

test("MVLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.setup), [{bubble: false}, {bubble: false}, {bubble: false}, {bubble: false}, {bubble: true}]);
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
      if (text === es) {
        assert.doesNotMatch(all, /\d,\d/, x.id + " keeps the decimal point");
        assert.doesNotMatch(all, /\bSTP\b/, x.id + " says TPE in Spanish");
      }
    }
  }
  assert.equal(resolved("bubble", es).title, "Una burbuja de aire");
  assert.match(resolved("stp", es).question, /TPE/);
  // A label that is only a number and its unit is not looked up for Spanish.
  assert.equal(lc.words("{mol} mol"), false);
  assert.equal(lc.words("{stp} mL = {stpL} L"), false);
  assert.equal(lc.words("Molar volume"), true);
});

test("the MVLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("MVLC");
  assert.equal(spec.id, ID); assert.equal(spec.slug, "molar-volume-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Molar Volume of Hydrogen Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "MVLC", version: "1.0.0", day: 336, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^MVLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "MVLC"); assert.equal(d.activity.id, ID);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-03");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 3, 2026 (day 336).
  const all = {moles: 1, pressure: 1, stp: 1, molar: 1, bubble: 1};
  const example = codes.encode({activity: "molar-volume-lab", version: "1.0.0", day: 336, items: 5, totals: all,
    results: Object.assign({}, all, {stp: 0}), show: 1, hints: 0});
  assert.equal(example, EXAMPLE);
  for (const f of ["TEACHERS.md", "shared/README.md", "molar-volume-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/molar-volume-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), new RegExp("\\| " + ID + " \\| MVLC \\| Molar Volume of Hydrogen Lab \\| built"));
});

test("MVLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "MVLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "MVLC" && p.indexOf("MVLC") !== 0 && "MVLC".indexOf(p) !== 0, p);
  // Codes made before MVLC was registered read the same.
  assert.equal(codes.encode({activity: "GAS", version: "1.1.2", day: 300, items: 6, totals: {predict: 6, test: 6, explain: 6},
    results: {predict: 4, test: 5, explain: 3}, show: 2, hints: 1}), "GAS-0ME0-442B-093D-C");
  assert.equal(codes.decode("COLC-0378-SG02-2KG1-0C0V-5", 8191).activity.id, 44);
});

test("the lab hands the check its model and a setup that only changes the error, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-mv:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /seed = checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned;/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf("root.addEventListener(\"zsa-mv:request-lab\""));
  assert.match(setup, /useConfig\(setup\)/);
  assert.doesNotMatch(setup, /\.(done|value|result|tries)\b\s*=/, "setup fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-mv:language"\)\);/);
  const adapter = read("molar-volume-lab/labcheck.js");
  assert.match(adapter, /activity: "MVLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /0\.00146|731\.3|22\.5|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
