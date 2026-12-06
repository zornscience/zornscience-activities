// Faraday Lab check (?check=1): fills every {slot} in the question data (data.js check) with total drop times from
// the lab's own model (physics.js FaradayModel.fallTime and format), then hands the questions to the shared runner
// (../shared/zsa-labcheck.js). No time is written here. Derived slots use the unrounded times and are formatted last.
(function () {
  "use strict";
  // F is the model (FaradayModel). The same slots for every question: each names the drop it stands for.
  function values(F) {
    var t = F.fallTime, f = F.format, free = t("plastic", 1), cu = t("copper", 1);
    return {free: f(free), cu: f(cu), sl: f(t("slotted", 1)), st: f(t("copper", 1.5)), wk: f(t("copper", 0.5)),
      double: f(2 * cu), half: f(cu / 2), mid: f((free + cu) / 2), lin: f(1.5 * cu)};
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label such as "{cu} s" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, F, text) {
    var slots = values(F), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="faraday-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-fl:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-fl-labcheck");
  if (!lab || !runner || !data || !mount || typeof FaradayModel === "undefined") return;
  if (new URLSearchParams(location.search).get("check") !== "1") return; // Without ?check=1 the lab looks as it always has.
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "FLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: true,
    questions: data.check.questions.map(function (q) { return resolve(q, FaradayModel, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
