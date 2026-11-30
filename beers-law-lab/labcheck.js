// Beer's Law Spectrophotometer Lab check: fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js reading(), absorbance(), transmittance(), fit(), fromLine() and equation(), reached with the page's
// number formats through the zsa-bl:request-lab event), then hands the questions to the shared runner
// (../shared/zsa-labcheck.js). No answer is written anywhere: Set up the lab turns the reading noise off, so each
// reading is the model's reading with no noise for the question's setup and standards, printed the way the readouts
// (absorbance to 3 decimals, %T to 1) and the best-fit equation (4 significant figures) print it, and each wrong choice
// is a common mistake worked from the same setup.
(function () {
  "use strict";
  // q is one question from data.js. model is model.js; format is {f1, f3, s4}.
  function values(q, model, format) {
    var s = q.setup, f1 = format.f1, f3 = format.f3, s4 = format.s4, v = {};
    var S = model.solution(s.solution), peak = model.lambdaMax(S), nm = s.wavelength || peak;
    var R = function (c, w) { return model.reading(S, c, w === undefined ? nm : w); };
    v.nm = String(nm); v.peakNm = String(peak); v.path = model.fmt(model.PATH, 2);
    s.standards.forEach(function (c, i) { v["c" + (i + 1)] = f3(c); v["a" + (i + 1)] = f3(R(c)); });
    if (q.id === "blank") {
      v.zero = f3(0); v.full = f1(model.transmittance(0)); v.none = f1(0);
      v.one = f3(1); v.tenth = f1(model.transmittance(1));
      v.swapA = f1(model.transmittance(0));   // the %T number read as the absorbance
      return v;
    }
    if (q.id === "standard" || q.id === "offpeak") {
      var c = s.standards[0], a = R(c);
      v.c = f3(c); v.right = f3(a); v.pct = f1(model.transmittance(a));
      v.conc = f3(c);                                   // the concentration entered
      v.eps = f3(model.absorbance(S, 1, nm) / model.PATH);   // ε, without the concentration
      v.plain = f3(model.absorbance(S, c, nm));         // Beer's law with no stray light
      v.peak = f3(R(c, peak));                          // the same standard at λmax
      v.zero = f3(0);
      return v;
    }
    var pts = s.standards.map(function (x) { return [x, R(x)]; }), line = model.fit(pts);
    v.eq = model.equation(line); v.m = s4(line.m); v.b = f3(line.b);
    if (q.id === "slope") {
      v.right = s4(line.m); v.inverse = s4(1 / line.m); v.intercept = f3(line.b); v.top = f3(pts[pts.length - 1][1]);
      return v;
    }
    var u = R(s.unknown);
    v.right = f3(model.fromLine(line, u)); v.abs = f3(u);
    v.times = f3(u * line.m);                          // multiplied by the slope instead of divided
    v.standard = f3(s.standards[1]);                    // the middle standard
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} M" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(q, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="beers-law-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-bl:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  // The lab's own Check my answer button is #zsa-bl-check, so the Lab check's mount is #zsa-blc-check.
  var mount = root.querySelector("#zsa-blc-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "BLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
