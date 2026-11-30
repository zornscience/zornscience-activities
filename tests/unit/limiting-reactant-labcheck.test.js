// The Limiting Reactant Visualizer Lab check (limiting-reactant/labcheck.js): every choice, resolved from the lab's model
// and checked against a mole calculation worked here; the question data in English and Mexican Spanish; the LLC
// registry entry (id 36, an extended id) and every first-try pattern through the teacher checker; and the lab's
// zsa-lrc:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../limiting-reactant/model.js");
const data = require("../../limiting-reactant/data.js");
const lc = require("../../limiting-reactant/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("limiting-reactant/lab.js"), html = read("limiting-reactant/index.html"), adapter = read("limiting-reactant/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own text formats (the zsa-lrc:request-lab event in lab.js).
const FORMAT = {name: M.name, mol: M.mol};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("LLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("limiting"), {right: "CO", fewer: "O₂", product: "CO₂", both: "Both CO and O₂"});
  assert.deepEqual(labels("excess"), {right: "6 mol", excess: "16 mol", o2: "8 mol", sum: "14 mol"});
  assert.deepEqual(labels("left"), {right: "Left over: 1 mol N₂", none: "Left over: 0 mol N₂", used: "Left over: 3 mol N₂", subtract: "Left over: 5 mol N₂"});
  assert.deepEqual(labels("exact"), {right: "No reactant is left over", h2: "Left over: 4 mol H₂", n2: "Left over: 2 mol N₂", product: "Left over: 4 mol NH₃"});
  assert.deepEqual(labels("ratio"), {right: "6 mol", ratio: "3 mol", excess: "10 mol", sum: "8 mol"});
  assert.equal(resolved("limiting").explanation, "To use all 5 mol CO you need 2.5 mol O₂, and there are 3 mol. CO runs out first, so CO is the limiting reactant and 0.5 mol O₂ is left over. Having fewer moles is not the test; the coefficients are.");
  assert.equal(resolved("excess").explanation, "H₂ is the limiting reactant: 6 mol H₂ makes 6 mol H₂O and uses only 3 mol O₂. The extra O₂ is stranded (5 mol left over), so adding more of the excess reactant does not make more product.");
  assert.equal(resolved("left").explanation, "H₂ is the limiting reactant. 9 mol H₂ uses 3 mol N₂ (3 mol H₂ for each N₂), so 4 mol - 3 mol = 1 mol N₂ is left over. 6 mol NH₃ is made.");
  assert.equal(resolved("exact").explanation, "2 mol N₂ needs 3 × 2 = 6 mol H₂, exactly what is there. Both run out together, both get the limiting tag, and the After row shows 0 and 0. The only thing left in the box is the product, 4 mol NH₃.");
  assert.equal(resolved("ratio").explanation, "H₂ is the limiting reactant, 3 mol. The equation makes 2 mol HCl for each 1 mol H₂, so 3 × 2 = 6 mol HCl. The 2 mol Cl₂ left over does not make more.");
  // The status lines the live lab printed for these setups (the brief's verified readouts).
  const status = id => { const s = q(id).setup; return "Stopped. " + M.resultText(M.plan(M.reaction(s.rxn), s.a, s.b)); };
  assert.equal(status("limiting"), "Stopped. 5 mol CO₂ made. CO is the limiting reactant; 0.5 mol O₂ is in excess.");
  assert.equal(status("excess"), "Stopped. 6 mol H₂O made. H₂ is the limiting reactant; 5 mol O₂ is in excess.");
  assert.equal(status("left"), "Stopped. 6 mol NH₃ made. H₂ is the limiting reactant; 1 mol N₂ is in excess.");
  assert.equal(status("exact"), "Stopped. 4 mol NH₃ made. Neither reactant is in excess.");
  assert.equal(status("ratio"), "Stopped. 6 mol HCl made. H₂ is the limiting reactant; 2 mol Cl₂ is in excess.");
});

