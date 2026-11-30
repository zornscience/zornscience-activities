// The Equilibrium Sandbox Lab check (equilibrium-lab/labcheck.js): every number, resolved from the lab's model and
// the zsa-eq2:request-lab hook and checked against Kc, Qc, P = nRT / V and the rate law worked here; the question data
// in English and Mexican Spanish; the EQLC registry entry (id 26) and every first-try pattern through the teacher
// checker; and the lab's hook, with the readouts printed through the same formats.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../equilibrium-lab/model.js");
const data = require("../../equilibrium-lab/data.js");
const lc = require("../../equilibrium-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("equilibrium-lab/lab.js"), html = read("equilibrium-lab/index.html"), adapter = read("equilibrium-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own constants and formats, taken from lab.js as written, and the slider limits from index.html.
const lines = ["const START=", "const F=", "const pressure="].map(start => lab.split("\n").find(l => l.startsWith(start)));
const own = new Function(lines.join("\n") + "\nreturn {START, DOSE, R, F, pressure};")();
const range = id => html.match(new RegExp('<input id="' + id + '" type="range" min="([\\d.]+)" max="([\\d.]+)"')).slice(1).map(Number);
const HOOK = {model: M, start: own.START, dose: own.DOSE, pressure: own.pressure, format: own.F, limits: {v: range("volume"), t: range("temp")}};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), HOOK, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("EQLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(own.START, {a: 2, b: 0.2, v: 5, t: 298});
  assert.equal(own.DOSE, 0.1); assert.equal(own.R, 0.082057);
  assert.deepEqual(HOOK.limits, {v: [1, 10], t: [270, 340]});
  assert.deepEqual(labels("reactant"), {right: "0.126", same: "0.150", wrongSide: "0.245", flip: "1.192"});
  assert.deepEqual(labels("squeeze"), {right: "64.57 atm", same: "12.91 atm", inverse: "2.58 atm", squared: "322.87 atm"});
  assert.deepEqual(labels("heat"), {right: "2.598", same: "0.150", cooled: "0.014", inverse: "0.385"});
  assert.deepEqual(labels("rates"), {right: "0.01169", zero: "0.00000", noKc: "0.07796", first: "0.05407"});
  assert.deepEqual(labels("kcvol"), {right: "0.150", qc: "0.750", fifth: "0.030", squared: "3.750"});
  assert.equal(resolved("reactant").question, "In the substance menu, N₂O₄ is chosen. Press + 0.10 mol 3 times. What does Qc show in the Kc tile?");
  assert.equal(resolved("reactant").explanation, "Qc = [NO₂]² / [N₂O₄]. After adding 0.30 mol, [N₂O₄] = 0.372 M and [NO₂] = 0.216 M, so Qc = 0.126. That is less than Kc = 0.150, so the reaction shifts right, toward NO₂.");
  assert.equal(resolved("reactant").feedback.wrongSide, "That adds the 0.30 mol to NO₂. Check the substance menu. The extra N₂O₄ goes in the bottom of Qc, so Qc gets smaller.");
  assert.equal(resolved("squeeze").question, "Click the Volume slider and press Home to set 1 L. What does the pressure tile show?");
  assert.equal(resolved("squeeze").feedback.squared, "Pressure goes as 1 / V, not 1 / V². Cutting the volume to one fifth makes the pressure 5 times larger.");
  assert.equal(resolved("squeeze").explanation, "P = nRT / V with n = 2.641 mol of gas and T = 298 K. The amounts have not changed yet, so only V changed. At 5 L the pressure is 12.91 atm, and at 1 L it is 5 times larger, 64.57 atm.");
  assert.equal(resolved("heat").question, "Click the Temperature slider and press End to set 340 K. What does the Kc tile show for Kc?");
  assert.equal(resolved("heat").explanation, "The forward reaction is endothermic (ΔH° = +57.2 kJ/mol), so heating favors it and Kc rises from 0.150 to 2.598. The Qc in the tile label is still 0.150, because the amounts have not changed yet. Now Qc < Kc, so the reaction shifts right.");
  assert.equal(resolved("rates").explanation, "At equilibrium the forward and reverse rates are equal, here 0.01169 mol/(L·s) each. Both reactions keep going, so [N₂O₄] = 0.312 M and [NO₂] = 0.216 M stay steady. Equal rates do not mean equal concentrations.");
  assert.equal(resolved("kcvol").feedback.fifth, "Kc does not follow the volume. Only temperature changes Kc, so it stays at its 298 K value.");
  assert.equal(resolved("kcvol").explanation, "Squeezing the gas makes every concentration 5 times larger, so Qc rises to 0.750. Kc stays 0.150 because the temperature is still 298 K. Now Qc > Kc, so the reaction shifts left, toward fewer gas molecules.");
  // "one fifth" in question 2's feedback is the ratio of the start to the Home end of the Volume slider.
  assert.equal(own.START.v / HOOK.limits.v[0], 5);
});

