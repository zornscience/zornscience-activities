// Gel Electrophoresis and Restriction Mapping Lab check (?check=1): fills every {slot} in the question data (data.js
// check) from the lab's own model (model.js, reached through the zsa-ge:request-lab event) for the Lab check run number,
// then hands the questions to the shared runner (../shared/zsa-labcheck.js). No distance or size is written here: every
// number comes from model.generate(seed) and model.timeSteps(), model.sizeSteps(), model.plasmidSteps() and
// model.bands(), as in the lab. The Lab check asks about a 15-minute run, Sample A's size, the BamHI piece that holds the
// EcoRI site and the evidence's bright band, which the page's steps never check, and which suspect matches in its run.
(function () {
  "use strict";
  function values(model, seed) {
    const run = model.generate(seed), out = {};
    // Question 1: the fastest sample after 15 minutes against 45 minutes.
    const ts = model.timeSteps(run, model.fastest(run));
    out.name = ts.name; out.d45 = ts.d45; out.third = model.f1(Number(ts.d45) / 3);
    out.tRight = ts.right; out.tSame = ts.same; out.tTwo = ts.twothirds; out.tHalf = ts.half;
    // Question 2: Sample A's size from the standard curve.
    const sa = model.sizeSteps(run, "A");
    out.dA = model.f1(sa.d); out.aRight = sa.right; out.aNear = sa.near; out.aFlip = sa.flip; out.aTen = sa.tenfold;
    // Question 3: the BamHI piece that holds the EcoRI site.
    const ps = model.plasmidSteps(run), L = run.plasmid.L, p = run.plasmid.bam;
    out.hRight = ps.holds.right; out.hOther = ps.holds.other; out.hSum = ps.holds.sum; out.hSplit = ps.holds.split;
    out.hA = String(p[0]); out.hB = String(L - p[1]);
    // Question 4: the suspect who matches, the relative and the other two.
    const pr = run.prints, others = model.SUSPECTS.filter(n => n !== pr.match && n !== pr.relative);
    out.mRight = String(pr.match); out.mRel = String(pr.relative); out.mO1 = String(others[0]); out.mO2 = String(others[1]);
    // Question 5: the evidence's bright band (two copies of the same length at one region).
    // The size is the one the bench's table shows (read from the standard curve), not the true length.
    out.r = String(pr.homo + 1); out.n = String(model.lane(run, "print", [model.REGIONS[pr.homo][pr.evidence[pr.homo][0]]])[0].est);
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
  const root = document.querySelector('[data-zsa-activity="gel-electrophoresis-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ge:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ge:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  const mount = root.querySelector("#zsa-ge-check");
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
      mount: mount, labels: labels, activity: "GELC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-ge:language", build);
}());
