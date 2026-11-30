// Nuclear Stability Model Lab check (?check=1): fills every {slot} in the question data (data.js check) from the lab's
// own model (model.js classify and element, reached through the zsa-ns:request-lab event) and the lab's own name, label
// and Neutrons per proton formats, then hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer
// is written anywhere: each right choice is what the lab shows after the question's steps, and each wrong choice is what
// the lab shows after a common wrong move from the same setup.
(function () {
  "use strict";
  // The first stable nucleus reached by adding neutrons one at a time to z protons and n neutrons.
  function firstStable(model, z, n) {
    for (var k = n + 1; k <= model.MAX_N; k++) if (model.classify(z, k).status === "stable") return k;
    return null;
  }
  // Beta decays (one neutron becomes a proton) until the nucleus is stable: the list of [z, n] after each decay.
  function betaChain(model, z, n) {
    var out = [];
    while (n > 0 && z < model.MAX_Z && model.classify(z, n).status !== "stable") { z++; n--; out.push([z, n]); }
    return out;
  }
  // q is one question from data.js. model is model.js; format is {name, lower, element, status, ratio} from the lab.
  function values(q, model, format) {
    var z = q.setup.z, n = q.setup.n, f = format, v = {};
    var shown = function (a, b) { return f.name(a, b) + " (" + f.status(a, b) + ")"; };   // the name and the label
    v.start = f.lower(z, n);
    if (q.id === "ratio") {
      var n1 = n + 1;
      v.right = f.ratio(z, n1); v.flipped = f.ratio(n1, z); v.before = f.ratio(z, n); v.mass = f.ratio(z, z + n1);
      v.z = String(z); v.n = String(n1); v.massNumber = String(z + n1); v.name = f.lower(z, n1); v.element = f.element(z);
    } else if (q.id === "band") {
      var k = firstStable(model, z, n);
      v.right = f.ratio(z, k); v.equal = f.ratio(z, z); v.before = f.ratio(z, n); v.mass = f.ratio(z, z + k);
      v.z = String(z); v.n = String(k); v.massNumber = String(z + k); v.name = f.lower(z, k); v.element = f.element(z);
      v.equalName = f.lower(z, z); v.equalStatus = f.status(z, z); v.startStatus = f.status(z, n);
    } else if (q.id === "beta") {
      v.right = shown(z + 1, n - 1); v.neutron = shown(z, n - 1); v.proton = shown(z + 1, n); v.reverse = shown(z - 1, n + 1);
      v.z2 = String(z + 1); v.n2 = String(n - 1); v.mass = String(z + n); v.name = f.lower(z + 1, n - 1);
      v.element = f.element(z); v.before = f.ratio(z, n); v.after = f.ratio(z + 1, n - 1);
    } else if (q.id === "positron") {
      v.z2 = String(z - 1); v.n2 = String(n + 1); v.name = f.lower(z - 1, n + 1); v.nameStatus = f.status(z - 1, n + 1);
      v.beta = f.lower(z + 1, n - 1); v.betaStatus = f.status(z + 1, n - 1);
      v.neutron = f.lower(z, n - 1); v.neutronStatus = f.status(z, n - 1);
      v.alpha = f.lower(z - 2, n - 2); v.alphaStatus = f.status(z - 2, n - 2);
    } else {
      var chain = betaChain(model, z, n), last = chain[chain.length - 1];
      v.right = shown(last[0], last[1]); v.one = shown(z + 1, n - 1); v.neutrons = shown(z, n - 2); v.protons = shown(z + 2, n);
      v.oneStatus = f.status(z + 1, n - 1); v.middle = f.lower(z + 1, n - 1); v.name = f.lower(last[0], last[1]);
      v.mass = String(z + n);
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right}" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(q, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, firstStable: firstStable, betaChain: betaChain};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="nuclear-stability"]');
  if (!root) return;
  var lab, runner, copy, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ns:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("ns-data", {detail: {receive: function (api) { copy = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-nslc-check");
  if (!lab || !runner || !copy || !copy.check || !i18n || !mount) return;
  // The language links reload the page, so the check is built once, in the page language. ?check=1 opens it; without
  // it the Lab check is a closed section below the lab.
  var text = function (s) { return i18n.text(s); }, labels = {};
  Object.keys(copy.check.labels).forEach(function (key) { labels[key] = text(copy.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "NSLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: copy.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