// The moles worked here from the coefficients, not with the model: moles of reaction = the smaller of a/c1 and b/c2.
test("the right answers agree with a mole calculation worked here", () => {
  const EQ = {water: [2, 1, 2], ammonia: [1, 3, 2], hcl: [1, 1, 2], co2: [2, 1, 2]};
  const work = s => {
    const [c1, c2, cp] = EQ[s.rxn], x = Math.min(s.a / c1, s.b / c2);
    return {x, made: x * cp, left: [s.a - x * c1, s.b - x * c2], limiting: s.a / c1 < s.b / c2 ? 0 : s.a / c1 > s.b / c2 ? 1 : "both"};
  };
  for (const r of M.REACTIONS) assert.deepEqual([r.reactants[0][1], r.reactants[1][1], r.product[1]], EQ[r.id], r.id);
  const w = id => work(q(id).setup);
  assert.equal(w("limiting").limiting, 0); assert.equal(M.name(M.reaction("co2").reactants[0][0]), labels("limiting").right);
  assert.ok(q("limiting").setup.b < q("limiting").setup.a, "the excess reactant has fewer moles");
  assert.equal(M.mol(w("excess").made), labels("excess").right);
  assert.equal(w("excess").limiting, 0); assert.equal(q("excess").setup.a, M.DEFAULTS.a); assert.ok(q("excess").setup.b > M.DEFAULTS.b, "O₂ raised from the default box");
  assert.equal(M.mol(w("excess").made), M.mol(work({rxn: "water", a: M.DEFAULTS.a, b: M.DEFAULTS.b}).made), "the default box makes the same H₂O");
  assert.equal("Left over: " + M.mol(w("left").left[0]) + " N₂", labels("left").right);
  assert.equal(w("left").limiting, 1);
  assert.equal(w("exact").limiting, "both"); assert.deepEqual(w("exact").left, [0, 0]);
  assert.equal(M.mol(w("ratio").made), labels("ratio").right);
  // Every setup is a reaction in the lab and whole moles from 0 to 10.
  for (const x of check.questions) {
    assert.ok(M.reaction(x.setup.rxn), x.id);
    for (const k of ["a", "b"]) assert.ok(Number.isInteger(x.setup[k]) && x.setup[k] >= M.MOLES.min && x.setup[k] <= M.MOLES.max, x.id + " " + k);
    assert.deepEqual(Object.keys(x.setup).sort(), ["a", "b", "rxn"]);
  }
});

test("LLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["limiting", "excess", "left", "exact", "ratio"]);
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
      assert.doesNotMatch(all, /[\u2013\u2014]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
      // Every question asks the student to predict first in Before you react, then press React all.
      assert.ok(r.question.includes(text === es ? "Antes de reaccionar" : "Before you react"), name);
      assert.ok(r.question.includes(text === es ? "Reaccionar todo" : "React all"), name);
    }
  }
  // The numbers in the mol questions differ too, so no wrong choice is the right answer printed another way;
  // question 2's right choice differs from all three wrong ones.
  for (const id of ["excess", "left", "ratio"]) {
    const nums = resolved(id).choices.map(c => Number(c[1].match(/(\d+(\.\d+)?) mol/)[1]));
    assert.equal(new Set(nums).size, 4, id + " numbers");
  }
  const two = labels("excess");
  for (const k of ["excess", "o2", "sum"]) assert.notEqual(two[k], two.right, k);
});

test("Spanish has every Lab check string, with the same {slots}, the lab's own words and no usted", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s], /\d,\d|[\u2013\u2014]/, s);
  }
  // The shared Lab check labels, word for word as in the other lab checks.
  const isotope = require("../../isotope-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], isotope.copy.es[s], s);
  // The questions use the lab's own Spanish names for the prediction card, the button, the rows, the tag and the status.
  const all = check.questions.map(x => [x.question, ...Object.values(x.feedback), x.explanation, ...x.choices.map(c => c[1])].map(es).join(" ")).join(" ");
  for (const english of ["Before you react", "React all", "After", "Change", "limiting"]) assert.ok(all.includes(ES[english]), english);
  assert.ok(all.includes(ES["Stopped."].replace(/\.$/, "")));
  assert.ok(es(q("left").choices[0][1]).startsWith(ES["Left over: {n} {f}"].replace(" {n} {f}", "")));
  assert.equal(es(q("limiting").title), "El reactivo limitante");
});

