// Meiosis and Crossing Over Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's
// own model (model.js, reached through the zsa-ms:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No count is written here: every value comes from
// model.result() for the model cell of that run, as in the lab.
(function () {
  "use strict";
  // The values for every question, from the Lab check run number. lang is kept for the same call as the other labs:
  // every number here is small, so it reads the same in English and Spanish.
  function values(model, seed, lang) {
    const run = model.generate(seed), P = model.PARTS, r = (n, i) => model.result(run, P[n][i]);
    const start = r(1, 0), end = r(1, 3), three = r(2, 2), mi = r(4, 2), mii = r(4, 1);
    return {
      // Questions 1 and 2: the chromosomes in each cell (Part 1, Rows 1 and 4).
      diploid: String(start.chromosomes), half: String(end.chromosomes), double: String(start.chromosomes * 2), cells: String(end.cells),
      // Question 3: kinds of gametes with 3 pairs (Part 2, Row 3).
      k3: String(three.kinds), pairs3: String(three.pairs), six: String(three.pairs * 2), nine: String(three.pairs * three.pairs),
      // Question 4: crossing over (Part 3, Rows 1, 3 and 4).
      r1: String(r(3, 0).recombinant), r3: String(r(3, 2).recombinant), old3: String(r(3, 2).parental), r4: String(r(3, 3).recombinant),
      // Question 5: nondisjunction in meiosis I and II (Part 4, Rows 3 and 2).
      wrong1: String(mi.wrong), wrong2: String(mii.wrong), n: String(run.pairs), more: String(run.pairs + 1), less: String(run.pairs - 1)
    };
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{a100}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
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
  if (typeof module === "object" && module.exports) module.exports = {values, resolve, words};
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="meiosis-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ms:request-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ms:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-ms-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  const open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  const version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    const text = s => i18n.text(s);
    const slots = values(lab.model, lab.seed, i18n.lang), labels = {};
    Object.keys(data.check.labels).forEach(key => { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount, labels, activity: "MELC", version, open: true,
      questions: data.check.questions.map(q => resolve(q, slots, text)),
      setup: q => lab.setup(q.setup)
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-ms:language", build);
}());
