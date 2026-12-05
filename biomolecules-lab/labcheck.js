// Biomolecules Food Testing Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's
// own model (model.js, reached through the zsa-bm:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No food, color or nutrient is written here: the mystery
// foods come from model.generate(seed) and every result from model.result(), as in the lab.
(function () {
  "use strict";
  const SAMPLES = {milk: "Milk", applejuice: "Apple juice", potato: "Potato", yogurt: "Nonfat yogurt", avocado: "Avocado",
    peanuts: "Peanuts", beans: "Cooked beans", chips: "Tortilla chips", banana: "Banana"};
  const NUTRIENTS = {sugar: "simple sugar", starch: "starch", protein: "protein", fat: "fat"};
  const TESTS = {sugar: "sugar test", starch: "starch test", protein: "protein test", fat: "fat test"};
  // A set of nutrients in words, with a capital first letter, such as "Simple sugar and protein".
  function setLabel(list, text) {
    const names = list.map(test => text(NUTRIENTS[test]));
    const out = !names.length ? text("none of the four nutrients") : names.length === 1 ? fill(text("{a} only"), {a: names[0]})
      : names.length === 2 ? fill(text("{a} and {b}"), {a: names[0], b: names[1]}) : fill(text("{a}, {b} and {c}"), {a: names[0], b: names[1], c: names[2]});
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  const resultText = (r, text) => fill(text("{color} ({meaning})"), {color: text(r.color), meaning: text(r.meaning)});
  // The values for every question, from the Lab check run number. text(english) gives the page language.
  function values(model, seed, text) {
    text = text || function (s) { return s; };
    const run = model.generate(seed), a = run.foods.a, b = run.foods.b;
    const out = {aSet: setLabel(model.nutrients(a), text)};
    // Question 4: Mystery food A. Three wrong sets, each with one nutrient flipped; the feedback names that test.
    model.wrongSets(a).slice(0, 3).forEach((set, i) => {
      const test = model.TESTS.find(x => (model.nutrients(a).indexOf(x) >= 0) !== (set.indexOf(x) >= 0));
      out["w" + (i + 1) + "Set"] = setLabel(set, text);
      out["w" + (i + 1) + "Test"] = text(TESTS[test]);
      out["w" + (i + 1) + "Result"] = resultText(model.result(a, test), text);
    });
    out.aResults = model.TESTS.map(test => fill(text("{test}: {result}"), {test: text(TESTS[test]), result: resultText(model.result(a, test), text)})).join("; ");
    // Question 5: Mystery food B. The right food and three others; each wrong one with a test that tells them apart.
    out.bFood = text(SAMPLES[b]);
    model.otherFoods(run, "b", 3, 31).forEach((food, i) => {
      const test = model.differs(food, b), k = "f" + (i + 1);
      out[k] = text(SAMPLES[food]); out[k + "Test"] = text(TESTS[test]);
      out[k + "Result"] = resultText(model.result(food, test), text);
      out[k + "Mine"] = resultText(model.result(b, test), text);
    });
    out.bSet = setLabel(model.nutrients(b), text).toLowerCase();
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{aSet}" has nothing to translate).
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
  if (typeof module === "object" && module.exports) module.exports = {values, resolve, words, setLabel, SAMPLES, NUTRIENTS, TESTS};
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="biomolecules-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-bm:request-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-bm:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-bm-check");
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
      mount, labels, activity: "BMLC", version, open: true,
      questions: data.check.questions.map(q => resolve(q, slots, text)),
      setup: q => lab.setup(q.setup)
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-bm:language", build);
}());
