// Photoelectric Effect Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-pe:request-lab event) for the Lab check run number, then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No metal, wavelength, frequency or energy is written here: Metal X
// and the two wavelengths come from model.generate(seed), the frequencies and energies from model.light() and
// model.kinetic(), as in the lab.
(function () {
  "use strict";
  var NAMES = {cs: ["Cesium", "cesium"], k: ["Potassium", "potassium"], na: ["Sodium", "sodium"], ba: ["Barium", "barium"],
    ca: ["Calcium", "calcium"], mg: ["Magnesium", "magnesium"], zn: ["Zinc", "zinc"]};
  // The values for every question, from the Lab check run number. text(english) gives the page language, so the metal
  // names in the slots are translated too.
  function values(model, seed, text) {
    text = text || function (s) { return s; };
    var run = model.generate(seed);
    var cap = function (id) { return text(NAMES[id][0]); }, low = function (id) { return text(NAMES[id][1]); };
    var freq = function (id) { return model.sci(model.nu0(id)) + " s⁻¹"; };
    // Threshold frequency of Metal X: the threshold wavelength and the frequency mistakes.
    var l0 = model.METALS[run.metal].threshold, T = model.light(l0);
    var out = {l0: String(l0), l1: String(l0 + 1), m0: T.meters.right, nu0: freq(run.metal),
      nu0Flip: T.frequency.flip, nu0Times: T.frequency.times, nu0Nm: T.frequency.nm,
      aCap: cap(run.metal), aLow: low(run.metal)};
    // Identify Metal X: the other unknown metals, each with its own table threshold frequency.
    model.UNKNOWNS.filter(function (id) { return id !== run.metal; }).forEach(function (id, i) {
      out["w" + (i + 1) + "Cap"] = cap(id); out["w" + (i + 1) + "Low"] = low(id); out["w" + (i + 1) + "Nu"] = freq(id);
    });
    // Kinetic energy at the part 3 wavelength.
    var K = model.kinetic(run.metal, run.test);
    out.test = String(run.test); out.nu = model.light(run.test).frequency.right; out.diff = K.text.diff;
    out.keRight = K.text.right; out.keForgot = K.text.forgot; out.keAdded = K.text.added; out.keSwap = K.text.swap;
    // The long wavelength that frees no electrons.
    out.long = String(run.long); out.nuLong = model.light(run.long).frequency.right;
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{keRight}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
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
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, NAMES: NAMES};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="photoelectric-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-pe:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-pe:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-pe-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  var open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  var version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    var text = function (s) { return i18n.text(s); };
    var slots = values(lab.model, lab.seed, text), labels = {};
    Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount: mount, labels: labels, activity: "PELC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-pe:language", build);
}());
