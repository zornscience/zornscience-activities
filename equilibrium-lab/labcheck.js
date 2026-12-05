// Equilibrium Sandbox Lab check: fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js K(), equilibrium() and rates()), its starting state, the step of the + / - 0.10 mol buttons, the slider
// limits, the pressure tile's formula and the readout formats, all reached through the zsa-eq2:request-lab event in
// lab.js. Then it hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere:
// each right choice is the tile or rate number the lab shows after the question's steps, printed the way the lab
// prints it, and each wrong choice is a common mistake worked from the same state.
(function () {
  "use strict";
  // Qc = [NO₂]² / [N₂O₄] for amounts a (N₂O₄) and b (NO₂) in mol and the volume v in L.
  function quotient(a, b, v) { return Math.pow(b / v, 2) / (a / v); }
  // A setting as the lab's sliders show it, with no trailing zeros (a volume in L or a temperature in K).
  function plain(x) { return String(Number(x.toFixed(2))); }
  // q is one question from data.js. lab is what zsa-eq2:request-lab hands over: {model, start, dose, pressure, format,
  // limits}. Every question starts at the lab's starting equilibrium; start is the amounts before it settles.
  function values(q, lab) {
    var M = lab.model, f = lab.format, st = lab.start, eq = M.equilibrium(st.a, st.b, st.v, st.t);
    var a = eq.a, b = eq.b, v = st.v, t = st.t, K = M.K(t), state = {a: a, b: b, v: v, t: t};
    var v1 = lab.limits.v[0], ratio = v / v1, out = {t: plain(t), v: plain(v), v1: plain(v1), ratio: plain(ratio)};
    if (q.id === "reactant") {
      // The lab adds one step at a time, as the student presses the button.
      var a2 = a;
      for (var i = 0; i < q.presses; i++) a2 += lab.dose;
      var right = quotient(a2, b, v);
      out.right = f.q(right); out.same = f.k(K); out.wrongSide = f.q(quotient(a, b + (a2 - a), v)); out.flip = f.q(K / right);
      out.presses = String(q.presses); out.n = (a2 - a).toFixed(2);
      out.nA = f.conc(a / v); out.nA2 = f.conc(a2 / v); out.nB = f.conc(b / v);
    } else if (q.id === "squeeze") {
      var squeezed = lab.pressure({a: a, b: b, v: v1, t: t});
      out.right = f.p(squeezed); out.same = f.p(lab.pressure(state));
      out.inverse = f.p(squeezed / (ratio * ratio)); out.squared = f.p(squeezed * ratio);
      out.start = out.same; out.nTotal = (a + b).toFixed(3);
    } else if (q.id === "heat") {
      var t1 = lab.limits.t[1];
      out.right = f.k(M.K(t1)); out.same = f.k(K); out.cooled = f.k(M.K(lab.limits.t[0])); out.inverse = f.k(1 / M.K(t1));
      out.t1 = plain(t1); out.qc = f.q(quotient(a, b, v));
    } else if (q.id === "rates") {
      var r = M.rates(state);
      out.right = f.rate(r.reverse); out.zero = f.rate(0);
      out.noKc = f.rate(r.forward / K);         // the forward rate with Kc left out
      out.first = f.rate(r.reverse / (b / v));  // NO₂ treated as first order
      out.fwd = f.rate(r.forward); out.a = f.conc(a / v); out.b = f.conc(b / v);
    } else {
      out.right = f.k(K); out.qc = f.q(quotient(a, b, v1)); out.fifth = f.k(K / ratio); out.squared = f.k(K * ratio * ratio);
    }
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right}" or "{right} atm" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "").replace(/\batm\b/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, lab, text) {
    var slots = values(q, lab), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, quotient: quotient};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="equilibrium-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-eq2:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-eqs-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "EQLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab, text); }),
    // Every question starts from the same state: the default equilibrium, N₂O₄ in the substance menu, paused.
    setup: function () { lab.setup(); }
  });
}());
