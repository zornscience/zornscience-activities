// The Beer's Law Spectrophotometer Lab check (beers-law-lab/labcheck.js): every number, resolved from the lab's model
// with no reading noise and checked against Beer's law and a least squares line worked here; the question data in
// English and Mexican Spanish; the BLC registry entry (id 32, an extended id) and every first-try pattern through the
// teacher checker; and the lab's zsa-bl:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../beers-law-lab/model.js");
const data = require("../../beers-law-lab/data.js");
const lc = require("../../beers-law-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("beers-law-lab/lab.js"), html = read("beers-law-lab/index.html"), adapter = read("beers-law-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js format): the readouts print 3 and 1 decimals, the equation 4 significant figures.
const FORMAT = {f1: v => M.fmt(v, 1), f3: v => M.fmt(v, 3), s4: v => M.sig(v, 4)};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("BLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("blank"), {right: "A 0.000, %T 100.0", noLight: "A 0.000, %T 0.0", one: "A 1.000, %T 10.0", swap: "A 100.0, %T 0.0"});
  assert.deepEqual(labels("standard"), {right: "0.956", conc: "0.200", eps: "4.800", pct: "11.1"});
  assert.deepEqual(labels("offpeak"), {right: "0.058", peak: "0.956", zero: "0.000", pct: "87.5"});
  assert.deepEqual(labels("slope"), {right: "4.750 M⁻¹", inverse: "0.2105 M⁻¹", intercept: "0.005 M⁻¹", top: "1.429 M⁻¹"});
  assert.deepEqual(labels("unknown"), {right: "0.150 M", abs: "0.718 M", times: "3.411 M", standard: "0.200 M"});
  assert.equal(resolved("standard").explanation, "A = εbc = (4.800)(1.00)(0.200) = 0.960. The lab shows 0.956 because a little stray light reaches the detector and makes dark samples read slightly low. The transmittance is 11.1%.");
  assert.equal(resolved("offpeak").question, "The wavelength is 600 nm, away from the peak. Zero with the blank, enter 0.200 M and press Measure standard. What absorbance does the lab show?");
  assert.equal(resolved("offpeak").feedback.peak, "That is the reading at the peak, 510 nm. The lab is set to 600 nm, where the solution absorbs much less. Check the Wavelength readout.");
  assert.equal(resolved("slope").explanation, "The standards read 0.479, 0.956 and 1.429, and the best-fit line is A = 4.750c + 0.005. The slope is 4.750 M⁻¹, which is εb for a 1.00 cm cuvette: A rises by 4.750 for each 1 M.");
  assert.equal(resolved("unknown").explanation, "The unknown's absorbance is 0.718. From the line, c = (A − b) / m = (0.718 − 0.005) / 4.750 = 0.150 M. It falls between your standards' absorbances, so the answer comes from the data. Press Check my answer in the lab to confirm.");
  assert.equal(resolved("unknown").feedback.standard, "That is the concentration of one of your standards. The unknown's absorbance is lower than that standard's 0.956, so its concentration is lower. Use the equation.");
});

