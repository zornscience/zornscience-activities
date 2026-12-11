// The Gas Discharge Tube Lab check (gas-discharge-lab/labcheck.js): every gas, line and energy, resolved from the lab's
// model and checked against run 2026; the question data; the GDLC registry entry (id 52) and every first-try pattern;
// the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../gas-discharge-lab/model.js");
const data = require("../../gas-discharge-lab/data.js");
const lc = require("../../gas-discharge-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("gas-discharge-lab/lab.js");
const check = data.check, ES = data.copy.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), text === es ? lc.values(m, check.seed, es) : slots, text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  const notes = read("gas-discharge-lab/TEACHER_NOTES.md");
  assert.match(notes, /worksheet and its answer key use `\?seed=1234`/);
  assert.match(notes, /always opens run 2026/);
  assert.notDeepEqual(m.generate(1234), m.generate(2026));
});

test("GDLC values match run 2026 and the answer key", () => {
  const run = m.generate(check.seed);
  assert.equal(run.a, "ne"); assert.deepEqual(run.b, ["h", "hg"]);
  assert.equal(right("neon"), "Most of its bright lines are orange and red, so together they look red-orange.");
  assert.equal(resolved("neon").explanation, "Neon's bright lines are at 540, 585, 594, 607, 614, 633, 640, 651, 693 nm. Most of them are orange and red, so the glow looks red-orange.");
  assert.equal(resolved("neon").feedback.one, "Count the lines: neon has 9 bright lines, not one.");
  assert.deepEqual(labels("unknownA"), {right: "Neon", w1: "Hydrogen", w2: "Helium", w3: "Mercury"});
  assert.equal(resolved("unknownA").feedback.w1, "The hydrogen tube has a line at 410 nm that Unknown A does not have.");
  assert.equal(resolved("unknownA").feedback.w2, "The helium tube has a line at 447 nm that Unknown A does not have.");
  assert.equal(resolved("unknownA").feedback.w3, "The mercury tube has a line at 405 nm that Unknown A does not have.");
  assert.deepEqual(labels("unknownB"), {right: "Hydrogen and mercury", x1: "Hydrogen and helium", x2: "Neon and mercury", x3: "Hydrogen and sodium"});
  assert.equal(resolved("unknownB").explanation, "Unknown B has lines at 405, 410, 434, 436, 486, 546, 577, 579, 656 nm. Every one is a line of hydrogen or mercury, and none of their lines is missing.");
  assert.equal(resolved("unknownB").feedback.x2, "The neon tube has a line at 540 nm that Unknown B does not have.");
  assert.deepEqual(labels("energy"), {right: "3.10 × 10⁻¹⁹ J", divide: "1.42 × 10⁻⁴⁸ J", lambda: "4.24 × 10⁻⁴⁰ J", nm: "3.10 × 10⁻²⁸ J"});
  assert.equal(resolved("energy").question, "Go to part 3. The brightest line of Unknown A is at 640 nm. What is the energy of one photon of this light?");
  assert.equal(resolved("energy").explanation, "λ = 6.40 × 10⁻⁷ m, ν = c ÷ λ = 4.68 × 10¹⁴ s⁻¹ and E = hν = 3.10 × 10⁻¹⁹ J.");
  assert.equal(resolved("energy").feedback.nm, "That used λ in nanometers. Convert 640 nm to meters first: 6.40 × 10⁻⁷ m.");
  assert.equal(right("drop"), "410 nm, violet, from n = 6");
  // The right answers agree with the model and with arithmetic worked here.
  assert.deepEqual(m.identify(run, "a", ["ne"]), {ok: true});
  assert.deepEqual(m.identify(run, "b", ["hg", "h"]), {ok: true});
  for (const [gas, key] of [["h", "w1Line"], ["he", "w2Line"], ["hg", "w3Line"]]) assert.equal(String(m.missingLine(run, "a", gas)), slots[key]);
  const nu = Number((2.998e8 / 640e-9).toPrecision(3));
  assert.equal(nu, 4.68e14);
  assert.equal((6.626e-34 * nu).toPrecision(3), "3.10e-19");
  assert.equal(Number(Object.keys(m.DROPS).find(nm => m.DROPS[nm] === Math.max(...Object.values(m.DROPS)))), 410);
  const notes = teacherKey("gas-discharge-lab");
  for (const s of ["| 2 | Identify Unknown A | Part 2, Unknown A | Neon |", "| 3 | Identify Unknown B | Part 2, Unknown B | Hydrogen and mercury |",
    "| 4 | Energy of a photon | Part 3 | 3.10 × 10⁻¹⁹ J (640 nm: λ = 6.40 × 10⁻⁷ m, ν = 4.68 × 10¹⁴ s⁻¹) |", "| 5 | The biggest drop | Part 3 | 410 nm, violet, from n = 6 |"]) {
    assert.ok(keyHas(notes, s), s);
  }
});

