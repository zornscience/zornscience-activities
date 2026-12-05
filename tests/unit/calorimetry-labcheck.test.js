// The Calorimetry & Enthalpy Lab check (calorimetry-lab/labcheck.js): every number, resolved from the lab's model and
// checked against an energy balance worked here; the question data in English and Mexican Spanish; the CALC registry
// entry (id 20) and every first-try pattern through the teacher checker; and the lab's zsa-cal:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../calorimetry-lab/model.js");
const data = require("../../calorimetry-lab/data.js");
const lc = require("../../calorimetry-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("calorimetry-lab/lab.js"), html = read("calorimetry-lab/index.html"), adapter = read("calorimetry-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js): the thermometer prints two decimals, the Measured temperatures table three.
const FORMAT = {t2: v => v.toFixed(2), t3: v => v.toFixed(3)};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), check.base, M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("CALC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("balance"), {right: "24.99 °C", average: "56.00 °C", massOnly: "44.67 °C", hot: "90.00 °C"});
  assert.deepEqual(labels("sign"), {right: "-65.009 °C", flip: "65.009 °C", water: "2.991 °C", negWater: "-2.991 °C"});
  assert.deepEqual(labels("mass"), {right: "5.730 °C", double: "5.982 °C", same: "2.991 °C", final: "27.730 °C"});
  assert.deepEqual(labels("acid"), {right: "26.38 °C", excess: "30.22 °C", sum: "34.60 °C", sign: "17.62 °C"});
  assert.deepEqual(labels("cold"), {right: "21.39 °C", mirror: "22.61 °C", same: "22.00 °C", avg: "16.00 °C"});
  assert.equal(resolved("balance").explanation, "The energy balance is q(metal) + q(water) = 0. The copper has a heat capacity of 19.25 J/°C and the water has 418.4 J/°C, so the final temperature is 24.99 °C, close to the water's starting 22 °C.");
  assert.equal(resolved("sign").explanation, "ΔT is final minus initial, so the cooling copper has ΔT = 24.991 - 90.000 = -65.009 °C. The water warms by 2.991 °C. The energies are equal and opposite: q(water) = +1251.4 J and q(metal) = -1251.4 J.");
  assert.equal(resolved("mass").feedback.same, "That is the ΔT with 50 g of copper. Check the metal mass in the setup. More copper gives up more energy.");
  assert.equal(resolved("acid").explanation, "HCl is 0.060 mol and NaOH is 0.032 mol, so NaOH limits. H₂O formed = 0.032 mol and q = 0.032 × 57.3 kJ = 1.834 kJ. ΔT = 1833.6 J / (100 g × 4.184 J/g·°C) = 4.382 °C, so the solution warms to 26.38 °C.");
  assert.equal(resolved("cold").feedback.avg, "That is the midpoint of 10 °C and 22 °C. The water has a much larger heat capacity, so the final temperature stays near 22 °C.");
  assert.equal(resolved("cold").explanation, "Heat flows from the warmer water to the cooler iron. The iron's heat capacity is 22.45 J/°C and the water's is 418.4 J/°C, so the final temperature is 21.39 °C. The water falls by only 0.611 °C and the iron warms by 11.389 °C.");
});

// The energy balance worked here, not with the model: the final temperature makes q(metal) + q(water) = 0, and the
// acid run warms 100 g of solution with 57.3 kJ per mole of the limiting reactant.
test("the right answers agree with an energy balance worked here", () => {
  assert.equal(lc.WATER, 4.184);
  const final = (m, c, tm, w, tw) => {
    // Bisection on q(metal) + q(water) = 0.
    let lo = Math.min(tm, tw), hi = Math.max(tm, tw);
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2, q = m * c * (mid - tm) + w * 4.184 * (mid - tw); if (q > 0) hi = mid; else lo = mid; }
    return (lo + hi) / 2;
  };
  const cu50 = final(50, 0.385, 90, 100, 22), cu100 = final(100, 0.385, 90, 100, 22), fe = final(50, 0.449, 10, 100, 22);
  assert.equal(labels("balance").right, cu50.toFixed(2) + " °C");
  assert.equal(labels("sign").right, (cu50 - 90).toFixed(3) + " °C");
  assert.equal(labels("mass").right, (cu100 - 22).toFixed(3) + " °C");
  assert.equal(labels("cold").right, fe.toFixed(2) + " °C");
  assert.equal(labels("acid").right, (22 + Math.min(0.060, 0.032) * 57300 / (100 * 4.184)).toFixed(2) + " °C");
  // The question setups are what the slots say: copper 50 g and 100 g, iron colder than the water, NaOH limiting.
  assert.equal(check.base, q("balance").setup);
  assert.equal(q("sign").setup, q("balance").setup);
  assert.deepEqual(Object.assign({}, q("balance").setup, {mass: 100}), q("mass").setup);
  assert.equal(q("cold").setup.metal, "0.449"); assert.ok(q("cold").setup.hot < q("cold").setup.initial);
  const a = q("acid").setup;
  assert.ok(a.bv * a.bc < a.av * a.ac, "NaOH limits");
  // Every setup is inside the lab's input limits (index.html).
  const limits = {mass: [10, 200], hot: [5, 95], water: [25, 300], av: [10, 200], ac: [0.1, 2], bv: [10, 200], bc: [0.1, 2], initial: [5, 35]};
  for (const x of check.questions) for (const [k, [lo, hi]] of Object.entries(limits)) if (k in x.setup) {
    assert.ok(x.setup[k] >= lo && x.setup[k] <= hi, x.id + " " + k);
    assert.match(html, new RegExp('id="' + k + '" type="number" min="' + lo + '" max="' + hi + '"'), k + " limits");
  }
  for (const x of check.questions) if (x.setup.metal) assert.match(html, new RegExp('<option value="' + x.setup.metal.replace(".", "\\.") + '">'));
});

