// The Virtual Titration Simulator Lab check (titration-lab/labcheck.js): every number, resolved from the lab's model
// and checked against moles and pH worked here; the question data in English and Mexican Spanish; the rule that no
// question or wrong-choice feedback gives away the lab's own answers; the TLC registry entry (id 38) and every
// first-try pattern through the teacher checker; and the lab's zsa-ti:request-lab hook and page wiring.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../titration-lab/chem.js");
const data = require("../../titration-lab/data.js");
const lc = require("../../titration-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("titration-lab/lab.js"), html = read("titration-lab/index.html"), adapter = read("titration-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// What zsa-ti:request-lab hands over, in a language: the model (its indicator names in that language, as chem.js
// gives them on the page), the lab's number format and the Indicator menu labels (lab.js indicatorLabel()).
function labIn(text) {
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] === undefined ? m : v[k]);
  const model = Object.assign({}, M, {indicator: id => { const i = M.indicator(id); return Object.assign({}, i, {name: text(i.name), lower: text(i.lower)}); }});
  return {model, format: {fmt: M.fmt}, indicatorLabel: id => {
    const i = model.indicator(id);
    return i.range ? fill(text("{name} (pH {low} to {high})"), {name: i.name, low: M.fmt(i.range[0], 1), high: M.fmt(i.range[1], 1)}) : i.name;
  }};
}
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), labIn(text || en), text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("TLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("volume"), {right: "10.00 mL", same: "20.00 mL", flipped: "40.00 mL", amount: "2.00 mL"});
  assert.deepEqual(labels("weak"), {right: "pH 2.88", strong: "pH 1.00", basic: "pH 13.00", neutral: "pH 7.00"});
  assert.deepEqual(labels("eqph"), {right: "pH 5.28", neutral: "pH 7.00", basic: "pH 8.72", start: "pH 11.12"});
  assert.deepEqual(labels("indicator"), {right: "Phenolphthalein (pH 8.2 to 10.0)", methylorange: "Methyl orange (pH 3.1 to 4.4)",
    methylred: "Methyl red (pH 4.4 to 6.2)", bromothymol: "Bromothymol blue (pH 6.0 to 7.6)"});
  assert.deepEqual(labels("unknown"), {right: "0.136 M", flipped: "0.074 M", amount: "3.400 M", titrant: "0.100 M"});
  assert.equal(resolved("volume").explanation, "Moles of HCl = 0.100 M × 0.0200 L = 0.00200 mol. At the equivalence point the moles of NaOH are the same, so V = 0.00200 mol ÷ 0.200 M = 0.0100 L = 10.00 mL. The pink endpoint comes within a drop or two of it.");
  assert.equal(resolved("volume").feedback.same, "Equal volumes only work when the two concentrations are equal. The NaOH (0.200 M) is more concentrated than the HCl (0.100 M), so it takes less NaOH. Read Titrant added at the endpoint.");
  assert.equal(resolved("weak").question, "The flask holds 0.100 M acetic acid and nothing has been added yet. What does the pH readout show?");
  assert.equal(resolved("eqph").explanation, "At equivalence all of the NH₃ has become NH₄⁺, which is a weak acid, so the pH is 5.28, below 7. That is why methyl red works here: its color change, pH 4.4 to 6.2, includes 5.28.");
  assert.equal(resolved("indicator").explanation, "At equivalence only the conjugate base, C₂H₃O₂⁻, is left, so the pH is 8.72, above 7. Phenolphthalein (pH 8.2 to 10.0) changes color across that pH, at about 25.01 mL, right at the equivalence point (25.00 mL).");
  assert.equal(resolved("unknown").explanation, "At the equivalence point (34.00 mL), moles of NaOH = 0.100 M × 0.0340 L = 0.00340 mol, and that equals the moles of HCl. Concentration = 0.00340 mol ÷ 0.0250 L = 0.136 M. Show key points lists the Analyte concentration to confirm it.");
  assert.equal(resolved("unknown").feedback.flipped, "You divided by the wrong volume. Find the moles of NaOH from your endpoint volume, then divide by the HCl volume, 25.00 mL (0.0250 L).");
});

