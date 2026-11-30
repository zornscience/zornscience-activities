// The Net Ionic Reactions Lab check (net-ionic-lab/labcheck.js): every choice resolved from the lab's model (the
// right answers are the equations and explanations the lab prints); the question data in English and Mexican Spanish;
// the NLC registry entry (id 24) and every first-try pattern through the teacher checker; the lab's zsa-ni:request-lab
// hook; and the reagents and mixtures moved from lab.js to model.js unchanged.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../net-ionic-lab/model.js");
const data = require("../../net-ionic-lab/data.js");
const lc = require("../../net-ionic-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("net-ionic-lab/lab.js"), html = read("net-ionic-lab/index.html"), adapter = read("net-ionic-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const q = id => check.questions.find(x => x.id === id);
// The lab prints model texts through tr(): English as written, Spanish from data.js.
const resolved = (id, text) => lc.resolve(q(id), M, text || en, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("NLC choices match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("silver"), {right: "Ag⁺(aq) + Cl⁻(aq) → AgCl(s)", molecular: "AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq)",
    spectator: "Na⁺(aq) + NO₃⁻(aq) → NaNO₃(s)", none: "No net ionic reaction."});
  assert.deepEqual(labels("none"), {right: "No net ionic reaction.", iron: "2 Fe³⁺(aq) + 3 SO₄²⁻(aq) → Fe₂(SO₄)₃(s)",
    copper: "Cu²⁺(aq) + 2 NO₃⁻(aq) → Cu(NO₃)₂(s)", join: "Cu²⁺(aq) + Fe³⁺(aq) → CuFe⁵⁺(aq)"});
  assert.deepEqual(labels("single"), {right: "Zn(s) + Pb²⁺(aq) → Zn²⁺(aq) + Pb(s)", reverse: "Pb(s) + Zn²⁺(aq) → Pb²⁺(aq) + Zn(s)",
    charge: "Zn(s) + Pb²⁺(aq) → Zn⁺(aq) + Pb(s)", molecular: "Zn(s) + Pb(NO₃)₂(aq) → Zn(NO₃)₂(aq) + Pb(s)"});
  assert.deepEqual(labels("balance"), {right: "Fe³⁺(aq) + 3 OH⁻(aq) → Fe(OH)₃(s)", unbalanced: "Fe³⁺(aq) + OH⁻(aq) → Fe(OH)₃(s)",
    state: "Fe³⁺(aq) + 3 OH⁻(aq) → Fe(OH)₃(aq)", spectators: "Fe³⁺(aq) + 3 OH⁻(aq) + 3 Na⁺(aq) → Fe(OH)₃(s) + 3 Na⁺(aq)"});
  assert.deepEqual(labels("spectator"), {right: "Cu²⁺(aq)", sulfate: "SO₄²⁻(aq)", lead: "Pb²⁺(aq)", nitrate: "NO₃⁻(aq)"});
  assert.equal(resolved("silver").explanation, "Silver ions and chloride ions join to make solid silver chloride. Sodium and nitrate ions stay dissolved, so they are left out. The net ionic equation is Ag⁺(aq) + Cl⁻(aq) → AgCl(s).");
  assert.equal(resolved("none").explanation, "Blue and yellow solutions mixing look blue-green, but no solid, gas or new substance forms. All the ions stay dissolved, so the lab shows: No net ionic reaction. The combined blue and yellow colors do not by themselves indicate a chemical reaction. These salts remain dissolved.");
  assert.match(resolved("single").explanation, /The net ionic equation is Zn\(s\) \+ Pb²⁺\(aq\) → Zn²⁺\(aq\) \+ Pb\(s\)\. Zinc transfers electrons to lead\(II\) ions\./);
  assert.match(resolved("spectator").explanation, /Copper\(II\) ions remain dissolved and give the liquid its blue color\.$/);
});

test("the right answers are the lab's own equations and explanation for each setup", () => {
  // Trial indexes in the brief: 2 AgNO₃ + NaCl, 6 CuSO₄ + Fe(NO₃)₃, 1 Zn + Pb(NO₃)₂, 4 Fe(NO₃)₃ + NaOH, 7 Pb(NO₃)₂ + CuSO₄.
  assert.deepEqual(check.questions.map(x => [x.id, x.setup.trial]), [["silver", 2], ["none", 6], ["single", 1], ["balance", 4], ["spectator", 7]]);
  assert.equal(M.names(2), "Silver nitrate + Sodium chloride");
  assert.equal(M.names(6), "Copper(II) sulfate + Iron(III) nitrate");
  assert.equal(M.names(1), "Zinc + Lead(II) nitrate");
  assert.equal(M.names(4), "Iron(III) nitrate + Sodium hydroxide");
  assert.equal(M.names(7), "Lead(II) nitrate + Copper(II) sulfate");
  for (const id of ["silver", "none", "single", "balance"]) assert.equal(labels(id).right, M.equation(q(id).setup.trial), id);
  assert.equal(labels("silver").none, M.equation(0));
  assert.ok(M.explanation(7).includes("Copper(II) ions remain dissolved"));
  assert.ok(resolved("spectator").explanation.endsWith(M.explanation(7)));
  assert.ok(M.equation(7).includes("Pb²⁺(aq) + SO₄²⁻(aq)"), "Cu²⁺ is not in the net ionic equation");
  // The setups match the observations the questions describe.
  assert.match(M.observation(2), /white, curdy cloud/);
  assert.match(M.observation(6), /blue-green mixture\. No solid forms/);
  assert.match(M.observation(1), /dark gray, crystalline lead coating grows on the zinc/);
  assert.match(M.observation(4), /rust-brown, gelatinous precipitate/);
  assert.match(M.observation(7), /white lead\(II\) sulfate precipitate forms in a pale blue solution/);
  // The reagent formulas in the molecular equations are the ones on the bottle labels.
  assert.equal(M.reagents.ag[1], "AgNO₃"); assert.equal(M.reagents.pb[1], "Pb(NO₃)₂");
  for (const [id, key] of [["silver", "molecular"], ["single", "molecular"]]) assert.match(q(id).choices.find(c => c[0] === key)[1], /^\{\w+\}\(\w+\) \+ \{\w+\}\(aq\)/);
});

