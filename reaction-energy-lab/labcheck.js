// Reaction Energy Lab check: fills every {slot} in the question data (data.js check) from the lab's own model (chem.js,
// reached through zsa-re:request-model) with the lab's number formats (the zsa-re:request-lab event in lab.js), then hands
// the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: each right choice is
// the number the lab prints for the question's setup (Total q, Σ ΔH, the ΔH line after Check, the water temperatures),
// and each wrong choice is a common mistake worked from the same setup.
(function () {
  "use strict";
  // A setup temperature as the lab's inputs hold it, with the lab's minus sign: -10 is "−10".
  function temp(n) { return String(n).replace(/^-/, "−"); }
  // The Cooling curve Lab check (CCLC): every number from model.cooling for the question's setup, as the lab prints it
  // (temperatures to 0.1 °C with the lab's minus sign; the flat segment's length to the nearest 10 s, as in the line
  // "The temperature held at ... for about ... s."). The mass question doubles the setup's mass.
  function flatSeconds(c) { return String(Math.round(c.flat / 10) * 10); }
  function coolValues(q, model, format) {
    var s = q.setup, one = format.one, c = model.cooling(s.substance, s.mass, !!s.supercool), v = {};
    v.mass = String(s.mass); v.start = one(c.start); v.bath = one(c.bath); v.fp = one(c.freezing); v.end = one(c.endReading);
    if (c.dip) { v.dip = one(c.dip.temp); v.avg = one((c.dip.temp + c.freezing) / 2); }
    if (q.id === "mass") {
      var twice = model.cooling(s.substance, s.mass * 2, !!s.supercool);
      v.mass2 = String(s.mass * 2); v.d1 = flatSeconds(c); v.d2 = flatSeconds(twice); v.dh = String(Math.round(c.flat / 20) * 10);
    }
    return v;
  }
  // q is one question from data.js. model is chem.js; format is {sig, kJ, one} from lab.js.
  function values(q, model, format) {
    var s = q.setup, sig = format.sig, kJ = format.kJ, one = format.one, v = {};
    if (s.mode === "cooling") return coolValues(q, model, format);
    if (s.mode === "heating") {
      var h = model.heating(s.mass, s.start, s.end, s.startPhase || "auto", s.endPhase || "auto", s.course);
      var seg = function (letter) { var row = h.rows.filter(function (r) { return r.segment === letter; })[0]; return row ? row.q : 0; };
      v.mass = sig(s.mass); v.start = temp(s.start); v.end = temp(s.end);
      v.right = kJ(h.total);
      if (q.id === "warm") {
        v.noMelt = kJ(seg("A") + seg("C"));      // the melting step left out
        v.meltOnly = kJ(seg("B"));               // only the melting step
        v.noIce = kJ(seg("B") + seg("C"));       // the ice never warmed
        v.segA = sig(seg("A")); v.segB = sig(seg("B")); v.segC = sig(seg("C"));
      } else {
        var c = model.constants(s.course);
        v.plus = kJ(-h.total);                   // condensing taken as positive
        v.zero = sig(0);                         // q = mcΔT with ΔT = 0
        v.unit = sig(h.total);                   // the J value read as kJ
        v.vap = String(c.vap); v.qJ = sig(h.total);
        v.fus = kJ(-(s.mass * c.fus));           // the heat of fusion by mistake
      }
      return v;
    }
    if (s.mode === "hess") {
      var set = model.HESS[s.rxn], steps = set.steps, sol = set.solution;
      var sum = function (scales) { return one(model.combine(steps, scales).dh); };
      v.right = sum(sol);
      v.noRev = sum(sol.map(Math.abs));          // nothing reversed
      v.noMult = sum(sol.map(Math.sign));        // nothing multiplied
      v.wrongRev = sum(sol.map(function (n) { return -n; }));   // the other steps reversed
      v.s1 = one(steps[0].dh * sol[0]); v.m2 = String(sol[1]); v.d2 = one(steps[1].dh);
      v.s2 = one(steps[1].dh * sol[1]); v.s3 = one(steps[2].dh * sol[2]);
      return v;
    }
    if (s.mode === "bonds") {
      var r = model.BOND_RXNS[s.rxn], b = model.bonds(s.rxn), half = {};
      Object.keys(r.formed).forEach(function (k) { half[k] = k === "O-H" ? r.formed[k] / 2 : r.formed[k]; });
      // The lab's ΔH line after Check: sums with 4 significant figures, the difference with 3.
      v.right = sig(b.dh); v.swap = sig(-b.dh); v.measured = sig(r.measured);
      v.noWater = sig(b.broken - model.bondSum(half));   // the 2 in front of H₂O left out
      v.broken = sig(b.broken, 4); v.formed = sig(b.formed, 4);
      return v;
    }
    var p = model.PROCESSES[s.rxn];
    v.start = one(p.start); v.end = one(p.end); v.dT = one(p.end - p.start);
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} kJ", a slot and a unit, has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}|\bkJ\b/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(q, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, temp: temp, coolValues: coolValues};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="reaction-energy-lab"]');
  if (!root) return;
  var model, lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-re:request-model", {detail: {receive: function (api) { model = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-re:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-re-check"), coolMount = root.querySelector("#zsa-re-cool-check");
  if (!model || !lab || !runner || !data || !mount || !coolMount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  // ?check=1 opens the Lab check for the mode the page opens in: the RLC one, or the Cooling curve one with ?mode=cooling.
  var params = new URLSearchParams(location.search), version = document.querySelector('meta[name="zsa-version"]').content;
  var coolPage = params.get("mode") === "cooling", wanted = params.get("check") === "1";
  runner.create(root, {
    mount: mount, labels: labels, activity: "RLC", version: version,
    open: wanted && !coolPage,
    questions: data.check.questions.map(function (q) { return resolve(q, model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
  // The Cooling curve check (CCLC, registry id 46) has its own questions and code; lab.js shows only the one for the mode.
  runner.create(root, {
    mount: coolMount, labels: labels, activity: "CCLC", version: version,
    open: wanted && coolPage,
    questions: data.coolCheck.questions.map(function (q) { return resolve(q, model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
