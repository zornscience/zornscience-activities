// The Properties of Liquids Lab check (liquid-properties-lab/labcheck.js): every number, resolved from the lab's model
// and checked against run 2026; the question data; the LPLC registry entry (id 49) and every first-try pattern; the
// lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../liquid-properties-lab/model.js");
const data = require("../../liquid-properties-lab/data.js");
const lc = require("../../liquid-properties-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("liquid-properties-lab/lab.js");
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const right = id => resolved(id).choices.find(c => c[2] === null)[1];
const C = " °C";

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("liquid-properties-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("liquid-properties-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("LPLC values match the run and the answer key", () => {
  assert.deepEqual(slots, {waterDrops: "32", acetoneDrops: "15", water: "3.4" + C, acetone: "17.7" + C,
    methanol: "11.1" + C, ethanol: "8.1" + C, propanol: "5.2" + C, butanol: "2.1" + C});
  // The right answers agree with the run's own order and the molecule facts.
  const run = m.generate(check.seed);
  assert.deepEqual(m.rankDrops(run, ["water", "acetone"]), ["water", "acetone"]);
  assert.equal(right("penny"), "Water held more drops (32 to 15), because hydrogen bonds give water more cohesion.");
  assert.deepEqual(m.rankEvap(run, ["water", "acetone"]), ["acetone", "water"]);
  assert.equal(right("evap"), "Acetone (a drop of 17.7" + C + "), because its strongest IMF is dipole-dipole, weaker than the hydrogen bonding in water.");
  assert.ok(m.LIQUIDS.water.imf === "hbond" && m.LIQUIDS.acetone.imf === "dipole");
  assert.ok(m.MIX.acetone === "one" && m.MIX.ipa === "one" && m.MIX.oil === "two" && !m.LIQUIDS.oil.polar && m.LIQUIDS.acetone.polar);
  assert.deepEqual(m.rankEvap(run, m.ALCOHOLS), ["methanol", "ethanol", "propanol", "butanol"]);
  assert.equal(right("series"), "Methanol, ethanol, 1-propanol, 1-butanol");
  assert.equal(right("size"), "It has the most electrons (42), so its London dispersion forces are the strongest.");
  assert.equal(m.LIQUIDS.butanol.electrons, "42");
  assert.equal(resolved("series").explanation, "Methanol cooled by 11.1" + C + ", ethanol by 8.1" + C + ", 1-propanol by 5.2" + C + " and 1-butanol by 2.1" + C + ". The biggest drop means the fastest evaporation.");
  const notes = teacherKey("liquid-properties-lab");
  for (const s of ["Water held more drops (32 to 15)", "Acetone (a drop of 17.7 °C; water 3.4 °C)", "Methanol, ethanol, 1-propanol, 1-butanol (11.1, 8.1, 5.2 and 2.1 °C)", "It has the most electrons (42)"]) {
    assert.ok(keyHas(notes, s), s);
  }
});

test("LPLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1, liquid: "water"}, {part: 2, liquid: "acetone"}, {part: 3, liquid: "oil"},
    {part: 4, liquid: "methanol"}, {part: 4, liquid: "butanol"}]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d/, x.id + " keeps the decimal point");
    }
  }
  assert.equal(resolved("mix", es).title, "Lo semejante disuelve a lo semejante");
  assert.match(resolved("series", es).explanation, /11\.1 °C/);
});

test("the LPLC entry is id 49 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("LPLC");
  assert.equal(spec.id, 49); assert.equal(spec.slug, "liquid-properties-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Properties of Liquids Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "LPLC", version: "1.0.0", day: 336, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^LPLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "LPLC"); assert.equal(d.activity.id, 49);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-03");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 3, 2026 (day 336).
  const all = {penny: 1, evap: 1, mix: 1, series: 1, size: 1};
  const example = codes.encode({activity: "liquid-properties-lab", version: "1.0.0", day: 336, items: 5, totals: all,
    results: Object.assign({}, all, {mix: 0}), show: 1, hints: 0});
  assert.equal(example, "LPLC-0378-SG02-2M01-0H0B-B");
  for (const f of ["TEACHERS.md", "shared/README.md", "liquid-properties-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/liquid-properties-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 49 \| LPLC \| Properties of Liquids Lab \| built/);
});

test("LPLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "LPLC").map(a => a.prefix).concat(reserved, ["MRLC"]));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "LPLC" && p.indexOf("LPLC") !== 0 && "LPLC".indexOf(p) !== 0, p);
  // Codes made before LPLC was registered read the same.
  assert.equal(codes.decode("COLC-0378-SG02-2KG1-0C0V-5", 8191).activity.id, 44);
  assert.equal(codes.decode("LLC-01SP-SG02-2K8H-040K-K", 8191).activity.id, 36);
});

test("the lab hands the check its model and a setup that only opens a part and liquid, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-lq:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-lq:request-lab\""));
  assert.doesNotMatch(setup, /done\.add|perform\(|finishTrial|\.value\s*=|\.result\s*=|picks/, "setup runs no trial and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-lq:language"\)\);/);
  const adapter = read("liquid-properties-lab/labcheck.js");
  assert.match(adapter, /activity: "LPLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /17\.7|11\.1|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
