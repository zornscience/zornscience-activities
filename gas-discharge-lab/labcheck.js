// Gas Discharge Tube Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-gd:request-lab event) for the Lab check run number, then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No gas, wavelength or energy is written here: the unknown tubes come
// from model.generate(seed), the lines from model.GASES and the energy from model.light(), as in the lab.
(function () {
  "use strict";
  var NAMES = {h: ["Hydrogen", "hydrogen"], he: ["Helium", "helium"], ne: ["Neon", "neon"], hg: ["Mercury", "mercury"], na: ["Sodium", "sodium"]};
  // The values for every question, from the Lab check run number. text(english) gives the page language, so the gas
  // names in the slots are translated too.
  function values(model, seed, text) {
    text = text || function (s) { return s; };
    var run = model.generate(seed);
    var cap = function (id) { return text(NAMES[id][0]); }, low = function (id) { return text(NAMES[id][1]); };
    var list = function (tube) { return model.wavelengths(run, tube).join(", "); };
    var out = {aCap: cap(run.a), aLow: low(run.a), aLines: list("a"), bLines: list("b"),
      neCount: String(model.GASES.ne.lines.length), neLines: model.GASES.ne.lines.map(function (l) { return l[0]; }).join(", ")};
    // Unknown A: three other gases, each with a line Unknown A does not have.
    model.ORDER.filter(function (id) { return id !== run.a; }).slice(0, 3).forEach(function (id, i) {
      out["w" + (i + 1) + "Cap"] = cap(id); out["w" + (i + 1) + "Low"] = low(id);
      out["w" + (i + 1) + "Line"] = String(model.missingLine(run, "a", id));
    });
    // Unknown B: the right pair, and three pairs that each swap in one gas that is not in it.
    var b = run.b, others = model.ORDER.filter(function (id) { return b.indexOf(id) < 0; });
    var pairs = [b, [b[0], others[0]], [others[1], b[1]], [others[2], b[0]]];
    pairs.forEach(function (p, i) {
      var sorted = p.slice().sort(function (x, y) { return model.ORDER.indexOf(x) - model.ORDER.indexOf(y); });
      out["p" + i + "a"] = cap(sorted[0]); out["p" + i + "b"] = low(sorted[1]);
    });
    out.r1Low = low(b[0]); out.r2Low = low(b[1]);
    others.forEach(function (id, i) { out["x" + (i + 1) + "Low"] = low(id); out["x" + (i + 1) + "Line"] = String(model.missingLine(run, "b", id)); });
    // The energy of the brightest line of Unknown A.
    var nm = model.brightest(run.a), L = model.light(nm);
    out.line = String(nm); out.meters = L.meters.right; out.nu = L.frequency.right;
    out.eRight = L.energy.right; out.eDivide = L.energy.divide; out.eLambda = L.energy.lambda; out.eNm = L.energy.nm;
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{eRight}" has nothing to translate).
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
  var root = document.querySelector('[data-zsa-activity="gas-discharge-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-gd:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-gd:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-gd-check");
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
      mount: mount, labels: labels, activity: "GDLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-gd:language", build);
}());
