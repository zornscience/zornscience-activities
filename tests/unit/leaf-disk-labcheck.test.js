// The Leaf Disk Lab check (leaf-disk-lab/labcheck.js): every time resolved from the lab's model and checked against run
// 2026; the question data; the LDLC registry entry (id 39) and every first-try pattern; the lab's wiring; and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../leaf-disk-lab/model.js");
const data = require("../../leaf-disk-lab/data.js");
const lc = require("../../leaf-disk-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("leaf-disk-lab/lab.js");
const check = data.check, ES = data.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), lc.values(m, check.seed, text || en), text || en);
const right = (id, text) => resolved(id, text).choices.find(c => c[2] === null)[1];
const min = (c, seed = check.seed) => m.trial(Object.assign({}, m.defaults, c), seed).fiveTime;

test("the Lab check run is seed 2026", () => {
  assert.equal(check.seed, 2026);
  assert.match(read("leaf-disk-lab/TEACHER_NOTES.md"), /run\s+number 2026/);
});

test("LDLC values match run 2026 and the answer key", () => {
  const v = lc.values(m, check.seed);
  assert.deepEqual(v, {water: "none by 45 min", bic: "8.2 min", red: "8.6 min", blue: "9.7 min", green: "33.7 min",
    d10: "5.7 min", d20: "8.2 min", d30: "12.5 min", d40: "19.1 min", best: "25 °C", bestTime: "8.2 min",
    w1: "15 °C", w1Fb: "At 15 °C: 27.1 min. Another temperature gave a shorter time.",
    w2: "35 °C", w2Fb: "At 35 °C: 33.7 min. Another temperature gave a shorter time.",
    w3: "45 °C", w3Fb: "At 45 °C: none by 45 min. Another temperature gave a shorter time.",
    a: "8.2 min", b: "41.3 min", b25: "9.7 min", w35: "33.7 min"});
  assert.equal(min({bicarbonate: 0}), null);
  assert.equal(right("bicarb"), "Carbon dioxide, which the leaf uses in photosynthesis.");
  assert.equal(right("temp"), "25 °C");
  assert.equal(right("fair"), "No. Two conditions changed, so the test cannot show which one caused the longer time.");
  const notes = teacherKey("leaf-disk-lab");
  for (const s of ["| 1. Water or bicarbonate |", "(red 8.6 min, blue 9.7 min, green 33.7 min)", "5.7, 8.2, 12.5 and 19.1 min", "| 4. The best temperature | 3. Temperature | 25 °C, 8.2 min", "blue light and 35 °C gave 41.3 min; blue alone 9.7 min, 35 °C alone 33.7 min"]) assert.ok(keyHas(notes, s), s);
});

test("the claims the questions make are true in the model", () => {
  // Green is slower than red and blue; closer is faster; 25 °C is fastest of the five; the two-change trial is slow
  // mostly because of the water temperature.
  assert.ok(min({color: "green"}) > min({color: "blue"}) && min({color: "blue"}) > min({color: "white"}));
  const d = [10, 20, 30, 40].map(distance => min({distance}));
  assert.deepEqual(d.slice().sort((a, b) => a - b), d);
  const temps = [5, 15, 25, 35, 45].map(temperature => min({temperature}));
  assert.equal(temps[0], null); assert.equal(temps[4], null);
  assert.ok(temps[2] < temps[1] && temps[2] < temps[3]);
  assert.ok(min({temperature: 35}) > min({color: "blue"}));
  assert.ok(min({color: "blue", temperature: 35}) > min({temperature: 35}));
  // Both wrong-feedback comparisons ("close to white", "most of the change") hold at run 2026 only; the lab check never uses another run.
  assert.ok(min({color: "blue"}) - min({}) < 2);
  // Every trial in a Lab check uses the same disk thresholds, so a condition's time does not depend on the order run.
  assert.deepEqual(m.trial({color: "white"}, 2026).thresholds, m.trial({temperature: 35}, 2026).thresholds);
});

