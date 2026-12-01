// The Solutions Lab check (solutions-lab/labcheck.js): every number, resolved from the lab's model (chem.js) and checked
// against molarity, dilution and solubility worked here; the question data in English and Mexican Spanish; the SOLC
// registry entry (id 37, an extended id) and every first-try pattern through the teacher checker; and the lab's
// zsa-sl:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../solutions-lab/chem.js");
const data = require("../../solutions-lab/data.js");
const lc = require("../../solutions-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("solutions-lab/lab.js"), html = read("solutions-lab/index.html"), adapter = read("solutions-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js): f() is toFixed (two decimals by default) and the significant-figure readouts use M.sig.
const FORMAT = {fixed: (v, d) => v.toFixed(d === undefined ? 2 : d), sig: (v, d) => M.sig(v, d)};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("SOLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("molarity"), {right: "0.268 M", moles: "0.0671 M", perMl: "0.000268 M", grams: "20.0 M"});
  assert.deepEqual(labels("water"), {right: "0.9804 M", target: "1.000 M", volume: "1.0200 M", grams: "58.44 M"});
  assert.deepEqual(labels("dilute"), {right: "0.400 M", moles: "0.100 M", water: "0.444 M", flipped: "40.0 M"});
  assert.deepEqual(labels("cooling"), {right: "12.0 g", difference: "36.0 g", dissolved: "88.0 g", none: "0.0 g"});
  assert.deepEqual(labels("gas"), {right: "16.0 g", none: "0.0 g", dissolved: "34.0 g", added: "50.0 g"});
  assert.equal(resolved("molarity").explanation, "n = 5.00 g ÷ 74.55 g/mol = 0.0671 mol of KCl. M = 0.0671 mol ÷ 0.2500 L = 0.268 M. The line on the flask marks 250.0 mL of solution, solute included.");
  assert.equal(resolved("molarity").question.indexOf("Set mass (5.00 g is filled in)") > 0, true);
  assert.equal(resolved("water").explanation, "58.44 g of NaCl is 1.000 mol. 1.00 L of water plus the salt gave 1.0200 L of solution, so M = 1.000 mol ÷ 1.0200 L = 0.9804 M, not 1.000 M. Molarity uses liters of solution, so dissolve the solute in some water, then fill to the line.");
  assert.equal(resolved("dilute").question, "The stock solution is 4.00 M NaCl, V₁ is the 25.00 mL pipet and V₂ is the 250.0 mL flask. Press Measure and transfer V₁, fill to the line with Big squirt, then press Stopper and invert to mix. What does Molarity (M) show?");
  assert.equal(resolved("dilute").feedback.water, "That uses the water added, 225.0 mL, as V₂. V₂ is the total final volume, 250.0 mL.");
  assert.equal(resolved("dilute").explanation, "M₁V₁ = M₂V₂, so M₂ = 4.00 M × 25.00 mL ÷ 250.0 mL = 0.400 M. The 0.100 mol of NaCl from the pipet is the same before and after. Only the volume grows, 10 times, so the solution is 10 times weaker.");
  assert.equal(resolved("cooling").question, "NaNO₃ is chosen and the water is at 60 °C. Press Add 10 g until Mass added (g) reads 100.0. Then set the Temperature (°C) slider to 20 °C. What does Crystals formed (g) show?");
  assert.equal(resolved("cooling").explanation, "At 60 °C the solubility of NaNO₃ is 124.0 g per 100 g of water, so all 100.0 g dissolve. At 20 °C it is only 88.0 g, so 88.0 g stay dissolved and 12.0 g crystallize. With solid on the bottom, the solution is saturated.");
  assert.equal(resolved("gas").explanation, "At 20 °C the solubility of NH₃ is 56.0 g per 100 g of water, so all 50.0 g dissolve. At 40 °C it is only 34.0 g, so 34.0 g stay dissolved and 16.0 g of gas escape. Faster moving gas particles escape warm water more easily.");
});

