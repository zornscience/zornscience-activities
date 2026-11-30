// Equilibrium Constant Lab check: fills every {slot} in the question data (data.js check) from the lab's own model
// (chem.js REACTIONS, quotient(), solve() and temperature(), reached through the zsa-ek:request-model event) and the
// lab's readout format (format.n3 from the zsa-ek:request-lab event in lab.js), then hands the questions to the shared
// runner (../shared/zsa-labcheck.js). No answer is written anywhere: each right choice is the number the readout or
// the Data table prints after the question's steps, and each wrong choice is a common mistake worked from the same
// setup and printed the same way.
(function () {
  "use strict";
  // q is one question from data.js. M is the lab's model (chem.js) and f prints a number the way the readout does.
  function values(q, M, f) {
    var s = q.setup, r = M.REACTIONS[s.rxn], c = (s.c || r.initial).slice(), k = s.k === undefined ? r.k : s.k, v = {k: f(k)};
    if (q.id === "quotient") {
      v.right = f(M.quotient(r, c)); v.noSquare = f(c[1] / c[0]); v.flipped = f(c[0] / (c[1] * c[1]));
      v.coefficient = f(2 * c[1] / c[0]); v.a = f(c[0]); v.b = f(c[1]);
    } else if (q.id === "stress") {
      // The dose goes on the species the question names (Cl₂), on the reactant (PCl₅), or on both products.
      var plus = function (list) { return c.map(function (x, i) { return list.indexOf(i) >= 0 ? x + q.dose : x; }); };
      var after = plus([q.species]);
      v.right = f(M.quotient(r, after)); v.unchanged = f(M.quotient(r, c)); v.reactant = f(M.quotient(r, plus([0])));
      v.both = f(M.quotient(r, plus([1, 2]))); v.p0 = f(after[0]); v.p1 = f(after[1]); v.p2 = f(after[2]);
    } else if (q.id === "equilibrium") {
      var e = M.solve(r, c, k);
      v.right = f(e.values[2]); v.half = f(e.values[2] / 2); v.h2 = f(e.values[0]); v.initial = f(c[0]); v.x = f(e.x);
    } else if (q.id === "heat") {
      v.right = f(M.temperature(k, r.dh, q.from, q.from + q.heat)); v.same = f(k);
      v.cool = f(M.temperature(k, r.dh, q.from, q.from - q.heat)); v.q = f(M.quotient(r, c));
    } else {
      var small = M.solve(r, c, k);
      v.right = f(small.values[1]); v.a = f(small.values[0]); v.zero = f(0);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} M" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, M, f, text) {
    var slots = values(q, M, f), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="equilibrium-k-lab"]');
  if (!root) return;
  var model, lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ek:request-model", {detail: {receive: function (api) { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ek:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-ek-check");
  if (!model || !lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "EKLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, model, lab.format.n3, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
