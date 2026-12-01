// Isotope Sorting Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-iso:request-lab event) for the Lab check sample, then hands the questions to
// the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: the counts, percents and averages come
// from model.generate(seed) and model.bigSample(), the same functions the lab's own screens use.
(function () {
  "use strict";
  // The numbers for every question, from the Lab check sample. name(key) gives an element's name in the page language.
  function values(model, seed, name) {
    var s = model.generate(seed), iso = s.isotopes, f2 = function (v) { return v.toFixed(2); };
    var label = function (i) { return s.element.symbol + "-" + iso[i].massNumber; };
    var byCount = [0, 1, 2].sort(function (a, b) { return s.counts[b] - s.counts[a]; });
    var common = byCount[0], second = byCount[1], rare = byCount[2];
    // Question 1: the first atom of the middle isotope, so the two wrong isotopes are one lighter and one heavier.
    var k = s.atoms.indexOf(1);
    var masses = iso.map(function (i) { return i.mass; });
    var simple = (masses[0] + masses[1] + masses[2]) / 3;
    var v = {
      element: name(s.element.key), n: String(k + 1), mass: iso[1].mass.toFixed(3),
      right: label(1), lighter: label(0), heavier: label(2), lighterMass: iso[0].mass.toFixed(3), heavierMass: iso[2].mass.toFixed(3),
      size: String(s.size), common: label(common), commonCount: String(s.counts[common]), commonMassNumber: String(iso[common].massNumber),
      second: label(second), secondCount: String(s.counts[second]),
      rare: label(rare), rareCount: String(s.counts[rare]), rarePct: f2(s.counts[rare] / s.size * 100),
      countPct: f2(s.counts[rare]), flipped: f2(s.size / s.counts[rare] * 100), third: f2(100 / 3),
      avg: f2(s.sampleAverage), simple: f2(simple), commonMass: f2(iso[common].mass), percentSum: f2(s.sampleAverage * 100),
      big: "10,000", robot: f2(model.bigSample(s, 10000).average), periodic: f2(s.periodicValue)
    };
    ["avg", "simple", "commonMass", "percentSum"].forEach(function (key) { v[key + "Amu"] = v[key] + " amu"; });
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{commonCount}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // q is one question from data.js; text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, slots, text) {
    var tr = function (s) { return words(s) ? text(s) : s; };
    var out = {id: q.id, title: tr(q.title), setup: q.setup}, feedback = {};
    out.question = fill(tr(q.question), slots);
    out.choices = q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; });
    Object.keys(q.feedback).forEach(function (key) {
      // The isotope mix-ups name the isotope the student picked.
      var extra = q.id === "isotope" && (key === "lighter" || key === "heavier")
        ? {other: slots[key], otherMass: slots[key + "Mass"]} : {};
      feedback[key] = fill(tr(q.feedback[key]), Object.assign({}, slots, extra));
    });
    out.feedback = feedback;
    out.explanation = fill(tr(q.explanation), slots);
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="isotope-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-iso:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("isotope-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-iso-check");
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
      mount: mount, labels: labels, activity: "ISLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-iso:language", build);
}());