test("LDLC questions: one right choice, different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["bicarb", "green", "distance", "temp", "fair"]);
  assert.deepEqual(check.questions.map(x => x.setup.mode), ["why", "color", "distance", "temperature", "own"]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.ok(r.choices.length >= 3 && r.choices.length <= 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, r.choices.length, name);
      assert.equal(new Set(r.choices.map(c => c[1])).size, r.choices.length, name + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " keeps the decimal point");
      const ans = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(ans), name + " feedback names the answer"));
    }
  }
  assert.equal(right("bicarb", es), "Dióxido de carbono, que la hoja usa en la fotosíntesis.");
  assert.equal(resolved("temp", es).feedback.w3, "A 45 °C: ninguno a los 45 min. Otra temperatura dio un tiempo más corto.");
  assert.match(resolved("green", es).question, /Luz verde: 33\.7 min/);
});

test("Spanish has every Lab check string, with the same {slots}; the shared labels match the other lab checks", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]),
    ["At {temp}: {time}. Another temperature gave a shorter time.", "{temperature} °C", "{time} min", "none by 45 min"]);
  const slotsOf = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.equal(slotsOf(ES[s]), slotsOf(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    if (!["{temperature} °C", "{time} min"].includes(s)) assert.notEqual(ES[s], s, s);
  }
  assert.equal(lc.words("{best}"), false);
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // Every Spanish value in a Lab check slot is translated.
  for (const v of Object.values(lc.values(m, check.seed, es))) assert.doesNotMatch(v, /\b(none|by|which|faster|At)\b/, v);
});

test("the LDLC entry is id 39 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("LDLC");
  assert.equal(spec.id, 39); assert.equal(spec.slug, "leaf-disk-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Leaf Disk Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("leaf-disk-lab").prefix, "LDLC");
  assert.equal(codes.activity(39).prefix, "LDLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.equal(codes.payloadLength(spec), 15);
  const version = read("leaf-disk-lab/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "LDLC", version, day: 339, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^LDLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "LDLC"); assert.equal(d.activity.id, 39);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-12-06");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  const all = {bicarb: 1, green: 1, distance: 1, temp: 1, fair: 1};
  const example = codes.encode({activity: "leaf-disk-lab", version: "1.2.0", day: 339, items: 5, totals: all,
    results: Object.assign({}, all, {temp: 0}), show: 1, hints: 0});
  assert.equal(example, "LDLC-02R2-SG02-2MRH-070P-9");
  for (const f of ["TEACHERS.md", "shared/README.md"]) assert.ok(read(f).includes("`" + example + "`"), f);
  assert.match(read("claude/lab-check-code-format-brief.md"), /\| 39 \| LDLC \| Leaf Disk Lab \| built/);
});

test("LDLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "LDLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p !== "LDLC" && p.indexOf("LDLC") !== 0 && "LDLC".indexOf(p) !== 0, p);
  assert.equal(codes.decode("MELC-02R2-SG02-2MG1-0S0D-K", 8191).activity.id, 57);
});

test("the lab hands the check its model and a setup that only opens an investigation, never a trial or an answer", () => {
  assert.match(lab, /root\.addEventListener\("zsa-ld:request-lab", event => event\.detail\.receive\(\{model, setup: labSetup, seed: CHECK_SEED\}\)\);/);
  assert.match(lab, /const CHECK_SEED = checkData\.check\.seed;/);
  assert.match(lab, /if \(checking\) return CHECK_SEED;/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf("root.addEventListener(\"zsa-ld:request-lab\""));
  assert.ok(setup.length > 30);
  assert.doesNotMatch(setup, /run\(|records|prediction|focus\(/, "setup runs nothing, fills in nothing and keeps focus");
  const adapter = read("leaf-disk-lab/labcheck.js");
  assert.match(adapter, /activity: "LDLC"/);
  assert.match(adapter, /!== "1"\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /2026|innerHTML|Math\.random|"25 °C"|8\.2/, "no answer, seed or random number written in the adapter");
  const html = read("leaf-disk-lab/index.html");
  for (const f of ["../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js", "../shared/zsa-labcheck.css"]) assert.ok(html.includes('"' + f + "?v=1.2.0"), f);
  assert.ok(html.indexOf("lab.js?v") < html.indexOf("labcheck.js?v"));
  assert.ok(html.includes('id="zsa-ld-labcheck"'));
  assert.equal([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]).filter((v, i, a) => a.indexOf(v) === i).join(), "1.2.0");
});