test("over many runs, every slot fills, every wrong pair is ruled out by a line, and the choices stay different", () => {
  for (let seed = 0; seed < 600; seed++) {
    const v = lc.values(m, seed), run = m.generate(seed);
    for (const [k, val] of Object.entries(v)) assert.ok(val !== "" && val !== "null" && val !== undefined, seed + " " + k);
    // Each wrong pair holds a gas that Unknown B does not, with a line B does not have.
    for (const i of [1, 2, 3]) {
      assert.ok(!run.b.includes(m.ORDER.find(id => lc.NAMES[id][1] === v["x" + i + "Low"])), seed + " x" + i);
      assert.ok(!m.wavelengths(run, "b").includes(Number(v["x" + i + "Line"])), seed + " x" + i + " line");
    }
    assert.equal(new Set([0, 1, 2, 3].map(i => v["p" + i + "a"] + v["p" + i + "b"])).size, 4, String(seed));
    assert.equal(new Set([v.eRight, v.eDivide, v.eLambda, v.eNm]).size, 4, String(seed));
    assert.equal(new Set([v.aCap, v.w1Cap, v.w2Cap, v.w3Cap]).size, 4, String(seed));
  }
});

test("GDLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["neon", "unknownA", "unknownB", "energy", "drop"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1, gas: "ne"}, {part: 2, tube: "a"}, {part: 2, tube: "b"}, {part: 3}, {part: 3}]);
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
  // Spanish: gas names are translated in the slots, and Unknown B is never "y hidrógeno" (pairs are sorted so hydrogen comes first).
  assert.equal(right("unknownA", es), "Neón");
  assert.equal(right("unknownB", es), "Hidrógeno y mercurio");
  for (let seed = 0; seed < 300; seed++) {
    const v = lc.values(m, seed, es);
    for (const i of [0, 1, 2, 3]) assert.notEqual(v["p" + i + "b"], "hidrógeno", seed + " p" + i);
  }
  assert.equal(resolved("unknownA", es).feedback.w1, "El tubo de hidrógeno tiene una línea en 410 nm que el Desconocido A no tiene.");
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
  // Labels that are only a slot are not looked up.
  assert.equal(lc.words("{eRight}"), false);
  assert.equal(lc.words("{aCap}"), false);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
});

test("the GDLC entry is id 52 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("GDLC");
  assert.equal(spec.id, 52); assert.equal(spec.slug, "gas-discharge-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Gas Discharge Tube Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("gas-discharge-lab").prefix, "GDLC");
  assert.equal(codes.activity(52).prefix, "GDLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  const version = read("gas-discharge-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.0.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "GDLC", version, day: 336, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^GDLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "GDLC"); assert.equal(d.activity.id, 52);
      assert.equal(d.activity.name, "Gas Discharge Tube Lab");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-03");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 3, 2026 (day 336).
  const all = {neon: 1, unknownA: 1, unknownB: 1, energy: 1, drop: 1};
  const example = codes.encode({activity: "gas-discharge-lab", version: "1.0.0", day: 336, items: 5, totals: all,
    results: Object.assign({}, all, {unknownB: 0}), show: 1, hints: 0});
  assert.equal(example, "GDLC-0378-SG02-2M01-0M0F-M");
  for (const f of ["TEACHERS.md", "shared/README.md", "gas-discharge-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/gas-discharge-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 52 \| GDLC \| Gas Discharge Tube Lab \| built/);
});

test("GDLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  // Ids 47 to 51 and these prefixes are claimed by the open lab pull requests (Metals Reactivity, Ion Ratio, Properties
  // of Liquids, Stoichiometry Yield and Molar Volume), so GDLC takes id 52.
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "GDLC").map(a => a.prefix).concat(reserved, ["MRLC", "IRLC", "LPLC", "SYLC", "MVLC"]));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "GDLC" && p.indexOf("GDLC") !== 0 && "GDLC".indexOf(p) !== 0, p);
  assert.ok(!codes.ACTIVITIES.some(a => a.id === 52 && a.prefix !== "GDLC"));
  // Codes made before GDLC was registered read the same.
  assert.equal(codes.decode("COLC-0378-SG02-2KG1-0C0V-5", 8191).activity.id, 44);
  assert.equal(codes.decode("CCLC-0378-SG02-2K8S-0E0N-9", 8191).activity.id, 46);
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-gd:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-gd:request-lab\""));
  assert.ok(setup.length > 50);
  assert.doesNotMatch(setup, /recorded\[|\.add\(|viewed\.add|\.value\s*=|\.result\s*=|picks|record\(/, "setup records nothing and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-gd:language"\)\);/);
  const adapter = read("gas-discharge-lab/labcheck.js");
  assert.match(adapter, /activity: "GDLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /\b(640|540|410|656)\b|3\.10|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
