// Fluid Flow Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js, reached through the zsa-ff:request-lab event) for the Lab check run number, then hands the questions to the
// shared runner (../shared/zsa-labcheck.js). No speed, size, pressure or depth is written here: Pipe X and the three
// settings come from model.generate(seed), and every number from model.narrow(), model.pipe(), model.diameter(),
// model.pressure(), model.exit() and model.tank(), as in the lab.
(function () {
  "use strict";
  var XQ = 0.40; // the flow rate for the Pipe X question (the lab opens at 0.40 L/s)
  // The values for every question, from the Lab check run number.
  function values(model, seed) {
    var run = model.generate(seed), out = {};
    var num = function (text) { return text.split(" ")[0]; };
    // Question 1: the speed in the 3.0 cm section by continuity.
    var N = model.narrow(run.cq, 3.0);
    out.cq = run.cq.toFixed(2); out.nV1 = N.v1; out.nRight = N.right; out.nLinear = N.linear; out.nSame = N.same;
    out.nInverse = N.inverse; out.nMeasured = N.measured;
    // Question 2: the size of Pipe X from the dye speeds at 0.40 L/s.
    var p = model.pipe(XQ, run.x), D = model.diameter(p.m1, p.m2);
    out.xq = XQ.toFixed(2); out.xT1 = model.fix(p.t1, 3); out.xT2 = model.fix(p.t2, 3);
    out.xV1 = model.fix(p.m1, 3); out.xV2 = model.fix(p.m2, 3);
    out.xRight = D.right; out.xNoroot = D.noroot; out.xFlip = D.flip; out.xSquare = D.square;
    // Question 3: P₁ − P₂ from the standpipes with the 2.0 cm section.
    var P = model.pressure(run.pq, 2.0);
    out.pq = run.pq.toFixed(2); out.h1 = P.h1; out.h2 = P.h2; out.dh = P.dh; out.dhm = (Number(num(P.dh)) / 100).toFixed(3);
    out.pRight = P.right; out.pCm = P.cm; out.pNog = P.nog; out.pH2 = P.h2only;
    // Question 4: Torricelli at the run's depth, and what the speed gate reads there.
    var E = model.exit(run.eh);
    out.eh = String(run.eh); out.ehm = (run.eh / 100).toFixed(2); out.eRight = E.right; out.eHalf = E.half;
    out.eNoroot = E.noroot; out.eOutside = E.outside; out.eGate = model.ms(model.tank(run, run.eh).v);
    // Question 5: the slope of v² against h, 2g, and the mistakes.
    var g = model.G;
    out.sRight = model.fix(2 * g, 3) + " m/s²"; out.sG = model.fix(g, 2) + " m/s²";
    out.sRoot = model.fix(Math.sqrt(2 * g), 3) + " m/s²"; out.sFour = model.fix(4 * g, 3) + " m/s²";
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{nRight}" has nothing to translate).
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
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, XQ: XQ};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="fluid-flow-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ff:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ff:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-ff-check");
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
      mount: mount, labels: labels, activity: "FFLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-ff:language", build);
}());
