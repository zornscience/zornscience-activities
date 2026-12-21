// Circular Motion and Gravity Lab check (?check=1): fills every {slot} in the question data (data.js check) from the
// lab's own model (model.js, reached through the zsa-cg:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No period, speed or force is written here: Puck X,
// Cart X, Planet X and the four settings come from model.generate(seed), and every number from model.whirl(),
// model.loop() and model.orbit(), as in the lab.
(function () {
  "use strict";
  function values(model, seed) {
    var run = model.generate(seed), out = {}, G = model.G, f = model.fix, sci = model.sci, k = 4 * Math.PI * Math.PI;
    // Question 1: one whirl at the run's hanging mass and radius. v and a_c are worked to 3 figures, as on the page.
    var w = model.whirl(run, run.ch, run.cr), m = run.ch / 1000;
    out.ch = String(run.ch); out.cr = String(run.cr); out.chkg = m.toFixed(3);
    out.T = f(w.T, 3); out.v = f(w.v, 3); out.a = f(w.a, 3); out.Fn = f(m * G, 3);
    out.mRight = model.kgs(m * G / w.a); out.mNog = model.kgs(m / w.a);
    out.mNosq = model.kgs(m * G / (w.v / (run.cr / 100))); out.mGrams = model.kgs(run.ch * G / w.a);
    // Questions 2 and 3: one loop run at the run's release height.
    var l = model.loop(run, run.chh), st = model.loopSteps(l);
    out.chh = String(run.chh); out.dh = ((run.chh - 60) / 100).toFixed(3);
    out.vRight = st.v.right; out.vFull = st.v.full; out.vOneR = st.v.oneR; out.vNohalf = st.v.nohalf;
    out.vg = f(l.v, 3); out.N = f(l.N, 3);
    out.mcRight = st.m.right; out.mcPlus = st.m.plus; out.mcNog = st.m.nog; out.mcWeight = st.m.weight;
    // Questions 4 and 5: one orbit at the run's orbit radius.
    var o = model.orbit(run, run.co, 100), r = run.co * 1e7, T = o.T;
    out.co = run.co.toFixed(1); out.co2 = (2 * run.co).toFixed(1); out.Th = f(o.Th, 3); out.Ts = sci(T, 3);
    out.pRight = sci(k * r * r * r / (model.GRAV * T * T), 3) + " kg"; out.pHours = sci(k * r * r * r / (model.GRAV * o.Th * o.Th), 3) + " kg";
    out.pNopi = sci(r * r * r / (model.GRAV * T * T), 3) + " kg"; out.pR2 = sci(k * r * r / (model.GRAV * T * T), 3) + " kg";
    out.kRight = model.hours(o.Th * 2 * Math.SQRT2); out.kDouble = model.hours(o.Th * 2);
    out.kQuad = model.hours(o.Th * 4); out.kRoot = model.hours(o.Th * Math.SQRT2);
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{mRight}" has nothing to translate).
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
  var root = document.querySelector('[data-zsa-activity="circular-gravity-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-cg:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-cg:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-cg-check");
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
      mount: mount, labels: labels, activity: "CGLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-cg:language", build);
}());
