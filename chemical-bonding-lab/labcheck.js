// Chemical Bonding Lab check: fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js, reached through lab.js and its zsa-bd:request-lab event), then hands the questions to the shared runner
// (../shared/zsa-labcheck.js). No answer is written here: the tester and meter words are the samples' own, the water
// results come from whether each sample dissolves and its meter reading, and the melting question's unknowns come from
// model.points (the readout) and model.state() (the same thresholds the foil boat uses).
(function () {
  "use strict";
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // model is model.js; text(english) gives the page language; water holds the three water sentences (data.js check.water,
  // already in the page language).
  function values(model, text, water) {
    var s = model.samples, m = model.melt, v = {open: text("OPEN")};
    [1, 2, 3, 4, 5].forEach(function (n) {
      var reading = text(s[n].conductivity);
      v["solid" + n] = text(s[n].solid);
      v["liquid" + n] = reading;
      v["water" + n] = fill(s[n].dissolved ? water.all : water.none, {reading: reading});
      v["part" + n] = fill(water.part, {reading: reading});
    });
    // After the plate reaches its limit: the one unknown that melted, the one that decomposed and the one that vaporized,
    // then the unknown with the highest melting point and the other unknown that is still an unchanged solid.
    [["melted", "melted"], ["decomposed", "decomposed"], ["vaporized", "vaporized"]].forEach(function (pair) {
      var found = [1, 2, 3, 4, 5].filter(function (n) { return model.state(n, m.plate) === pair[1]; });
      if (found.length === 1) v[pair[0]] = String(found[0]);
    });
    var all = [1, 2, 3, 4, 5], high = all.reduce(function (best, n) { return model.points[n].mp > model.points[best].mp ? n : best; });
    var unchanged = all.filter(function (n) { return model.state(n, m.plate) === "solid" && n !== high; });
    v.high = String(high); v.highMp = String(model.points[high].mp);
    if (unchanged.length === 1) { v.ionic = String(unchanged[0]); v.ionicMp = String(model.points[unchanged[0]].mp); }
    v.plate = String(m.plate); v.tin = String(m.tinMelts); v.lactose = String(m.lactoseBrowns); v.iodine = String(m.iodineMelts);
    return v;
  }
  // q is one question from data.js, already in the page language. Returns the question the runner shows.
  function resolve(q, slots) {
    var feedback = {};
    Object.keys(q.feedback).forEach(function (k) { feedback[k] = fill(q.feedback[k], slots); });
    return {id: q.id, title: q.title, setup: q.setup, question: fill(q.question, slots),
      choices: q.choices.map(function (c) { return [c[0], fill(c[1], slots), c[2]]; }), feedback: feedback, explanation: fill(q.explanation, slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="chemical-bonding-lab"]');
  if (!root) return;
  var lab, runner, data;
  root.dispatchEvent(new CustomEvent("zsa-bd:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  var mount = root.querySelector("#zsa-bd-check");
  if (!lab || !runner || !data || !mount) return;
  var slots = values(lab.model, data.text, data.check.water);
  // Closed unless the address has ?check=1, so the lab looks as it always has.
  runner.create(root, {
    mount: mount, labels: data.check.labels,
    questions: data.check.questions.map(function (q) { return resolve(q, slots); }),
    activity: "CHLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    setup: function (q) { lab.setup(q.setup); }
  });
}());
