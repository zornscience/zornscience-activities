// Molar Mass Trap Lab check: fills every {slot} in the question data (data.js check) from the lab's own model
// (model.js, reached with the lab's readout formats through the zsa-mmt:request-lab event), then hands the questions
// to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: each puddle size is the one the
// model settles to and Read edges prints, each fall time is the one the Stopwatch shows, and each layer description
// is the one Read layers reports. Each wrong choice is a common mistake worked from the same model.
(function () {
  "use strict";
  // A settled puddle of three drops, as the wax station shows it at 0:30.
  function puddle(model, code) {
    var sample = Object.assign(model.createWaxSample(), {drops: model.wax.dropCount, settlesAt: 0});
    return model.waxGeometry(code, sample, model.wax.settleMs);
  }
  // The right edge Read edges gives for a puddle with the ruler's zero at zeroMm.
  function rightEdge(model, radiusMm, zeroMm) { return model.edgeReadings(radiusMm, zeroMm).right; }
  // q is one question from data.js. lab is the zsa-mmt:request-lab api: {model, format, layers, bands}.
  // name(code) gives a liquid's name in the page language.
  function values(q, lab, name) {
    var model = lab.model, f = lab.format, v = {};
    if (q.id === "diameter" || q.id === "spread") {
      var water = puddle(model, "W"), g = q.id === "diameter" ? water : puddle(model, q.setup.liquid), r = g.radiusMm;
      // With zero on the left edge (zero at -r), the right edge is the diameter.
      var across = f.edge(rightEdge(model, r, -r));
      if (q.id === "diameter") {
        v.right = across;
        v.radius = f.edge(rightEdge(model, r, 0));                       // zero left at the center
        v.unaligned = f.edge(rightEdge(model, r, model.ruler.startMm));  // zero left where the ruler starts
        v.height = f.height(g.heightMm);
      } else {
        v.right = f.height(g.heightMm);
        v.double = f.height(2 * g.heightMm);   // the 2x enlarged eye-level drawing read as if it were full size
        v.water = f.height(water.heightMm);
        v.diameter = across;
      }
      return v;
    }
    if (q.id === "race") {
      var times = model.shot.travelMs, codes = Object.keys(model.liquids);
      var reading = function (code) { return f.stopwatch(times[code]); };
      var label = function (code) { return code + " " + name(code) + ": " + reading(code); };
      var slowest = codes.reduce(function (a, b) { return times[b] > times[a] ? b : a; });
      var fastest = codes.reduce(function (a, b) { return times[b] < times[a] ? b : a; });
      v.right = label(slowest); v.fastest = label(fastest);
      v.heaviest = label(q.liquids.heaviest); v.alcohol = label(q.liquids.alcohol);
      codes.forEach(function (code) { v[code] = reading(code); });
      return v;
    }
    var pair = q.pair, settled = model.mixSettledBands({aliquots: pair.map(function (code) {
      return {code: code, ml: model.mixing.portionMl[code]};
    })});
    v.right = lab.layers(pair, "settled");
    if (q.id === "mix") {
      v.before = lab.layers(pair, "invert-ready");   // read before the five inversions
      v.early = lab.layers(pair, "settling");        // read before the 60 s stand
      v.apart = lab.bands(model.mixPouredBands(pair.map(function (code) { return {code: code, ml: model.mixing.portionMl[code]}; })));
    } else {
      var total = settled.reduce(function (sum, band) { return sum + band.ml; }, 0);
      v.oneLayer = lab.bands([model.mixBand(pair.join(""), total)]);                     // as if the two mixed
      v.sink = lab.bands(settled.slice().reverse());                                    // the heavier molecules below
      v.equal = lab.bands(settled.map(function (band) { return {ml: 1, tint: band.tint}; }));   // equal portions
    }
    return v;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right} mm" has nothing to translate: the unit
  // symbol mm is the same in Spanish).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "").replace(/\bmm\b/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, lab, text) {
    var slots = values(q, lab, function (code) { return text(lab.model.liquids[code]); });
    var tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, title: tr(q.title), setup: q.setup, question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="molar-mass-trap-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-mmt:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-mmt-check");
  if (!lab || !runner || !data || !i18n || !mount) return;
  var version = document.querySelector('meta[name="zsa-version"]').content, panel = null;
  // The lab switches language in place, so the check is built in the page language and rebuilt on a switch. A
  // rebuild keeps the panel open or closed, and the shared runner carries the answers and position over.
  function build() {
    var text = function (s) { return i18n.text(s); }, labels = {};
    Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
    var open = panel ? panel.section.open : new URLSearchParams(location.search).get("check") === "1";
    mount.replaceChildren();
    panel = runner.create(root, {
      mount: mount, labels: labels, activity: "MMLC", version: version, open: open,
      questions: data.check.questions.map(function (q) { return resolve(q, lab, text); }),
      setup: function (q) { lab.setup(q.setup); }
    });
  }
  build();
  root.addEventListener("zsa-mmt:language", build);
}());
