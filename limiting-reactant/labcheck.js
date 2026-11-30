// Limiting Reactant Visualizer Lab check (?check=1): fills every {slot} in the question data (data.js check) from the
// lab's own model (model.js plan() and after(), reached with the page's text formats through the zsa-lrc:request-lab
// event), then hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere:
// the limiting reactant, the moles made and the moles left over are the ones the lab computes for each question's
// setup, printed the way the status line and the table print them, and each wrong choice is a common mistake worked
// from the same setup.
(function () {
  "use strict";
  // q is one question from data.js. model is model.js; format is {name, mol}: the formula and the moles as the page
  // prints them: H₂, 5 mol, 0.5 mol.
  function values(q, model, format) {
    var s = q.setup, p = model.plan(model.reaction(s.rxn), s.a, s.b), mol = format.mol, nm = format.name;
    var left = model.after(p, p.sets).mol, made = p.extent * p.cp, v = {};
    var A = nm(p.rxn.reactants[0][0]), B = nm(p.rxn.reactants[1][0]), P = nm(p.rxn.product[0]);
    // L is the limiting reactant and E the other one (for "both", the first and the second).
    var L = p.limiting === "both" ? 0 : p.limiting, E = 1 - L, names = [A, B];
    // The product made if the excess reactant were all used up, in the equation's ratio.
    var allExcess = mol(p.mol[E] * p.cp / p.c[E]);
    v.made = mol(made); v.left = mol(left[E]); v.used = mol(p.mol[E] - left[E]);
    if (q.id === "limiting") {
      v.right = names[L]; v.product = P; v.A = A; v.B = B;
      v.fewer = names[p.mol[0] < p.mol[1] ? 0 : 1];   // the reactant with fewer moles
      v.L = names[L]; v.E = names[E]; v.a = mol(p.mol[L]); v.need = mol(p.mol[L] * p.c[E] / p.c[L]); v.have = mol(p.mol[E]);
    } else if (q.id === "excess") {
      v.right = mol(made); v.excess = allExcess; v.o2 = mol(p.mol[E]); v.sum = mol(p.mol[0] + p.mol[1]);
    } else if (q.id === "left") {
      // The leftover of the excess reactant, the first one in this setup.
      v.right = mol(left[E]); v.none = mol(0); v.used = mol(p.mol[E] - left[E]); v.subtract = mol(Math.abs(p.mol[1] - p.mol[0]));
    } else if (q.id === "exact") {
      // Read as 1 to 1, the first reactant uses its own moles of the second; the fewer-moles guess; the product.
      v.h2 = mol(p.mol[1] - p.mol[0]); v.n2 = mol(Math.min(p.mol[0], p.mol[1])); v.product = mol(made);
    } else {
      v.right = mol(made); v.ratio = mol(p.mol[L]); v.excess = allExcess; v.sum = mol(p.mol[0] + p.mol[1]);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(q, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="limiting-reactant"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-lrc:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-lrc-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "LLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
