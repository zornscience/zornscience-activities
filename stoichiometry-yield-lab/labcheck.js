// Stoichiometry Yield Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-sy:request-lab event) for the Lab check run number, then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: every mass, mole amount and percent
// comes from model.generate(seed, options), model.constantAt() and model.results(), the same functions the lab uses.
(function () {
  "use strict";
  // The numbers for every question, from the Lab check run number. Masses are in grams to 0.001 g.
  function values(model, seed) {
    var g = function (grams) { return grams.toFixed(3) + " g"; };
    var mol = function (n) { return n.toPrecision(3) + " mol"; };
    var pct = function (p) { return p.toFixed(1) + "%"; };
    // Aluminum, dried to constant mass (questions 1, 2 and 5).
    var al = model.generate(seed, {metal: "al"}), ra = model.results(al, al.dryings[model.constantAt(al) - 1]);
    // Iron, dried to constant mass (questions 3 and 4).
    var fe = model.generate(seed, {metal: "fe"}), rf = model.results(fe, fe.dryings[model.constantAt(fe) - 1]);
    // Aluminum, weighed after one short drying (question 5).
    var wet = model.generate(seed, {metal: "al", wet: true}), rw = model.results(wet, wet.dryings[0]);
    return {
      // Question 1 and 2
      alMass: g(ra.metalG), alCucl2: g(ra.cucl2G), alCuM: mol(ra.cuFromMetal), alCuC: mol(ra.cuFromCucl2),
      alTheory: g(ra.theoretical), alExcess: g(ra.fromExcess), alMolar: g(ra.wrongMolar), alSame: g(ra.sameMass),
      // Question 3 and 4
      feCuC: mol(rf.cuFromCucl2), feCuM: mol(rf.cuFromMetal),
      feFinal: model.g3(rf.final) + " g", fePaper: model.g3(fe.paper) + " g", feActual: g(rf.actual), feTheory: g(rf.theoretical),
      fePercent: pct(rf.percent), feFlipped: pct(rf.flipped), fePaperIn: pct(rf.withPaper), feReactant: pct(rf.overReactant),
      feExcess: pct(rf.overExcess),
      // Question 5
      wetPercent: pct(rw.percent), alPercent: pct(ra.percent)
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
  var root = document.querySelector('[data-zsa-activity="stoichiometry-yield-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-sy:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-sy:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-sy-check");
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
      mount: mount, labels: labels, activity: "SYLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-sy:language", build);
}());
