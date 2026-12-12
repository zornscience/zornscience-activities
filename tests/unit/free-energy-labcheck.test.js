// The Free Energy Lab check (free-energy-lab/labcheck.js): every number, resolved from the lab's model with the
// readouts' formats and checked against arithmetic worked here, in AP and Chemistry; the question data in English and
// Mexican Spanish; the FRLC registry entry (id 31) and every first-try pattern through the teacher checker; and the
// lab's zsa-fe:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../free-energy-lab/chem.js");
const data = require("../../free-energy-lab/data.js");
const lc = require("../../free-energy-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("free-energy-lab/lab.js"), html = read("free-energy-lab/index.html"), adapter = read("free-energy-lab/labcheck.js");
const check = data.check, ES = check.es, LAB_ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The readouts' own formats, the same expressions as lab.js (f, given, the Gibbs readout and the crossover line).
const f = (n, d) => M.format(n, d || 3).replace(/\.0+(?= |$)/, "").replace(/(\.\d*?[1-9])0+(?= |$)/, "$1");
const FORMAT = {f, given: n => f(n, M.sigDigits(n)), gibbs: (dh, ds, t) => M.gibbsDisplay(dh, ds, t),
  cross: c => c >= 1000 && c < 10000 ? f(c / 1000) + " × 10³" : f(c)};
const IDS = ["entropy", "gibbs", "cross", "catalyst", "k"];
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text, chem) => lc.resolve(q(id), {model: M, chem: Boolean(chem), format: FORMAT}, text || en);
const labels = (id, chem) => Object.fromEntries(resolved(id, en, chem).choices.map(c => [c[0], c[1]]));

test("FRLC values match the brief and the live lab readouts, in AP and Chemistry", () => {
  for (const chem of [false, true]) {
    assert.deepEqual(labels("entropy", chem), {right: "−242.8", flip: "242.8", noProd: "−312.7", noO2: "−37.8"});
    assert.deepEqual(labels("gibbs", chem), {right: "−4.8", noConv: "5.24 × 10⁴", celsius: "−52.8", flip: "−110"});
    assert.deepEqual(labels("cross", chem), {right: "1.11 × 10³ K", noConv: "1.11 K", inverted: "904 K", double: "1.11 × 10⁶ K"});
    assert.deepEqual(labels("catalyst", chem), {right: "54", same: "180", dg: "190.6", cut: "126"});
    assert.deepEqual(labels("k", chem), {right: "6.9", noConv: "1", flip: "0.14", celsius: "1.1 × 10¹⁰"});
  }
  assert.equal(resolved("entropy").question, "Use the S° table. In ΣnS°(products) enter 213.7 + 2 × 69.9 and press Check products. In ΣnS°(reactants) enter 186.3 + 2 × 205.0 and press Check reactants. What ΔS does the lab then show, in J/K?");
  assert.equal(resolved("entropy").explanation, "ΣnS°(products) = 353.5 and ΣnS°(reactants) = 596.3. ΔS = 353.5 − 596.3 = −242.8 J/K. It is negative because 3 mol of gas become 1 mol of gas, so the matter is less dispersed.");
  assert.equal(resolved("entropy").feedback.flip, "ΔS is products minus reactants. Check the sign. 3 mol of gas become 1 mol of gas and 2 mol of liquid, so the matter is less dispersed.");
  assert.equal(resolved("entropy").feedback.noProd, "Multiply each S° by its coefficient. There are 2 mol of H₂O(l), so use 2 × 69.9 in the products sum.");
  assert.equal(resolved("entropy").feedback.noO2, "Multiply each S° by its coefficient. There are 2 mol of O₂(g), so use 2 × 205.0 in the reactants sum.");
  assert.equal(resolved("gibbs").explanation, "ΔG = ΔH − TΔS = −57.2 − (298 K)(−0.1759 kJ/K) = −57.2 + 52.4 = −4.8 kJ. ΔG is negative, so the reaction is spontaneous at 298 K, but only just.");
  assert.equal(resolved("cross").explanation, "At the crossover ΔG = 0, so T = ΔH ÷ ΔS = 178 kJ ÷ 0.161 kJ/K = 1.11 × 10³ K. Above this temperature the entropy term wins, ΔG is negative and the reaction is spontaneous. Below it, ΔG is positive.");
  assert.equal(resolved("catalyst").explanation, "The catalyst lowers Ea from 180 to 54 kJ/mol, so the reaction is faster. ΔG stays −190.6 kJ. A catalyst does not change ΔG or the spontaneity.");
  assert.equal(resolved("k").explanation, "K = exp[−ΔG ÷ (RT)] = exp[−(−4800 J) ÷ (8.314 × 298)] = exp(1.9374) = 6.9. ΔG is negative, so K is greater than 1 and the products are favored.");
  assert.equal(resolved("k").feedback.celsius, "Use kelvin in RT. The Temperature (K) box shows 298 K.");
});