// Moles and pH worked here, not with the model: M₁V₁ = M₂V₂ for a 1:1 reaction, pH = -log[H⁺] for a strong acid,
// a weak acid's equilibrium with the quadratic formula and the hydrolysis of NH₄⁺ at equivalence.
test("the right answers agree with moles and pH worked here", () => {
  const v1 = q("volume").setup, w = q("weak").setup, e = q("eqph").setup, u = q("unknown").setup;
  assert.equal(labels("volume").right, (v1.ca * v1.va / v1.ct).toFixed(2) + " mL");
  assert.equal(labels("weak").strong, "pH " + (-Math.log10(w.ca)).toFixed(2));
  // The weak acid's [H⁺] from x² / (C - x) = Ka, solved with the quadratic formula.
  const hA = (-1.8e-5 + Math.sqrt(1.8e-5 * 1.8e-5 + 4 * 1.8e-5 * w.ca)) / 2;
  assert.equal(labels("weak").right, "pH " + (-Math.log10(hA)).toFixed(2));
  // At equivalence: [NH₄⁺] = 0.0025 mol / 0.050 L, Ka = Kw / Kb, [H⁺] = √(Ka·C).
  const nh4 = e.ca * e.va / (e.va + e.ca * e.va / e.ct);
  assert.equal(labels("eqph").right, "pH " + (-Math.log10(Math.sqrt(1e-14 / 1.8e-5 * nh4))).toFixed(2));
  // The unknown from a reading at the equivalence volume: 0.100 M × 34.00 mL / 25.00 mL.
  const veq = u.ca * u.va / u.ct;
  assert.equal(veq.toFixed(2), "34.00");
  assert.equal(labels("unknown").right, (u.ct * 34.00 / u.va).toFixed(3) + " M");
  // A student's endpoint one or two drops past equivalence still gives the right choice as the closest value.
  for (const extra of [0.02, 0.05, 0.1]) assert.equal((u.ct * (veq + extra) / u.va).toFixed(3), "0.136");
  // Question 4: the lab calls exactly one indicator a good choice, and it is the right choice, not a wrong one.
  const good = M.INDICATORS.filter(i => i.range && M.judgeIndicator(q("indicator").setup, i.id).level === "good").map(i => i.id);
  assert.deepEqual(good, ["phenolphthalein"]);
  assert.equal(M.judgeIndicator(q("indicator").setup, "methylorange").level, "poor");
  assert.equal(q("indicator").setup.indicator, "methylorange", "the student has to change the indicator");
  assert.throws(() => lc.values(Object.assign({}, q("indicator"), {setup: q("volume").setup}), labIn(en)), /exactly one good indicator/);
  // Question 3's methyl red changes color at the equivalence point, as the explanation says.
  assert.equal(M.judgeIndicator(e, "methylred").level, "good");
});

test("every setup is on the lab's own menus; question 5 fixes the unknown inside the lab's range", () => {
  for (const x of check.questions) {
    const s = x.setup, a = M.species(s.analyte);
    assert.ok(M.ANALYTES.includes(s.analyte), x.id);
    assert.ok(M.TITRANTS[a.type].includes(s.titrant), x.id + " titrant suits the analyte");
    assert.ok(M.CONCENTRATIONS.includes(s.ct) && M.VOLUMES.includes(s.va), x.id);
    assert.ok(M.indicator(s.indicator), x.id);
    if (s.unknown) assert.ok(s.ca >= M.UNKNOWN.min && s.ca <= M.UNKNOWN.max && Math.round(s.ca * 1000) === s.ca * 1000, x.id + " unknown");
    else assert.ok(M.CONCENTRATIONS.includes(s.ca), x.id);
    assert.ok(M.equivalence(s) < M.BURETTE, x.id + " one burette is enough");
  }
  assert.deepEqual(check.questions.filter(x => x.setup.unknown).map(x => x.id), ["unknown"]);
});

test("TLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["volume", "weak", "eqph", "indicator", "unknown"]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name + " values");
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[\u2013\u2014]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
    }
  }
  // The four numbers differ too, so no wrong choice is the right answer printed another way.
  for (const id of ["volume", "weak", "eqph", "unknown"]) {
    const nums = resolved(id).choices.map(c => Number(c[1].replace(/pH | mL| M/g, "")));
    assert.equal(new Set(nums).size, 4, id + " numbers");
  }
});

// The lab asks its own questions (Equivalence point volume, the pKa or the pH at equivalence, the unknown) and shows
// the answers only with Show key points. The Lab check's question text and wrong-choice feedback never state them.
test("no question text or wrong-choice feedback gives away the lab's own answers", () => {
  for (const x of check.questions) {
    const s = x.setup, kp = M.keyPoints(s), answers = [M.fmt(kp.veq), M.fmt(kp.pHeq), M.fmt(kp.pHhalf)];
    if (kp.weak) answers.push(M.fmt(kp.pKa));
    if (s.unknown) answers.push(M.fmt(s.ca, 3));
    for (const text of [en, es]) {
      const r = resolved(x.id, text), said = [r.question].concat(Object.values(r.feedback)).join(" ");
      for (const a of answers) assert.ok(!said.includes(a), x.id + " says " + a);
      assert.doesNotMatch(said, /pKa|half-equivalence|semiequivalencia/, x.id + " names no pKa");
    }
  }
  // The fixed unknown appears only as a choice and in the explanation, never in any other question's text.
  for (const x of check.questions) for (const text of [en, es]) {
    const r = resolved(x.id, text), outside = [r.question].concat(Object.values(r.feedback), x.id === "unknown" ? [] : [r.explanation]).join(" ");
    assert.ok(!outside.includes("0.136"), x.id);
  }
});

