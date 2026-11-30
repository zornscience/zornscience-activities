// The Virtual Flame Test Lab check (flame-test-lab/labcheck.js): every choice, resolved from the lab's salts (model.js)
// and its readout formats and checked against the readouts in the brief and a tray count worked here; the question data
// in English and Mexican Spanish; no question or wrong-choice feedback naming the unknown; the FLLC registry entry (id
// 33, an extended id) and every first-try pattern through the teacher checker; and the lab's zsa-ft:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../flame-test-lab/model.js");
const data = require("../../flame-test-lab/data.js");
const lc = require("../../flame-test-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("flame-test-lab/lab.js"), html = read("flame-test-lab/index.html"), adapter = read("flame-test-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js format), in a page language: #observation, the bottle text and #progress.
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] === undefined ? m : v[k]);
const FORMAT = text => ({
  flame: id => text(M.byId(id).observation + " flame"),
  sample: id => text(M.byId(id).name) + " " + M.byId(id).formula,
  progress: n => fill(text("{count} / 8 tested"), {count: n})
});
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT(text || en), text || en);
const labels = (id, text) => Object.fromEntries(resolved(id, text).choices.map(c => [c[0], c[1]]));

test("FLLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("lithium"), {right: "Crimson red flame", sr: "Scarlet red flame", ca: "Orange-red / brick red flame", na: "Intense golden yellow flame"});
  assert.deepEqual(labels("green"), {right: "Barium BaCl₂", cu: "Copper CuCl₂", cs: "Cesium CsCl", k: "Potassium KCl"});
  assert.deepEqual(labels("group1"), {right: "Cesium CsCl", k: "Potassium KCl", na: "Sodium NaCl", li: "Lithium LiCl"});
  assert.deepEqual(labels("tray"), {right: "3 / 8 tested", clicks: "5 / 8 tested", unknown: "4 / 8 tested", last: "1 / 8 tested"});
  assert.deepEqual(labels("unknown"), {right: "Calcium CaCl₂", sr: "Strontium SrCl₂", li: "Lithium LiCl", na: "Sodium NaCl"});
  assert.equal(resolved("lithium").explanation, "Lithium chloride gives a crimson red flame. Strontium looks red too (scarlet red flame) and calcium is more orange (orange-red / brick red flame), so read the exact color text, not just the word red.");
  assert.equal(resolved("green").explanation, "The apple green flame is barium. Copper gives a blue-green flame. Both look green, so the exact color text and the sample label tell them apart.");
  assert.equal(resolved("group1").explanation, "Metals in the same group do not give the same color. Cesium gives a blue-violet flame, potassium a pale lilac flame, sodium an intense golden yellow flame and lithium a crimson red flame. Each ion has its own set of emission wavelengths.");
  assert.equal(resolved("tray").explanation, "You tested three different known samples: lithium, sodium and potassium. The repeat of lithium and the unknown do not add, so the tray shows 3 / 8 tested.");
  assert.equal(resolved("unknown").explanation, "The unknown's flame readout says Orange-red / brick red flame. Only calcium chloride gives that. Strontium (scarlet red flame) is the closest look-alike, so read the text carefully before you decide.");
  // Spanish: the lab's own translated readouts and bottle names.
  assert.deepEqual(labels("lithium", es), {right: "Llama de color rojo carmesí", sr: "Llama de color rojo escarlata", ca: "Llama de color rojo anaranjado / rojo ladrillo", na: "Llama de color amarillo dorado intenso"});
  assert.deepEqual(labels("tray", es), {right: "3 / 8 probadas", clicks: "5 / 8 probadas", unknown: "4 / 8 probadas", last: "1 / 8 probadas"});
  assert.deepEqual(labels("unknown", es), {right: "Calcio CaCl₂", sr: "Estroncio SrCl₂", li: "Litio LiCl", na: "Sodio NaCl"});
  assert.equal(resolved("green", es).explanation, "La llama de color verde manzana es del bario. El cobre da una llama de color verde azulado. Las dos se ven verdes, así que el texto exacto del color y la etiqueta de la muestra las distinguen.");
});