// The arithmetic worked here, not with the model's functions: coefficient-weighted sums from the S° table,
// ΔG = ΔH − TΔS with ΔS in kJ/K, T = ΔH ÷ (ΔS ÷ 1000), a catalyst that cuts Ea to 30 percent, and K = exp(−ΔG ÷ RT).
test("the right answers agree with the arithmetic worked here and with the model", () => {
  const S = M.entropyTable(false);
  const ds = (S["CO₂(g)"] + 2 * S["H₂O(l)"]) - (S["CH₄(g)"] + 2 * S["O₂(g)"]);
  assert.equal(labels("entropy").right, f(ds, 4));
  assert.equal(labels("entropy").right, f(M.entropy("ch4", false).ds, 4));
  assert.equal(labels("entropy", true).right, f(M.entropy("ch4", true).ds, 4));
  assert.equal(labels("gibbs").right, (-57.2 - 298 * (-175.9 / 1000)).toFixed(1).replace("-", "−"));
  assert.equal(labels("gibbs").right, M.gibbsDisplay(-57.2, -175.9, 298));
  assert.deepEqual(M.thermo("n2o4", false), M.thermo("n2o4", true));
  assert.equal(labels("cross").right, (178 / 0.161 / 1000).toFixed(2) + " × 10³ K");
  assert.equal(labels("cross").right, FORMAT.cross(M.crossover(178, 161)) + " K");
  assert.equal(labels("catalyst").right, String(180 * 0.3));
  assert.equal(labels("catalyst").right, FORMAT.given(M.control("hcl", true, false, false).ea));
  assert.equal(labels("k").right, Math.exp(4800 / (8.314 * 298)).toFixed(1));
  assert.equal(labels("k").right, f(M.toK(M.KCASES.n2o4.dg, 298).k, 2));
  // The setups name the lab's own select values and the brief's numbers.
  assert.deepEqual(check.questions.map(x => x.setup), [
    {mode: "ds", rxn: "ch4"}, {mode: "dg", rxn: "n2o4", t: 298}, {mode: "dg", rxn: "caco3", dh: "178", ds: "161", t: 298},
    {mode: "control", rxn: "hcl", catalyst: false}, {mode: "k", rxn: "n2o4", t: 298}]);
  assert.ok(Object.hasOwn(M.DS, "ch4") && Object.hasOwn(M.THERMO, "n2o4") && Object.hasOwn(M.THERMO, "caco3"));
  assert.ok(Object.hasOwn(M.CONTROL, "hcl") && Object.hasOwn(M.KCASES, "n2o4"));
});

test("FRLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), IDS);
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
      // No feedback gives the right answer away.
      const right = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(right), name + " feedback names the answer"));
    }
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
  // Nothing in the table that no question uses.
  assert.deepEqual(Object.keys(ES).filter(s => !strings.includes(s)), []);
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // This lab's own Check buttons say Verificar; the Lab check's says Comprobar, so its strings have their own table.
  assert.equal(LAB_ES.Check, "Verificar"); assert.equal(ES.Check, "Comprobar");
  // The questions use the lab's own Spanish button names, field labels and table title.
  const said = check.questions.map(x => es(x.question)).join(" ") + " " + es(q("catalyst").feedback.same) + " " + es(q("k").feedback.celsius);
  for (const english of ["Check products", "Check reactants", "Show solution", "Add a catalyst", "Your result", "ΣnS°(products)", "ΣnS°(reactants)", "Temperature (K)"])
    assert.ok(said.includes(LAB_ES[english]), english);
  assert.ok(said.includes("presiona " + LAB_ES.Check + " "), "the lab's Check");
  assert.ok(said.includes(LAB_ES["S° table"]));
  assert.ok(said.includes("Tu energía libre de Gibbs") && LAB_ES["Your Gibbs free energy (kJ)"].startsWith("Tu energía libre de Gibbs"));
  assert.ok(es(q("cross").question).includes(LAB_ES["Crossover temperature"].toLowerCase()));
});

