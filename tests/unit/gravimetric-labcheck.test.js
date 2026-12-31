// The Gravimetric Analysis Lab check (gravimetric-lab/labcheck.js): the model (model.js) and the balance readings the
// brief lists, lab.js run in Node with a stand-in page (the zsa-gv:request-lab hook, its setup and the readings each
// press gives), every number in the questions from the model and the lab's own formats, checked against the arithmetic
// written out here, the question data, Mexican Spanish, the GRLC registry entry with all 32 first-try patterns, and
// the page wiring.
"use strict";
var test = require("node:test"), assert = require("node:assert/strict");
var fs = require("node:fs"), vm = require("node:vm");
var model = require("../../gravimetric-lab/model.js");
var adapter = require("../../gravimetric-lab/labcheck.js");
var codes = require("../../shared/zsa-codes.js");
var data = require("../support/load-data").loadData("gravimetric-lab/data.js").check;
var labSource = fs.readFileSync("gravimetric-lab/lab.js", "utf8"), html = fs.readFileSync("gravimetric-lab/index.html", "utf8");
var dataSource = fs.readFileSync("gravimetric-lab/data.js", "utf8"), modelSource = fs.readFileSync("gravimetric-lab/model.js", "utf8");
var IDS = ["mass", "constant", "precip", "moles", "identify"];

