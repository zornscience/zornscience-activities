// Crucible Oxide Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-cox:request-lab event) for the Lab check run number, then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: every mass, ratio and formula comes
// from model.generate(seed, options), model.constantAt() and model.results(), the same functions the lab uses.
(function () {
  "use strict";
  var SUB = "₀₁₂₃₄₅₆₇₈₉";
  function pretty(text) { return text.replace(/(\d)/g, function (d) { return SUB[Number(d)]; }); }
  // The numbers for every question, from the Lab check run number. Masses are in grams to 0.001 g.
  function values(model, seed) {
    var g = function (mg) { return model.g3(mg) + " g"; };
    var f = function (symbol, n, o) { return pretty(model.formulaOf(symbol, n, o)); };
    // Mode 1: magnesium ribbon burned once.
    var one = model.generate(seed, {mode: 1}), r1 = model.results(one, one.heatings[0]);
    // Mode 2: tin heated to constant mass.
    var tin = model.generate(seed, {mode: 2, metal: "sn"}), c = model.constantAt(tin);
    var final = tin.heatings[c - 1], r2 = model.results(tin, final);
    // Mode 2: magnesium with the lid left off too long.
    var mg = model.generate(seed, {mode: 2, metal: "mg", smoke: true}), cm = model.constantAt(mg);
    var r3 = model.results(mg, mg.heatings[cm - 1]);
    return {
      // Question 1 and 2
      empty: g(one.empty), withMg: g(one.withMetal), product: g(one.heatings[0]),
      oxygen: r1.oxygenG.toFixed(3) + " g", oxide: r1.oxideG.toFixed(3) + " g", mgMass: r1.metalG.toFixed(3) + " g",
      molO: r1.molO.toPrecision(3), molMg: r1.molMetal.toPrecision(3), ratio: r1.ratio.toFixed(2),
      mgo: f("Mg", 1, 1), mg2o: f("Mg", 2, 1), mg3o2: f("Mg", 3, 2), mgo2: f("Mg", 1, 2),
      // Question 3 and 4
      tinWith: g(tin.withMetal), first: g(tin.heatings[0]), second: g(tin.heatings[1]), third: g(tin.heatings[2]),
      before: g(tin.heatings[c - 2]), last: g(final), a: String(c - 1), b: String(c),
      tinMass: r2.metalG.toFixed(3) + " g", tinO: r2.oxygenG.toFixed(3) + " g",
      molSn: r2.molMetal.toPrecision(3), molOSn: r2.molO.toPrecision(3), tinRatio: r2.ratio.toFixed(2),
      sno2: f("Sn", 1, 2), sno: f("Sn", 1, 1), sn4o: f("Sn", 4, 1), sn2o: f("Sn", 2, 1),
      // Question 5
      smokeRatio: r3.ratio.toFixed(2)
    };
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{last}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // q is one question from data.js; text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, slots, text) {
    var tr = function (s) { return words(s) ? text(s) : s; };
    var out = {id: q.id, title: tr(q.title), setup: q.setup}, feedback = {};
    out.question = fill(tr(q.question), slots);
    out.choices = q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; });
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    out.feedback = feedback;
    out.explanation = fill(tr(q.explanation), slots);
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="crucible-oxide-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-cox:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-cox:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-cox-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  var open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  var version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    var text = function (s) { return i18n.text(s); };
    var slots = values(lab.model, lab.seed), labels = {};
    Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount: mount, labels: labels, activity: "COLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-cox:language", build);
}());
