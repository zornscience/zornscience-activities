// The Iodine Clock Lab check (iodine-clock-lab/labcheck.js): every number, resolved from the lab's model and checked
// against dilution, inverse-time and mixing arithmetic worked here; the question data in English and Mexican Spanish;
// the IOLC registry entry (id 27) and every first-try pattern through the teacher checker; and the lab's
// zsa-ic:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../iodine-clock-lab/model.js");
const data = require("../../iodine-clock-lab/data.js");
const lc = require("../../iodine-clock-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("iodine-clock-lab/lab.js"), html = read("iodine-clock-lab/index.html"), adapter = read("iodine-clock-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js): [KIO₃] in Solution A to four decimals, the thermometer to one, the stopwatch to two.
const FORMAT = {c4: v => v.toFixed(4), t1: v => v.toFixed(1), t2: v => v.toFixed(2)};
const IDS = ["dilution", "half", "warm", "ice", "challenge"];
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), check, M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("IOLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("dilution"), {right: "0.0125 M", stock: "0.1000 M", mixed: "0.0089 M", ratio: "0.0143 M"});
  assert.deepEqual(labels("half"), {right: "64.00 s", same: "32.00 s", faster: "16.00 s", square: "128.00 s"});
  assert.deepEqual(labels("warm"), {right: "12.17 s", same: "32.00 s", rule: "6.50 s", slower: "84.15 s"});
  assert.deepEqual(labels("ice"), {right: "9.9 °C", cold: "5.0 °C", avg: "13.5 °C", swapped: "17.1 °C"});
  assert.deepEqual(labels("challenge"), {right: "4.00 s early", late: "4.00 s late", stopwatch: "16.00 s early", baseline: "12.00 s early"});
  assert.equal(resolved("dilution").explanation, "M₁V₁ = M₂V₂ gives (0.1000 M)(2.0 mL) / (16.0 mL) = 0.0125 M. The same moles of KIO₃ are spread over 16.0 mL.");
  assert.equal(resolved("dilution").feedback.ratio, "That divides by the volume of water, 14.0 mL, instead of the total volume of Solution A, 16.0 mL. Use M₁V₁ = M₂V₂ with the final volume.");
  assert.equal(resolved("half").explanation, "The time is inversely proportional to the KIO₃ concentration. 2.0 mL is half of 4.0 mL, so the time is twice 32.00 s, which is 64.00 s.");
  assert.equal(resolved("warm").feedback.rule, "Solution B is added at 22 °C, so the mixture is much cooler than the 45 °C bath. A simple doubling rule for the whole 23 °C overestimates the speed. Read the stopwatch.");
  assert.equal(resolved("warm").explanation, "Solution A is conditioned at 45 °C, but Solution B starts at 22 °C, so the mixture starts at 38.4 °C. That is still warmer than room temperature, so the clock is faster: 12.17 s instead of 32.00 s.");
  assert.equal(resolved("ice").explanation, "T = [(16.0 mL)(5.0 °C) + (6.4 mL)(22 °C)] / (22.4 mL) = 9.9 °C. Most of the mixture is cold Solution A.");
  assert.equal(resolved("challenge").question, "Press Measure KIO₃, Add DI water, then Add B & start clock. How far from the 20.0 s target does the status line say the clock stopped?");
  assert.equal(resolved("challenge").explanation, "More KIO₃ shortens the time. 8.0 mL stops the clock at 16.00 s, which is 4.00 s early. Time × volume is constant (32.00 s × 4.0 mL), so for 20.0 s try 6.4 mL.");
  // 6.4 mL is the challenge recipe the explanation suggests: the model gives exactly 20 s.
  assert.equal(M.clockTime(6.4, 22), 20);
});

// The arithmetic worked here, not with the model: dilution M₁V₁ = M₂V₂, time ∝ 1/[KIO₃] (32 s at 4.0 mL), the
// volume-weighted mixture of 16.0 mL of Solution A and 6.4 mL of Solution B at 22 °C, and the Arrhenius factor.
test("the right answers agree with the arithmetic worked here", () => {
  assert.equal(labels("dilution").right, (0.1 * 2 / 16).toFixed(4) + " M");
  assert.equal(labels("half").right, (32 * 4 / 2).toFixed(2) + " s");
  assert.equal(labels("ice").right, ((16 * 5 + 6.4 * 22) / 22.4).toFixed(1) + " °C");
  const T = (16 * 45 + 6.4 * 22) / 22.4 + 273.15;
  assert.equal(labels("warm").right, (32 * Math.exp(45000 / 8.314 * (1 / T - 1 / 295.15))).toFixed(2) + " s");
  assert.equal(labels("challenge").right, Math.abs(32 * 4 / 8 - 20).toFixed(2) + " s early");
  assert.ok(M.clockTime(8, 22) < 20, "the challenge clock is early");
  // The setups are inside the lab's controls (index.html): volumes on the slider, temperatures on the bath buttons.
  assert.match(html, /<input type="range" id="stock" min="1" max="12" step="0\.1" value="4"/);
  for (const x of check.questions) {
    assert.match(html, new RegExp('data-mode="' + x.setup.mode + '"'), x.id);
    if (x.setup.volume) { assert.ok(x.setup.volume >= 1 && x.setup.volume <= 12, x.id); assert.match(html, new RegExp('data-volume="' + x.setup.volume + '"'), x.id + " preset"); }
    if (x.setup.temp) assert.match(html, new RegExp('data-temp="' + x.setup.temp + '"'), x.id);
    assert.equal(x.setup.mode === "temperature", Boolean(x.setup.temp), x.id);
  }
  assert.deepEqual(check.base, {volume: 4, temp: 22}); assert.equal(check.target, 20);
  assert.equal(M.clockTime(check.base.volume, check.base.temp), 32);
});

