// Electrochemistry Cell Builder Lab check: fills every {slot} in the question data (data.js check) from the lab's own
// model (model.js cell(), sample() and the reduction potentials, reached with the lab's formats through the
// zsa-ec:request-lab event), then hands the questions to the shared runner (../shared/zsa-labcheck.js). No answer is
// written anywhere: each voltage, sign, atom count and ion is the one the lab shows for the question's setup, printed
// the way the voltmeter (signed, U+2212 minus), the status line (no sign) or a beaker label prints it, and each wrong
// choice is a common mistake worked from the same setup.
(function () {
  "use strict";
  // The ions of the KNO₃ salt bridge and the electron, as the lab draws and names them (lab.js).
  var BRIDGE = {cation: "K⁺", anion: "NO₃⁻", electron: "e⁻"};
  // q is one question from data.js, model is the lab's model (model.js) and format is {volt, plain, sign}.
  // In questions 3 and 4 every choice shares one label; v.choice holds each choice's own numbers for it.
  function values(q, model, format) {
    var s = q.setup, pair = s.example.split(","), mode = s.mode || "galvanic", c = model.cell(pair[0], pair[1], mode);
    var volt = format.volt, plain = format.plain, e = function (m) { return model.metals[m].e; }, v = {};
    v.anode = c.anode; v.cathode = c.cathode; v.eAnode = volt(e(c.anode)); v.eCathode = volt(e(c.cathode));
    if (q.id === "voltage") {
      v.right = volt(c.e);                                  // cathode minus anode
      v.flip = volt(e(c.anode) - e(c.cathode));             // anode minus cathode
      v.sum = volt(e(c.cathode) + e(c.anode));              // the two potentials added
      v.double = volt(2 * e(c.cathode) - e(c.anode));       // the cathode potential times its coefficient
    } else if (q.id === "anode") {
      var neg = format.sign(true, mode), pos = format.sign(true, mode === "galvanic" ? "electrolytic" : "galvanic");
      v.right = c.anode + ", " + neg; v.swap = c.cathode + ", " + neg; v.sign = c.anode + ", " + pos; v.both = c.cathode + ", " + pos;
      v.half = c.anode + " → " + model.ion(c.anode) + " + " + model.metals[c.anode].n + "e⁻";   // as in the beaker label
    } else if (q.id === "atoms") {
      var n = model.sample(c, q.steps);
      v.steps = String(q.steps); v.lost = String(n.dissolved); v.deposited = String(n.deposited); v.electrons = String(n.electrons);
      v.a = String(c.anodeAtoms); v.c = String(c.cathodeAtoms); v.reaction = c.reaction; v.cathodeIon = model.ion(c.cathode);
      v.nAnode = String(model.metals[c.anode].n); v.nCathode = String(model.metals[c.cathode].n);
      v.choice = {right: [n.dissolved, n.deposited], equal: [n.dissolved, n.dissolved], swap: [n.deposited, n.dissolved], electrons: [n.electrons, n.deposited]};
      Object.keys(v.choice).forEach(function (k) { v.choice[k] = {lost: String(v.choice[k][0]), deposited: String(v.choice[k][1])}; });
    } else if (q.id === "reverse") {
      var high = e(pair[0]) > e(pair[1]) ? pair[0] : pair[1], low = high === pair[0] ? pair[1] : pair[0];
      v.power = String(s.power); v.high = high; v.low = low; v.eHigh = volt(e(high)); v.eLow = volt(e(low));
      v.right = plain(c.e); v.meter = volt(c.e);
      v.choice = {right: {v: v.right}, ag: {v: plain(e(high))}, sum: {v: plain(e(high) + e(low))}, cu: {v: plain(e(low))}};
    } else {
      v.right = BRIDGE.cation; v.anion = BRIDGE.anion; v.cation = BRIDGE.cation; v.e = BRIDGE.electron;
      v.zn = model.ion(c.anode); v.anodeIon = v.zn;
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} V" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, model, format, text) {
    var slots = values(q, model, format), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    var label = function (c) { return fill(tr(c[1]), slots.choice ? Object.assign({}, slots, slots.choice[c[0]]) : slots); };
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], label(c), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, BRIDGE: BRIDGE};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="electrochemistry-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-ec:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-ec-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language.
  var text = function (s) { return i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "ELLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab.model, lab.format, text); }),
    setup: function (q) { lab.setup(q.setup); }
  });
}());