test("the FRLC entry is id 31 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("FRLC");
  assert.equal(spec.id, 31); assert.equal(spec.slug, "free-energy-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Free Energy Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("free-energy-lab").prefix, "FRLC");
  assert.equal(codes.activity(31).prefix, "FRLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.2");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "FRLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^FRLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "FRLC"); assert.equal(d.activity.name, "Free Energy Lab");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example code in the README and the teacher notes.
  const d = codes.checkText("Student\tFRLC-03EV-SG00-2K8H-Z11", 8191)[0].result;
  assert.equal(d.status, "valid"); assert.equal(d.date, "2026-11-30"); assert.equal(d.show, 0);
  assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), {entropy: 1, gibbs: 0, cross: 1, catalyst: 1, k: 1});
  assert.match(read("free-energy-lab/README.md"), /FRLC-03EV-SG00-2K8H-Z11/);
});

test("FRLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "FRLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  // FLC (the Faraday lab check) and FLLC (the Flame Test lab check) are kept for their briefs.
  for (const p of others.concat(["FLC", "FLLC"])) assert.ok(p.indexOf("FRLC") !== 0 && "FRLC".indexOf(p) !== 0, p);
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, formats and a setup that only opens a mode and sets the controls", () => {
  assert.equal((lab.match(/addEventListener\("zsa-fe:request-lab"/g) || []).length, 1);
  assert.match(lab, /root\.addEventListener\("zsa-fe:request-lab", function \(e\) \{\n {4}e\.detail\.receive\(\{\n {6}model: M,\n {6}chem: chem,/);
  // The formats are the readouts' own: f, given, the Gibbs readout and the crossover line.
  assert.match(lab, /format: \{\n {8}f: f,\n {8}given: given,\n {8}gibbs: function \(dh, ds, temp\) \{\n {10}return M\.gibbsDisplay\(dh, ds, temp\);\n {8}\},\n {8}cross: crossText,/);
  assert.match(lab, /"T = ΔH ÷ \(ΔS ÷ 1000\) = \{t\} K"[\s\S]{0,120}\{ t: cross \? crossText\(cross\) : "" \}/);
  assert.match(lab, /value: M\.gibbsDisplay\(dh, ds, temp, places\)/);
  assert.match(lab, /p\(b, "\{g\} = \{value\} \{unit\}; Ea = \{ea\} kJ\/mol", \{\n {8}g: G,\n {8}value: given\(r\.dg\),\n {8}unit: gu,\n {8}ea: given\(v\.ea\),/);
  assert.match(lab, /exponent: f\(v\.exponent, 5\),\n {14}k: f\(v\.k, 2\),/);
  assert.match(lab, /value: f\(v\.ds, 4\),/);
  const setup = lab.slice(lab.indexOf("      setup: function (s) {"), lab.indexOf("      format: {"));
  assert.match(setup, /activate\(s\.mode\);/);
  assert.doesNotMatch(setup, /check-|show-|dg-answer|k-answer|sum-|gate|\.open/, "setup does not answer or reveal anything");
  // The hook is registered before the lab's first activate, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf('"zsa-fe:request-lab"') < lab.lastIndexOf("activate(mode);\n})();"));
  assert.match(adapter, /activity: "FRLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.match(adapter, /root\.querySelector\("#zsa-fe-check"\)/);
  assert.doesNotMatch(adapter, /242\.8|4\.8\b|1\.11|\b54\b|6\.9|innerHTML|Math\.random|zsa-fe:request-model/, "no answer written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount outside every panel and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.2" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "chem.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("chem.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.2">/);
  assert.equal((html.match(/id="zsa-fe-check"/g) || []).length, 1);
  assert.match(html, /aria-label="Experiment data" tabindex="0"><\/div><\/section>\n<div class="labcheck-mount" id="zsa-fe-check"><\/div>\n<p class="zsa-sr-only" id="live"/);
  // The panels are static and empty in the page (lab.js fills them), so the mount is not inside one.
  for (const m of ["entropy", "ds", "dg", "control", "k", "coupled"]) assert.match(html, new RegExp('<section role="tabpanel" id="panel-' + m + '" aria-labelledby="tab-' + m + '"( hidden)?></section>'));
  assert.doesNotMatch(html.replace('id="zsa-fe-check"', ""), /id="zsa-fe/);
  assert.doesNotMatch(lab + adapter, /class(Name)? ?= ?"zsa-fe-check|"zsa-fe-check"\)\.className/);
  for (const id of ["data-table", "live", "back", "copy-data", "download-data"]) assert.equal((html.match(new RegExp('id="' + id + '"', "g")) || []).length, 1, id);
  assert.match(read("free-energy-lab/README.md"), /since 1\.2\.0 the Lab check issues one/);
  assert.doesNotMatch(read("free-energy-lab/README.md"), /scoring and any completion code are unchanged/);
});