// Worked here, not with the model's helpers: the equilibrium from a quadratic in the reaction extent x
// (Kc = (0.2 + 2x)² / (5 (2 - x)) with Kc = 0.150 at 298 K), van 't Hoff for 340 K, P = nRT / V and the rate law
// r(reverse) = 0.25 [NO₂]².
test("the right answers agree with Kc, Qc, the gas law and the rate law worked here", () => {
  const V = 5, K298 = 0.15;
  // 4x² + 0.8x + 0.04 = 5 K (2 - x)  ->  4x² + (0.8 + 5K) x + (0.04 - 10K) = 0
  const A = 4, B = 0.8 + 5 * K298, C = 0.04 - 10 * K298, x = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
  const a = 2 - x, b = 0.2 + 2 * x;
  assert.equal(a.toFixed(3), "1.559"); assert.equal(b.toFixed(3), "1.081");
  assert.equal(labels("reactant").right, ((b / V) ** 2 / ((a + 0.3) / V)).toFixed(3));
  assert.equal(labels("squeeze").right, ((a + b) * 0.082057 * 298 / 1).toFixed(2) + " atm");
  assert.equal(labels("heat").right, (K298 * Math.exp(57200 / 8.314 * (1 / 298 - 1 / 340))).toFixed(3));
  assert.equal(labels("rates").right, (0.25 * (b / V) ** 2).toFixed(5));
  assert.equal(labels("rates").right, (0.25 * K298 * a / V).toFixed(5), "the forward rate is the same at equilibrium");
  assert.equal(labels("kcvol").right, K298.toFixed(3));
  assert.equal(labels("kcvol").qc, (b * b / a).toFixed(3));
});

test("EQLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["reactant", "squeeze", "heat", "rates", "kcvol"]);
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
    const nums = resolved(x.id).choices.map(c => Number(c[1].replace(" atm", "")));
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
  assert.equal(lc.words("{right} atm"), false);
  // The shared Lab check labels, word for word as in the other lab checks.
  const cal = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], cal.copy.es[s], s);
  // The questions use the lab's own Spanish names for the controls and readouts.
  const said = check.questions.map(x => es(x.question) + " " + Object.values(x.feedback).map(es).join(" ")).join(" ");
  for (const english of ["Volume", "Temperature", "Pressure", "Add or remove substance"]) assert.ok(said.includes(ES[english]), english);
  assert.ok(said.includes(ES["← Reverse"].replace("← ", "")) && said.includes(ES["Forward →"].replace(" →", "")));
  assert.equal(es(q("rates").title), ES["Dynamic equilibrium"]);
  assert.equal(es(q("rates").title), "Equilibrio dinámico");
});