// Worked here, not with labcheck.js: the salt whose flame text the question asks for, and the tray counter, which
// counts the different known samples clicked (lab.js test(): the unknown is never counted).
test("the right answers agree with the salts' own flame text and a tray count worked here", () => {
  assert.equal(M.count, 8); assert.equal(M.salts.length, 8);
  assert.deepEqual(M.salts.map(s => s.id), ["li", "na", "k", "ca", "sr", "ba", "cu", "cs"]);
  const flameOf = text => M.salts.filter(s => s.observation === text).map(s => s.name + " " + s.formula);
  assert.deepEqual(flameOf("Apple green"), [labels("green").right]);
  assert.deepEqual(flameOf("Blue-violet"), [labels("group1").right]);
  assert.equal(labels("lithium").right, M.salts.find(s => s.name === "Lithium").observation + " flame");
  // Question 5: the unknown is the setup's salt, and its flame readout matches exactly one known salt.
  const unk = M.byId(q("unknown").setup.unknown);
  assert.equal(labels("unknown").right, unk.name + " " + unk.formula);
  assert.equal(M.salts.filter(s => s.observation === unk.observation).length, 1);
  // Every question uses the same fixed unknown, so Set up the lab gives every student the same lab.
  for (const x of check.questions) assert.deepEqual(x.setup, {unknown: "ca"}, x.id);
  // Question 4: Lithium, Sodium, Lithium again, the Unknown sample, then Potassium.
  assert.deepEqual(q("tray").clicks, ["li", "na", "li", "unknown", "k"]);
  let seen = new Set();
  for (const id of q("tray").clicks) seen.add(id);
  assert.equal(labels("tray").right, [...seen].filter(k => k !== "unknown").length + " / 8 tested");
  // The question and the clicks agree: the names in the question, in order.
  const names = q("tray").clicks.map(id => id === "unknown" ? "Unknown sample" : M.byId(id).name);
  let at = -1;
  for (const n of names) { const i = q("tray").question.indexOf(n, at + 1); assert.ok(i > at, n); at = i; }
  // The questions name the bottles the choices come from, as the lab prints them.
  assert.ok(q("lithium").question.includes(labels("group1").li));
  for (const id of ["cu", "ba"]) assert.ok(q("green").question.includes(labels("green")[id === "ba" ? "right" : "cu"]), id);
  for (const label of Object.values(labels("group1"))) assert.ok(q("group1").question.includes(label), label);
});

test("FLLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["lithium", "green", "group1", "tray", "unknown"]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name + " values");
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name);
    }
  }
});

// The lab is a "find the unknown" lab: the question and the wrong-choice feedback never name the Lab check's unknown
// or its flame; only the explanation (after a right answer or Show me) does, as the lab itself reveals nothing.
test("no question, title or wrong-choice feedback names the unknown", () => {
  const unk = M.byId(q("unknown").setup.unknown);
  for (const text of [en, es]) {
    const r = resolved("unknown", text), spanishName = ES[unk.name];
    const hidden = [unk.name, unk.formula, unk.observation, spanishName, es(unk.observation + " flame"), "calcium", "calcio"];
    const shown = [r.title, r.question].concat(Object.values(r.feedback)).join(" ").toLowerCase();
    for (const h of hidden) assert.ok(!shown.includes(h.toLowerCase()), (text === es ? "es " : "") + h);
    assert.ok(r.explanation.includes(text === es ? "cloruro de calcio" : "calcium chloride"));
  }
  // The question 4 setup clicks the unknown too; its text does not say what it is.
  for (const text of [en, es]) {
    const r = resolved("tray", text);
    assert.doesNotMatch([r.question, r.explanation].concat(Object.values(r.feedback)).join(" "), /calci/i);
  }
});

test("Spanish has every Lab check string, with the same {slots}, the lab's own words and no usted", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s], /\d,\d|[–—]/, s);
  }
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish bottle text, readouts and names.
  assert.ok(es(q("lithium").question).includes(ES.Lithium + " LiCl"));
  assert.ok(es(q("green").question).includes(ES.Copper + " CuCl₂") && es(q("green").question).includes(ES.Barium + " BaCl₂"));
  assert.ok(es(q("tray").question).includes(ES["Unknown sample"]));
  assert.ok(es(q("lithium").feedback.na).includes(ES["LITHIUM CHLORIDE · {formula}"].replace(" · {formula}", "")));
  assert.equal(es(q("tray").title), "El contador de la charola");
});

