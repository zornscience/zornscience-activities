// Iodine Clock Lab check: fills every {slot} in the question data (data.js check) from the lab's own model (model.js
// concentration(), mixtureTemperature() and clockTime(), reached with the lab's number formats through the
// zsa-ic:request-lab event), then hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is
// written anywhere: each right choice is what the lab prints for the question's setup ([KIO₃] in Solution A to four
// decimals, the thermometer to one, the stopwatch and the challenge status line to two), and each wrong choice is a
// common mistake worked from the same setup.
(function () {
  "use strict";
  // Solution A is always made up to 16.0 mL and Solution B is 6.4 mL at 22 °C, as in model.js and the lab's own text.
  var A = 16, B = 6.4, ROOM = 22;
  function mL(v) { return v.toFixed(1); }
  // q is one question from data.js; check holds base (the 4.0 mL room-temperature trial) and target (the challenge's
  // 20 s). model is {concentration, mixtureTemperature, clockTime}; format is {c4, t1, t2}.
  function values(q, check, model, format) {
    var s = q.setup, c4 = format.c4, t1 = format.t1, t2 = format.t2, v = {};
    var base = model.clockTime(check.base.volume, check.base.temp), target = check.target;
    v.v0 = mL(check.base.volume); v.base = t2(base); v.target = target.toFixed(1);
    if (q.id === "dilution") {
      var stock = model.concentration(A);   // nothing diluted: the 0.10 M stock itself
      v.right = c4(model.concentration(s.volume));
      v.stock = c4(stock);
      v.mixed = c4(model.concentration(s.volume) * A / (A + B));   // after Solution B is added
      v.ratio = c4(stock * s.volume / (A - s.volume));               // divided by the water, not the total
      v.water = mL(A - s.volume); v.v1 = mL(s.volume);
    } else if (q.id === "half") {
      v.right = t2(model.clockTime(s.volume, ROOM));
      v.same = t2(base); v.faster = t2(base / 2); v.square = t2(base * 4);
      v.v1 = mL(s.volume);
    } else if (q.id === "warm") {
      var warm = model.clockTime(check.base.volume, s.temp);
      v.right = t2(warm);
      v.same = t2(base);
      v.rule = t2(base / Math.pow(2, (s.temp - ROOM) / 10));   // doubling every 10 °C, with no mixing
      v.slower = t2(base * base / warm);                       // warmer taken as slower
      v.hot = String(s.temp); v.rise = String(s.temp - ROOM); v.mix = t1(model.mixtureTemperature(s.temp));
    } else if (q.id === "ice") {
      v.right = t1(model.mixtureTemperature(s.temp));
      v.cold = t1(s.temp);
      v.avg = t1((s.temp + ROOM) / 2);
      v.swapped = t1((B * s.temp + A * ROOM) / (A + B));   // the volumes weighted the wrong way
    } else {
      var time = model.clockTime(s.volume, ROOM);
      v.right = t2(Math.abs(time - target)); v.late = v.right;
      v.stopwatch = t2(time);
      v.baseline = t2(base - target);
      v.vol = mL(s.volume);
      v.v = (base * check.base.volume / target).toFixed(1);   // time × volume is constant
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} °C" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, check, model, format, text) {
    var slots = values(q, check, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="iodine-clock-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ic:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-ic-check");
  if (!lab || !lab.model || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "IOLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, data.check, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