test("the LLC entry is id 36 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("LLC");
  assert.equal(spec.id, 36); assert.equal(spec.slug, "limiting-reactant"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Limiting Reactant Visualizer"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("limiting-reactant").prefix, "LLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  // An extended id: two characters longer than a five-question lab check under id 32.
  assert.equal(codes.payloadLength(spec), 15);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "LLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^LLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "LLC"); assert.equal(d.activity.id, 36);
      assert.equal(d.activity.name, "Limiting Reactant Visualizer");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example in the README.
  const example = codes.decode("LLC-01SP-SG02-2K8H-040K-K", 8191);
  assert.equal(example.status, "valid"); assert.equal(example.date, "2026-11-30"); assert.equal(example.show, 1);
  assert.deepEqual(example.stats.map(st => st.correct), [1, 1, 1, 1, 0]);
  assert.match(read("limiting-reactant/README.md"), /`LLC-01SP-SG02-2K8H-040K-K`/);
});

test("LLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "LLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("LLC") !== 0 && "LLC".indexOf(p) !== 0, p);
  assert.equal(codes.ACTIVITIES.filter(a => a.id === 36).length, 1);
  // Codes made before LLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, formats and a setup that starts over without reacting", () => {
  assert.equal((lab.match(/addEventListener\("zsa-lrc:request-lab"/g) || []).length, 1);
  assert.match(lab, /root\.addEventListener\("zsa-lrc:request-lab", function \(e\) \{\n    e\.detail\.receive\(\{\n      model: M,/);
  assert.match(lab, /format: \{name: function \(f\) \{ return M\.name\(f\); \}, mol: function \(v\) \{ return M\.mol\(v\); \}\}/);
  // The status line and the table print with the same formats.
  assert.match(read("limiting-reactant/model.js"), /var made = mol\(p\.extent \* p\.cp\);/);
  assert.match(lab, /\["After", tb\.after, M\.num\]/);
  const setup = lab.slice(lab.indexOf("      setup: function (s) {"), lab.indexOf("      format: {"));
  assert.match(setup, /clearPrediction\(\);\n        settings = \{rxn: s\.rxn, a: s\.a, b: s\.b\};\n        showSetup\(\);\n        reset\(\);\n        nudge\(\);/);
  assert.doesNotMatch(setup, /startGroup|finish|playing\s*=|\.click|focus|announce|\$\("play"\)/, "setup does not react or answer anything");
  // The hook is registered before the lab's first set up, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-lrc:request-lab") < lab.lastIndexOf("showSetup();\n  reset();\n  resize();"));
  assert.match(adapter, /activity: "LLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.match(adapter, /root\.querySelector\("#zsa-lrc-check"\)/);
  assert.doesNotMatch(adapter, /"(CO|O₂|CO₂|H₂|N₂|NH₃|HCl|Cl₂)"|\b(16|14|10) mol|innerHTML|Math\.random|zsa-lr:request-model|zsa-lr-check/, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("model.js") && at("model.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.0">/);
  assert.doesNotMatch(html, /\?v=1\.1\.3/);
  assert.equal((html.match(/id="zsa-lrc-check"/g) || []).length, 1);
  assert.match(html, /<p class="zsa-lr-small" id="zsa-lr-reflection-note">[^<]*<\/p>\n<\/div>\n<\/section>\n<div class="zsa-lr-labcheck" id="zsa-lrc-check"><\/div>\n<\/div>\n<\/div>\n<p class="zsa-sr-only" id="zsa-lr-live"/);
  // The lab's own Check my answers button keeps its id, its text and its handler.
  assert.equal((html.match(/id="zsa-lr-check"/g) || []).length, 1);
  assert.match(html, /<button class="zsa-btn zsa-btn--primary" id="zsa-lr-check" type="button">Check my answers<\/button>/);
  assert.equal((lab.match(/\$\("check"\)\.addEventListener\("click"/g) || []).length, 1);
  assert.equal(M.QUESTIONS.length, 4);
  assert.match(read("limiting-reactant/README.md"), /Only the Lab check issues a completion code\./);
  assert.doesNotMatch(read("limiting-reactant/README.md"), /\*\*No completion code\*\*/);
});
