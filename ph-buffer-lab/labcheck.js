// pH & Buffer Lab check: fills every {slot} in the question data (data.js check) from the lab's own model (chem.js
// explore(), hh(), stress(), PAIRS, SOLUTES, INDICATORS and bestIndicator(), reached with the lab's pH format through
// the zsa-pb:request-lab event), then hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer
// is written anywhere: each right choice is the readout the lab shows for the question's setup, printed the way the lab
// prints every pH (two decimals), and each wrong choice is a common mistake worked from the same setup.
(function () {
  "use strict";
  // A setup concentration as the printed sheet writes it: 0.10, 0.010.
  function conc(v) { return Number(v).toPrecision(2); }
  // q is one question from data.js. model is chem.js; format is {ph}; text(english) gives the page language.
  function values(q, model, format, text) {
    var s = q.setup, ph = format.ph, sci = model.scientific, v = {};
    if (q.id === "weak") {
      var ka = model.SOLUTES[s.solute].k, r = model.explore(s.solute, s.conc);
      v.right = ph(r.pH); v.strong = ph(-Math.log10(s.conc)); v.poh = ph(r.pOH); v.noRoot = ph(-Math.log10(ka * s.conc));
      v.c = conc(s.conc); v.ka = sci(ka); v.x = sci(Math.sqrt(ka * s.conc)); v.percent = ph(r.ionized);
    } else if (q.id === "base") {
      var b = model.explore(s.solute, s.conc);
      v.right = ph(b.pH); v.noFactor = ph(14 + Math.log10(s.conc)); v.poh = ph(b.pOH); v.acid = ph(-Math.log10(s.conc));
      v.c = conc(s.conc); v.oh = sci(b.oh); v.factor = String(model.SOLUTES[s.solute].factor);
    } else if (q.id === "hh") {
      var p = model.PAIRS[s.pair], ratio = s.a / s.ha, right = model.hh(s.pair, s.ha, s.a);
      v.right = ph(right); v.noLog = ph(p.pKa); v.flip = ph(model.hh(s.pair, s.a, s.ha)); v.addRatio = ph(p.pKa + ratio);
      v.pair = p.acid + " / " + p.base; v.ha = conc(s.ha); v.a = conc(s.a); v.pKa = ph(p.pKa);
      v.ratio = conc(ratio); v.log = ph(Math.log10(ratio)); v.fold = String(Number((s.ha / s.a).toPrecision(2))); v.drop = ph(p.pKa - right);
    } else if (q.id === "stress") {
      var acid = model.stress(s.pair, s.capacity, q.added, 0);
      v.right = ph(acid.buffer.pH); v.water = ph(acid.water.pH);
      v.before = ph(model.stress(s.pair, s.capacity, 0, 0).buffer.pH); v.base = ph(model.stress(s.pair, s.capacity, 0, q.added).buffer.pH);
      v.ha = sci(acid.ha); v.a = sci(acid.a);
    } else {
      // The right indicator is the lab's own bestIndicator(); the other three, from the lowest pKa up, are the acidic,
      // the neutral and the high choice.
      var target = Number(s.equivalence), best = model.bestIndicator(target);
      var others = model.INDICATORS.filter(function (x) { return x.id !== best.id; }).sort(function (x, y) { return x.pKa - y.pKa; });
      v.target = ph(target); v.right = text(best.name); v.rightPka = ph(best.pKa); v.gap = ph(Math.abs(best.pKa - target));
      v.acid = text(best.acid); v.base = text(best.base);
      ["acidic", "neutral", "high"].forEach(function (key, i) { v[key] = text(others[i].name); v[key + "Pka"] = ph(others[i].pKa); });
      v.highGap = ph(others[2].pKa - target);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(q, model, format, text), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, conc: conc};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="ph-buffer-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-pb:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-pb-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "PBLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