test("CALC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["balance", "sign", "mass", "acid", "cold"]);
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
  // The four numbers differ too, so no wrong choice is the right answer printed another way.
  for (const x of check.questions) {
    const nums = resolved(x.id).choices.map(c => Number(c[1].replace(" °C", "")));
    assert.equal(new Set(nums).size, 4, x.id + " numbers");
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
    assert.doesNotMatch(ES[s], /\d,\d|[–—]/, s);
  }
  // The shared Lab check labels, word for word as in the other lab checks.
  const isotope = require("../../isotope-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], isotope.copy.es[s], s);
  // The questions use the lab's own Spanish button, table and row names.
  const buttons = es(q("balance").question) + " " + es(q("acid").question) + " " + es(q("sign").feedback.water);
  for (const english of ["Place metal & start", "Mix solutions & start", "Go to final reading", "Metal"]) assert.ok(buttons.includes(ES[english]), english);
  assert.ok(buttons.includes(ES["Measured temperatures · °C"].replace(" · °C", "")));
  assert.equal(es(q("balance").title), "Cobre caliente en agua");
});

test("the CALC entry is id 20 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("CALC");
  assert.equal(spec.id, 20); assert.equal(spec.slug, "calorimetry-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Calorimetry & Enthalpy"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("calorimetry-lab").prefix, "CALC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.4.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "CALC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^CALC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "CALC"); assert.equal(d.activity.name, "Calorimetry & Enthalpy");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.4"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("CALC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "CALC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("CALC") !== 0 && "CALC".indexOf(p) !== 0, p);
  // Codes made before CALC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, formats and a setup that only sets the controls", () => {
  assert.equal((lab.match(/addEventListener\('zsa-cal:request-lab'/g) || []).length, 1);
  assert.match(lab, /document\.querySelector\('\.thermo'\)\.addEventListener\('zsa-cal:request-lab',e=>e\.detail\.receive\(\{\n model:M,/);
  assert.match(lab, /format:\{t2:v=>v\.toFixed\(2\),t3:v=>v\.toFixed\(3\)\}/);
  // The thermometer and the table print with the same formats.
  assert.match(lab, /\$\('thermometer'\)\.textContent=c\.temp\.toFixed\(2\)\+' °C'/);
  assert.match(lab, /<td>'\+delta\.toFixed\(3\)\+'<\/td>/);
  assert.match(lab, /<td>'\+\(c\.final-c\.tm\)\.toFixed\(3\)\+'<\/td>/);
  const setup = lab.slice(lab.indexOf(" setup(s){"), lab.indexOf(" format:{"));
  assert.match(setup, /\$\('experiment'\)\.onchange\(\)/);
  assert.doesNotMatch(setup, /start-cal|cal-finish|cal-answer|check-answer|click|focus|\bc\.|final/, "setup does not run the lab or answer anything");
  // The hook is registered before the lab's first reset, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-cal:request-lab") < lab.lastIndexOf("resetCal();setInterval"));
  assert.match(adapter, /activity: "CALC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /24\.99|65\.009|5\.73|26\.38|21\.39|57300|0\.385|innerHTML|Math\.random|calorimetry-lab-model/, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.4\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.4\.0">/);
  assert.equal((html.match(/id="zsa-cal-check"/g) || []).length, 1);
  assert.match(html, /<\/section><\/div><\/div><div class="labcheck-mount" id="zsa-cal-check"><\/div><details class="zsa-card">/);
  assert.equal((html.match(/id="check-answer"/g) || []).length, 1);
  assert.match(lab, /\$\('check-answer'\)\.onclick=/);
  assert.match(read("calorimetry-lab/README.md"), /Only the Lab check issues a completion code\./);
  assert.doesNotMatch(read("calorimetry-lab/README.md"), /Open investigations do not issue completion codes\./);
});
