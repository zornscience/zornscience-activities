// Molar Volume of Hydrogen Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's
// own model (model.js, reached through the zsa-mv:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: every reading, pressure
// and volume comes from model.generate(seed, options) and model.results(), the same functions the lab uses.
(function () {
  "use strict";
  // The numbers for every question, from the Lab check run number.
  function values(model, seed) {
    var f = model.fmt;
    var run = model.generate(seed, {bubble: false}), w = model.results(run), m = w.mistakes;
    var air = model.results(model.generate(seed, {bubble: true}));
    // Numbers only: the question data adds the units, so the lab's own feedback sentences can be used word for word.
    return {
      // Question 1: moles of hydrogen
      grams: f.grams(run.mass), mol: f.moles(w.molH2), h2: f.moles(m.moles.h2), times: f.moles(m.moles.times), double: f.moles(m.moles.double),
      // Question 2: pressure of the dry hydrogen
      bar: String(run.bar), vapor: f.mmHg(run.vapor), t: String(run.temp), p: f.mmHg(w.pH2),
      barometer: f.mmHg(m.pressure.barometer), added: f.mmHg(m.pressure.added), standard: f.mmHg(m.pressure.standard),
      // Question 3: volume at STP
      v: f.mL(run.volume), tk: String(w.tK), stp: f.stp(w.stpmL), noVapor: f.stp(m.stp.noVapor), celsius: f.stp(m.stp.celsius), flipped: f.stp(m.stp.flipped),
      // Question 4: molar volume
      stpL: (w.stpmL / 1000).toPrecision(3), molar: f.molar(w.molar), room: f.molar(m.molar.room), milliliters: f.molar(m.molar.milliliters),
      inverse: f.molar(m.molar.flipped),
      // Question 5: the air bubble
      airMolar: f.molar(air.molar)
    };
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just a number and its unit, "{mol} mol", has nothing to
  // translate: units stay as written in Spanish).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "").replace(/\b(mol|mmHg|mL|L)\b/g, "")); }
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
  var root = document.querySelector('[data-zsa-activity="molar-volume-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-mv:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-mv:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-mv-check");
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
      mount: mount, labels: labels, activity: "MVLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-mv:language", build);
}());
