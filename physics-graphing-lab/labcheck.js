// Physics Graphing Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (physics.js stateAt, turnTime and fmt), then hands the questions to the shared runner (../shared/zsa-labcheck.js).
// No number is written here: every value comes from the scenario a question sets up, at the time it asks about.
(function () {
  "use strict";
  // q is one question from data.js; M is the model (physics.js). Every number is formatted with M.fmt, the readouts'
  // own formatter (two decimals and a real minus sign).
  function values(q, M) {
    var c = M.SCENARIOS.filter(function (s) { return s.id === q.setup.scenario; })[0], t = q.time;
    var st = M.stateAt(c.x0, c.v0, c.a, t), f = M.fmt, slots = {
      x: f(st.x), v: f(st.v), x0: f(c.x0), v0: f(c.v0), a: f(c.a), t: f(t), aAbs: f(Math.abs(c.a)), xAbs: f(Math.abs(st.x)),
      half: f(0.5 * c.v0 * t), sq: f(c.v0 * t * t), halfV: f(0.5 * c.a * t), end: f(M.DURATION), noA: f(c.x0 + c.v0 * t)
    };
    var turn = M.turnTime(c.v0, c.a);
    if (turn !== null) {
      slots.turn = f(turn); slots.halfTurn = f(turn / 2); slots.xTurn = f(M.stateAt(c.x0, c.v0, c.a, turn).x);
    }
    return slots;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label such as "{x} m" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, M, text) {
    var slots = values(q, M), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="physics-graphing-lab"]');
  if (!root) return;
  var lab, model, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-pg:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-pg:request-model", {detail: {receive: function (api) { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-pg-labcheck");
  if (!lab || !model || !runner || !data || !mount) return;
  if (new URLSearchParams(location.search).get("check") !== "1") return; // Without ?check=1 the lab looks as it always has.
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "PHLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: true,
    questions: data.check.questions.map(function (q) { return resolve(q, model, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
