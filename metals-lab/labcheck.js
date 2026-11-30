// Metals, Nonmetals & Metalloids Lab check: fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js, reached through the zsa-mt:request-lab event) and its temperature formatting, in the page language,
// then hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: the color
// and luster words, press status lines, tester readings and temperatures are the ones the bench itself shows.
(function () {
  "use strict";
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{curC}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  function clock(seconds) { return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0"); }
  // The words and numbers for every question. model is model.js, check is data.js check, text(english, values) gives
  // the page language and format.temperature is the lab's temperature readout.
  function values(model, check, text, format) {
    var S = model.SAMPLES, v = {};
    function describe(color, luster) { return text(check.describe, {color: text(color), luster: text(luster)}); }
    Object.keys(S).forEach(function (k) {
      v[k.toLowerCase() + "Label"] = describe(S[k].color, S[k].luster);
      v["cur" + k] = text(S[k].current);
      v["press" + k] = text(S[k].press);
    });
    // Unknown C's color with Unknown B's luster: right color, wrong luster.
    v.cMixed = describe(S.C.color, S.B.luster);
    v.cLower = v.cLabel.toLowerCase();
    v.badge = text(check.badge, {sample: "C"});
    v.open = text(model.OPEN); v.pressing = text(model.STATES.pressing); v.fresh = text(model.STATES.fresh);
    // Unknown A in the acid: the readout at the start and at the end of the run, the rise, and the same change taken
    // the wrong way (a drop).
    var t0 = model.acidTemperature("A", 0), tEnd = model.acidTemperature("A", model.END), rise = tEnd - t0;
    v.t0 = format.temperature(t0); v.tEnd = format.temperature(tEnd); v.rise = rise.toFixed(1); v.drop = format.temperature(t0 - rise);
    v.endClock = clock(model.END) + " / " + clock(model.END);
    v.wait = String(Math.round(model.END / model.SPEED));
    Object.keys(check.buttons).forEach(function (k) { v[k] = text(check.buttons[k]); });
    return v;
  }
  // q is one question from data.js; text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, slots, text) {
    var tr = function (s) { return words(s) ? text(s) : s; };
    var out = {id: q.id, title: tr(q.title), setup: q.setup}, feedback = {};
    out.question = fill(tr(q.question), slots);
    out.choices = q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; });
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    out.feedback = feedback;
    out.explanation = fill(tr(q.explanation), slots);
    return out;
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="metals-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-mt:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (api) { data = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-mt-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s, v) { return i18n ? i18n.text(s, v) : fill(s, v || {}); };
  var slots = values(lab.model, data.check, text, lab.format), labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "MLC", version: document.querySelector('meta[name="zsa-version"]').content,
    // Closed below the bench unless the link has ?check=1.
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, slots, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