// Worked here, not with the model: molar masses from the class atomic masses, M = n / V, M₁V₁ = M₂V₂, and the lesson
// solubility table values (g per 100 g H₂O) at 20, 40 and 60 °C.
test("the right answers agree with molarity, dilution and solubility worked here", () => {
  const KCl = 39.10 + 35.45, NaCl = 22.99 + 35.45;
  assert.equal(labels("molarity").right, (5.00 / KCl / 0.2500).toPrecision(3) + " M");
  // The water demonstration's illustrative 20 mL/mol: 1.000 mol of NaCl in 1.00 L of water makes 1.0200 L.
  assert.equal(labels("water").right, (58.44 / NaCl / (1 + 58.44 / NaCl * 0.020)).toPrecision(4) + " M");
  assert.equal(labels("dilute").right, (4.00 * 25.00 / 250.0).toPrecision(3) + " M");
  const NaNO3 = {20: 88, 60: 124}, NH3 = {20: 56, 40: 34};
  assert.equal(labels("cooling").right, (100 - NaNO3[20]).toFixed(1) + " g");
  assert.equal(labels("gas").right, (50 - NH3[40]).toFixed(1) + " g");
  assert.ok(100 < NaNO3[60] && 50 < NH3[20], "everything dissolves before the temperature changes");
  // The setups are what the slots say, and every one is a control value the page offers.
  assert.deepEqual(q("molarity").setup, {mode: "make", solute: "kcl", flask: 250, mass: "5.00"});
  assert.deepEqual(q("water").setup, {mode: "make", solute: "nacl", flask: 1000, mass: "58.44", water: true});
  assert.deepEqual(q("dilute").setup, {mode: "dilute", stock: "nacl-4", pipet: "25", flask: 250});
  assert.deepEqual([q("cooling").setup, q("cooling").steps], [{mode: "solubility", solute: "nano3", temp: 60}, {add: 100, temp: 20}]);
  assert.deepEqual([q("gas").setup, q("gas").steps], [{mode: "solubility", solute: "nh3", temp: 20}, {add: 50, temp: 40}]);
  for (const x of check.questions) {
    const s = x.setup;
    if (s.mode === "make") { assert.ok(Object.hasOwn(M.SOLUTES, s.solute)); assert.ok(Object.hasOwn(M.FLASKS, s.flask)); assert.match(s.mass, /^\d+\.\d\d$/); }
    if (s.mode === "dilute") { assert.match(html, new RegExp('<option value="' + s.stock + '">')); assert.match(html, new RegExp('<option value="' + s.pipet + '"')); assert.ok([50, 100, 250, 500].includes(s.flask)); }
    if (s.mode === "solubility") { assert.ok(Object.hasOwn(M.CURVES, s.solute)); assert.equal(x.steps.add % 10, 0, "Add 10 g presses"); assert.ok(Number.isInteger(x.steps.temp)); }
  }
});

// The lab's own answers: no setup is a Challenge, and no Lab check text names a Challenge solute's solubility.
test("the Lab check avoids the lab's Challenge answers", () => {
  const fixed = M.challenges(), solutes = new Set(fixed.filter(c => c.id).map(c => c.kind + ":" + c.id));
  assert.ok(!solutes.has("make:kcl"));
  assert.ok(!fixed.some(c => c.kind === "dilute" && c.stock === 4));
  for (const c of fixed) if (c.kind === "classify") for (const p of c.points) assert.ok(!["nano3", "nh3"].includes(p[0]));
  assert.ok(fixed.every(c => !["nano3", "nh3"].includes(c.id)));
  for (const text of [en, es]) for (const x of check.questions) {
    const r = lc.resolve(x, M, FORMAT, text), all = [r.question, r.explanation].concat(Object.values(r.feedback)).join(" ");
    assert.doesNotMatch(all, /KNO₃|NH₄Cl|\b54\b|\b46\b/, x.id);
  }
});

