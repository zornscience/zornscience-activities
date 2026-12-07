// Is This Water Safe? Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-ws:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: every concentration, volume
// and tap letter comes from model.generate(seed) and model.results(), the same functions the lab uses.
(function () {
  "use strict";
  // The numbers and tap letters for every question, from the Lab check run number.
  function values(model, seed) {
    var f = model.fmt, run = model.generate(seed), w = model.results(run);
    var tap = function (role) { return model.byRole(run, role); };
    var trap = tap("trap"), over = tap("over"), safe = tap("safe");
    var letters = function (list) { return list.map(function (x) { return x.tap; }).sort(); };
    var above = letters(run.taps.filter(function (x) { return w.verdict[x.tap] === "above"; }));
    var onScaleAbove = letters([tap("over"), tap("high")]);
    var overRange = letters(model.overRange(run));
    var m = function (x) { return f.molar(x); };
    return {
      // Question 1: the limit in mol/L
      limit: f.molar(w.limit.right, 2), mg: f.molar(w.limit.mistakes.mg, 2), times: f.molar(w.limit.mistakes.times, 2), grams: f.molar(w.limit.mistakes.grams, 2),
      // Question 2: the first dilution
      step1: m(w.step1.right), flipped: m(w.step1.mistakes.flipped), added: m(w.step1.mistakes.added), water: m(w.step1.mistakes.water),
      // Question 4: the tap that looks safe
      tap: trap.tap, r: f.units(trap.diluted), c: f.units(trap.conc),
      forgot: m(w.trap.mistakes.forgot), divided: m(w.trap.mistakes.divided), four: m(w.trap.mistakes.four),
      // Question 5: which taps are above the limit
      f1: above[0], f2: above[1], f3: above[2], o1: onScaleAbove[0], o2: onScaleAbove[1], r1: overRange[0], r2: overRange[1],
      over: over.tap, overC: f.units(over.conc), safe: safe.tap, safeC: f.units(safe.conc)
    };
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just a number and its unit, "{c}" or "{limit}", has
  // nothing to translate: numbers and units stay as written in Spanish).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "").replace(/\b(mol|mL|L)\b/g, "")); }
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
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="water-safe-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ws:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ws:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-ws-check");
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
      mount: mount, labels: labels, activity: "WSLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-ws:language", build);
}());
