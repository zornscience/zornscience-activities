// Circuit Builder Lab check (?check=1): fills every {slot} in the question data (data.js check) by solving the
// starting circuits with the lab's own model (model.js preset and solve) and the meter's own formats (amps, volts),
// then hands the questions to the shared runner (../shared/zsa-labcheck.js). No number is written here.
(function () {
  "use strict";
  // M is the model (model.js). I and V are the size of the current through and the voltage across one part of a
  // starting circuit, as numbers; the meter shows them with M.amps and M.volts.
  function reader(M) {
    var solved = {};
    function part(id, name) {
      if (!solved[id]) { var parts = M.preset(id); solved[id] = {parts: parts, res: M.solve(parts)}; }
      return solved[id].res.parts[name];
    }
    return {I: function (id, name) { return Math.abs(part(id, name).current); }, V: function (id, name) { return Math.abs(part(id, name).voltage); }};
  }
  // The same slots for every question: each label names the reading it stands for.
  function values(M) {
    var r = reader(M), A = M.amps, V = M.volts;
    return {
      one: A(r.I("one", "B1")), series: A(r.I("series2", "B1")), parallel: A(r.I("parallel2", "V1")),
      three: A(r.I("parallel3", "V1")), half: A(r.I("series2", "B1") / 2), battery: V(r.V("divider", "V1")),
      r1: V(r.V("divider", "R1")), r2: V(r.V("divider", "R2")), equal: V(r.V("divider", "V1") / 2),
      divider: A(r.I("divider", "R2")), mixed: A(r.I("mixed", "B1")), branch: A(r.I("mixed", "B2")),
      twice: A(2 * r.I("mixed", "B1")), volts: M.fmt(r.V("one", "V1"), 2) + " A"
    };
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label such as "{one}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, M, text) {
    var slots = values(M), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="circuit-builder"]');
  if (!root) return;
  var lab, model, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-cb:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-cb:request-model", {detail: {receive: function (api) { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-cb-labcheck");
  if (!lab || !model || !runner || !data || !mount) return;
  if (new URLSearchParams(location.search).get("check") !== "1") return; // Without ?check=1 the lab looks as it always has.
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "CILC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: true,
    questions: data.check.questions.map(function (q) { return resolve(q, model, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
