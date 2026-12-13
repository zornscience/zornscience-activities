// The Energy Pyramid and Trophic Cascade Lab check (energy-pyramid-lab/labcheck.js): every value, resolved from the
// lab's model and checked against run 2026; the question data; the EPLC registry entry (id 56) and every first-try
// pattern; the lab's setup hook.
"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../energy-pyramid-lab/model.js");
const data = require("../../energy-pyramid-lab/data.js");
const lc = require("../../energy-pyramid-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("energy-pyramid-lab/lab.js");
const check = data.check, ES = data.copy.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const slotsEn = lc.values(m, check.seed, "en"), slotsEs = lc.values(m, check.seed, "es");
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), text === es ? slotsEs : slotsEn, text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const labels = (id, text) => Object.fromEntries(resolved(id, text).choices.map(c => [c[0], c[1]]));

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  const notes = read("energy-pyramid-lab/TEACHER_NOTES.md");
  assert.match(notes, /worksheet and its answer key use `\?seed=1234`/);
  assert.match(notes, /always opens run 2026/);
  assert.notDeepEqual(m.generate(1234), m.generate(2026));
});

test("EPLC values match run 2026 and the answer key, with a thousands comma only in English", () => {
  const run = m.generate(check.seed);
  assert.deepEqual([run.grass, run.urchins, run.species, run.count.snails, run.count.seastars, run.count.seaweed], [10000, 46, 17, 210, 2, 35]);
  assert.deepEqual(slotsEn, {grass: "10,000", hop: "1,000", mice: "100", snake: "10", ninety: "9,000", normalMice: "100", droughtMice: "50",
    doubleMice: "200", droughtHop: "500", u1: "9", k1: "23", u2: "46", k2: "8", all: "17", left: "9", stars: "2", snails: "210", seaweed: "35"});
  assert.deepEqual(Object.assign({}, slotsEn, {grass: "10000", hop: "1000", ninety: "9000"}), slotsEs);
  assert.deepEqual(labels("tenpct"), {right: "100 kcal", onestep: "1,000 kcal", toofar: "10 kcal", lost: "9,000 kcal"});
  assert.deepEqual(labels("tenpct", es), {right: "100 kcal", onestep: "1000 kcal", toofar: "10 kcal", lost: "9000 kcal"});
  assert.equal(right("heat"), "It leaves as heat from cellular respiration, or stays in wastes.");
  assert.deepEqual(labels("drought"), {right: "50 kcal", same: "100 kcal", double: "200 kcal", level: "500 kcal"});
  assert.equal(right("cascade"), "More sea urchins survived, and they ate the kelp.");
  assert.equal(right("keystone"), "Sea stars");
  assert.equal(resolved("tenpct").explanation, "Each step up keeps about 10%. 10,000 kcal × 0.10 = 1,000 kcal for the grasshoppers, and 1,000 kcal × 0.10 = 100 kcal for the mice.");
  const notes = teacherKey("energy-pyramid-lab");
  for (const s of ["100 kcal. Wrong choices: 1,000 kcal (the grasshoppers), 10 kcal (the snakes) and 9,000 kcal (the energy not passed on).",
    "50 kcal. Wrong choices: 100 kcal (the normal year), 200 kcal (double) and 500 kcal (the grasshoppers in the drought year).",
    "9 sea urchins and 23 kelp plants with 20 otters; 46 urchins and 8 kelp plants with none",
    "only 2 sea stars, but the shore drops from 17 to 9 species",
    "Run 2026: grass 10,000 kcal; 46 sea urchins with no otters; 17 species on the shore, with 210 snails, 2 sea stars and 35 clumps of seaweed."]) {
    assert.ok(keyHas(notes, s), s);
  }
});

test("over many runs, every slot fills and the choices stay different", () => {
  for (let seed = 0; seed < 600; seed++) {
    for (const lang of ["en", "es"]) {
      const v = lc.values(m, seed, lang);
      for (const [k, val] of Object.entries(v)) assert.ok(val !== "" && val !== "NaN" && !/undefined|null/.test(val), seed + " " + k);
      assert.equal(new Set([v.mice, v.hop, v.snake, v.ninety]).size, 4, String(seed));
      assert.equal(new Set([v.droughtMice, v.normalMice, v.doubleMice, v.droughtHop]).size, 4, String(seed));
      assert.ok(Number(v.u2) > Number(v.u1) && Number(v.k2) < Number(v.k1), String(seed));
      assert.ok(Number(v.left) < Number(v.all) - 1, String(seed));
      if (lang === "es") assert.doesNotMatch(Object.values(v).join(" "), /\d,\d/, String(seed));
    }
  }
});

test("EPLC questions: one right choice, four different labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["tenpct", "heat", "drought", "cascade", "keystone"]);
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1}, {part: 1}, {part: 2}, {part: 3}, {part: 4}]);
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
      if (text === es) assert.doesNotMatch(all, /\d,\d/, name + " keeps commas out of Spanish numbers");
      const ans = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(ans), name + " feedback names the answer"));
    }
  }
  assert.equal(right("keystone", es), "Estrellas de mar");
  assert.equal(right("cascade", es), "Sobrevivieron más erizos de mar, y se comieron el kelp.");
});

test("Spanish has every Lab check string, with the same {slots}; the shared labels match the other lab checks", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slotsOf = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    if (!/^\{\w+\} kcal$/.test(s)) assert.notEqual(ES[s], s, s);
    assert.equal(slotsOf(ES[s]), slotsOf(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
  }
  assert.equal(lc.words("{mice}"), false);
  assert.equal(lc.words("{mice} kcal"), true);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
});

test("the EPLC entry is id 56 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("EPLC");
  assert.equal(spec.id, 56); assert.equal(spec.slug, "energy-pyramid-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Energy Pyramid and Trophic Cascade Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("energy-pyramid-lab").prefix, "EPLC");
  assert.equal(codes.activity(56).prefix, "EPLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  const version = read("energy-pyramid-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.0.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "EPLC", version, day: 338, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^EPLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "EPLC"); assert.equal(d.activity.id, 56);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-05");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 4 wrong first, then Show me), December 5, 2026 (day 338).
  const all = {tenpct: 1, heat: 1, drought: 1, cascade: 1, keystone: 1};
  const example = codes.encode({activity: "energy-pyramid-lab", version: "1.0.0", day: 338, items: 5, totals: all,
    results: Object.assign({}, all, {cascade: 0}), show: 1, hints: 0});
  assert.equal(example, "EPLC-02R2-SG02-2MG1-0R0W-Q");
  for (const f of ["TEACHERS.md", "shared/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/energy-pyramid-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 56 \| EPLC \| Energy Pyramid and Trophic Cascade Lab \| built/);
});

test("EPLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "EPLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "EPLC" && p.indexOf("EPLC") !== 0 && "EPLC".indexOf(p) !== 0, p);
  assert.ok(!codes.ACTIVITIES.some(a => a.id === 56 && a.prefix !== "EPLC"));
  assert.equal(codes.decode("VMLC-02R2-SG02-2MG1-0Q05-6", 8191).activity.id, 55);
  assert.equal(codes.decode("EKLC-0378-SG02-2F0H-Y54", 8191).activity.prefix, "EKLC");
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-ep:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-ep:request-lab\""));
  assert.ok(setup.length > 50);
  assert.doesNotMatch(setup, /done\[|preds/, "setup runs nothing and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-ep:language"\)\);/);
  const adapter = read("energy-pyramid-lab/labcheck.js");
  assert.match(adapter, /activity: "EPLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /2026|10,?000|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
