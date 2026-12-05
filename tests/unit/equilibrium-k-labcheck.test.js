// The Equilibrium Constant Lab check (equilibrium-k-lab/labcheck.js): every number, resolved from the lab's model and
// checked against mass action worked here; the question data in English and Mexican Spanish; the EKLC registry entry
// (id 30) and every first-try pattern through the teacher checker; and the lab's zsa-ek:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../equilibrium-k-lab/chem.js");
const data = require("../../equilibrium-k-lab/data.js");
const lc = require("../../equilibrium-k-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("equilibrium-k-lab/lab.js"), html = read("equilibrium-k-lab/index.html"), adapter = read("equilibrium-k-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's readout and Data table format: sf(v,3), which is M.format(v,3).
const f = v => M.format(v, 3);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, f, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("EKLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("quotient"), {right: "0.0125", noSquare: "0.250", flipped: "80.0", coefficient: "0.500"});
  assert.deepEqual(labels("stress"), {right: "0.0156", unchanged: "0.00444", reactant: "0.00286", both: "0.0544"});
  assert.deepEqual(labels("equilibrium"), {right: "0.311 M", half: "0.156 M", h2: "0.0444 M", initial: "0.200 M"});
  assert.deepEqual(labels("heat"), {right: "0.0274", same: "0.00460", cool: "5.57 × 10⁻⁴", q: "0.0125"});
  assert.deepEqual(labels("small"), {right: "0.00990 M", k: "0.0100 M", a: "0.990 M", zero: "0 M"});
  assert.equal(resolved("quotient").explanation, "Q = [NO₂]² / [N₂O₄] = (0.0500)² / (0.200) = 0.0125. Q is greater than K = 0.00460, so the mixture would shift left.");
  assert.equal(resolved("stress").explanation, "Adding a product raises the top of Q. Q = (0.0200)(0.0700) / (0.0900) = 0.0156, which is greater than K = 0.00444. So the mixture shifts left.");
  assert.equal(resolved("equilibrium").explanation, "x = 0.156 M. [H₂] = [I₂] = 0.200 - 0.156 = 0.0444 M and [HI] = 2(0.156) = 0.311 M. Check: the last row has Q = [HI]² / [H₂][I₂] = 49.0 = K.");
  assert.equal(resolved("heat").explanation, "N₂O₄ breaking into NO₂ takes in heat, so heating favors the products and K rises to 0.0274. Q is still 0.0125, so Q is now less than K and the mixture shifts right.");
  assert.equal(resolved("small").explanation, "[B] / [A] = 0.00990 / 0.990 = 0.0100 = K. Almost all of the mixture stays A, but [B] is 0.00990 M, not zero. A small K means few products, not no reaction.");
});

