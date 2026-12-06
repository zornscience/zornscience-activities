// Population Sampling Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js) for the Lab check run number, then hands the questions to the shared runner
// (../shared/zsa-labcheck.js). No count or estimate is written here: the meadow comes from model.meadow(seed) and
// every catch from model.capture(), the same calls the lab makes.
(function () {
  "use strict";
  const TRIALS = 5;
  // The squares the lab's Random method picks, in order (the lab passes the squares already counted and their number).
  function randomSquares(model, seed, count) {
    const used = [];
    for (let i = 0; i < count; i++) used.push(model.randomQuadrat(seed, used, i));
    return used;
  }
  // The first five catches of a series, exactly as the lab runs them (trial = how many are already done).
  function series(model, seed, size, condition, stream) {
    return Array.from({length: TRIALS}, (_, trial) => model.capture(seed, {M: size, C: size, trial, condition: condition || "off", stream: stream || 0}));
  }
  const words = text => /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, ""));
  // The values for every question, from the Lab check run number. text(english) gives the page language.
  function values(model, seed, text) {
    text = text || function (s) { return s; };
    const out = {}, meadow = model.meadow(seed), total = meadow.total, N = model.pond(seed);
    const plants = n => fill(text("{count} plants"), {count: n}), fish = n => fill(text("{count} fish"), {count: n});
    // Question 1 and 2: the meadow estimate from the first three Random squares.
    const counts = randomSquares(model, seed, 3).map(cell => meadow.counts[cell]);
    const sum = counts.reduce((a, b) => a + b, 0), avg = sum / 3, est = model.quadratEstimate(counts), diff = Math.abs(est - total);
    counts.forEach((c, i) => { out["c" + (i + 1)] = String(c); });
    out.avg = String(Math.round(avg * 100) / 100);
    out.est = String(est); out.total = String(total); out.diff = String(diff);
    out.estL = plants(est); out.sumL = plants(sum); out.avgL = plants(out.avg); out.bigL = plants(Math.round(avg * 400));
    out.pct = String(model.percentError(est, total));
    out.estPct = String(Math.round(diff / est * 100)); out.ratio = String(Math.round(est / total * 100)); // diff is the plain difference
    // Question 3: trial 1 of the small catches.
    const first = series(model, seed, 20)[0], M = first.M, C = first.C, R = first.R;
    out.M = String(M); out.C = String(C); out.R = String(R); out.e = String(first.estimate);
    out.eL = fish(first.estimate); out.invL = fish(Math.round(M * R / C)); out.prodL = fish(M * C * R); out.mcL = fish(M * C); out.mc = String(M * C);
    // Question 4: five small and five large catches.
    const small = series(model, seed, 20).map(r => r.estimate), large = series(model, seed, 40).map(r => r.estimate);
    const show = list => list.map(v => (v === null ? text("No estimate") : String(v))).join(", ");
    const known = list => list.filter(v => v !== null);
    out.small = show(small); out.large = show(large);
    out.smin = String(Math.min(...known(small))); out.smax = String(Math.max(...known(small)));
    out.lmin = String(Math.min(...known(large))); out.lmax = String(Math.max(...known(large)));
    out.sr = String(Math.max(...known(small)) - Math.min(...known(small))); out.lr = String(Math.max(...known(large)) - Math.min(...known(large)));
    // Question 5: tags falling off (30 fish tagged, 30 caught, the problems stream), problem off and then on.
    const recaptured = list => list.reduce((a, r) => a + r.R, 0);
    out.offR = String(recaptured(series(model, seed, 30, "off", 100))); out.onR = String(recaptured(series(model, seed, 30, "wear", 100)));
    out.pond = String(N);
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // q is one question from data.js; text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, slots, text) {
    const tr = s => words(s) ? text(s) : s;
    const out = {id: q.id, title: tr(q.title), setup: q.setup}, feedback = {};
    out.question = fill(tr(q.question), slots);
    out.choices = q.choices.map(c => [c[0], fill(tr(c[1]), slots), c[2]]);
    Object.keys(q.feedback).forEach(key => { feedback[key] = fill(tr(q.feedback[key]), slots); });
    out.feedback = feedback;
    out.explanation = fill(tr(q.explanation), slots);
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values, resolve, words, randomSquares, series};
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="population-sampling-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("population-sampling-labcheck-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("population-sampling-check", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-ps-labcheck");
  if (!lab || !runner || !data || !i18n || !mount) return;
  if (new URLSearchParams(location.search).get("check") !== "1") return; // Without ?check=1 the lab looks as it always has.
  const version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    const text = s => i18n.text(s);
    const slots = values(lab.model, lab.seed, text), labels = {};
    Object.keys(data.check.labels).forEach(key => { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount, labels, activity: "PSLC", version, open: true,
      questions: data.check.questions.map(q => resolve(q, slots, text)),
      setup: q => lab.setup(q.setup)
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("population-sampling-labcheck-language", build);
}());
