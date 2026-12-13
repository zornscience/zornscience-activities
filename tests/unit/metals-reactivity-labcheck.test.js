// The Metals Reactivity Lab check (metals-reactivity-lab/labcheck.js): every time, resolved from the lab's model and
// checked against run 2026; the question data; the MRLC registry entry (id 47) and every first-try pattern; the lab's
// wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../metals-reactivity-lab/model.js");
const data = require("../../metals-reactivity-lab/data.js");
const lc = require("../../metals-reactivity-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("metals-reactivity-lab/lab.js");
const check = data.check, en = s => s, es = s => Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s;
const slots = lc.values(m, check.seed);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), slots, text || en);
const right = id => resolved(id).choices.find(c => c[2] === null)[1];

test("the Lab check run is seed 2026, not the worksheet's 1234", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("metals-reactivity-lab/TEACHER_NOTES.md"), /worksheet and its answer key use `\?seed=1234`/);
  assert.match(read("metals-reactivity-lab/TEACHER_NOTES.md"), /always opens run 2026/);
});

test("MRLC values match the run and the answer key", () => {
  assert.deepEqual(slots, {li: "50.4 s", na: "11.5 s", k: "4.2 s", mgAcid: "31.4 s", alAcid: "162.1 s"});
  // The right answers agree with the run's own order.
  const run = m.generate(check.seed);
  assert.deepEqual(m.rank(run, m.GROUP, "water"), ["k", "na", "li"]);
  assert.equal(right("group"), "Potassium, sodium, lithium");
  assert.deepEqual(m.rank(run, ["mg", "al"], "acid"), ["mg", "al"]);
  assert.equal(right("acid"), "Magnesium (31.4 s) is more reactive than aluminum (162.1 s), so reactivity decreases across period 3.");
  assert.equal(resolved("group").explanation, "Potassium took 4.2 s, sodium 11.5 s and lithium 50.4 s. The shortest time means the most reactive metal, so reactivity increases down group 1.");
  // The reasoning answers agree with the atom facts.
  assert.ok(m.GROUP.every(id => m.atom(id).zeff === 1) && m.atom("k").level === 4);
  assert.ok(m.atom("al").zeff === 3 && m.PERIOD.every(id => m.atom(id).core === 10 && m.atom(id).level === 3));
  const notes = teacherKey("metals-reactivity-lab");
  for (const s of ["Potassium, sodium, lithium (K 4.2 s, Na 11.5 s, Li 50.4 s)", "Magnesium (31.4 s) is more reactive than aluminum (162.1 s)"]) assert.ok(keyHas(notes, s), s);
});

test("MRLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.setup), [{part: 1, metal: "li"}, {part: 1, metal: "na"}, {part: 2, metal: "mg", liquid: "acid"}, {part: 3, set: "group"}, {part: 3, set: "period"}]);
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
      assert.doesNotMatch(all, /Zeff/, x.id + " writes effective nuclear charge out, since the runner cannot show a subscript");
      if (text === es) assert.doesNotMatch(all, /\d,\d/, x.id + " keeps the decimal point");
    }
  }
  assert.equal(resolved("pink", es).title, "Por qué el agua se pone rosa");
  assert.match(resolved("acid", es).explanation, /31\.4 s y el aluminio en 162\.1 s/);
});

test("the MRLC entry is id 47 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("MRLC");
  assert.equal(spec.id, 47); assert.equal(spec.slug, "metals-reactivity-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Metals Reactivity Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "MRLC", version: "1.0.0", day: 336, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^MRLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "MRLC"); assert.equal(d.activity.id, 47);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.0"); assert.equal(d.date, "2026-12-03");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 3 wrong first, then Show me), December 3, 2026 (day 336).
  const all = {group: 1, pink: 1, acid: 1, distance: 1, charge: 1};
  const example = codes.encode({activity: "metals-reactivity-lab", version: "1.0.0", day: 336, items: 5, totals: all,
    results: Object.assign({}, all, {acid: 0}), show: 1, hints: 0});
  assert.equal(example, "MRLC-0378-SG02-2M01-0F05-H");
  for (const f of ["TEACHERS.md", "shared/README.md", "metals-reactivity-lab/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("TEACHERS.md"), /https:\/\/activities\.zornscience\.org\/metals-reactivity-lab\/\?check=1/);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 47 \| MRLC \| Metals Reactivity Lab \| built/);
});

test("MRLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "MRLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "MRLC" && p.indexOf("MRLC") !== 0 && "MRLC".indexOf(p) !== 0, p);
  // Codes made before MRLC was registered read the same.
  assert.equal(codes.decode("COLC-0378-SG02-2KG1-0C0V-5", 8191).activity.id, 44);
  assert.equal(codes.decode("CCLC-0378-SG02-2K8S-0E0N-9", 8191).activity.id, 46);
});

test("the lab hands the check its model and a setup that only opens a part, never an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-mr:request-lab", e => e\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = data\.check\.seed;/);
  assert.match(lab, /useSeed\(checking \? CHECK_SEED : pinned === null \? kit\.freshSeed\(\) : pinned\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener(\"zsa-mr:request-lab\""));
  assert.doesNotMatch(setup, /done\.add|perform\(|finishTrial|\.value\s*=|\.result\s*=|picks/, "setup runs no trial and fills in nothing");
  assert.doesNotMatch(setup, /focus\(/, "focus stays on Set up the lab");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-mr:language"\)\);/);
  const adapter = read("metals-reactivity-lab/labcheck.js");
  assert.match(adapter, /activity: "MRLC"/);
  assert.match(adapter, /if \(!open\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /50\.4|31\.4|162\.1|2026|innerHTML|Math\.random/, "no answer, seed or random number written in the adapter");
});
