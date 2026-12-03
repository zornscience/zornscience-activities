// Free Energy Lab check: fills every {slot} in the question data (data.js check) from the lab's own model (chem.js
// entropy(), entropyTable(), thermo(), crossover(), control() and toK(), with the course the page is in) and the
// readouts' own number formats, all reached through the zsa-fe:request-lab event in lab.js. Then it hands the
// questions to the shared runner (../shared/zsa-labcheck.js). No answer is written anywhere: each right choice is the
// readout the lab shows after the question's steps, printed the way the lab prints it, and each wrong choice is a
// common mistake worked from the same setup.
(function () {
  "use strict";
  // One side of a reaction: the sum the student types ("213.7 + 2 × 69.9", S° to one decimal as the S° table shows
  // it), the sum with every coefficient left out, moles of gas and liquid, and the species with the largest coefficient.
  function side(species, table) {
    var terms = [], plain = 0, gas = 0, liquid = 0, big = null;
    Object.keys(species).forEach(function (s) {
      var n = species[s], value = table[s].toFixed(1);
      terms.push(n === 1 ? value : n + " × " + value);
      plain += table[s];
      if (/\(g\)$/.test(s)) gas += n;
      if (/\(l\)$/.test(s)) liquid += n;
      if (!big || n > species[big]) big = s;
    });
    return {sum: terms.join(" + "), plain: plain, gas: gas, liquid: liquid, big: big, n: species[big],
      term: species[big] + " × " + table[big].toFixed(1)};
  }
  // q is one question from data.js. lab is what zsa-fe:request-lab hands over: {model, chem, format}.
  function values(q, lab) {
    var M = lab.model, f = lab.format, s = q.setup, out = {};
    if (q.id === "entropy") {
      var e = M.entropy(s.rxn, lab.chem), table = M.entropyTable(lab.chem), rxn = M.DS[s.rxn];
      var P = side(rxn.products, table), R = side(rxn.reactants, table);
      out.right = f.f(e.ds, 4); out.flip = f.f(-e.ds, 4);
      out.noProd = f.f(P.plain - e.reactants, 4);   // every product coefficient left out
      out.noO2 = f.f(e.products - R.plain, 4);      // every reactant coefficient left out
      out.p = f.f(e.products, 4); out.r = f.f(e.reactants, 4);
      out.pSum = P.sum; out.rSum = R.sum;
      out.pN = String(P.n); out.pSpecies = P.big; out.pTerm = P.term;
      out.rN = String(R.n); out.rSpecies = R.big; out.rTerm = R.term;
      out.gasR = String(R.gas); out.gasP = String(P.gas); out.liqP = String(P.liquid);
    } else if (q.id === "gibbs") {
      var r = M.thermo(s.rxn, lab.chem), t = s.t, dh = r.dh, ds = r.ds;
      out.right = f.gibbs(dh, ds, t);
      out.noConv = f.f(dh - t * ds);                // ΔS left in J/K
      out.celsius = f.gibbs(dh, ds, 25);            // 25 °C used as the temperature
      out.flip = f.f(dh + (t * ds) / 1000);         // TΔS added instead of subtracted
      out.t = String(t); out.dh = f.given(dh); out.dsk = f.f(ds / 1000, M.sigDigits(ds)); out.tds = f.f((-t * ds) / 1000, 3);
    } else if (q.id === "cross") {
      var h = M.parseNumber(s.dh), en = M.parseNumber(s.ds);
      out.right = f.cross(M.crossover(h, en));
      out.noConv = f.f(h / en);                     // ΔS left in J/K
      out.inverted = f.f((en / h) * 1000);          // ΔS ÷ ΔH
      out.double = f.f((h * 1000) / (en / 1000));   // ΔH in J and ΔS in kJ
      out.dh = f.given(h); out.dsk = f.f(en / 1000, M.sigDigits(en));
    } else if (q.id === "catalyst") {
      var with_ = M.control(s.rxn, true, false, false), without = M.control(s.rxn, false, false, false);
      out.right = f.given(with_.ea); out.same = f.given(without.ea);
      out.dg = f.given(Math.abs(without.dg));       // ΔG read without its sign
      out.cut = f.given(without.ea - with_.ea);     // how much Ea dropped
      out.dgSigned = f.given(without.dg);
    } else {
      var g = M.KCASES[s.rxn].dg, v = M.toK(g, s.t);
      out.right = f.f(v.k, 2);
      out.noConv = f.f(M.toK(g / 1000, s.t).k, 2);  // ΔG left in kJ
      out.flip = f.f(M.toK(-g, s.t).k, 2);          // +ΔG in the exponent
      out.celsius = f.f(M.toK(g, 25).k, 2);         // 25 °C used as the temperature
      out.t = String(s.t); out.j = f.f(g * 1000, 5); out.exponent = f.f(v.exponent, 5);
    }
    return out;
  }
  function fill(template, slots) {
    return template.replace(/\{(\w+)\}/g, function (match, key) { return slots[key] === undefined ? match : slots[key]; });
  }
  // Only text with words in it is looked up (a label that is just "{right}" or "{right} K" has nothing to translate).
  function words(text) { return /[A-Za-z]{2,}/.test(text.replace(/\{\w+\}/g, "")); }
  // text(english) gives the page language. Returns the question the runner shows.
  function resolve(q, lab, text) {
    var slots = values(q, lab), tr = function (s) { return words(s) ? text(s) : s; }, feedback = {};
    Object.keys(q.feedback).forEach(function (key) { feedback[key] = fill(tr(q.feedback[key]), slots); });
    return {id: q.id, setup: q.setup, title: tr(q.title), question: fill(tr(q.question), slots),
      choices: q.choices.map(function (c) { return [c[0], fill(tr(c[1]), slots), c[2]]; }),
      feedback: feedback, explanation: fill(tr(q.explanation), slots)};
  }
  if (typeof module === "object" && module.exports) module.exports = {values: values, resolve: resolve, words: words, side: side};
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="free-energy-lab"]');
  if (!root) return;
  var lab, runner, data, i18n;
  root.dispatchEvent(new CustomEvent("zsa-fe:request-lab", {detail: {receive: function (api) { lab = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-labcheck", {detail: {receive: function (api) { runner = api; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: function (value) { data = value; }}}));
  root.dispatchEvent(new CustomEvent("zsa:request-i18n", {detail: {receive: function (api) { i18n = api; }}}));
  var mount = root.querySelector("#zsa-fe-check");
  if (!lab || !runner || !data || !mount) return;
  // The language links reload the page, so the check is built once, in the page language. The Lab check strings
  // have their own Spanish table (data.js check.es), so its Check button says Comprobar while the lab's say Verificar.
  var es = i18n && i18n.lang === "es", table = data.check.es;
  var text = function (s) { return es && Object.prototype.hasOwnProperty.call(table, s) ? table[s] : i18n ? i18n.text(s) : s; }, labels = {};
  Object.keys(data.check.labels).forEach(function (key) { labels[key] = text(data.check.labels[key]); });
  runner.create(root, {
    mount: mount, labels: labels, activity: "FRLC", version: document.querySelector('meta[name="zsa-version"]').content,
    open: new URLSearchParams(location.search).get("check") === "1",
    questions: data.check.questions.map(function (q) { return resolve(q, lab, text); }),
    // Opens the question's mode and sets its reaction (and ΔH, ΔS, T) with every worked answer hidden.
    setup: function (q) { lab.setup(q.setup); }
  });
}());
