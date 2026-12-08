// Building Elements Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-be:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: every element, isotope and
// configuration comes from model.generate(seed) and the model's configuration functions, the same ones the lab uses.
(function () {
  "use strict";
  // The names, numbers and configurations for every question, from the Lab check run number. name(english) gives an
  // element's name in the page language.
  function values(model, seed, name) {
    const nm = name || (s => s);
    const run = model.generate(seed), a = run.first, b = run.second, c = run.third;
    const lower = z => nm(model.element(z).name).toLowerCase(), upper = z => nm(model.element(z).name);
    // Question 2: the first atom's 2p filled with a pair before every box has one electron (Hund's rule broken).
    const k = model.ground(a.z)[2];
    const wrong = [Math.min(2, k), Math.min(2, Math.max(0, k - 2)), Math.max(0, k - 4)];
    const box = n => "[" + (n === 0 ? " " : n === 1 ? "↑" : "↑↓") + "]";
    const two = model.secondConfig(b.z), three = model.thirdNoble(c.z);
    return {
      // Question 1: one more neutron
      x: lower(a.z), X: upper(a.z), z: a.z, A: a.mass, A1: a.mass + 1, Y: upper(a.z + 1), iso: lower(a.z) + "-" + a.mass,
      // Question 2: the diagram that breaks Hund's rule
      wrong: wrong.map(box).join(" "), right2p: model.boxesOf(model.diagramOf(model.ground(a.z)), 2).map(box).join(" "),
      // Question 3: the second atom's configuration
      x2: lower(b.z), z2: b.z, c2: two.right, count: two.mistakes.count, order: two.mistakes.order, overfill: two.mistakes.overfill,
      n2: electronsIn(two.mistakes.count),
      // Question 4: the third atom's noble gas notation
      x3: lower(c.z), noble: three.right, double: three.mistakes.double, small: three.mistakes.small, after: three.mistakes.after
    };
  }
  // Electrons in a written configuration: the sum of its superscripts.
  function electronsIn(text) {
    const digits = "⁰¹²³⁴⁵⁶⁷⁸⁹";
    return (text.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g) || []).reduce((sum, s) => sum + Number(s.split("").map(c => digits.indexOf(c)).join("")), 0);
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a choice that is only a configuration, "{c2}" or "{noble}", has nothing to
  // translate: configurations stay as written in Spanish).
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
  const root = document.querySelector('[data-zsa-activity="building-elements-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-be:request-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-be:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-be-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  const open = new URLSearchParams(location.search).get("check") === "1";
  if (!open) return; // Without ?check=1 the lab looks as it always has.
  const version = document.querySelector('meta[name="zsa-version"]').content;
  function build() {
    const text = s => i18n.text(s);
    const slots = values(lab.model, lab.seed, text), labels = {};
    Object.keys(data.check.labels).forEach(key => { labels[key] = text(data.check.labels[key]); });
    mount.replaceChildren();
    runner.create(root, {
      mount, labels, activity: "BELC", version, open: true,
      questions: data.check.questions.map(q => resolve(q, slots, text)),
      setup: q => lab.setup(q.setup)
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-be:language", build);
}());
