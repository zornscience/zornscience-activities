// Water Potential and Transpiration Lab check (?check=1): fills every {slot} in the question data (data.js check) from
// the lab's own model (model.js, reached through the zsa-wp:request-lab event) for the Lab check run number, then hands
// the questions to the shared runner (../shared/zsa-labcheck.js). No potential, rate or density is written here: every
// number comes from model.generate(seed) and model.bagSteps(), model.cellSteps(), model.transpiration(),
// model.transSteps(), model.peel() and model.ratioSteps(), as in the lab. The Lab check asks about Bag D's beaker, the
// 0.25 M slide, the fan's rate, the ratio of the two surfaces and the lamp, which the page's steps never check.
(function () {
  "use strict";
  function values(model, seed) {
    const run = model.generate(seed), out = {T: String(run.temp), K: String(model.kelvin(run.temp))};
    // Question 1: Bag D's beaker (1.5c sucrose).
    const D = model.bagContents(run, "D"), bs = model.bagSteps(run).outD;
    out.co = model.f2(D.outside.c);
    out.dRight = bs.right; out.dCelsius = bs.celsius; out.dPositive = bs.positive; out.dIon = bs.ion;
    // Question 2: the 0.25 M NaCl slide.
    const cs = model.cellSteps(run), s = cs.slide25;
    out.sRight = s.right; out.sCelsius = s.celsius; out.sPositive = s.positive; out.sIon = s.ion; out.cells = cs.psi.right;
    // Question 3: the fan's rate per leaf area.
    const fan = model.transpiration(run, "fan"), fs = model.transSteps(fan);
    out.a = fan.area.toFixed(4); out.fv = fan.v30.toFixed(2);
    out.fRight = fs.right; out.fNotime = fs.notime; out.fNoarea = fs.noarea; out.fHours = fs.hours;
    // Question 4: lower density ÷ upper density.
    const lo = model.peel(run, "lower"), up = model.peel(run, "upper"), rs = model.ratioSteps(lo, up);
    out.nl = String(lo.count); out.nu = String(up.count); out.dl = model.f0(lo.density); out.du = model.f0(up.density);
    out.rRight = rs.right; out.rDiff = rs.diff; out.rInverse = rs.inverse; out.rSum = rs.sum;
    // Question 5: the lamp against room air.
    out.room = model.f2(model.transpiration(run, "room").perArea); out.lampRate = model.f2(model.transpiration(run, "lamp").perArea);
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
  const root = document.querySelector('[data-zsa-activity="water-potential-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-wp:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-wp:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  const mount = root.querySelector("#zsa-wp-check");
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
      mount: mount, labels: labels, activity: "WPLC", version: version, open: true,
      questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-wp:language", build);
}());
