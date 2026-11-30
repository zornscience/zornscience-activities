// Calorimetry & Enthalpy Lab check: fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js metal() and neutral(), reached with the lab's number formats through the zsa-cal:request-lab event), then
// hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: each final
// temperature is the one the lab computes for the question's setup, printed the way the thermometer (two decimals) or
// the Measured temperatures table (three decimals) prints it, and each wrong choice is a common mistake worked from the
// same setup.
(function () {
  "use strict";
  // The specific heat of water and of the solutions in the lab, J/(g·°C), as in model.js and the lab's own text.
  var WATER = 4.184;
  // A heat capacity or a specific heat as a plain number: 19.25, 418.4, 4.184.
  function plain(v, d) { return String(Number(v.toFixed(d === undefined ? 2 : d))); }
  // q is one question from data.js and base is question 1's setup. model is {metal, neutral}; format is {t2, t3}.
  function values(q, base, model, format) {
    var s = q.setup, t2 = format.t2, t3 = format.t3, v = {};
    if (s.experiment === "acid") {
      var r = model.neutral(s.av, s.ac, s.bv, s.bc, s.initial), nA = s.av * s.ac / 1000, nB = s.bv * s.bc / 1000;
      var mass = s.av + s.bv, perMol = r.q / r.n;   // J released per mole of H₂O formed
      var warm = function (n) { return s.initial + n * perMol / (mass * WATER); };
      v.right = t2(r.final);
      v.excess = t2(warm(Math.max(nA, nB)));   // the reactant in excess used as if it all reacted
      v.sum = t2(warm(nA + nB));               // both reactants' moles added
      v.sign = t2(s.initial - r.q / (mass * WATER));   // the solution cooling instead of warming
      v.nA = nA.toFixed(3); v.nB = nB.toFixed(3); v.n = r.n.toFixed(3); v.dH = plain(perMol / 1000, 1);
      v.qkJ = (r.q / 1000).toFixed(3); v.q = r.q.toFixed(1); v.mass = String(mass); v.c = plain(WATER, 3);
      v.dT = t3(r.final - s.initial);
      return v;
    }
    var m = s.mass, cm = Number(s.metal), tm = s.hot, w = s.water, tw = s.initial, f = model.metal(m, cm, tm, w, tw);
    v.tw = String(tw); v.tm = String(tm); v.mass = String(m);
    v.Cm = plain(m * cm); v.Cw = plain(w * WATER);
    if (q.id === "balance") {
      v.right = t2(f); v.average = t2((tm + tw) / 2); v.massOnly = t2((m * tm + w * tw) / (m + w)); v.hot = t2(tm);
    } else if (q.id === "sign") {
      v.right = t3(f - tm); v.flip = t3(tm - f); v.water = t3(f - tw); v.negWater = t3(tw - f);
      v.final = t3(f); v.tm = t3(tm); v.q = (w * WATER * (f - tw)).toFixed(1);
    } else if (q.id === "mass") {
      var b = model.metal(base.mass, Number(base.metal), base.hot, base.water, base.initial) - base.initial;
      v.right = t3(f - tw); v.double = t3(2 * b); v.same = t3(b); v.final = t3(f); v.baseMass = String(base.mass);
    } else {
      v.right = t2(f); v.mirror = t2(tw + (tw - f)); v.same = t2(tw); v.avg = t2((tm + tw) / 2);
      v.dTw = t3(tw - f); v.dTm = t3(f - tm);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} °C" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, base, model, format, text) {
    var slots = values(q, base, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, WATER: WATER};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="calorimetry-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-cal:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-cal-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "CALC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, data.check.base, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