// Mass action worked here, not with the model: Q is products over reactants with the coefficients as exponents, the HI
// extent solves (2x)² / (0.200 - x)² = 49 by its square root, A ⇌ B splits 1.00 M in the ratio K, and van 't Hoff
// gives K at 323.15 K from ΔH = +57.2 kJ/mol.
test("the right answers agree with mass action worked here", () => {
  assert.equal(labels("quotient").right, f(0.05 * 0.05 / 0.2));
  assert.equal(labels("stress").right, f(0.02 * 0.07 / 0.09));
  const x = 0.2 * 7 / (2 + 7);
  assert.equal(labels("equilibrium").right, f(2 * x) + " M");
  assert.equal(labels("equilibrium").h2, f(0.2 - x) + " M");
  assert.equal(labels("heat").right, f(0.0046 * Math.exp(-57200 / 8.314462618 * (1 / 323.15 - 1 / 298.15))));
  assert.equal(labels("small").right, f(0.01 / 1.01) + " M");
  // The setups are what the brief says, inside the lab's own reactions, and in the Chemistry wording.
  assert.deepEqual(check.questions.map(x => x.setup), [
    {course: "chem", mode: "qk", rxn: "n2o4"}, {course: "chem", mode: "qk", rxn: "pcl5"}, {course: "chem", mode: "explore", rxn: "hi"},
    {course: "chem", mode: "qk", rxn: "n2o4"}, {course: "chem", mode: "explore", rxn: "ab", k: 0.01, view: "k"}]);
  assert.deepEqual(M.REACTIONS.n2o4.initial, [0.2, 0.05]); assert.deepEqual(M.REACTIONS.pcl5.initial, [0.09, 0.02, 0.02]);
  assert.deepEqual(M.REACTIONS.hi.initial, [0.2, 0.2, 0]); assert.deepEqual(M.REACTIONS.ab.initial, [1, 0]);
  assert.equal(M.REACTIONS.n2o4.dh, 57.2);
  // The PCl₅ mixture starts with Q and K the same on the readout (0.004444 and 0.00444), and the steps match the lab's
  // own buttons.
  assert.equal(f(M.quotient(M.REACTIONS.pcl5, M.REACTIONS.pcl5.initial)), f(M.REACTIONS.pcl5.k));
  assert.equal(q("stress").dose, 0.05); assert.equal(M.REACTIONS.pcl5.species[q("stress").species], "Cl₂");
  assert.match(lab, /button\(stresses,r\.kp\?'Add 0\.050 atm':'Add 0\.050 M',function\(\)\{stress\(function\(\)\{var i=Number\(\$\('stress-species'\)\.value\);c\[i\]\+=\.05;\}\);\}\);/);
  assert.equal(q("heat").from, 298.15); assert.equal(q("heat").heat, 25);
  assert.match(lab, /\['Heat \+25 K','Cool −25 K'\]\.forEach\(function\(label,i\)\{button\(stresses,label,function\(\)\{stress\(function\(\)\{var next=temp\+\(i===0\?25:-25\);/);
  assert.match(lab, /temp=298\.15/);
});

test("EKLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["quotient", "stress", "equilibrium", "heat", "small"]);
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
    }
  }
  // The four numbers differ too, so no wrong choice is the right answer printed another way.
  const number = s => Number(s.replace(" M", "").replace(" × 10⁻⁴", "e-4"));
  for (const x of check.questions) assert.equal(new Set(resolved(x.id).choices.map(c => number(c[1]))).size, 4, x.id + " numbers");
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
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish button, control and readout names.
  const said = check.questions.map(x => es(x.question)).join(" ") + " " + es(q("stress").feedback.reactant) + " " + es(q("small").feedback.zero);
  for (const english of ["Stress the mixture", "Species", "Add 0.050 M", "Run", "Data table", "Heat +25 K", "Equilibrium", "Small K still gives a nonzero amount of products."]) {
    const spanish = ES[english].replace(/\.$/, "");
    assert.ok(said.toLowerCase().includes(spanish.toLowerCase()), english + ": " + spanish);
  }
  assert.equal(es(q("quotient").title), "El cociente de reacción Q");
});

test("the EKLC entry is id 30 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("EKLC");
  assert.equal(spec.id, 30); assert.equal(spec.slug, "equilibrium-k-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Equilibrium Constant"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("equilibrium-k-lab").prefix, "EKLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.1");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "EKLC", version, day: 334, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^EKLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "EKLC"); assert.equal(d.activity.name, "Equilibrium Constant");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-12-01");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("EKLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "EKLC").map(a => a.prefix);
  assert.ok(others.includes("EQLC") && others.includes("CALC"));
  for (const p of others) assert.ok(p.indexOf("EKLC") !== 0 && "EKLC".indexOf(p) !== 0, p);
  // The Equilibrium Sandbox check is a different lab with its own id.
  assert.equal(codes.activity("EQLC").slug, "equilibrium-lab");
  assert.equal(codes.activity("EQLC").id, 26);
  // Codes made before EKLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check a setup that only sets the controls, and the readout format", () => {
  assert.equal((lab.match(/addEventListener\('zsa-ek:request-lab'/g) || []).length, 1);
  assert.match(lab, /format:\{n3:function\(v\)\{return sf\(v,3\);\}\}/);
  assert.match(lab, /function sf\(n,digits\)\{return t\(M\.format\(n,digits\|\|3\)\);\}/);
  // The readout, the Equilibrium line and the Data table all print with sf(v,3).
  assert.match(lab, /p\(readout,'Q = \{q\}; \{constant\} = \{k\}',\{q:sf\(q,3\),constant:constant\(\),k:sf\(k,3\)\}\)/);
  assert.match(lab, /p\(readout,'Equilibrium: A = \{a\} M; B = \{b\} M',\{a:sf\(equilibrium\[0\]\),b:sf\(equilibrium\[1\]\)\}\)/);
  assert.match(lab, /point\.values\.map\(function\(v\)\{return sf\(v,3\);\}\)/);
  const setup = lab.slice(lab.indexOf("setup:function(s){"), lab.indexOf("format:{n3:"));
  assert.match(setup, /rows=\[\];sync\(\);render\(\);/);
  assert.match(setup, /stop\(\);/);
  assert.doesNotMatch(setup, /run\(|click|focus|\+=|M\.temperature|M\.solve/, "setup does not run the lab or answer anything");
  // The hook is registered before the lab's first render, and the adapter asks the lab for nothing else.
  assert.ok(lab.indexOf("zsa-ek:request-lab") < lab.lastIndexOf("sync();render();"));
  assert.match(adapter, /activity: "EKLC"/);
  assert.match(adapter, /"zsa-ek:request-model"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /0\.0125|0\.0156|0\.311|0\.0274|0\.0099|57\.2|298\.15|innerHTML|Math\.random|window\./, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.1" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "chem.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("chem.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.doesNotMatch(html, /\?v=1\.1\.0/);
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.1">/);
  assert.equal((html.match(/id="zsa-ek-check"/g) || []).length, 1);
  assert.match(html, /aria-label="Experiment data" tabindex="0"><\/div><\/section>\n<div class="labcheck-mount" id="zsa-ek-check"><\/div>\n<p class="zsa-sr-only" id="live"/);
  // The ids the lab builds in JS are not reused by the mount.
  for (const id of ["check-row", "check-answer", "check-target", "check-x", "check-conversion", "run", "reset", "reveal", "readout", "graph", "reaction", "prediction", "view", "k-value"])
    assert.ok(lab.includes("'" + id + "'"), id);
  assert.match(read("equilibrium-k-lab/README.md"), /Only the Lab check issues a completion code\./);
});
