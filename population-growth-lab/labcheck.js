// Population Growth Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-pop:request-lab event) for the Lab check run number, then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No count or rate is written here: every number comes from
// model.generate(seed) and model.pondSteps(), model.hemoSteps() and model.overshootSteps(), as in the lab. The Lab check
// asks about the pond's doubling time, new fronds per day at 500 fronds, a hemocytometer count, a herd above K and
// wolves, none of which the page's steps check.
(function () {
  "use strict";
  const DOUBLING_CHOICES = [2, 3, 4, 6];
  const minus = text => String(text).replace(/^-/, "−");
  function values(model, seed) {
    const run = model.generate(seed), out = {};
    // Questions 1 and 2: the pond's doubling time, and dN/dt = r_max N at 500 fronds.
    const ps = model.pondSteps(run, 500), others = DOUBLING_CHOICES.filter(d => d !== ps.T);
    out.dRight = String(ps.T); out.dA = String(others[0]); out.dB = String(others[1]); out.dC = String(others[2]);
    out.a = String(ps.a); out.b = String(ps.b); out.T = String(ps.T);
    out.r = ps.r; out.N = String(ps.N); out.pRight = ps.right; out.pTotal = ps.total; out.pDivide = ps.divide; out.pDouble = ps.double;
    // Question 3: a hemocytometer count from the 2% sugar flask.
    const hs = model.hemoSteps(run);
    out.h = String(hs.h); out.dil = String(hs.dil); out.cells = String(hs.cells); out.sq = hs.squares.join(" + "); out.per = model.g2(hs.cells / 5);
    out.hRight = hs.right; out.hNoFive = hs.nofive; out.hNoDil = hs.nodil; out.hNoQ = hs.noquarter;
    // Question 4: the herd above K, so dN/dt is negative. The overshoot question names its own N, K and r_max.
    const os = model.overshootSteps(run);
    out.oN = os.N; out.K = os.K; out.oR = os.r; out.f = minus(os.factor); out.oRight = minus(os.right); out.oPos = os.positive; out.oExpo = os.expo;
    // Question 5: the wolves' share on each island.
    out.wa = String(run.islands.A.wolves); out.wb = String(run.islands.B.wolves); out.wc = String(run.islands.C.wolves);
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{dRight}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // q is one question from data.js; text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, slots, text) {
    const tr = function (s) { return words(s) ? text(s) : s; };
    const out = {id: q.id, title: tr(q.title), setup: q.setup}, feedback = {};
    out.question = fill(tr(q.question), slots);
    out.choices = q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; });
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    out.feedback = feedback;
    out.explanation = fill(tr(q.explanation), slots);
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="population-growth-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-pop:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-pop:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  const mount = root.querySelector("#zsa-pop-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  const open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  const version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    const text = function (s) { return i18n.text(s); };
    const slots = values(lab.model, lab.seed), labels = {};
    Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount: mount, labels: labels, activity: "PGLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-pop:language", build);
}());
