// Net Ionic Reactions Lab check: fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js, reached with the lab's own text format through the zsa-ni:request-lab event), then hands the questions to
// the shared runner (../shared/zsa-labcheck.js). No answer the lab shows is written anywhere: each net ionic equation
// and explanation is the text the lab prints under Reveal the chemistry for that mixture, in the page language, and the
// reagent formulas in the wrong choices are the ones on the lab's bottle labels.
(function () {
  "use strict";
  // model is model.js; format(text) is how the lab prints a model text. The slots for one question.
  function values(model, format) {
    var v = {};
    model.trials.forEach(function (t, i) { v["eq" + i] = format(model.equation(i)); v["ex" + i] = format(model.explanation(i)); });
    Object.keys(model.reagents).forEach(function (key) { v[key] = model.reagents[key][1]; });
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up. A formula such as "Na⁺(aq) + NO₃⁻(aq) → NaNO₃(s)" or a slot such as
  // "{eq2}" has nothing to translate: formulas, charges and state symbols are the same in Spanish.
  function words(text) { return /[a-z]{3,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    var choices = q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; });
    slots.right = choices.filter(function (c) { return c[2] === null; })[0][1];
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: choices, feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="net-ionic-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ni:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-ni-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "NLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
