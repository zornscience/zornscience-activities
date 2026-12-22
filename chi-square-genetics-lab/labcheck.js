// Chi-Square Genetics Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-csq:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No count is written here: every number comes from
// model.generate(seed), model.testEarSteps() and model.prSteps(), as in the lab. The Lab check asks about a test cross
// ear (expected count, χ² and the conclusion), a b and purple eyes (pr) cross and where pr goes on the map, none of
// which the page's steps check.
(function () {
  "use strict";
  function values(model, seed) {
    const run = model.generate(seed), out = {};
    // Questions 1 to 3: the test cross ear, 1:1:1:1.
    const te = model.testEarSteps(run);
    out.eN = String(te.N); out.right = te.right; out.nine = te.nine; out.half = te.half; out.sixteenth = te.sixteenth;
    out.a = String(te.counts[0]); out.b = String(te.counts[1]); out.c = String(te.counts[2]); out.d = String(te.counts[3]); out.E = model.f0(te.E);
    out.cRight = te.cRight; out.cObs = te.cObs; out.cAbs = te.cAbs; out.cSq = te.cSq;
    // Questions 4 and 5: the b and pr test cross, and where pr goes. The ear's count is eN, so N is this cross's.
    const pr = model.prSteps(run);
    out.N = String(pr.N); out.ww = String(pr.counts.ww); out.mm = String(pr.counts.mm); out.wm = String(pr.counts.wm); out.mw = String(pr.counts.mw);
    out.rRight = pr.right; out.rPar = pr.par; out.rRatio = pr.ratio; out.rOne = pr.one; out.bc = pr.bc;
    out.far = model.f1(Number(pr.right) + Number(pr.bc));
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{cRight}" has nothing to translate).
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
  const root = document.querySelector('[data-zsa-activity="chi-square-genetics-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-csq:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-csq:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  const mount = root.querySelector("#zsa-csq-check");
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
      mount: mount, labels: labels, activity: "CSLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-csq:language", build);
}());
