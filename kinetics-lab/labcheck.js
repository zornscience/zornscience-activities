// Kinetics and Collision Theory Sandbox Lab check: fills every {slot} in the question data (data.js check) from the
// lab's own collision theory (sim.js fractionAbove, effectiveEa and RT, reached through the zsa-kn:request-model event)
// printed with the lab's own number formats (the zsa-kt:request-lab event in lab.js), then hands the questions to the
// shared runner (../shared/zsa-labcheck.js). No answer is written anywhere, and no question reads the random box: each
// share and each RT is the closed-form value the energy text prints for the question's setup after the stated steps,
// and each wrong choice is a common mistake worked from the same setup.
(function () {
  "use strict";
  // The steps in the questions, read from the sliders' own limits (sim.js TEMP and EA): End sets the highest
  // temperature, Home the lowest Ea, and the Right arrow 10 times raises the temperature by 10 steps.
  var ARROWS = 10;
  // q is one question from data.js. M is the lab's model (sim.js); format is {percent, kj1, kj2} from lab.js.
  function values(q, M, format) {
    var s = q.setup, T = s.T, ea = s.ea, v = {};
    var share = function (t, e, cat) { return format.percent(M.fractionAbove(M.effectiveEa(e, !!cat), t)); };
    var rt = function (t) { return format.kj2(M.RT(t)); };
    var base = M.fractionAbove(ea, T), warm = T + ARROWS * M.TEMP.step, catEa = M.effectiveEa(ea, true);
    v.ea = format.kj1(ea); v.T = String(T);
    if (q.id === "temp") {
      var hot = M.TEMP.max;
      v.right = share(hot, ea); v.same = share(T, ea);
      v.double = format.percent(base * 2);           // the share doubled because the temperature doubled
      v.falls = share(M.TEMP.min, ea);               // the share at the coldest setting
      v.t1 = String(T); v.t2 = String(hot); v.rt1 = rt(T); v.rt2 = rt(hot);
    } else if (q.id === "ea") {
      var low = M.EA.min;
      v.right = share(T, low); v.same = share(T, ea);
      v.quarter = format.percent(base * ea / low);   // the share taken as inversely proportional to Ea
      v.high = share(T, M.EA.max);                   // the share with the highest barrier
      v.low = format.kj1(low); v.rt = rt(T);
    } else if (q.id === "catalyst") {
      v.right = share(T, ea, true); v.same = share(T, ea);
      v.twice = format.percent(base * 2);            // the share doubled because Ea is halved
      v.all = format.percent(1);                     // every collision reacts, as if the barrier were gone
      v.cat = format.kj1(catEa);
    } else if (q.id === "rt") {
      v.right = rt(warm); v.same = rt(T);
      v.joules = String(Math.round(M.R * warm));     // R times T in J/mol, not divided by 1000
      v.T = String(warm); v.R = String(M.R); v.pct = share(warm, ea);
    } else {
      v.right = share(warm, ea, true);
      v.temp = share(warm, ea);                      // the higher temperature only
      v.cat = share(T, ea, true);                    // the catalyst only
      v.start = share(T, ea);                        // neither change
      v.T = String(warm); v.rt = rt(warm); v.catEa = format.kj1(catEa);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right}" or "{right} kJ/mol" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}|kJ\/mol/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, M, format, text) {
    var slots = values(q, M, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, ARROWS: ARROWS};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="kinetics-lab"]');
  if (!root) return;
  var M, lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-kn:request-model", {detail: {receive: function (value) { M = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa-kt:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-kt-check");
  if (!M || !lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "KLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, M, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
