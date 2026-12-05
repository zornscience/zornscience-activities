// Solutions Lab check: fills every {slot} in the question data (data.js check) from the lab's own model (chem.js, reached
// through the zsa-sl:request-model event) and the lab's number formats (the zsa-sl:request-lab event in lab.js), then
// hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: each right choice
// is the readout the lab prints for the question's setup and steps, and each wrong choice is a common mistake worked
// from the same setup and printed the same way.
(function () {
  "use strict";
  // q is one question from data.js. M is chem.js; format is {fixed(v, d), sig(v, d)}, the lab's toFixed and
  // significant-figure formats.
  function values(q, M, format) {
    var s = q.setup, fx = format.fixed, sig = format.sig, v = {};
    if (s.mode === "make") {
      var mass = Number(s.mass), r = M.make(s.solute, mass, s.flask, !!s.water), liters = s.flask / 1000;
      v.mass = fx(mass, 2); v.molar = fx(M.SOLUTES[s.solute].mass, 2); v.right = r.displayed;
      // The Moles of solute readout uses the mass's significant figures.
      v.moles = sig(r.moles, M.sigFigs(fx(mass, 2)));
      v.grams = sig(mass / liters, r.digits);            // grams over liters: the molar mass left out
      if (s.water) {
        v.target = M.make(s.solute, mass, s.flask, false).displayed;   // the flask filled to the line
        v.volume = fx(r.volume, 4);                                    // the Volume (L) readout in the water demo
      } else {
        v.ml = M.FLASKS[s.flask]; v.liters = sig(liters, M.sigFigs(M.FLASKS[s.flask]));
        v.perMl = sig(r.moles / s.flask, r.digits);      // divided by mL, not L
      }
      return v;
    }
    if (s.mode === "dilute") {
      var parts = s.stock.split("-"), stock = {id: parts[0], molarity: Number(parts[1]), digits: 3};
      var v1 = Number(s.pipet), v2 = s.flask, label = M.FLASKS[v2];
      var d = M.dilute(stock, v1, v2, M.sigFigs(fx(v1, 2)), M.sigFigs(label));
      v.right = d.displayed; v.m1 = sig(stock.molarity, stock.digits); v.v1 = fx(v1, 2); v.v2 = label;
      v.moles = sig(d.before, d.digits);                               // the Moles before readout
      v.water = sig(stock.molarity * v1 / (v2 - v1), d.digits);       // the water added used as V₂
      v.flipped = sig(stock.molarity * v2 / v1, d.digits);            // M₁V₂ ÷ V₁
      v.waterMl = fx(d.water, Math.min(2, (label.split(".")[1] || "").length));   // the Water added readout
      v.factor = String(v2 / v1);
      return v;
    }
    // Solubility Curves: Add 10 g pressed until steps.add grams, then the slider moved to steps.temp.
    var b = M.newBeaker(s.solute, s.temp), f1 = function (x) { return fx(x, 1); };
    while (b.added < q.steps.add) b = M.beaker(b, "add", 10, false);
    b = M.beaker(b, "temp", q.steps.temp, false);
    var startSol = M.solubility(s.solute, s.temp), endSol = M.solubility(s.solute, q.steps.temp);
    v.start = String(s.temp); v.end = String(q.steps.temp); v.startSol = f1(startSol); v.endSol = f1(endSol);
    v.added = f1(b.added); v.dissolved = f1(b.dissolved); v.none = f1(0);
    if (s.solute === "nh3") v.right = f1(b.escaped);
    else { v.right = f1(b.crystals); v.difference = f1(startSol - endSol); }   // the drop in solubility
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} M" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, M, format, text) {
    var slots = values(q, M, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  // The shared labels in the page language. "Start over" is also the lab's own button, which says "Volver a empezar"
  // in Spanish; the Lab check's button keeps the shared Lab check wording through its own "Lab check: " key.
  function localLabels(labels, text) {
    var out = {};
    Object.keys(labels).forEach(function (key) { out[key] = text(labels[key]); });
    var own = "Lab check: " + labels.restart, restart = text(own);
    if (restart !== own) out.restart = restart;
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, localLabels: localLabels};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="solutions-lab"]');
  if (!root) return;
  var model, lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-sl:request-model", {detail: {receive: function (api) { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-sl:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-sol-check");
  if (!model || !lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; };
  runner.create(root, {
    mount: mount, labels: localLabels(data.check.labels, text), activity: "SOLC",
    version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
