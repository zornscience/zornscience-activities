// Homeostasis Feedback Loop Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's
// own model (model.js, reached through the zsa-hm:request-lab event) for the Lab check run number, then hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No blood sugar or body temperature is written here: every
// value comes from model.result() for the volunteer of that run, as in the lab.
(function () {
  "use strict";
  // The values for every question, from the Lab check run number.
  function values(model, seed) {
    const run = model.generate(seed), P = model.PARTS, r = (n, i) => model.result(run, P[n][i]);
    const on = r(4, 0), off = r(4, 1);
    return {
      // Question 2: the lowest blood sugar after 90 minutes of exercise (Part 2, Row 4).
      low90: String(r(2, 3).low),
      // Question 3: body temperature after 1 hour in the 10 °C room (Part 3, Row 2).
      cold: model.degrees(r(3, 1).temp),
      // Question 4: the large meal with the sensor on and off (Part 4, Rows 1 and 2).
      on3: String(on.after), off3: String(off.after), diff: String(off.after - on.after), peakDiff: String(off.peak - on.peak),
      // Question 5: the 40 °C and 10 °C rooms with the sensor off (Part 5, Rows 4 and 2), and the resting temperature.
      hot: model.degrees(r(5, 3).temp), chill: model.degrees(r(5, 1).temp), base: model.degrees(run.temp)
    };
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{diff} mg/dL" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "").replace(/mg\/dL/g, "")); }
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
  const root = document.querySelector('[data-zsa-activity="homeostasis-lab"]');
  if (!root) return;
  let lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-hm:request-lab", {detail: {receive: api => { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: api => { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa-hm:request-data", {detail: {receive: api => { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: api => { i18n = api; }}}));
  const mount = root.querySelector("#zsa-hm-check");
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
      mount, labels, activity: "HFLC", version, open: true,
      questions: data.check.questions.map(q => resolve(q, slots, text)),
      setup: q => lab.setup(q.setup)
    });
  }
  build();
  // A language switch rebuilds the check in the new language; the shared runner carries its answers over.
  root.addEventListener("zsa-hm:language", build);
}());