// Beer's law, stray light and the least squares line worked here, not with the model's own functions.
test("the right answers agree with Beer's law and a least squares line worked here", () => {
  const eps = nm => 4.8 * Math.exp(-Math.pow((nm - 510) / M.solution("cocl2").bands[0][2], 2) / 2);
  assert.deepEqual(M.solution("cocl2").bands, [[510, 4.8, M.solution("cocl2").bands[0][2]]]);
  // A reading against the blank with 0.1% stray light, rounded to 0.001 like the readout.
  const reading = (c, nm) => Number((-Math.log10((Math.pow(10, -eps(nm) * c) + 0.001) / 1.001)).toFixed(3));
  assert.equal(labels("standard").right, reading(0.2, 510).toFixed(3));
  assert.equal(labels("offpeak").right, reading(0.2, 600).toFixed(3));
  assert.equal(labels("standard").pct, (100 * Math.pow(10, -reading(0.2, 510))).toFixed(1));
  const pts = [0.1, 0.2, 0.3].map(c => [c, reading(c, 510)]);
  const n = 3, sx = 0.6, sy = pts.reduce((t, p) => t + p[1], 0), sxx = 0.14, sxy = pts.reduce((t, p) => t + p[0] * p[1], 0);
  const m = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - m * sx) / n;
  assert.equal(labels("slope").right, m.toFixed(3) + " M⁻¹");
  assert.equal(labels("slope").intercept, b.toFixed(3) + " M⁻¹");
  assert.equal(labels("unknown").right, ((reading(0.15, 510) - b) / m).toFixed(3) + " M");
  assert.equal(labels("unknown").abs, reading(0.15, 510).toFixed(3) + " M");
  // The setups are what the questions say: cobalt(II) chloride at λmax (600 nm for question 3), the unknown fixed
  // between the standards and below the middle one (question 5's "lower" feedback), every value in the lab's range.
  const S = M.solution("cocl2");
  assert.equal(M.lambdaMax(S), 510);
  for (const x of check.questions) {
    assert.equal(x.setup.solution, "cocl2", x.id);
    assert.equal(x.setup.unknown, 0.15, x.id);
    for (const c of x.setup.standards) assert.ok(c > 0 && c <= S.max, x.id + " " + c);
    if (x.setup.wavelength) assert.ok(x.setup.wavelength >= M.RANGE.min && x.setup.wavelength <= M.RANGE.max);
  }
  assert.equal(q("offpeak").setup.wavelength, 600);
  assert.deepEqual(q("slope").setup.standards, [0.1, 0.2, 0.3]);
  assert.deepEqual(q("unknown").setup.standards, [0.1, 0.2, 0.3]);
  assert.ok(0.1 < q("unknown").setup.unknown && q("unknown").setup.unknown < q("unknown").setup.standards[1]);
  // The unknown is in the range the lab draws its own unknowns from, and the lab's own check accepts the answer.
  const unknownA = reading(0.15, 510);
  const r = M.check({solution: "cocl2", wavelength: 510, points: pts, unknown: 0.15, unknownA}, 0.15);
  assert.equal(r.ok, true, r.text);
  assert.match(r.text, /^✓ Correct\. Your calibration gives c = \(A − b\) ÷ m = \(0\.718 − 0\.005\) ÷ 4\.750 = 0\.150 M\. The simulated sample was made at 0\.150 M/);
});

test("BLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["blank", "standard", "offpeak", "slope", "unknown"]);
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
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
    }
  }
  // The numbers differ too, so no wrong choice is the right answer printed another way.
  for (const x of check.questions) {
    const nums = resolved(x.id).choices.map(c => c[1].replace(/ M⁻¹$| M$/, ""));
    assert.equal(new Set(nums.map(s => s.replace(/[^\d.,% ]/g, ""))).size, 4, x.id + " numbers");
  }
  // The unknown is cobalt(II) chloride for every student; no question names an unknown sample's identity beyond the
  // solution the lab itself shows.
  for (const x of check.questions) assert.doesNotMatch(resolved(x.id).explanation, /nickel|copper/i);
});

test("Spanish has every Lab check string, with the same {slots}, the lab's own words and no usted", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s], /\d,\d|[–—]/, s);
  }
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish button and readout names.
  const said = [q("blank").question, q("standard").question, q("unknown").question, q("unknown").explanation, q("offpeak").feedback.peak].map(es).join(" ");
  for (const english of ["Insert blank and zero", "Measure standard", "Measure the unknown", "Check my answer", "Absorbance", "Transmittance", "Wavelength"]) {
    assert.ok(said.includes(ES[english]), english);
  }
  assert.equal(es(q("unknown").title), ES["Find the unknown"]);
  assert.equal(es(q("blank").title), "Ajuste a cero con el blanco");
});