test("NLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["silver", "none", "single", "balance", "spectator"]);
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
  // Every choice value is different across the whole check too, apart from the shared "right" (5 x 4).
  const values = check.questions.map(x => x.choices.map(c => x.id + ":" + c[0])).flat();
  assert.equal(new Set(values).size, 20);
  // Each wrong choice has its own feedback text.
  for (const x of check.questions) assert.equal(new Set(Object.values(x.feedback)).size, 3, x.id);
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
  // Formulas are not looked up: they are the same in Spanish.
  for (const x of check.questions) for (const c of x.choices) assert.equal(lc.words(c[1]), false, x.id + " " + c[0]);
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish button, phase and panel names, and the lab's "No net ionic reaction." in Spanish.
  for (const x of check.questions) for (const english of ["Mix reagents", "Mixed", "Reveal the chemistry"]) assert.ok(es(x.question).includes(ES[english]), x.id + " " + english);
  assert.equal(labels("none").right, "No net ionic reaction.");
  assert.equal(resolved("none", es).choices[0][1], ES["No net ionic reaction."]);
  assert.ok(resolved("spectator", es).explanation.endsWith(ES[M.explanation(7)]));
  assert.equal(es(q("silver").title), "Se forma un precipitado");
});

test("the NLC entry is id 24 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("NLC");
  assert.equal(spec.id, 24); assert.equal(spec.slug, "net-ionic-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Net Ionic Reactions"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("net-ionic-lab").prefix, "NLC");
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
      const code = codes.encode({activity: "NLC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^NLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "NLC"); assert.equal(d.activity.name, "Net Ionic Reactions");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("NLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "NLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("NLC") !== 0 && "NLC".indexOf(p) !== 0, p);
  // Codes made before NLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the reagents and mixtures moved to model.js unchanged, and lab.js reads them through one event", () => {
  assert.doesNotMatch(lab, /const reagents=\{|const trials=\[/, "one copy, in model.js");
  assert.match(lab, /dispatchEvent\(new CustomEvent\('net-ionic-lab-model'/);
  assert.match(lab, /const reagents=M\.reagents,trials=M\.trials;/);
  assert.equal(M.trials.length, 10);
  assert.deepEqual(Object.keys(M.reagents), ["nacl", "cu", "pb", "ag", "ca", "fe", "oh", "zn"]);
  for (const t of M.trials) { assert.equal(t.length, 7); assert.ok(M.reagents[t[0]] && M.reagents[t[1]]); }
  // Every observation, equation and explanation still has its Spanish.
  M.trials.forEach((t, i) => {
    for (const s of [M.observation(i), M.equation(i), M.explanation(i)]) if (/[a-z]{3,}/.test(s)) assert.ok(Object.hasOwn(ES, s), s);
    for (const k of [t[0], t[1]]) assert.ok(Object.hasOwn(ES, M.reagents[k][0]), M.reagents[k][0]);
  });
  assert.doesNotMatch(read("net-ionic-lab/model.js"), /\bself\.|\bwindow\./, "no globals");
});

test("the lab hands the check its model, its text format and a setup that only selects a mixture", () => {
  assert.equal((lab.match(/addEventListener\('zsa-ni:request-lab'/g) || []).length, 1);
  assert.match(lab, /document\.querySelector\('\[data-zsa-activity="net-ionic-lab"\]'\)\.addEventListener\('zsa-ni:request-lab',e=>e\.detail\.receive\(\{\n model:M,\n setup\(s\)\{selected=s\.trial;reset\(\);\},\n format:t=>tr\(t\)\n\}\)\);/);
  // The lab prints the equation and explanation through the same tr().
  assert.match(lab, /\$\('equation'\)\.textContent=tr\(t\[5\]\);\$\('explanation'\)\.textContent=tr\(t\[6\]\);/);
  // The hook is registered before the lab's first reset, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-ni:request-lab") < lab.lastIndexOf("reset();"));
  assert.match(adapter, /activity: "NLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /AgCl|Pb²⁺|No net ionic|innerHTML|Math\.random|net-ionic-lab-model/, "no answer written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.1" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("model.js") && at("model.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.1">/);
  assert.equal((html.match(/id="zsa-ni-check"/g) || []).length, 1);
  assert.match(html, /<\/details><\/section><\/div><div class="labcheck-mount" id="zsa-ni-check"><\/div><!-- zsa-about -->/);
  for (const id of ["equation", "explanation", "observation-text", "chemistry", "mix", "phase"]) assert.equal((html.match(new RegExp('id="' + id + '"', "g")) || []).length, 1, id);
  assert.doesNotMatch(html.replace('id="zsa-ni-check"', ""), /id="[^"]*check[^"]*"/);
  assert.match(read("net-ionic-lab/README.md"), /Only the Lab check issues a completion code/);
  assert.doesNotMatch(read("net-ionic-lab/README.md"), /No data entry, grading, tracking/);
});
