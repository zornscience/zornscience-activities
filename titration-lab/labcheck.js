// Virtual Titration Simulator Lab check: fills every {slot} in the question data (data.js check) from the lab's own
// model (chem.js equivalence(), pH(), pKa(), keyPoints() and judgeIndicator(), with the lab's number format and its
// Indicator menu labels, reached through the zsa-ti:request-lab event), then hands the questions to the shared runner
// (../shared/zsa-labcheck.js). No answer is written anywhere: each right choice is what the lab shows for the question's
// setup, printed the way the lab prints it, and each wrong choice is a common mistake worked from the same setup.
(function () {
  "use strict";
  // The indicators offered as wrong choices in question 4, by id.
  var WRONG_INDICATORS = ["methylorange", "methylred", "bromothymol"];
  // The Redox mode's questions (data.js redoxCheck): every number from the lab's redox model, in mmol (M × mL). The 5 to 1
  // ratio is M.REDOX.RATIO. Wrong choices are the usual mistakes: 1 to 1, the flask volume, multiplying for dividing.
  function redoxValues(q, lab) {
    var M = lab.model, f = lab.format.fmt, s = q.setup, v = {}, kp = M.redoxKeyPoints(s), R = M.REDOX.RATIO;
    v.ca = f(s.ca, 3); v.ct = f(s.ct, 4); v.va = f(s.va); v.veq = f(kp.veq);
    v.nFe = f(kp.nFe, 3); v.nMn = f(kp.nMn, 3);
    if (q.id === "volume") {
      v.nFe = f(s.ca * s.va, 3); v.nMn = f(s.ca * s.va / R, 3);
      v.right = f(kp.veq); v.noratio = f(s.ca * s.va / s.ct); v.same = f(s.va); v.times = f(s.ca * s.va * R / s.ct);
    } else if (q.id === "endpoint") {
      v.endpoint = f(kp.endpoint);
    } else if (q.id === "moles") {
      v.right = f(kp.nFe, 3); v.same = f(kp.nMn, 3); v.volume = f(kp.veq); v.divided = f(kp.nMn / R, 4);
    } else if (q.id === "unknown") {
      v.right = f(s.ca, 3); v.noratio = f(kp.nMn / s.va, 4); v.flipped = f(kp.nFe / kp.veq, 3); v.titrant = f(s.ct, 4);
    }
    return v;
  }
  // q is one question from data.js. lab is what zsa-ti:request-lab hands over: {model, format, indicatorLabel}.
  function values(q, lab) {
    if (q.setup.mode === "redox") return redoxValues(q, lab);
    var M = lab.model, f = lab.format.fmt, s = q.setup, v = {};
    var f3 = function (x) { return f(x, 3); }, veq = M.equivalence(s), kp = M.keyPoints(s);
    if (q.id === "volume") {
      v.right = f(veq); v.same = f(s.va); v.flipped = f(s.ct * s.va / s.ca); v.amount = f(s.ca * s.va);
      v.ca = f3(s.ca); v.ct = f3(s.ct); v.va = f(s.va); v.vaL = f(s.va / 1000, 4);
      v.mol = f(s.ca * s.va / 1000, 5); v.rightL = f(veq / 1000, 4);
    } else if (q.id === "weak") {
      v.right = f(M.pH(s, 0)); v.strong = f(-Math.log10(s.ca)); v.basic = f(14 + Math.log10(s.ca)); v.neutral = f(7);
      v.ca = f3(s.ca);
    } else if (q.id === "eqph") {
      var ind = M.indicator(s.indicator);
      v.right = f(kp.pHeq); v.neutral = f(7); v.basic = f(14 - kp.pHeq); v.start = f(kp.start);
      v.name = ind.lower; v.low = f(ind.range[0], 1); v.high = f(ind.range[1], 1);
    } else if (q.id === "indicator") {
      // The right choice is the one indicator the lab calls a good choice for this titration.
      var good = M.INDICATORS.filter(function (i) { return i.range && M.judgeIndicator(s, i.id).level === "good"; });
      if (good.length !== 1 || WRONG_INDICATORS.indexOf(good[0].id) >= 0) throw new Error("question 4 needs exactly one good indicator");
      v.right = lab.indicatorLabel(good[0].id);
      WRONG_INDICATORS.forEach(function (id) { v[id] = lab.indicatorLabel(id); });
      v.eq = f(kp.pHeq); v.v = f(M.judgeIndicator(s, good[0].id).volume); v.veq = f(veq);
    } else {
      v.right = f3(s.ca); v.flipped = f3(s.ct * s.va / veq); v.amount = f3(s.ct * veq); v.titrant = f3(s.ct);
      v.ct = f3(s.ct); v.va = f(s.va); v.vaL = f(s.va / 1000, 4); v.veq = f(veq); v.veqL = f(veq / 1000, 4);
      v.mol = f(s.ct * veq / 1000, 5);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} mL" or "pH {right}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "").replace(/\b(mL|mmol|pH)\b/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, lab, text) {
    var slots = values(q, lab), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, redoxValues: redoxValues};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="titration-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ti:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-tlc-check"), redoxMount = root.querySelector("#zsa-trlc-check");
  if (!lab || !runner || !data || !mount || !redoxMount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  // ?check=1 opens the Lab check for the mode the page opens in: the acid-base one, or the redox one with ?mode=redox.
  var params = new URLSearchParams(location.search), version = document.querySelector('meta[name="zsa-version"]').content;
  var redoxPage = params.get("mode") === "redox", wanted = params.get("check") === "1";
  runner.create(root, {
    mount: mount, labels: labels, activity: "TLC", version: version,
    open: wanted && !redoxPage,
    questions: data.check.questions.map(function (q) { return resolve(q, lab, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
  // The redox check (TRLC, registry id 45) has its own questions and code; lab.js shows only the one for the mode.
  runner.create(root, {
    mount: redoxMount, labels: labels, activity: "TRLC", version: version,
    open: wanted && redoxPage,
    questions: data.redoxCheck.questions.map(function (q) { return resolve(q, lab, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