test("the EQLC entry is id 26 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("EQLC");
  assert.equal(spec.id, 26); assert.equal(spec.slug, "equilibrium-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Equilibrium Sandbox"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("equilibrium-lab").prefix, "EQLC");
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
      const code = codes.encode({activity: "EQLC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^EQLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "EQLC"); assert.equal(d.activity.name, "Equilibrium Sandbox");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.4"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("EQLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "EQLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("EQLC") !== 0 && "EQLC".indexOf(p) !== 0, p);
  // Codes made before EQLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, start, step, limits, pressure and formats, and a setup that leaves it paused", () => {
  assert.equal((lab.match(/addEventListener\('zsa-eq2:request-lab'/g) || []).length, 1);
  assert.match(lab, /document\.querySelector\('\.thermo'\)\.addEventListener\('zsa-eq2:request-lab',ev=>ev\.detail\.receive\(\{\n model:M,start:\{\.\.\.START\},dose:DOSE,pressure,format:F,\n limits:\{v:\[\+\$\('volume'\)\.min,\+\$\('volume'\)\.max\],t:\[\+\$\('temp'\)\.min,\+\$\('temp'\)\.max\]\},/);
  assert.match(lab, /const F=\{conc:v=>v\.toFixed\(3\),q:v=>v\.toFixed\(3\),k:v=>v\.toFixed\(3\),p:v=>v\.toFixed\(2\),rate:v=>\(v>0&&v<\.00001\?v\.toExponential\(2\):v\.toFixed\(5\)\)\};/);
  // One copy of each format: the tiles and the rate numbers print through F, and the reset and the buttons use START and DOSE.
  assert.match(lab, /metric\(F\.conc\(a\)\+' M','\[N₂O₄\]'\)\+metric\(F\.conc\(b\)\+' M','\[NO₂\]'\)\+metric\(F\.k\(k\),t\('Kc · Qc = \{q\}',\{q:empty\?t\('undefined'\):e\.a<1e-12\?'∞':F\.q\(q\)\}\)\)\+metric\(F\.p\(pressure\(e\)\)\+' atm',t\('Pressure'\)\)/);
  assert.match(lab, /\$\('forward-value'\)\.textContent=F\.rate\(rates\.forward\);\$\('reverse-value'\)\.textContent=F\.rate\(rates\.reverse\);/);
  assert.match(lab, /e=\{\.\.\.M\.equilibrium\(START\.a,START\.b,START\.v,START\.t\),v:START\.v,t:START\.t,time:0\}/);
  assert.match(lab, /e\[key\]=Math\.max\(0,e\[key\]\+sign\*DOSE\)/);
  assert.doesNotMatch(lab, /toFixed\([235]\)\+' (M|atm)'|\.082057\*/, "no second copy of a readout format");
  const setup = lab.slice(lab.indexOf(" setup(){"), lab.indexOf("}));", lab.indexOf(" setup(){")));
  assert.equal(setup, " setup(){resetEq();$('species').value='a';if(playing)$('pause').click();}\n");
  // The hook is registered before the lab's first reset and clock, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-eq2:request-lab") < lab.lastIndexOf("resetEq();setInterval"));
  assert.match(adapter, /activity: "EQLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /0\.126|64\.57|2\.598|0\.01169|0\.750|0\.082057|298|340|innerHTML|Math\.random|equilibrium-lab-model|window\./, "no answer or setting written in the adapter");
  // No globals: the model, the lab and the check talk through events on the root.
  for (const file of ["equilibrium-lab/lab.js", "equilibrium-lab/labcheck.js", "equilibrium-lab/data.js"]) assert.doesNotMatch(read(file), /\bwindow\.\w+\s*=|globalThis/, file);
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.4\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("model.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.4\.0">/);
  assert.equal((html.match(/id="zsa-eqs-check"/g) || []).length, 1);
  assert.match(html, /<p class="zsa-panel" id="explanation" role="status"><\/p><div class="labcheck-mount" id="zsa-eqs-check"><\/div><details class="zsa-card">/);
  // No lab id contains "check" or starts with zsa-eqs, so the mount and the runner's ids cannot clash.
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]).filter(id => id !== "zsa-eqs-check");
  assert.ok(ids.includes("reverse-value") && ids.includes("eq-metrics"));
  assert.deepEqual(ids.filter(id => /check|^zsa-eqs|^EQLC/.test(id)), []);
  assert.match(read("equilibrium-lab/README.md"), /Only the Lab check issues a completion code\./);
  assert.doesNotMatch(read("equilibrium-lab/README.md"), /Open investigations do not issue completion codes\./);
});
