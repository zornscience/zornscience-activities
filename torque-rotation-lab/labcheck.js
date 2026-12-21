// Torque and Rotation Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-tq:request-lab event) for the Lab check run number, then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No mass, time or speed is written here: Mass X, the stick, the
// rotor, Object X and the three settings come from model.generate(seed), and every number from model.balanceA(),
// model.massX(), model.balanceB(), model.stickMass(), model.spin(), model.steps() and model.roll(), as in the lab.
(function () {
  "use strict";
  // The four shapes Object X can be, as the lab names them in its Object X question.
  var SHAPES = {sphere: "A solid sphere (I = 2/5 mR²)", cylinder: "A solid cylinder (I = 1/2 mR²)", shell: "A hollow sphere (I = 2/3 mR²)", hoop: "A hoop (I = mR²)"};
  var BETA = {sphere: "2/5", cylinder: "1/2", shell: "2/3", hoop: "1"};
  // The values for every question, from the Lab check run number. text(english) gives the page language for the
  // shape names, which fill whole choices; it is left out in the unit tests (English).
  function values(model, seed, text) {
    text = text || function (s) { return s; };
    var run = model.generate(seed), out = {};
    var num = function (s) { return s.split(" ")[0]; };
    // Question 1: Mass X from where the 100 g mass balances it (setup A).
    var pa = model.balanceA(run.x), X = model.massX(pa);
    out.aP = String(pa); out.aD = String(pa - model.PIVOT_A);
    out.aRight = X.right; out.aFlip = X.flip; out.aMarks = X.marks; out.aSame = X.same;
    // Question 2: the stick's mass from where the 200 g mass balances it (setup B).
    var pb = model.balanceB(run.stick), M = model.stickMass(pb);
    out.bP = String(pb); out.bD = String(model.PIVOT_B - pb);
    out.bRight = M.right; out.bEnd = M.end; out.bPivot = M.pivot; out.bFlip = M.flip;
    // Questions 3 and 4: one release at the run's hanging mass and radius.
    var s = model.spin(run, run.cm, run.cr), st = model.steps(s);
    out.cm = String(run.cm); out.cr = String(run.cr); out.mkg = (run.cm / 1000).toFixed(3) + " kg";
    out.t = model.fix(s.t, 3); out.a = st.a.right; out.an = num(st.a.right);
    out.alphaRight = st.alpha.right; out.alphaTimes = st.alpha.times; out.alphaDiam = st.alpha.diam; out.alphaSame = st.alpha.same;
    out.tau = st.tau.right;
    out.iRight = st.inertia.right; out.iFlip = st.inertia.flip; out.iNor = st.inertia.nor; out.iDiam = st.inertia.diam;
    // Question 5: Object X's speed at the run's ramp height, and β = 2gh ÷ v² − 1 from it.
    var r = model.roll(run, "x", run.ch), others = model.SHAPE_KEYS.filter(function (k) { return k !== run.objx; });
    out.ch = String(run.ch); out.chm = (run.ch / 100).toFixed(2); out.v = model.fix(r.v, 3) + " m/s"; out.vn = model.fix(r.v, 3);
    out.beta = (2 * model.G * run.ch / 100 / (r.v * r.v) - 1).toFixed(2); out.frac = BETA[run.objx];
    out.oRight = text(SHAPES[run.objx]); out.oW1 = text(SHAPES[others[0]]); out.oW2 = text(SHAPES[others[1]]); out.oW3 = text(SHAPES[others[2]]);
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{aRight}" has nothing to translate).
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
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, SHAPES: SHAPES};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="torque-rotation-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-tq:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-tq:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-tq-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  var open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  var version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    var text = function (s) { return i18n.text(s); };
    var slots = values(lab.model, lab.seed, text), labels = {};
    Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount: mount, labels: labels, activity: "TQLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-tq:language", build);
}());