test("Spanish has every Lab check string, with the same {slots}, the lab's own words and no usted", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s], /\d,\d|[\u2013\u2014]/, s);
  }
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish button, readout and row names.
  const said = es(q("volume").question) + " " + es(q("eqph").question) + " " + es(q("indicator").question) + " " + es(q("unknown").question) + " " + es(q("weak").explanation);
  for (const english of ["Record endpoint", "Show key points", "Equivalence point", "Titrant added", "Indicator", "Analyte", "Hydrochloric acid", "pink", "red"]) {
    assert.ok(said.toLowerCase().includes(ES[english].toLowerCase()), english);
  }
  assert.ok(es(q("volume").question).includes(ES["Stopcock"].toLowerCase()));
  assert.equal(es(q("unknown").title), "Encontrar una concentración desconocida");
  // Spanish indicator names come from the lab: question 4's choices are the Spanish menu labels.
  assert.equal(Object.fromEntries(resolved("indicator", es).choices.map(c => [c[0], c[1]])).right, "Fenolftaleína (pH 8.2 a 10.0)");
  assert.match(resolved("eqph", es).explanation, /funciona el rojo de metilo: su cambio de color, de pH 4\.4 a 6\.2, incluye 5\.28\./);
});

test("the TLC entry is id 38 (an extended id) and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("TLC");
  assert.equal(spec.id, 38); assert.equal(spec.slug, "titration-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Virtual Titration Simulator"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("titration-lab").prefix, "TLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.3.12");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "TLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^TLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "TLC"); assert.equal(d.activity.name, "Virtual Titration Simulator");
      assert.equal(d.activity.id, 38);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.3"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example code for the docs: 4 of 5 (question 3 missed), Show me once, November 13, 2026.
  const example = codes.decode("TLC-0378-SG02-2F0H-060K-B", 8191);
  assert.equal(example.status, "valid"); assert.equal(example.activity.prefix, "TLC"); assert.equal(example.date, "2026-11-13");
  assert.deepEqual(example.stats.map(st => st.correct), [1, 1, 0, 1, 1]); assert.equal(example.show, 1);
});

test("TLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "TLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("TLC") !== 0 && "TLC".indexOf(p) !== 0, p);
  assert.equal(codes.ACTIVITIES.filter(a => a.id === 38).length, 1);
  // Codes made before TLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["STLC-0378-SG02-2F0H-F6K", 15], ["CALC-0378-SG02-2F11-MQG", 20], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, format, menu labels and a setup that only sets the lab up", () => {
  assert.equal((lab.match(/addEventListener\("zsa-ti:request-lab"/g) || []).length, 1);
  const hook = lab.slice(lab.indexOf('root.addEventListener("zsa-ti:request-lab"'), lab.indexOf("// ---------- Deep links"));
  assert.match(hook, /model: M,/);
  assert.match(hook, /format: \{fmt: M\.fmt\},\n\s+indicatorLabel: indicatorLabel/);
  const setup = hook.slice(hook.indexOf("setup: function (s)"), hook.indexOf("format:"));
  assert.match(setup, /unknown = !!s\.unknown;\n\s+showSetup\(\);\n\s+restart\(\);/);
  assert.doesNotMatch(setup, /deliver|setFlow|endpoint|shown = true|click|focus|drawUnknown|Math\.random/, "setup does not titrate, answer or draw a random unknown");
  // The menu uses the same labels the check shows.
  assert.match(lab, /M\.INDICATORS\.forEach\(function \(ind\) \{ option\(\$\("indicator"\), ind\.id, indicatorLabel\(ind\.id\)\); \}\);/);
  // The hook is registered before the lab's first restart, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-ti:request-lab") < lab.lastIndexOf("restart();\n}());"));
  assert.match(adapter, /activity: "TLC"/);
  assert.match(adapter, /wanted = params\.get\("check"\) === "1"/);
  assert.match(adapter, /open: wanted && !redoxPage/);
  assert.doesNotMatch(adapter, /10\.00|2\.88|5\.28|0\.136|34\.00|8\.72|innerHTML|Math\.random|"phenolphthalein"/, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.3\.12" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "chem.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.3\.12">/);
  assert.equal((html.match(/id="zsa-tlc-check"/g) || []).length, 1);
  assert.match(html, /<div class="zsa-ti-keypoints" id="zsa-ti-keypoints" hidden><\/div>\n<\/section>\n<div class="labcheck-mount" id="zsa-tlc-check"><\/div>\n<div class="labcheck-mount" id="zsa-trlc-check" hidden><\/div>\n<section class="zsa-card zsa-ti-reflection"/);
  // The lab's own Check my answers keeps its id and handler.
  assert.equal((html.match(/id="zsa-ti-check"/g) || []).length, 1);
  assert.match(lab, /\$\("check"\)\.addEventListener\("click"/);
  assert.match(read("titration-lab/README.md"), /Only the Lab check issues a completion code \(`TLC`\)/);
  assert.doesNotMatch(read("titration-lab/README.md"), /no completion code: the lab has no round or score|\*\*No completion code\*\* for now/);
});
