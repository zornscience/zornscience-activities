// Energy Pyramid and Trophic Cascade Lab check (?check=1): fills every {slot} in the question data (data.js check) from
// the lab's own model (model.js, reached through the zsa-ep:request-lab event) for the Lab check run number, then hands
// the questions to the shared runner (../shared/zsa-labcheck.js). No energy or count is written here: every value
// comes from model.result() for the ecosystems of that run, as in the lab.
(function () {
  "use strict";
  // The values for every question, from the Lab check run number. lang is the page language: energies over 999 get a
  // thousands comma in English and none in Spanish, as in the lab.
  function values(model, seed, lang) {
    const run = model.generate(seed), P = model.PARTS, r = (n, i) => model.result(run, P[n][i]);
    const big = n => lang === "es" ? String(n) : n.toLocaleString("en-US");
    const normal = r(2, 0), drought = r(2, 1), otters = r(3, 0), none = r(3, 1), stars = r(4, 2);
    return {
      // Question 1: the 10 percent rule, from the grass to the mice (Part 1, Rows 1 to 4).
      grass: big(r(1, 0).energy), hop: big(r(1, 1).energy), mice: big(r(1, 2).energy), snake: big(r(1, 3).energy),
      ninety: big(r(1, 0).lost),
      // Question 3: the drought year (Part 2, Rows 1 and 2).
      normalMice: big(normal.mice), droughtMice: big(drought.mice), doubleMice: big(normal.mice * 2), droughtHop: big(drought.energies[1]),
      // Question 4: the trophic cascade (Part 3, Rows 1 and 2).
      u1: String(otters.urchins), k1: String(otters.kelp), u2: String(none.urchins), k2: String(none.kelp),
      // Question 5: the keystone species (Part 4, Rows 1 to 4).
      all: String(r(4, 0).species), left: String(stars.species), stars: String(stars.count),
      snails: String(r(4, 1).count), seaweed: String(r(4, 3).count)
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
  const root = document.querySelector('[data-zsa-activity="energy-pyramid-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ep:request-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ep:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-ep-check");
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
      mount, labels, activity: "EPLC", version, open: true,
      questions: data.check.questions.map(q => resolve(q, slots, text)),
      setup: q => lab.setup(q.setup)
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-ep:language", build);
}());