test("the BLC entry is id 32 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("BLC");
  assert.equal(spec.id, 32); assert.equal(spec.slug, "beers-law-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Beer's Law Spectrophotometer"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("beers-law-lab").prefix, "BLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  // An extended id: 15 payload characters, like the Isotope Sorting Lab check.
  assert.equal(codes.payloadLength(spec), 15);
  assert.equal(codes.payloadLength(spec), codes.payloadLength(codes.activity("ISLC")));
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "BLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^BLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "BLC"); assert.equal(d.activity.id, 32);
      assert.equal(d.activity.name, "Beer's Law Spectrophotometer");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example code for TEACHERS.md: 4 of 5 first try (question 3 missed), Show me once, November 13, 2026.
  assert.equal(codes.encode({activity: "BLC", version: "1.2.0", day: 316, items: 5, totals: {blank: 1, standard: 1, offpeak: 1, slope: 1, unknown: 1},
    results: {blank: 1, standard: 1, offpeak: 0, slope: 1, unknown: 1}, show: 1, hints: 0}), "BLC-0378-SG02-2F0H-000G-1");
});

test("BLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "BLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("BLC") !== 0 && "BLC".indexOf(p) !== 0, p);
  // Codes made before BLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["CALC-0378-SG02-2F11-MQG", 20], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, formats and a setup that only sets the controls", () => {
  assert.equal((lab.match(/addEventListener\("zsa-bl:request-lab"/g) || []).length, 1);
  assert.match(lab, /root\.addEventListener\("zsa-bl:request-lab", function \(event\) \{\n    event\.detail\.receive\(\{\n      model: M,/);
  assert.match(lab, /format: \{f1: function \(v\) \{ return M\.fmt\(v, 1\); \}, f3: function \(v\) \{ return M\.fmt\(v, 3\); \}, s4: function \(v\) \{ return M\.sig\(v, 4\); \}\}/);
  // The readouts and the equation print with the same formats.
  assert.match(lab, /\$\("a-value"\)\.textContent = .*M\.fmt\(a, 3\);/);
  assert.match(lab, /\$\("t-value"\)\.textContent = .*M\.fmt\(M\.transmittance\(a\), 1\) \+ "%"/);
  assert.match(read("beers-law-lab/model.js"), /return "A = " \+ sig\(line\.m, 4\) \+ "c "/);
  // Quiet readings: no noise once the setup has run, back on with New unknown.
  assert.match(lab, /M\.reading\(sol\(\), sampleC\(\), lab\.wavelength, quiet \? null : rng\)/);
  assert.match(lab, /\$\("new"\)\.addEventListener\("click", function \(\) \{\n    quiet = false;\n/);
  const setup = lab.slice(lab.indexOf("      setup: function (s) {"), lab.indexOf("      format: {"));
  assert.match(setup, /quiet = true;/);
  assert.match(setup, /lab\.unknown = s\.unknown;/);
  assert.doesNotMatch(setup, /\$\("(zero|standard|unknown|check|show|new)"\)|answer"\)\.value = [^"]|focus/, "setup does not run the lab or answer anything");
  // The hook is registered before the lab's first draw, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-bl:request-lab") < lab.lastIndexOf("buildInstrument();"));
  assert.match(adapter, /activity: "BLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /zsa-bl:request-model/);
  assert.doesNotMatch(adapter, /0\.956|0\.058|4\.75|0\.718|0\.15\b|innerHTML|Math\.random/, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.0">/);
  assert.equal((html.match(/id="zsa-blc-check"/g) || []).length, 1);
  assert.match(html, /<div class="zsa-bl-work">\n<div class="zsa-bl-checkmount" id="zsa-blc-check"><\/div>\n<div class="zsa-bl-lab">/);
  assert.equal((html.match(/id="zsa-bl-check"/g) || []).length, 1);
  assert.match(lab, /\$\("check"\)\.addEventListener\("click"/);
  const readme = read("beers-law-lab/README.md");
  assert.match(readme, /Only the Lab check issues a completion code\./);
  assert.doesNotMatch(readme, /Not an engine activity, and no completion code/);
  assert.doesNotMatch(readme, /\*\*No completion code\*\*/);
});
