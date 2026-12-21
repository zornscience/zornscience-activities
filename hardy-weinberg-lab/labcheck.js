// Hardy-Weinberg Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js, reached through the zsa-hw:request-lab event) for the Lab check run number, then hands the questions to
// the shared runner (../shared/zsa-labcheck.js). No count, frequency or χ² is written here: the patch, the founders and
// Field C come from model.generate(seed), and every number from model.patch(), model.gardenSteps() and model.field(),
// as in the lab. The Lab check uses the south or east patch, its own founder mix and Field C, which the page's steps
// never check.
(function () {
  "use strict";
  const PATCH_NAMES = {north: "North patch", south: "South patch", east: "East patch"};
  function values(model, seed) {
    const run = model.generate(seed), out = {};
    // Questions 1 and 2: the Lab check patch.
    const s = model.patch(run, run.cpatch), st = model.patchSteps(s);
    out.patchName = PATCH_NAMES[run.cpatch];
    out.r = String(s.counts[0]); out.p = String(s.counts[1]); out.w = String(s.counts[2]);
    out.pRight = st.p.right; out.pDom = st.p.dom; out.pDouble = st.p.double; out.pPlants = st.p.plants; out.q = st.q.right;
    out.kRight = st.pink.right; out.kPq = st.pink.pq; out.kFreq = st.pink.freq; out.kDom = st.pink.dom;
    // Question 3: the Lab check founders.
    const g = model.gardenSteps(run.cfounders);
    out.cf = String(run.cfounders); out.cf2 = String(2 * run.cfounders); out.cw = String(model.FOUNDER_N - run.cfounders); out.cp = g.p0.right; out.cq = model.f3(1 - run.cfounders / model.FOUNDER_N);
    out.gRight = g.pink.right; out.gZero = g.pink.zero; out.gPq = g.pink.pq; out.gHalf = g.pink.half;
    // Questions 4 and 5: Field C.
    const c = model.field(run, "C"), fc = model.fieldSteps(c);
    out.pk = model.f2(run.packet); out.o = c.counts.join(", "); out.e = c.expected.map(model.whole).join(", ");
    out.op = String(c.counts[1]); out.ep = model.whole(c.expected[1]); out.ow = String(c.counts[2]); out.ew = model.whole(c.expected[2]);
    out.pc = model.f3(c.p); out.type = c.type;
    out.cRight = fc.chi.right; out.cNosq = fc.chi.nosq; out.cPct = fc.chi.pct; out.cNodiv = fc.chi.nodiv;
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{pRight}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // q is one question from data.js; text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, slots, text) {
    const tr = function (s) { return words(s) ? text(s) : s; };
    const all = Object.assign({}, slots, {patch: text(slots.patchName).toLowerCase()});
    const out = {id: q.id, title: tr(q.title), setup: q.setup}, feedback = {};
    out.question = fill(tr(q.question), all);
    out.choices = q.choices.map(function (c) { return [c[0], fill(tr(c[1]), all), c[2]]; });
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), all); });
    out.feedback = feedback;
    out.explanation = fill(tr(q.explanation), all);
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, PATCH_NAMES: PATCH_NAMES};
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="hardy-weinberg-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-hw:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-hw:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  const mount = root.querySelector("#zsa-hw-check");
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
      mount: mount, labels: labels, activity: "HWLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-hw:language", build);
}());
