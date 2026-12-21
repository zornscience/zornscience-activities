// Work and Energy Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js, reached through the zsa-we:request-lab event) for the Lab check run number, then hands the questions to the
// shared runner (../shared/zsa-labcheck.js). No speed, height or time is written here: the spring, the sandpaper, Motor X
// and the five settings come from model.generate(seed), and every number from model.launch(), model.hill() and
// model.lift(), as in the lab.
(function () {
  "use strict";
  function values(model, seed) {
    var run = model.generate(seed), out = {}, G = model.G, f = model.fix;
    // Questions 1 and 5: one launch at the run's cart and push.
    var s = model.launch(run, run.cm, run.cx), m = run.cm / 1000, x = run.cx / 100, K = 0.5 * m * s.v * s.v;
    out.cm = String(run.cm); out.cx = String(run.cx); out.mkg = m.toFixed(3); out.xm = x.toFixed(3);
    out.v = f(s.v, 3); out.K = model.joules(K);
    out.kRight = model.npm(m * s.v * s.v / (x * x)); out.kHalf = model.npm(0.5 * m * s.v * s.v / (x * x));
    out.kNosq = model.npm(m * s.v * s.v / x); out.kCm = model.npm(m * s.v * s.v / (run.cx * run.cx));
    out.wRight = "+" + model.joules(K); out.wZero = "0 J"; out.wNeg = model.joules(-K); out.wTwice = "+" + model.joules(2 * K);
    // Questions 2 and 3: one slide at the run's release height and strip.
    var h = model.hill(run, run.cH, run.cd), drop = (run.cH - h.h) / 100, d = run.cd / 100, Eth = 0.5 * G * drop;
    out.cH = String(run.cH); out.cd = String(run.cd); out.h = model.one(h.h); out.drop = drop.toFixed(3); out.dm = d.toFixed(2);
    out.eRight = model.joules(Eth); out.eAll = model.joules(0.5 * G * run.cH / 100); out.eFinal = model.joules(0.5 * G * h.h / 100); out.eCm = model.joules(0.5 * G * (run.cH - h.h));
    var mu = drop / d;
    out.muRight = f(mu, 2); out.muH = f(h.h / run.cd, 2); out.muHeight = f(drop / (run.cH / 100), 2); out.muM = f(mu * model.BLOCK / 1000, 2);
    // Question 4: one lift at the run's load.
    var l = model.lift(run, run.cl), ml = run.cl / 1000, v = model.GATES / l.t;
    out.cl = (run.cl / 1000).toFixed(1); out.mlkg = ml.toFixed(3); out.t = f(l.t, 3); out.vl = f(v, 3);
    out.pRight = model.watts(ml * G * v); out.pWork = model.joules(ml * G * model.GATES); out.pNog = f(ml * v, 3) + " kg·m/s"; out.pTimes = model.watts(ml * G * model.GATES * l.t);
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{kRight}" has nothing to translate).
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
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="work-energy-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-we:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-we:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-we-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  var open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  var version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    var text = function (s) { return i18n.text(s); };
    var slots = values(lab.model, lab.seed), labels = {};
    Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount: mount, labels: labels, activity: "WELC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-we:language", build);
}());