test("IOLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), IDS);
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
      // No feedback gives the right answer away.
      const right = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(f => assert.ok(!f.includes(right), name + " feedback names the answer"));
    }
  }
  // The numbers differ in questions 1 to 4; in question 5 the two 4.00 values differ by early and late.
  for (const id of IDS.slice(0, 4)) assert.equal(new Set(resolved(id).choices.map(c => parseFloat(c[1]))).size, 4, id + " numbers");
  assert.deepEqual(resolved("challenge", es).choices.map(c => c[1]), ["Llegó 4.00 s antes", "Llegó 4.00 s tarde", "Llegó 16.00 s antes", "Llegó 12.00 s antes"]);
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
  // The questions use the lab's own Spanish button names, readout, tab title and status line.
  const said = check.questions.map(x => es(x.question)).join(" ") + " " + es(q("warm").feedback.same);
  for (const english of ["Measure KIO₃", "Add DI water", "Condition Solution A", "Add B & start clock", "Warm bath"]) assert.ok(said.includes(ES[english]), english);
  assert.ok(es(q("dilution").question).includes(ES["[KIO₃] in Solution A"]));
  assert.equal(es(q("challenge").title), ES["Beat the 20-second clock"]);
  assert.ok(ES["{delta} s early - adjust your next mixture."].startsWith("Llegó {delta} s antes"));
  assert.ok(ES["{delta} s late - adjust your next mixture."].startsWith("Llegó {delta} s tarde"));
  assert.ok("4.00 s early - adjust your next mixture.".startsWith(labels("challenge").right));
});

test("the IOLC entry is id 27 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("IOLC");
  assert.equal(spec.id, 27); assert.equal(spec.slug, "iodine-clock-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Iodine Clock"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("iodine-clock-lab").prefix, "IOLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "IOLC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^IOLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "IOLC"); assert.equal(d.activity.name, "Iodine Clock");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example code in the README and the teacher notes.
  const d = codes.checkText("Student\tIOLC-03EV-SG00-2K0H-VT9", 8191)[0].result;
  assert.equal(d.status, "valid"); assert.equal(d.date, "2026-11-29"); assert.equal(d.show, 0);
  assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), {dilution: 1, half: 0, warm: 1, ice: 1, challenge: 1});
  assert.match(read("iodine-clock-lab/README.md"), /IOLC-03EV-SG00-2K0H-VT9/);
});

test("IOLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "IOLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("IOLC") !== 0 && "IOLC".indexOf(p) !== 0, p);
  // ILC stays the Inclined Plane lab check, and codes made before IOLC was registered read the same.
  assert.equal(codes.activity("ILC").slug, "inclined-plane");
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, formats and a setup that only sets the controls", () => {
  assert.equal((lab.match(/addEventListener\('zsa-ic:request-lab'/g) || []).length, 1);
  assert.match(lab, /document\.querySelector\('\.clock'\)\.addEventListener\('zsa-ic:request-lab', e => e\.detail\.receive\(\{\n model,/);
  assert.match(lab, /format: \{c4: v => v\.toFixed\(4\), t1: v => v\.toFixed\(1\), t2: v => v\.toFixed\(2\)\}/);
  // The readouts print with the same formats.
  assert.match(lab, /\$\('conc-out'\)\.textContent = model\.concentration\(stock\)\.toFixed\(4\) \+ ' M'/);
  assert.match(lab, /\$\('thermometer-out'\)\.textContent = t\.toFixed\(1\) \+ ' °C'/);
  assert.match(lab, /\$\('stopwatch'\)\.textContent = elapsed\.toFixed\(2\)/);
  assert.match(lab, /miss = \{delta: Math\.abs\(delta\)\.toFixed\(2\)\}/);
  const setup = lab.slice(lab.indexOf(" setup(s) {"), lab.indexOf(" format: {"));
  assert.match(setup, /\[data-mode="' \+ s\.mode \+ '"\]'\)\.click\(\)/);
  assert.doesNotMatch(setup, /action|measure|condition\(|mix\(|finish|stage|elapsed|endTime/, "setup does not run the lab or answer anything");
  // The hook is registered before the lab's first reset, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-ic:request-lab") < lab.lastIndexOf("reset();\n})();"));
  assert.match(adapter, /activity: "IOLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /0\.0125|64\.00|12\.17|9\.9|16\.00|45000|innerHTML|Math\.random|iodine-clock-model/, "no answer written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("model.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.0">/);
  assert.equal((html.match(/id="zsa-ic-check"/g) || []).length, 1);
  assert.match(html, /<\/section><\/div>\n<div class="labcheck-mount" id="zsa-ic-check"><\/div>\n<details class="model-details">/);
  assert.doesNotMatch(html.replace('id="zsa-ic-check"', ""), /id="[^"]*check[^"]*"|id="zsa-ic/);
  for (const id of ["action", "reset", "stock", "conc-out", "speed", "status", "observation", "stopwatch", "thermometer-out"]) assert.equal((html.match(new RegExp('id="' + id + '"', "g")) || []).length, 1, id);
  assert.match(read("iodine-clock-lab/README.md"), /Only the Lab check \(`\?check=1`\) has answer choices and issues a completion code/);
  assert.doesNotMatch(read("iodine-clock-lab/README.md"), /export, or completion codes/);
});
