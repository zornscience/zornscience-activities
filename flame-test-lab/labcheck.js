// Virtual Flame Test Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// salts (model.js) and the text the page prints (the format functions of the zsa-ft:request-lab event in lab.js, in the
// page language), then hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written
// anywhere: each choice is the flame readout, the bottle text or the tray counter the lab prints for that salt or that
// count, and the tray counts are worked from question 4's clicks the way the lab counts them.
(function () {
  "use strict";
  // A flame readout inside a sentence starts with a small letter ("a ... flame", "una llama de color ...").
  function lower(text) { return text.charAt(0).toLowerCase() + text.slice(1); }
  // q is one question from data.js. model is the lab's model.js; format is {flame, sample, progress}.
  function values(q, model, format) {
    var v = {}, read = format[q.read];
    model.salts.forEach(function (s) { v[s.id + "Flame"] = lower(format.flame(s.id)); });
    v.unk = format.flame(q.setup.unknown);
    if (q.read === "progress") {
      // The counter counts the different known samples tested; the unknown does not count.
      var known = q.clicks.filter(function (id) { return id !== "unknown"; });
      var last = q.clicks[q.clicks.length - 1];
      v.right = read(new Set(known).size);
      v.clicks = read(q.clicks.length);                 // every click counted
      v.unknown = read(new Set(q.clicks).size);         // the unknown counted as a sample
      v.last = read(last === "unknown" ? 0 : 1);        // only the last sample counted
      return v;
    }
    // A question that names no right salt asks for the setup's unknown.
    var salts = Object.assign({right: q.setup.unknown}, q.salts);
    Object.keys(salts).forEach(function (key) { v[key] = read(salts[key]); });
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
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, lower: lower};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="flame-test-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ft:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-ft-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "FLLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
