// Leaf Disk Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js) for the Lab check run number, then hands the questions to the shared runner (../shared/zsa-labcheck.js).
// No time is written here: every time comes from model.trial(), the same call the lab makes when a trial runs.
(function () {
  "use strict";
  const COLORS = ["red", "blue", "green"], DISTANCES = [10, 20, 30, 40], TEMPS = [5, 15, 25, 35, 45];
  // Minutes until 5 of 10 disks float, as the lab's table shows it ("none by 45 min" when fewer than 5 float).
  function timeText(model, conditions, seed, text) {
    const trial = model.trial(Object.assign({}, model.defaults, conditions), seed);
    return trial.fiveTime === null ? text("none by 45 min") : fill(text("{time} min"), {time: trial.fiveTime.toFixed(1)});
  }
  function fastest(model, list, seed) {
    return list.map(c => ({c, t: model.trial(Object.assign({}, model.defaults, c), seed).fiveTime})).filter(x => x.t !== null)
      .reduce((a, b) => (b.t < a.t ? b : a));
  }
  // The values for every question, from the Lab check run number. text(english) gives the page language.
  function values(model, seed, text) {
    text = text || function (s) { return s; };
    const time = c => timeText(model, c, seed, text), out = {};
    out.water = time({bicarbonate: 0}); out.bic = time({bicarbonate: 1});
    COLORS.forEach(color => { out[color] = time({color}); });
    DISTANCES.forEach(distance => { out["d" + distance] = time({distance}); });
    const label = n => fill(text("{temperature} °C"), {temperature: n});
    const best = fastest(model, TEMPS.map(temperature => ({temperature})), seed).c.temperature;
    out.best = label(best); out.bestTime = time({temperature: best});
    TEMPS.filter(n => n !== best && n !== 5).forEach((n, i) => {
      const k = "w" + (i + 1);
      out[k] = label(n);
      out[k + "Fb"] = fill(text("At {temp}: {time}. Another temperature gave a shorter time."), {temp: label(n), time: time({temperature: n})});
    });
    out.a = time({}); out.b = time({color: "blue", temperature: 35});
    out.b25 = time({color: "blue"}); out.w35 = time({temperature: 35});
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{best}" has nothing to translate).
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
  if (typeof module === "object" && module.exports) module.exports = {values, resolve, words, COLORS, DISTANCES, TEMPS};
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="leaf-disk-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ld:request-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-ld:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-ld-labcheck");
  if (!lab || !runner || !data || !i18n || !mount) return;
  if (new URLSearchParams(location.search).get("check") !== "1") return; // Without ?check=1 the lab looks as it always has.
  const version = document.querySelector('meta[name="zsa-version"]').content;
  const text = s => i18n.text(s);
  const slots = values(lab.model, lab.seed, text), labels = {};
  Object.keys(data.check.labels).forEach(key => { labels[key] = text(data.check.labels[key]); });
  // The language links reload the page (and ask first while answers are at risk), so the check is built once.
  runner.create(root, {
    mount, labels, activity: "LDLC", version, open: true,
    questions: data.check.questions.map(q => resolve(q, slots, text)),
    setup: q => lab.setup(q.setup)
  });
}());
