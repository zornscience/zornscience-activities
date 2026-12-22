// Angular Momentum Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-am:request-lab event) for the Lab check run number, then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No force, speed or rotational inertia is written here: Wheel X,
// Ring X and the run's settings come from model.generate(seed), and every number from model.pull(), model.wheelSteps(),
// model.pullIn(), model.pullSteps(), model.drop() and model.ringSteps(), as in the lab.
(function () {
  "use strict";
  // The values for every question, from the Lab check run number. No slot holds words, so nothing here needs the
  // page language.
  function values(model, seed) {
    var run = model.generate(seed), out = {};
    // Questions 1 and 2: the run's pull on Wheel X.
    var p = model.pull(run, run.cpull), ws = model.wheelSteps(p);
    out.F = model.fix(p.F, 2); out.hold = model.fix(p.hold, 2); out.area = ws.area.right;
    out.jRight = ws.J.right; out.jTotal = model.nms(model.R_SPOOL * p.F * (p.hold + 2 * model.RAMP_T));
    out.jDiam = ws.J.diam; out.jNor = ws.J.nor;
    out.w = model.radps(p.w);
    out.iRight = ws.inertia.right; out.iFlip = ws.inertia.flip; out.iTimes = ws.inertia.times; out.iSq = ws.inertia.sq;
    // Questions 3 and 4: the run's pull-in on the turntable.
    var s = model.pullIn(run, run.cw0, run.cfrom, run.cto), st = model.pullSteps(s);
    out.w0 = model.fix(run.cw0); out.from = String(run.cfrom); out.to = String(run.cto);
    out.fromm = (run.cfrom / 100).toFixed(2); out.tom = (run.cto / 100).toFixed(2);
    out.ii = st.Ii.right; out["if"] = st.If.right;
    out.pRight = st.w.right; out.pFlip = st.w.flip; out.pRadius = st.w.radius; out.pSame = st.w.same;
    out.meas = model.radps(s.w);
    out.eRight = model.fix(s.Ii / s.If); out.eOne = model.fix(1); out.eFlip = model.fix(s.If / s.Ii); out.eSq = model.fix(Math.pow(s.Ii / s.If, 2));
    // Question 5: Ring X dropped at the run's spin-up speed.
    var d = model.drop(run, "X", run.cdrop), x = model.ringSteps(d);
    out.drop = model.fix(run.cdrop); out.xw = model.radps(d.w); out.xwn = model.fix(d.w);
    out.xRight = x.right; out.xFlip = x.flip; out.xOver = x.over; out.xTotal = x.total;
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{jRight}" has nothing to translate).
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
  var root = document.querySelector('[data-zsa-activity="angular-momentum-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-am:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-am:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-am-check");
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
      mount: mount, labels: labels, activity: "AMLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-am:language", build);
}());
