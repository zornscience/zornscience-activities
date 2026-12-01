// The Electrochemistry Cell Builder Lab check (electrochemistry-lab/labcheck.js): every choice, resolved from the lab's
// model and checked against reduction potentials worked here; the question data in English and Mexican Spanish; the
// ELLC registry entry (id 25) and every first-try pattern through the teacher checker; and the lab's
// zsa-ec:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../electrochemistry-lab/model.js");
const data = require("../../electrochemistry-lab/data.js");
const lc = require("../../electrochemistry-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("electrochemistry-lab/lab.js"), html = read("electrochemistry-lab/index.html"), adapter = read("electrochemistry-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js): the voltmeter's signed volts with a U+2212 minus, the status line's size with no
// sign, and the sign in a beaker label.
const FORMAT = {volt: v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2), plain: v => Math.abs(v).toFixed(2),
  sign: (anode, mode) => mode === "galvanic" ? (anode ? "−" : "+") : (anode ? "+" : "−")};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = (id, text) => Object.fromEntries(resolved(id, text).choices.map(c => [c[0], c[1]]));

test("ELLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("voltage"), {right: "+1.56 V", flip: "−1.56 V", sum: "+0.04 V", double: "+2.36 V"});
  assert.deepEqual(labels("anode"), {right: "Cu, −", swap: "Ag, −", sign: "Cu, +", both: "Ag, +"});
  assert.deepEqual(labels("atoms"), {right: "3 Zn lost, 6 Ag deposited", equal: "3 Zn lost, 3 Ag deposited",
    swap: "6 Zn lost, 3 Ag deposited", electrons: "6 Zn lost, 6 Ag deposited"});
  assert.deepEqual(labels("reverse"), {right: "More than 0.46 V", ag: "More than 0.80 V", sum: "More than 1.14 V", cu: "More than 0.34 V"});
  assert.deepEqual(labels("bridge"), {right: "K⁺", anion: "NO₃⁻", zn: "Zn²⁺", e: "e⁻"});
  assert.equal(resolved("voltage").question, "What does the voltmeter read for the zinc / silver cell? (Zn: −0.76 V, Ag: +0.80 V)");
  assert.equal(resolved("voltage").explanation, "E°cell = E°cathode − E°anode = (+0.80) − (−0.76) = +1.56 V. Ag is the cathode and Zn is the anode.");
  assert.equal(resolved("anode").explanation, "Cu (+0.34 V) has a lower reduction potential than Ag (+0.80 V), so Cu is oxidized: Cu → Cu²⁺ + 2e⁻. It is the anode, and in a galvanic cell the anode is negative.");
  assert.equal(resolved("atoms").question, "Press Step once 3 times. How many Zn atoms are lost, and how many Ag atoms are deposited?");
  assert.equal(resolved("atoms").explanation, "Each step is Zn(s) + 2Ag⁺(aq) → Zn²⁺(aq) + 2Ag(s): 1 Zn atom is lost and 2 Ag atoms are deposited. So 3 steps give 3 Zn lost, 6 Ag deposited and 6 e⁻ transferred.");
  assert.equal(resolved("atoms").feedback.equal, "Each Zn gives 2 electrons, but each Ag⁺ takes only 1. Silver atoms form twice as fast as zinc atoms are lost.");
  assert.equal(resolved("reverse").question.slice(0, 31), "The lab will not run at 0.3 V. ");
  assert.equal(resolved("reverse").explanation, "E° for Cu and Ag is (+0.80) − (+0.34) = 0.46 V. Running it in reverse needs a supply above 0.46 V. The voltmeter shows −0.46 V in electrolytic mode.");
  assert.equal(resolved("bridge").explanation, "Zn is the anode and Cu is the cathode. K⁺ moves toward the cathode and NO₃⁻ toward the anode, which keeps each beaker neutral. Electrons stay in the wire.");
  assert.equal(resolved("bridge").feedback.zn, "Zn²⁺ ions stay in their own beaker. Only the ions of the salt in the bridge move through it.");
});

// Worked here from the table of standard reduction potentials, not with the model's cell().
test("the right answers agree with reduction potentials worked here", () => {
  const E = {Zn: -0.76, Cu: 0.34, Ag: 0.80}, n = {Zn: 2, Cu: 2, Ag: 1};
  for (const m of Object.keys(E)) { assert.equal(M.metals[m].e, E[m]); assert.equal(M.metals[m].n, n[m]); }
  const minus = v => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(2);
  assert.equal(labels("voltage").right, minus(E.Ag - E.Zn) + " V");
  // The lower reduction potential is oxidized; a galvanic anode is negative.
  assert.equal(labels("anode").right, (E.Cu < E.Ag ? "Cu" : "Ag") + ", −");
  // Zn gives 2 e⁻ and Ag⁺ takes 1: per step 1 Zn lost and 2 Ag deposited.
  assert.equal(labels("atoms").right, 3 + " Zn lost, " + 3 * n.Zn / n.Ag + " Ag deposited");
  assert.equal(labels("reverse").right, "More than " + (E.Ag - E.Cu).toFixed(2) + " V");
  assert.equal(labels("bridge").right, "K⁺");
  // The setups are the lab's own Example options and inside its Power supply limits.
  for (const x of check.questions) {
    assert.match(html, new RegExp('<option value="' + x.setup.example + '">'), x.id);
    if (x.setup.mode) assert.match(html, new RegExp('<option value="' + x.setup.mode + '">'), x.id);
  }
  const r = q("reverse").setup;
  assert.ok(Number(r.power) >= 0 && Number(r.power) <= 10);
  assert.match(html, /<input id="power" type="number" min="0" max="10" step="0\.1" value="2\.0">/);
  assert.ok(Number(r.power) <= Math.abs(M.cell("Cu", "Ag", "electrolytic").e), "the supply in question 4 is too small to run");
  assert.equal(M.assess({left: "Cu", right: "Ag", mode: "electrolytic", leftSolution: "Cu", rightSolution: "Ag", bridge: true, meter: true, power: Number(r.power)}).code, "power");
  assert.equal(q("atoms").steps, 3);
});

