// Equipotential Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js FieldModel.sample, preset and format), then hands the questions to the shared runner
// (../shared/zsa-labcheck.js). No reading is written here, and no constant such as k is copied: a voltage at a
// distance r comes from sampling a one-charge list.
(function () {
  "use strict";
  // F is the model (FieldModel). Points are as the position readout shows them: y measured up from the bottom of the
  // 40 cm grid, while the model stores y downward.
  function values(q, F) {
    function at(name, x, y) { return F.sample(F.preset(name), x, 40 - y); }
    function V(name, x, y) { return at(name, x, y).v; }
    function E(name, x, y) { var s = at(name, x, y); return Math.hypot(s.ex, s.ey); }
    function Vr(r) { return F.sample([{x: 0, y: 0, q: 0.1}], r, 0).v; } // a +0.10 nC charge, r cm away
    var v = F.format.voltage, e = function (n) { return F.format.field(n, 0); };
    if (q.id === "closer") return {right: v(V("single", 40, 20)), squared: v(4 * V("single", 50, 20)), falls: v(V("single", 50, 20) / 2), start: v(V("single", 50, 20))};
    if (q.id === "field") return {right: e(E("single", 50, 20)), half: e(E("single", 40, 20) / 2), same: e(E("single", 40, 20)),
      grows: e(4 * E("single", 40, 20)), vNear: v(V("single", 40, 20)), vFar: v(V("single", 50, 20))};
    if (q.id === "dipole") return {right: e(E("dipole", 30, 20)), zero: e(0), one: e(E("single", 40, 20)), volt: v(V("single", 40, 20)), v: v(V("dipole", 30, 20))};
    if (q.id === "like") return {right: v(V("like", 30, 20)), zero: v(0), one: v(V("single", 40, 20)), twenty: v(V("single", 50, 20)), e: e(E("like", 30, 20))};
    if (q.id === "around") return {right: v(V("single", 30, 34)), zero: v(0), path: v(Vr(28)), straight: v(Vr(Math.hypot(14, 14))), d: "14"};
    return {};
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label such as "{right} V" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, F, text) {
    var slots = values(q, F), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="equipotential-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-eq:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-eq-labcheck");
  if (!lab || !runner || !data || !mount || typeof FieldModel === "undefined") return;
  if (new URLSearchParams(location.search).get("check") !== "1") return; // Without ?check=1 the lab looks as it always has.
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "ELC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: true,
    questions: data.check.questions.map(function (q) { return resolve(q, FieldModel, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