test("SOLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["molarity", "water", "dilute", "cooling", "gas"]);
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
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
    }
  }
  // The four numbers differ too, so no wrong choice is the right answer printed another way.
  for (const x of check.questions) {
    const nums = resolved(x.id).choices.map(c => Number(c[1].replace(/ (M|g)$/, "")));
    assert.equal(new Set(nums).size, 4, x.id + " numbers");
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
  // The shared Lab check labels, word for word as in the other lab checks. "Start over" is also the lab's own button
  // ("Volver a empezar"), so the Lab check's button reads its own "Lab check: Start over" key.
  const calorimetry = require("../../calorimetry-lab/data.js");
  const shared = lc.localLabels(check.labels, es);
  for (const key of Object.keys(check.labels)) assert.equal(shared[key], calorimetry.copy.es[calorimetry.check.labels[key]], key);
  assert.equal(shared.restart, "Empezar de nuevo");
  assert.equal(ES["Start over"], "Volver a empezar", "the lab's own Start over buttons are unchanged");
  assert.equal(lc.localLabels(check.labels, en).restart, "Start over");
  // The questions use the lab's own Spanish button, readout and checkbox names.
  const said = check.questions.map(x => es(x.question) + " " + Object.values(x.feedback).map(es).join(" ")).join(" ");
  for (const english of ["Place weigh boat and tare", "Set mass", "Transfer solute to flask", "Add water partway and swirl", "Big squirt", "Single drop",
    "Stopper and invert to mix", "Molarity (M)", "Measure 1.00 L of water instead", "Measure and transfer V₁", "Add 10 g", "Mass added (g)",
    "Temperature (°C)", "Crystals formed (g)", "Gas escaped (g)", "Cool gently (no crystals)", "Volume (L)", "NH₃ (gas)"]) assert.ok(said.includes(ES[english]), english);
  assert.ok(said.includes("Moles antes"));
  assert.equal(es(q("molarity").title), "Molaridad de una solución");
});

test("the SOLC entry is id 37 (extended) and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("SOLC");
  assert.equal(spec.id, 37); assert.equal(spec.slug, "solutions-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Solutions Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("solutions-lab").prefix, "SOLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.1.1");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "SOLC", version, day: 334, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^SOLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "SOLC"); assert.equal(d.activity.id, 37); assert.equal(d.activity.name, "Solutions Lab");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.1"); assert.equal(d.date, "2026-12-01");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("SOLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "SOLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("SOLC") !== 0 && "SOLC".indexOf(p) !== 0, p);
  assert.equal(codes.ACTIVITIES.filter(a => a.id === 37).length, 1);
  // Codes made before SOLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CALC-0378-SG02-2F11-MQG", 20], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check a setup that only sets the controls, and the formats its readouts use", () => {
  assert.equal((lab.match(/addEventListener\("zsa-sl:request-lab"/g) || []).length, 1);
  assert.match(lab, /format:\{fixed:function\(v,d\)\{return f\(v,d\);\},sig:function\(v,d\)\{return M\.sig\(v,d\);\}\}/);
  // The readouts print with the same formats: the molarity is M.make()'s displayed value (M.sig), the curve readouts f(x,1).
  assert.match(lab, /\["Molarity \(M\)",made\.displayed\]/);
  assert.match(lab, /\["Crystals formed \(g\)",f\(gas\?curve\.escaped:curve\.crystals,1\)\]|"Crystals formed \(g\)",f\(gas\?curve\.escaped:curve\.crystals,1\)/);
  const setup = lab.slice(lab.indexOf("setup:function(s){"), lab.indexOf("format:{fixed:"));
  assert.match(setup, /resetMake\(\);/); assert.match(setup, /selectStock\(\);/); assert.match(setup, /resetCurve\(\);/); assert.match(setup, /showMode\(s\.mode,false\)/);
  assert.match(setup, /\$\("gentle"\)\.checked=false/);
  assert.doesNotMatch(setup, /click|tare|transfer|dissolve|squirt|drop|"mix"|changeCurve|add-ten|made=|diluted=/, "setup does not run the lab or answer anything");
  // The hook is registered before the lab's first render, and the adapter asks the model for nothing but chem.js.
  assert.ok(lab.indexOf("zsa-sl:request-lab") < lab.lastIndexOf("selectStock();renderMake();renderChallenges();"));
  assert.match(adapter, /activity: "SOLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.match(adapter, /"zsa-sl:request-model"/);
  assert.doesNotMatch(adapter, /0\.268|0\.9804|0\.400|12\.0|16\.0|74\.55|innerHTML|Math\.random/, "no answer written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.1\.1" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["chem.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("chem.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.1\.1">/);
  assert.equal((html.match(/id="zsa-sol-check"/g) || []).length, 1);
  assert.match(html, /<\/tbody><\/table><\/div><\/section>\n<div class="labcheck-mount" id="zsa-sol-check"><\/div>\n<p class="zsa-sr-only" id="lab-live"/);
  assert.doesNotMatch(html + lab, /id="zsa-sl-check"|"zsa-sl-check"\)/, "not the Snell's Law lab's mount");
  assert.match(read("solutions-lab/README.md"), /Only the Lab check issues a completion code\./);
  assert.doesNotMatch(read("solutions-lab/README.md"), /There are no completion codes\./);
});