test("ELLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["voltage", "anode", "atoms", "reverse", "bridge"]);
  assert.deepEqual(check.questions.map(x => x.choices.map(c => c[0])),
    [["right", "flip", "sum", "double"], ["right", "swap", "sign", "both"], ["right", "equal", "swap", "electrons"], ["right", "ag", "sum", "cu"], ["right", "anion", "zn", "e"]]);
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
      assert.doesNotMatch(all, /undefined|NaN/, name);
    }
  }
  // The Spanish choices carry the same numbers as the English ones.
  for (const x of check.questions) {
    const nums = r => r.choices.map(c => (c[1].match(/[+−]?\d+(\.\d+)?/g) || []).join(" "));
    assert.deepEqual(nums(resolved(x.id, es)), nums(resolved(x.id)), x.id);
  }
  assert.deepEqual(labels("atoms", es).right, "3 átomos de Zn perdidos, 6 átomos de Ag depositados");
  assert.deepEqual(labels("reverse", es).right, "Más de 0.46 V");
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
  // The questions use the lab's own Spanish button, readout and line names.
  assert.ok(es(q("atoms").question).includes(ES["Step once"]));
  assert.ok(es(q("reverse").question).includes(ES["Run cell"]));
  assert.ok(es(q("bridge").question).startsWith("Lee la línea que empieza con " + ES["Electrons: {anode} → load → {cathode}. K⁺ moves toward the cathode; NO₃⁻ toward the anode. Electrons never cross the salt bridge."].split(":")[0]));
  assert.equal(es(q("voltage").title), "Voltaje de la celda");
});

test("the ELLC entry is id 25 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("ELLC");
  assert.equal(spec.id, 25); assert.equal(spec.slug, "electrochemistry-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Electrochemistry Cell Builder"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("electrochemistry-lab").prefix, "ELLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.5.1");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "ELLC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^ELLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "ELLC"); assert.equal(d.activity.name, "Electrochemistry Cell Builder");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.5"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("ELLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "ELLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("ELLC") !== 0 && "ELLC".indexOf(p) !== 0, p);
  assert.ok(!others.includes("ELC") || codes.activity("ELC").slug !== "electrochemistry-lab");
  // Codes made before ELLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, formats and a setup that only sets the controls", () => {
  assert.equal((lab.match(/addEventListener\('zsa-ec:request-lab'/g) || []).length, 1);
  assert.match(lab, /document\.querySelector\('\.zsa-ec'\)\.addEventListener\('zsa-ec:request-lab',e=>e\.detail\.receive\(\{\n model:M,/);
  assert.match(lab, /format:\{volt:fmt,plain:v=>Math\.abs\(v\)\.toFixed\(2\),sign:roleSign\}/);
  // The voltmeter, the status line and the beaker labels print with the same formats.
  assert.match(lab, /const fmt=v=>\(v>=0\?'\+':'−'\)\+Math\.abs\(v\)\.toFixed\(2\);/);
  assert.match(lab, /fmt\(c\.e\)\+' V'/);
  assert.match(lab, /\{v:Math\.abs\(c\.e\)\.toFixed\(2\)\}/);
  assert.match(lab, /\{sign:roleSign\(an,mode\)\}/);
  const setup = lab.slice(lab.indexOf(" setup(s){"), lab.indexOf(" format:{"));
  assert.match(setup, /\$\('example'\)\.value=s\.example;loadExample\(\);/);
  assert.match(setup, /clearSample\(\);render\(\);/);
  assert.doesNotMatch(setup, /advance|running=true|\.click|focus|\$\('step'\)|\$\('run'\)/, "setup does not run the cell or answer anything");
  // The hook is registered before the lab's first render, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-ec:request-lab") < lab.lastIndexOf("select('Zn');loadExample();"));
  assert.match(adapter, /activity: "ELLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /1\.56|0\.46|0\.80|0\.34|0\.76|innerHTML|Math\.random|Electrochem\b|window\./, "no answer or global in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script (?:defer )?src="([^"?]+)\?v=1\.5\.1"(?: defer)?><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.5\.1">/);
  assert.equal((html.match(/id="zsa-ec-check"/g) || []).length, 1);
  assert.match(html, /<\/section><\/div><\/div><div class="labcheck-mount" id="zsa-ec-check"><\/div><!-- zsa-about -->/);
  for (const id of ["bridge", "voltage", "status", "step", "flow-help", "sample-counts"]) assert.equal((html + lab).split('id="' + id + '"').length - 1, 1, id);
  assert.doesNotMatch(html + lab, /id="(?!zsa-ec-check")[^"]*check[^"]*"/, "no other id has check in it");
  assert.match(read("electrochemistry-lab/README.md"), /Only the Lab check issues a completion code/);
  assert.doesNotMatch(read("electrochemistry-lab/README.md"), /accounts or completion codes\./);
});