test("the FLLC entry is id 33 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("FLLC");
  assert.equal(spec.id, 33); assert.equal(spec.slug, "flame-test-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Virtual Flame Test Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("flame-test-lab").prefix, "FLLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "an extended id: two characters longer");
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "FLLC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^FLLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "FLLC"); assert.equal(d.activity.name, "Virtual Flame Test Lab");
      assert.equal(d.activity.id, 33);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try, Show me once, November 13, 2026.
  assert.equal(codes.encode({activity: "FLLC", version: "1.2.0", day: 316, items: 5, totals: {lithium: 1, green: 1, group1: 1, tray: 1, unknown: 1},
    results: {lithium: 1, green: 1, group1: 0, tray: 1, unknown: 1}, show: 1, hints: 0}), "FLLC-0378-SG02-2F0H-010S-R");
});

test("FLLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "FLLC").map(a => a.prefix).concat(reserved.filter(p => p !== "FLLC")));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p.indexOf("FLLC") !== 0 && "FLLC".indexOf(p) !== 0, p);
  // Codes made before FLLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CALC-0378-SG02-2F11-MQG", 20], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, readout formats and a setup that fixes the unknown", () => {
  assert.equal((lab.match(/addEventListener\('zsa-ft:request-lab'/g) || []).length, 1);
  assert.match(lab, /root\.addEventListener\('zsa-ft:request-lab',e=>e\.detail\.receive\(\{\n model,\n setup\(s\)\{reset\(\);unknown=model\.byId\(s\.unknown\);\},/);
  // The formats print exactly what test() prints in #observation and #progress, and the bottle text.
  assert.match(lab, /flame:id=>t\(model\.byId\(id\)\.observation\+' flame'\)/);
  assert.match(lab, /\$\('observation'\)\.textContent=t\(s\.observation\+' flame'\)/);
  assert.match(lab, /progress:n=>t\('\{count\} \/ 8 tested',\{count:n\}\)/);
  assert.match(lab, /\$\('progress'\)\.textContent=t\('\{count\} \/ 8 tested',\{count:\[\.\.\.observed\.keys\(\)\]\.filter\(k=>k!=='unknown'\)\.length\}\)/);
  assert.match(lab, /sample:id=>\{const x=model\.byId\(id\);return t\(x\.name\)\+' '\+x\.formula;\}/);
  assert.match(lab, /name\.textContent=t\(s\.name\)/);
  // New investigation still picks a random unknown; only the Lab check setup fixes it.
  assert.match(lab, /function reset\(\)\{unknown=salts\[Math\.floor\(Math\.random\(\)\*salts\.length\)\];/);
  assert.match(lab, /\$\('new'\)\.onclick=reset;/);
  // model.js is the only copy of the salts.
  assert.match(lab, /const salts=model\.salts;/);
  assert.doesNotMatch(lab, /Crimson red|#fa315a|LiCl/);
  assert.ok(lab.indexOf("zsa-ft:request-lab") < lab.lastIndexOf("reset();"));
  assert.match(adapter, /activity: "FLLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /Crimson|Barium|Cesium|Calcium|CaCl|"ca"|\/ 8|innerHTML|Math\.random/, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("model.js") && at("model.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js")
    && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.0">/);
  assert.equal((html.match(/id="zsa-ft-check"/g) || []).length, 1);
  assert.match(html, /<\/section><\/aside><\/div><div class="labcheck-mount" id="zsa-ft-check"><\/div>\n<!-- zsa-about -->/);
  // No other id or event in the lab starts zsa-ft.
  assert.deepEqual([...html.matchAll(/id="(zsa-ft[^"]*)"/g)].map(x => x[1]), ["zsa-ft-check"]);
  const readme = read("flame-test-lab/README.md");
  assert.match(readme, /Only the Lab check issues a completion code/);
  assert.doesNotMatch(readme, /^Open investigations do not issue completion codes\.$/m);
});