// lab.js and model.js in a stand-in page: elements by id, a root that passes events to its listeners, and timers that
// run only when the test says so. lab.js finds every element through root.querySelector("#id").
function page(i18n) {
  var els = {}, listeners = {}, timers = [];
  function classes() { return {add: function () {}, remove: function () {}, toggle: function () {}}; }
  function element(id) {
    if (!els[id]) {
      els[id] = {id: id, textContent: "", hidden: false, disabled: false, attrs: {}, on: {}, classList: classes(),
        setAttribute: function (k, v) { this.attrs[k] = String(v); }, getAttribute: function (k) { return this.attrs[k]; },
        removeAttribute: function (k) { delete this.attrs[k]; },
        addEventListener: function (type, fn) { this.on[type] = fn; }};
    }
    return els[id];
  }
  var root = {classList: classes(), querySelector: function (sel) { return element(sel.slice(1)); }, querySelectorAll: function () { return []; },
    addEventListener: function (type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    dispatchEvent: function (e) { (listeners[e.type] || []).forEach(function (fn) { fn(e); }); }};
  if (i18n) root.addEventListener("zsa:request-i18n", function (e) { e.detail.receive(i18n); });
  var context = {document: {querySelector: function () { return root; }}, CustomEvent: function (type, options) { this.type = type; this.detail = options.detail; },
    matchMedia: function () { return {matches: false, addEventListener: function () {}}; },
    setTimeout: function (fn, ms) { timers.push({fn: fn, ms: ms}); return timers.length; }, clearTimeout: function (n) { if (timers[n - 1]) timers[n - 1].fn = null; }};
  vm.createContext(context);
  vm.runInContext(modelSource, context);
  vm.runInContext(labSource, context);
  var api;
  root.dispatchEvent(new context.CustomEvent("zsa-gv:request-lab", {detail: {receive: function (a) { api = a; }}}));
  return {
    api: api, el: element,
    // One press of the action button: click, then let its timer finish. Returns the balance display and the delay.
    press: function () {
      assert.equal(element("action").disabled, false, "the action button is ready");
      assert.equal(element("action").getAttribute("aria-disabled"), undefined);
      var before = timers.length;
      element("action").on.click();
      assert.equal(element("action").getAttribute("aria-disabled"), "true", "the action button waits while the step runs");
      assert.equal(element("action").disabled, false, "the button stays focusable");
      assert.equal(timers.length, before + 1);
      element("action").on.click();
      assert.equal(timers.length, before + 1, "a repeat press cannot start a second step");
      var t = timers[timers.length - 1];
      t.fn(); t.fn = null;
      assert.equal(element("action").getAttribute("aria-disabled"), undefined);
      return {display: element("balance-display").textContent, ms: t.ms};
    },
    pending: function () { return timers.filter(function (t) { return t.fn; }).length; }
  };
}
function presses(p, n) { var out = []; for (var i = 0; i < n; i++) out.push(p.press().display); return out; }
function question(id) { return data.questions.filter(function (q) { return q.id === id; })[0]; }
var lab = page(), format = lab.api.format;
function resolved(id, q) { return adapter.resolve(q || question(id), lab.api.model, format); }
function labels(id) { var out = {}; resolved(id).choices.forEach(function (c) { out[c[0]] = c[1]; }); return out; }

test("model.js holds the lab's numbers once, and its readings match the brief to three decimals", function () {
  assert.deepEqual(JSON.parse(JSON.stringify(model)), {crucible: 18.642, paper: 0.598, sample: 2, caco3: 100.09, residual: 0.032,
    molar: {Li: 73.89, Na: 105.99, K: 138.21}});
  assert.ok(Object.isFrozen(model) && Object.isFrozen(model.molar));
  var g3 = function (v) { return v.toFixed(3); };
  var na = model.readings("Na"), k = model.readings("K");
  assert.deepEqual([na.empty, na.withSample, na.paper, na.first, na.constant, na.solid].map(g3), ["18.642", "20.642", "0.598", "2.519", "2.487", "1.889"]);
  assert.deepEqual([k.first, k.constant, k.solid].map(g3), ["2.078", "2.046", "1.448"]);
  // Quantitative recovery: 2 g of M2CO3 gives 2 / M x 100.09 g of CaCO3; the first weighing still holds 0.032 g of water.
  assert.equal(na.solid, 2 / 105.99 * 100.09); assert.equal(k.solid, 2 / 138.21 * 100.09);
  assert.ok(Math.abs(na.first - na.constant - 0.032) < 1e-12);
  // No globals in the page: the model is reached through one event on the activity root.
  assert.doesNotMatch(modelSource, /\bself\.|\bwindow\.|globalThis/);
  assert.match(modelSource, /root\.addEventListener\("zsa-gv:request-model"/);
});

test("lab.js reads its masses from model.js and hands the check the model, a setup and its formats through zsa-gv:request-lab", function () {
  // No copy of the numbers is left in lab.js (0.598 g and 2.000 g appear only in the result sentence students read).
  ["18.642", "100.09", "0.032", "105.99", "138.21", "crucible+2", "paper = 0.598", "paper+solid"].forEach(function (n) { assert.ok(labSource.indexOf(n) < 0, n); });
  assert.match(labSource, /function g3\(v\) \{ return v\.toFixed\(3\); \}\n  function mass\(n\) \{ el\('balance-reading'\)\.textContent = g3\(n\) \+ ' g'; el\('balance-display'\)\.textContent = g3\(n\) \+ ' g'; \}/);
  assert.equal(lab.api.model.readings("Na").constant, model.readings("Na").constant);
  assert.deepEqual(Object.keys(lab.api).sort(), ["format", "model", "setup"]);
  assert.equal(format.g3(2.4868), "2.487"); assert.equal(format.mol5(1.889 / 100.09), "0.01887"); assert.equal(format.mm2(138.2528), "138.25");
  // The event is the only way in: lab.js sets nothing on the page's global object.
  assert.doesNotMatch(labSource, /\bwindow\.|\bself\.|globalThis/);
});

test("without a setup the lab runs exactly as before: Unknown A is sodium carbonate and the 23 presses give the same readings", function () {
  var p = page();
  assert.equal(p.el("sample").textContent, "Unknown A");
  assert.equal(p.el("step-counter").textContent, "STEP 01 / 23");
  assert.equal(p.el("balance-display").textContent, "0.000 g");
  var out = [];
  for (var i = 0; i < 23; i++) out.push(p.press());
  assert.deepEqual(out.map(function (r) { return r.display; }), ["0.000 g", "0.000 g", "18.642 g", "0.000 g", "0.000 g", "0.000 g", "20.642 g",
    "0.000 g", "0.000 g", "0.000 g", "0.598 g", "0.000 g", "0.000 g", "0.000 g", "0.000 g", "0.000 g", "0.000 g", "0.000 g", "0.000 g",
    "2.519 g", "2.487 g", "2.487 g", "2.487 g"]);
  // A weighing takes 0.75 s, the last step 0.15 s, every other step 1.8 s.
  assert.deepEqual(out.map(function (r) { return r.ms; }).filter(function (ms, i) { return [2, 6, 10, 19].indexOf(i) >= 0; }), [750, 750, 750, 750]);
  assert.equal(out[22].ms, 150); assert.equal(out[0].ms, 1800); assert.equal(out[20].ms, 1800);
  assert.equal(p.el("action").hidden, true);
  assert.equal(p.el("result").hidden, false);
  p.el("reveal").on.click();
  assert.equal(p.el("identity").textContent, "Sodium carbonate (Na₂CO₃). The model yields 1.889 g CaCO₃; the inferred molar mass is approximately 105.99 g/mol.");
});

test("each question's setup puts the lab where the question starts, and the presses it asks for show the readings it uses", function () {
  var p = page();
  // Question 1: Unknown A from the first step. The 3rd press weighs the empty crucible, the 7th the crucible + carbonate.
  p.api.setup(question("mass").setup);
  assert.equal(p.el("sample").textContent, "Unknown A"); assert.equal(p.el("step-counter").textContent, "STEP 01 / 23");
  assert.equal(p.el("action").textContent, "Dry crucible in oven");
  var q1 = presses(p, 7);
  assert.equal(q1[2], labels("mass").empty); assert.equal(q1[6], labels("mass").total);
  assert.equal(p.el("step-title").textContent, "Make the carbonate solution");
  // Questions 2 to 4: sodium, 19 steps done, the next is Cool & weigh paper + solid.
  ["constant", "precip", "moles"].forEach(function (id) {
    // A step in progress is cleared too.
    p.el("action").on.click();
    p.api.setup(question(id).setup);
    assert.equal(p.pending(), 0, "setup clears the running step");
    assert.equal(p.el("sample").textContent, "Unknown A", id);
    assert.equal(p.el("step-counter").textContent, "STEP 20 / 23", id);
    assert.equal(p.el("action").textContent, "Cool & weigh paper + solid", id);
    assert.equal(p.el("balance-display").textContent, "0.000 g", id);
    assert.equal(p.el("oven-sample").attrs.visibility, "visible", id + ": the solid is in the oven, as after step 19");
    var r = presses(p, 3);
    assert.deepEqual(r, ["2.519 g", "2.487 g", "2.487 g"], id);
    assert.equal(p.el("step-title").textContent, "The evidence is ready", id);
  });
  var v = adapter.values(model, format, "Na");
  assert.deepEqual([v.first, v.constant], ["2.519", "2.487"]);
  // Question 2 names the two buttons the student presses.
  p.api.setup(question("constant").setup);
  assert.equal(p.el("action").textContent, "Cool & weigh paper + solid"); p.press();
  assert.equal(p.el("action").textContent, "Dry, cool & reweigh");
  // Question 5: potassium, Unknown B.
  p.api.setup(question("identify").setup);
  assert.equal(p.el("sample").textContent, "Unknown B");
  assert.deepEqual(presses(p, 3), ["2.078 g", "2.046 g", "2.046 g"]);
  var k = adapter.values(model, format, "K");
  assert.equal(k.constant + " g", "2.046 g");
  // Back to sodium for question 1 again.
  p.api.setup(question("mass").setup);
  assert.equal(p.el("sample").textContent, "Unknown A"); assert.equal(p.el("result").hidden, true); assert.equal(p.el("action").hidden, false);
});

test("GRLC values match the brief", function () {
  assert.deepEqual(labels("mass"), {right: "2.000 g", total: "20.642 g", empty: "18.642 g", sum: "39.284 g"});
  assert.deepEqual(labels("constant"), {right: "0.032 g", zero: "0.000 g", second: "2.487 g", paper: "0.598 g"});
  assert.deepEqual(labels("precip"), {right: "1.889 g", withPaper: "2.487 g", first: "1.921 g", sample: "2.000 g"});
  assert.deepEqual(labels("moles"), {right: "0.01887 mol", noPaper: "0.02485 mol", sample: "0.01998 mol", double: "0.03775 mol"});
  assert.deepEqual(labels("identify"), {right: "138.25 g/mol", noPaper: "97.84 g/mol", first: "135.26 g/mol", half: "69.12 g/mol"});
  var na = adapter.values(model, format, "Na"), k = adapter.values(model, format, "K");
  assert.deepEqual([na.empty, na.withSample, na.first, na.constant, na.paper, na.mass, na.water, na.precip, na.precipFirst, na.nCaCO3, na.mm],
    ["18.642", "20.642", "2.519", "2.487", "0.598", "2.000", "0.032", "1.889", "1.921", "0.01887", "105.97"]);
  assert.deepEqual([k.first, k.constant, k.paper, k.precip, k.precipFirst, k.nCaCO3, k.mm], ["2.078", "2.046", "0.598", "1.448", "1.480", "0.01447", "138.25"]);
  assert.equal(resolved("precip").question, "The dry filter paper has a mass of 0.598 g. Press the action button 3 times, until two readings in a row match. What is the mass of CaCO₃?");
  assert.equal(resolved("identify").question, "The dry filter paper is 0.598 g, the sample was 2.000 g and CaCO₃ is 100.09 g/mol. Press the action button 3 times to reach constant mass. What is the molar mass of the carbonate? Compare it with Li₂CO₃ (73.89), Na₂CO₃ (105.99) and K₂CO₃ (138.21 g/mol).");
  assert.equal(resolved("mass").explanation, "The balance reads 20.642 g with the carbonate and 18.642 g without it. The carbonate is the difference: 20.642 - 18.642 = 2.000 g.");
  assert.equal(resolved("constant").explanation, "The first weighing was 2.519 g and the second was 2.487 g. The solid lost 0.032 g of water. A lower reading means water was still present, so you dry and weigh again until two readings in a row agree.");
  assert.equal(resolved("moles").explanation, "CaCO₃ = 2.487 - 0.598 = 1.889 g. Moles of CaCO₃ = 1.889 g / 100.09 g/mol = 0.01887 mol. The ratio is 1 to 1, so the sample held 0.01887 mol of carbonate.");
  assert.equal(resolved("identify").explanation, "CaCO₃ = 2.046 - 0.598 = 1.448 g, which is 0.01447 mol. Molar mass = 2.000 g / 0.01447 mol = 138.25 g/mol. That matches K₂CO₃ (138.21 g/mol), so Unknown B is potassium carbonate.");
  assert.equal(resolved("identify").feedback.first, "That uses the first weighing, which still had 0.032 g of water. Use the constant mass, where two readings in a row match.");
});

test("the right choices agree with the arithmetic written out here from the readings the balance shows", function () {
  // What a student reads off the balance, then works with a calculator.
  var na = {empty: 18.642, withSample: 20.642, first: 2.519, constant: 2.487}, k = {first: 2.078, constant: 2.046}, paper = 0.598;
  assert.equal((na.withSample - na.empty).toFixed(3) + " g", labels("mass").right);
  assert.equal((na.first - na.constant).toFixed(3) + " g", labels("constant").right);
  assert.equal((na.constant - paper).toFixed(3) + " g", labels("precip").right);
  assert.equal((1.889 / 100.09).toFixed(5) + " mol", labels("moles").right);
  var mm = 2 / (1.448 / 100.09);
  assert.equal(mm.toFixed(2) + " g/mol", labels("identify").right);
  // The closest carbonate is K2CO3 (Unknown B), and the answer is within 0.1 g/mol of it.
  var closest = Object.keys(model.molar).sort(function (a, b) { return Math.abs(model.molar[a] - mm) - Math.abs(model.molar[b] - mm); })[0];
  assert.equal(closest, "K"); assert.ok(Math.abs(mm - 138.21) < 0.1);
  assert.equal((k.constant - paper).toFixed(3), "1.448");
  // Sodium, the other unknown, gives 105.97 g/mol, close to Na2CO3.
  assert.equal(adapter.values(model, format, "Na").mm, (2 / (1.889 / 100.09)).toFixed(2));
});

function checkQuestions(qs, lang) {
  JSON.parse(JSON.stringify(qs)).forEach(function (q) {
    var r = adapter.resolve(q, model, format);
    assert.equal(r.choices.length, 4, q.id);
    assert.equal(r.choices.filter(function (c) { return c[2] === null; }).length, 1, q.id + " one right choice");
    assert.equal(new Set(r.choices.map(function (c) { return c[0]; })).size, 4, q.id + " values differ");
    assert.equal(new Set(r.choices.map(function (c) { return c[1]; })).size, 4, q.id + " labels differ");
    r.choices.forEach(function (c) { if (c[2]) assert.equal(typeof r.feedback[c[2]], "string", q.id + " " + c[2]); });
    assert.deepEqual(Object.keys(q.feedback).sort(), r.choices.filter(function (c) { return c[2]; }).map(function (c) { return c[2]; }).sort(), q.id + " feedback for each wrong choice");
    assert.equal(new Set(Object.values(r.feedback)).size, 3, q.id + " each wrong choice has its own feedback");
    assert.doesNotMatch(r.title + r.question + r.explanation + JSON.stringify(r.choices) + JSON.stringify(r.feedback), /\{\w+\}/, lang + " " + q.id + " every slot filled");
    // The page source holds no answer: the right choice is a slot and a unit.
    assert.match(q.choices.filter(function (c) { return c[2] === null; })[0][1], /^\{\w+\} (g|mol|g\/mol)$/, q.id);
    var right = r.choices.filter(function (c) { return c[2] === null; })[0][1];
    Object.keys(r.feedback).forEach(function (key) { assert.ok(r.feedback[key].indexOf(right) < 0, q.id + " " + key + " feedback names the right choice"); });
  });
}

test("GRLC questions: setups, one right choice, distinct values and labels, feedback for each wrong choice, every slot filled", function () {
  assert.deepEqual(data.questions.map(function (q) { return [q.id, q.setup]; }), [
    ["mass", {unknown: "Na", step: 0}], ["constant", {unknown: "Na", step: 19}], ["precip", {unknown: "Na", step: 19}],
    ["moles", {unknown: "Na", step: 19}], ["identify", {unknown: "K", step: 19}]]);
  assert.deepEqual(data.questions.map(function (q) { return q.title; }), ["Mass by difference", "Constant mass", "Mass of the precipitate", "Moles from the mole ratio", "Identify the unknown"]);
  checkQuestions(data.questions, "en");
  // The button names in the questions are the lab's own (lab.js step array).
  ["Cool & weigh paper + solid", "Dry, cool & reweigh", "Weigh empty crucible"].forEach(function (name) { assert.ok(labSource.indexOf("'" + name + "'") >= 0, name); });
  assert.match(question("constant").question, /^Press Cool & weigh paper \+ solid, then Dry, cool & reweigh\./);
  assert.match(question("mass").feedback.empty, /from Weigh empty crucible\./);
  assert.doesNotMatch(JSON.stringify(data), /[\u2014\u2013]/, "no em or en dashes");
  assert.deepEqual(data.labels, {title: "Lab check", progress: "Question {current} of {total}", setupButton: "Set up the lab",
    setupDone: "The lab is set up. Follow the question and use the lab controls.", check: "Check", show: "Show me", previous: "Previous", next: "Next",
    restart: "Start over", restarted: "Lab check started over. All answers are cleared.", correctChoice: "Correct answer", correct: "Correct. {explanation}",
    retry: "{feedback} Try again.", shown: "Answer shown. {explanation}", score: "{score} of {total} right on the first try.", completion: "Completion code",
    codeNote: "Paste this code into your Google Classroom assignment."});
});

test("every Lab check sentence has Mexican Spanish with the same placeholders, and the Spanish check resolves completely", function () {
  var translations, localized;
  var i18n = {lang: "es", configure: function (copy) { translations = copy.es; },
    text: function (value) { return Object.hasOwn(translations, value) ? translations[value] : value; }};
  var root = {dispatchEvent: function (event) { event.detail.receive(i18n); }, querySelector: function () { return null; }, querySelectorAll: function () { return []; },
    addEventListener: function (type, listener) { listener({detail: {receive: function (value) { localized = value; }}}); }};
  vm.runInNewContext(dataSource, {document: {querySelector: function () { return root; }}, CustomEvent: function (type, options) { this.detail = options.detail; }});
  var strings = Object.values(data.labels);
  data.questions.forEach(function (q) {
    strings.push(q.title, q.question, q.explanation);
    q.choices.forEach(function (c) { strings.push(c[1]); });
    strings = strings.concat(Object.values(q.feedback));
  });
  var looked = 0;
  strings.forEach(function (en) {
    if (!/[A-Za-z]{2}/.test(en.replace(/\{\w+\}/g, "").replace(/\b(g\/mol|mol|g)\b/g, ""))) return; // "{mm} g/mol" stays as it is
    looked++;
    var es = translations[en];
    assert.equal(typeof es, "string", en);
    assert.notEqual(es, en, en);
    assert.deepEqual((es.match(/\{\w+\}/g) || []).sort(), (en.match(/\{\w+\}/g) || []).sort(), en);
    assert.doesNotMatch(es, /[\u2014\u2013]/, en);
    assert.doesNotMatch(es, /\d,\d/, "decimal point, not comma: " + en);
    assert.doesNotMatch(es, /\busted(es)?\b|vosotros|\bos\b/i, "tú: " + en);
  });
  assert.equal(looked, 47);
  // The shared labels, word for word as in the other lab checks.
  assert.deepEqual([translations["Lab check"], translations["Set up the lab"], translations.Check, translations["Show me"], translations["Start over"], translations["Completion code"]],
    ["Comprobación del laboratorio", "Preparar el laboratorio", "Comprobar", "Muéstrame", "Empezar de nuevo", "Código de finalización"]);
  // The button names in Spanish are the lab's own Spanish button names.
  [["Cool & weigh paper + solid", "constant"], ["Dry, cool & reweigh", "constant"]].forEach(function (pair) {
    assert.ok(translations[question(pair[1]).question].indexOf(translations[pair[0]]) >= 0, pair[0]);
  });
  assert.ok(translations[question("mass").feedback.empty].indexOf(translations["Weigh empty crucible"]) >= 0);
  assert.ok(translations[question("identify").explanation].indexOf("muestra desconocida B") >= 0, "the sample tag reads Muestra desconocida B");
  assert.equal(translations["Unknown {letter}"], "Muestra desconocida {letter}");
  // The localized check the page gets: same ids, setups and choice values, every slot filled.
  assert.equal(localized.check.labels.title, "Comprobación del laboratorio");
  assert.equal(localized.check.labels.score, "{score} de {total} correctas al primer intento.");
  localized.check.questions.forEach(function (q, i) {
    assert.equal(q.id, data.questions[i].id);
    assert.deepEqual(JSON.parse(JSON.stringify(q.setup)), data.questions[i].setup);
    assert.deepEqual(JSON.parse(JSON.stringify(q.choices.map(function (c) { return [c[0], c[2]]; }))), data.questions[i].choices.map(function (c) { return [c[0], c[2]]; }));
    assert.notEqual(q.question, data.questions[i].question);
  });
  checkQuestions(localized.check.questions, "es");
  var es = adapter.resolve(JSON.parse(JSON.stringify(localized.check.questions[1])), model, format);
  assert.equal(es.explanation, "La primera pesada fue de 2.519 g y la segunda de 2.487 g. El sólido perdió 0.032 g de agua. Una lectura menor significa que todavía había agua, así que secas y vuelves a pesar hasta que dos lecturas seguidas coincidan.");
  assert.deepEqual(es.choices.map(function (c) { return c[1]; }), ["0.032 g", "0.000 g", "2.487 g", "0.598 g"]);
});

test("the GRLC entry and all 32 first-try patterns with Show me counts round-trip through the teacher checker", function () {
  var spec = codes.activity("GRLC");
  assert.equal(spec.id, 21); assert.equal(spec.slug, "gravimetric-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Gravimetric Analysis"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, data.questions.map(function (q) { return [q.id, q.title]; }));
  assert.deepEqual(spec.totals, IDS.map(function (id) { return [id]; }));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.activity("gravimetric-lab").prefix, "GRLC");
  assert.equal(codes.activity(21).prefix, "GRLC");
  for (var mask = 0; mask < 32; mask++) {
    var totals = {}, results = {}, score = 0;
    IDS.forEach(function (id, i) { totals[id] = 1; results[id] = (mask >> i) & 1; score += results[id]; });
    for (var show = 0; show <= 5 - score; show++) {
      var code = codes.encode({activity: "GRLC", version: "1.2.0", day: 333, items: 5, totals: totals, results: results, show: show, hints: 0});
      assert.match(code, /^GRLC-/);
      var decoded = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(decoded.status, "valid", code); assert.equal(decoded.activity.prefix, "GRLC");
      assert.equal(decoded.version, "1.2"); assert.equal(decoded.show, show); assert.equal(decoded.hints, 0); assert.equal(decoded.items, 5);
      assert.deepEqual(Object.fromEntries(decoded.stats.map(function (s) { return [s.key, s.correct]; })), results);
      assert.equal(decoded.stats.reduce(function (sum, s) { return sum + s.correct; }, 0), score);
    }
  }
  // The example code in the docs: 4 of 5 right on the first try (Identify the unknown missed), one Show me.
  var example = codes.decode("GRLC-01SP-SG02-2F0H-NWC", 8191);
  assert.equal(example.status, "valid"); assert.equal(example.activity.name, "Gravimetric Analysis"); assert.equal(example.show, 1);
  assert.deepEqual(example.stats.map(function (s) { return s.correct; }), [1, 1, 1, 1, 0]);
  // GRLC is not the start of any other prefix and none starts with it (GLC is the Gas Laws and KMT Lab check).
  codes.ACTIVITIES.forEach(function (a) {
    if (a.prefix === "GRLC") return;
    assert.ok(a.prefix.indexOf("GRLC") !== 0 && "GRLC".indexOf(a.prefix) !== 0, a.prefix);
  });
  var used = codes.ACTIVITIES.map(function (a) { return a.id; });
  assert.equal(new Set(used).size, used.length, "ids are unique");
  assert.equal(codes.activity("GLC").id, 7);
});

test("the Lab check page wiring: assets, mount, version, unique ids and no inline script or dashes", function () {
  assert.match(html, /<meta name="zsa-version" content="1\.2\.6">/);
  assert.equal((html.match(/\?v=1\.2\.6/g) || []).length, (html.match(/\?v=/g) || []).length, "every ?v= is 1.2.6");
  ["model.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"].forEach(function (src) {
    assert.ok(html.indexOf('<script src="' + src + '?v=1.2.6" defer></script>') >= 0, src);
  });
  assert.ok(html.indexOf('<link rel="stylesheet" href="../shared/zsa-labcheck.css?v=1.2.6">') >= 0);
  // After the workspace and before the model note.
  assert.match(html, /<\/aside><\/div>\n<div class="labcheck-mount" id="zsa-gv-check"><\/div>\n<details class="model-note">/);
  // model.js before lab.js; the adapter after the lab, the data and the codes it asks for.
  var order = ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"].map(function (s) { return html.indexOf('<script src="' + s + '?v='); });
  assert.ok(order.every(function (i) { return i >= 0; }));
  assert.deepEqual(order.slice().sort(function (a, b) { return a - b; }), order);
  var ids = html.match(/ id="[^"]+"/g);
  assert.equal(new Set(ids).size, ids.length, "every id in the page is unique (lab.js finds elements by id)");
  assert.equal((html.match(/ id="zsa-gv-check"/g) || []).length, 1);
  ["gravimetric-lab/labcheck.js", "gravimetric-lab/model.js", "gravimetric-lab/lab.js", "gravimetric-lab/data.js"].forEach(function (f) {
    assert.doesNotMatch(fs.readFileSync(f, "utf8"), /[\u2014\u2013]|innerHTML/, f);
  });
});

test("the Spanish clay triangle is triángulo de porcelana, as in the Crucible Oxide Lab (1.2.1)", function () {
  var src = fs.readFileSync(require.resolve("../../gravimetric-lab/data.js"), "utf8");
  assert.equal((src.match(/triángulo de porcelana/g) || []).length, 2);
  assert.doesNotMatch(src, /triángulo de arcilla/);
});
