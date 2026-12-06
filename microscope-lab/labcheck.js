// Virtual Microscope and Cell Structure Lab check (?check=1): fills every {slot} in the question data (data.js check)
// from the lab's own model (model.js, reached through the zsa-vm:request-lab event) for the Lab check run number, then
// hands the questions to the shared runner (../shared/zsa-labcheck.js). No cell size or protein count is written here:
// every value comes from model.result() for the slides of that run, as in the lab.
(function () {
  "use strict";
  // The values for every question, from the Lab check run number.
  function values(model, seed) {
    const run = model.generate(seed), P = model.PARTS, r = (n, i) => model.result(run, P[n][i]);
    const cheek = run.size.cheek, bact = run.size.bacteria;
    return {
      // Question 1: onion cells across the field at 40x, 100x and 400x (Part 1, Rows 1 to 3).
      a40: String(r(1, 0).across), a100: String(r(1, 1).across), a400: String(r(1, 2).across),
      field100: String(r(1, 1).field), onion: String(run.size.onion),
      // Question 2: yogurt bacteria across one cheek cell (Part 2, Rows 2 and 4).
      cheek: String(cheek), bact: String(bact), fit: String(Math.round(cheek / bact)), mult: String(cheek * bact), minus: String(cheek - bact),
      // Question 5: protein sent out by the healthy cell and with the mitochondria stopped (Part 4, Rows 1 and 3).
      healthy: String(r(4, 0).out), mito: String(r(4, 2).out), half: String(Math.round(r(4, 0).out / 2))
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
  const root = document.querySelector('[data-zsa-activity="microscope-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-vm:request-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-vm:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-vm-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  const open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  const version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    const text = s => i18n.text(s);
    const slots = values(lab.model, lab.seed), labels = {};
    Object.keys(data.check.labels).forEach(key => { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount, labels, activity: "VMLC", version, open: true,
      questions: data.check.questions.map(q => resolve(q, slots, text)),
      setup: q => lab.setup(q.setup)
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-vm:language", build);
}());
