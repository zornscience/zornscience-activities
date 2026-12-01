// Gas Laws Sandbox Lab check: fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js solve(), reached with the lab's readout format through the zsa-gs:request-lab event), then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: each right answer is the
// readout the lab shows after the question's setup and the typed value, printed to 3 significant figures as the
// readouts print it, and each wrong choice is a common mistake worked from the same setup.
(function () {
  "use strict";
  // The kelvin temperature for a value given in °C, K = °C + 273, as on the printed sheet and in the lab's STANDARD.
  var KELVIN = 273;
  // The value the student types: step.value, or a temperature given in °C converted to kelvin.
  function typed(step) { return step.celsius === undefined ? step.value : step.celsius + KELVIN; }
  // q is one question from data.js; model is {solve}; format is {sig3}. The start is the setup's state (V from
  // PV = nRT) and after is the state once the typed value is entered: the other free variable follows, as in the lab.
  function values(q, model, format) {
    var f = format.sig3, solve = model.solve, s = q.setup, x = typed(q.step);
    var start = {P: s.P, T: s.T, n: s.n};
    start.V = solve(start, "V");
    var after = Object.assign({}, start);
    after[q.step.key] = x;
    after[q.read] = solve(after, q.read);
    var changed = function (change) { return Object.assign({}, start, change); };
    var v = {right: f(after[q.read]), step: String(x), same: f(start[q.read]), t0: String(start.T)};
    if (q.id === "boyle") {
      v.mult = f(start.V * x); v.sub = f(start.V - x); v.pv = f(start.P * start.V); v.p = f(x);
    } else if (q.id === "kelvin") {
      v.c = String(q.step.celsius); v.k = String(x);
      v.celsius = f(solve(changed({T: q.step.celsius}), "V"));   // the Celsius number typed as if it were kelvin
      v.inverse = f(start.V * start.T / x);                       // V/T upside down: V shrinks
    } else if (q.id === "gaylussac") {
      v.inverse = f(start.P * start.T / x); v.volume = f(start.V); v.p0 = f(start.P);
    } else if (q.id === "avogadro") {
      v.inverse = f(start.V / x); v.add = f(start.V + x); v.n0 = f(start.n); v.n = f(x);
    } else {
      v.inverse = f(start.V * start.T / x);
      v.onebar = f(solve(changed({P: 1, T: x}), "V"));              // the same gas at 1 atm
      v.p = f(start.P); v.n = f(start.n); v.v0 = f(start.V);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} L" or "{right} atm" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}|\batm\b/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(q, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, typed: typed, KELVIN: KELVIN};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="gas-laws"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-gs:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-gs-check");
  if (!lab || !runner || !data || !data.check || !i18n || !mount) return;
  var version = document.querySelector('meta[name="zsa-version"]').content;
  // ?check=1 opens the Lab check; without it the Lab check is a closed section below the lab.
  var open = new URLSearchParams(location.search).get("check") === "1";
  function build() {
    var text = function (s) { return i18n.text(s); }, labels = {};
    Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount: mount, labels: labels, activity: "GALC", version: version, open: open,
      questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // The EN / ES toggle switches the lab's language in place, so the check rebuilds itself in the new language, open or
  // closed as it was. The shared runner carries its answers and position over (and shows the feedback again in the
  // new language).
  root.addEventListener("zsa-gs:language", function () {
    var section = mount.querySelector(".zsa-labcheck");
    open = !!(section && section.open);
    build();
  });
}());
