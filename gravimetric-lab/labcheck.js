// Gravimetric Analysis Lab check: fills in every {slot} in the question data (data.js check) from the lab's own model
// (model.js, handed over by lab.js through the zsa-gv:request-lab event) and the lab's own number formats, then hands
// the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: every number starts
// from model.readings(unknown), the masses the balance shows.
(function () {
  "use strict";
  // The numbers for one unknown ("Na" or "K"). Each balance reading is first rounded to what the balance shows
  // (format.g3, three decimals), and every derived value is worked out from those shown readings, as a student with a
  // calculator would. format is {g3, mol5, mm2}: grams to 0.001 g, moles to 5 decimals, molar mass to 0.01 g/mol.
  function values(model, format, unknown) {
    var r = model.readings(unknown), g3 = format.g3, mol5 = format.mol5, mm2 = format.mm2;
    function shown(v) { return Number(g3(v)); }
    var empty = shown(r.empty), withSample = shown(r.withSample), paper = shown(r.paper);
    var first = shown(r.first), constant = shown(r.constant);
    var precip = shown(constant - paper), precipFirst = shown(first - paper), sample = model.sample, caco3 = model.caco3;
    return {
      // Readings and question 1 (mass by difference)
      empty: g3(empty), withSample: g3(withSample), paper: g3(paper), first: g3(first), constant: g3(constant),
      mass: g3(withSample - empty), sum: g3(withSample + empty),
      // Question 2 (constant mass)
      water: g3(first - constant), zero: g3(0),
      // Question 3 (mass of the precipitate)
      precip: g3(precip), precipFirst: g3(precipFirst), sampleMass: g3(sample),
      // Question 4 (moles from the 1 to 1 mole ratio)
      caco3: mm2(caco3), nCaCO3: mol5(precip / caco3), nNoPaper: mol5(constant / caco3), nSample: mol5(sample / caco3),
      nDouble: mol5(2 * precip / caco3),
      // Question 5 (identify the unknown)
      mm: mm2(sample / (precip / caco3)), mmNoPaper: mm2(sample / (constant / caco3)), mmFirst: mm2(sample / (precipFirst / caco3)),
      mmHalf: mm2(sample / (2 * precip / caco3)),
      li: mm2(model.molar.Li), na: mm2(model.molar.Na), k: mm2(model.molar.K)
    };
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // q is one question from data.js (already in the page language). Returns the question the runner shows.
  function resolve(q, model, format) {
    var slots = values(model, format, q.setup.unknown), feedback = {};
    var out = {id: q.id, title: q.title, setup: q.setup, question: fill(q.question, slots)};
    out.choices = q.choices.map(function (c) { return [c[0], fill(c[1], slots), c[2]]; });
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(q.feedback[key], slots); });
    out.feedback = feedback;
    out.explanation = fill(q.explanation, slots);
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="gravimetric-lab"]');
  if (!root) return;
  var lab, runner, data;
  root.dispatchEvent(new CustomEvent("zsa-gv:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  var mount = root.querySelector("#zsa-gv-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  runner.create(root, {
    mount: mount, labels: data.check.labels,
    questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format); }),
    activity: "GRLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    setup: function (q) { lab.setup(q.setup); }
  });
}());
