// The Kinetics and Collision Theory Sandbox Lab check (kinetics-lab/labcheck.js): every number, resolved from the lab's
// collision theory and checked against e^(-Ea/RT) worked here; the question data in English and Mexican Spanish; the
// KLC registry entry (id 35, an extended id) and every first-try pattern through the teacher checker; and the lab's
// zsa-kt:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../kinetics-lab/sim.js");
const data = require("../../kinetics-lab/data.js");
const lc = require("../../kinetics-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("kinetics-lab/lab.js"), html = read("kinetics-lab/index.html"), adapter = read("kinetics-lab/labcheck.js");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (the zsa-kt:request-lab event in lab.js).
const FORMAT = {percent: M.percent, kj1: v => M.fmt(v, 1), kj2: v => M.fmt(v, 2)};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("KLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("temp"), {right: "20%", same: "4.0%", double: "8.1%", falls: "0.81%"});
  assert.deepEqual(labels("ea"), {right: "45%", same: "4.0%", quarter: "16%", high: "0.16%"});
  assert.deepEqual(labels("catalyst"), {right: "9.0%", same: "0.81%", twice: "1.6%", all: "100%"});
  assert.deepEqual(labels("rt"), {right: "3.33 kJ/mol", same: "2.49 kJ/mol", joules: "3326 kJ/mol", ea: "8.0 kJ/mol"});
  assert.deepEqual(labels("both"), {right: "16%", temp: "2.7%", cat: "9.0%", start: "0.81%"});
  assert.equal(resolved("temp").explanation, "The share is e^(-Ea/RT) with Ea = 8.0 kJ/mol. From 300 K to 600 K the average collision energy RT rises from 2.49 to 4.99 kJ/mol, so the share goes from 4.0% to 20%, much more than double.");
  assert.equal(resolved("ea").explanation, "The share is e^(-Ea/RT). At 300 K, RT = 2.49 kJ/mol, so with Ea = 2.0 kJ/mol the share is e^(-2.0/2.49) = 45%, up from 4.0% with Ea = 8.0 kJ/mol.");
  assert.equal(resolved("catalyst").explanation, "The catalyst text shows Ea lowered from 12.0 to 6.0 kJ/mol. At the same 300 K, the share with at least Ea rises from 0.81% to 9.0%.");
  assert.equal(resolved("rt").explanation, "RT = 8.314 J/(mol·K) × 400 K = 3326 J/mol = 3.33 kJ/mol. That is well below Ea = 8.0 kJ/mol, so most collisions bounce. Only the 9.0% in the high-energy tail react.");
  assert.equal(resolved("both").explanation, "With the catalyst Ea = 6.0 kJ/mol, and at 400 K RT = 3.33 kJ/mol, so the share is e^(-6.0/3.33) = 16%. The catalyst alone gives 9.0% and the temperature alone gives 2.7%. Together they give far more than either one.");
  assert.equal(resolved("both").feedback.temp, "That is the share with the higher temperature only. Press Add a catalyst too, so the catalyst text says Ea is lowered to 6.0, then read the energy text.");
});

// e^(-Ea/RT) worked here with R = 8.314 J/(mol·K), not with the model, and printed the way the energy text prints it.
test("the right answers agree with collision theory worked here, and the steps land where the questions say", () => {
  const share = (ea, T) => Math.exp(-ea * 1000 / (8.314 * T)) * 100;
  const pct = p => p >= 9.95 ? p.toFixed(0) + "%" : p >= 0.995 ? p.toFixed(1) + "%" : p.toFixed(2) + "%";
  assert.equal(labels("temp").right, pct(share(8, 600)));
  assert.equal(labels("ea").right, pct(share(2, 300)));
  assert.equal(labels("catalyst").right, pct(share(6, 300)));
  assert.equal(labels("rt").right, (8.314 * 400 / 1000).toFixed(2) + " kJ/mol");
  assert.equal(labels("both").right, pct(share(6, 400)));
  // End is the highest temperature, Home the lowest Ea, and 10 Right arrows from 300 K is 400 K; the catalyst halves Ea.
  assert.deepEqual([M.TEMP.min, M.TEMP.max, M.TEMP.step, M.EA.min, M.EA.max, M.EA.step, M.CATALYST], [200, 600, 10, 2, 16, 0.5, 0.5]);
  assert.equal(lc.ARROWS, 10);
  assert.match(q("temp").question, /End key \(600 K\)/);
  assert.match(q("ea").question, /Home key \(Ea 2\.0 kJ\/mol\)/);
  for (const id of ["rt", "both"]) assert.match(q(id).question, /Right arrow key 10 times \(400 K\)/);
  for (const id of ["catalyst", "both"]) assert.match(q(id).question, /^Press Add a catalyst\./);
  // The setups: 300 K, 0.50 M, Ea 8.0 or 12.0 kJ/mol, no catalyst, all on the sliders' steps.
  assert.deepEqual(check.questions.map(x => x.setup), [8, 8, 12, 8, 12].map(ea => ({T: 300, conc: 0.5, ea, catalyst: false})));
  for (const x of check.questions) {
    for (const [k, spec] of [["T", M.TEMP], ["conc", M.CONC], ["ea", M.EA]]) {
      const n = (x.setup[k] - spec.min) / spec.step;
      assert.ok(x.setup[k] >= spec.min && x.setup[k] <= spec.max && Math.abs(n - Math.round(n)) < 1e-9, x.id + " " + k);
    }
  }
  // The energy text the lab prints for each final state has the right choice in it.
  const finals = {temp: {T: 600, ea: 8}, ea: {T: 300, ea: 2}, catalyst: {T: 300, ea: 12, catalyst: true}, rt: {T: 400, ea: 8}, both: {T: 400, ea: 12, catalyst: true}};
  for (const [id, s] of Object.entries(finals)) {
    const settings = Object.assign({conc: 0.5, catalyst: false}, s), text = M.energyText(M.createRun(settings, 1), settings);
    const right = labels(id).right;
    if (id === "rt") assert.ok(text.includes("(RT) is " + right + "."), text);
    else assert.ok(text.includes("predicts that " + right + " of A-B collisions"), text);
    if (id !== "rt") for (const [key, label] of Object.entries(labels(id))) if (key !== "right") assert.ok(!text.includes(" " + label + " "), id + " " + key);
  }
});

test("KLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["temp", "ea", "catalyst", "rt", "both"]);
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
  for (const x of check.questions) {
    const nums = resolved(x.id).choices.map(c => Number(c[1].replace(/%| kJ\/mol/g, "")));
    assert.equal(new Set(nums).size, 4, x.id + " numbers");
  }
});

test("the Lab check does not give away the answers to the lab's own six questions", () => {
  const strings = [].concat(...check.questions.map(x => [x.question, x.explanation, ...Object.values(x.feedback)]));
  const all = strings.join(" ") + " " + strings.map(es).join(" ");
  // The lab's right answers and their feedback (sim.js QUESTIONS), and the ideas they test.
  assert.doesNotMatch(all, /used up|not consumed|no se consume|collide more often|more often|faster particles hit harder|hit harder|four times as fast|fewer A and B|a larger fraction of collisions/i);
  assert.doesNotMatch(all, /\bmainly\b|main reason|offers a pathway|ofrece una ruta/i);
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
  assert.ok(!lc.words("{right} kJ/mol") && !lc.words("{right}"));
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish button and slider names.
  const asked = check.questions.map(x => es(x.question)).join(" ");
  for (const english of ["Add a catalyst", "Play", "Temperature"]) assert.ok(asked.includes(ES[english]), english);
  assert.ok(asked.includes(ES["Activation energy, Ea"].replace(", Ea", "")));
  assert.match(asked, /tecla Fin \(End\)/); assert.match(asked, /tecla Inicio \(Home\)/);
  assert.equal(es(q("catalyst").title), "Agregar un catalizador");
});

test("the KLC entry is id 35 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("KLC");
  assert.equal(spec.id, 35); assert.equal(spec.slug, "kinetics-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Kinetics and Collision Theory Sandbox"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("kinetics-lab").prefix, "KLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "two characters longer than a five-question code under id 32");
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.3.2");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "KLC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^KLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "KLC"); assert.equal(d.activity.id, 35);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.3"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example code for teachers: 4 of 5 (question 3 wrong first), Show me once, November 29, 2026.
  assert.equal(codes.encode({activity: "kinetics-lab", version: "1.2.0", day: 332, items: 5, totals: {temp: 1, ea: 1, catalyst: 1, rt: 1, both: 1},
    results: {temp: 1, ea: 1, catalyst: 0, rt: 1, both: 1}, show: 1, hints: 0}), "KLC-0378-SG02-2K0H-030K-V");
});

test("KLC is a new prefix: not in use and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "KLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("KLC") !== 0 && "KLC".indexOf(p) !== 0, p);
  // Codes made before KLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check a setup that pauses at time 0 with a fixed seed, and the lab's formats", () => {
  assert.equal((lab.match(/addEventListener\("zsa-kt:request-lab"/g) || []).length, 1);
  const hook = lab.slice(lab.indexOf('root.addEventListener("zsa-kt:request-lab"'), lab.lastIndexOf("  showSettings();\n  newRun(true);"));
  assert.match(hook, /settings = \{conc: s\.conc, T: s\.T, ea: s\.ea, catalyst: !!s\.catalyst, volume: M\.VOLUME\.value, form: "mixed"\};/);
  assert.match(hook, /playing = false;/);
  assert.match(hook, /run = M\.createRun\(settings, 1\);/);
  assert.match(hook, /earlier = \[\];/);
  assert.match(hook, /window\.clearTimeout\(concTimer\);\n\s+window\.clearTimeout\(settleTimer\);/);
  assert.match(hook, /format: \{percent: M\.percent, kj1: function \(v\) \{ return fmt\(v, 1\); \}, kj2: function \(v\) \{ return fmt\(v, 2\); \}\}/);
  assert.doesNotMatch(hook, /Math\.random|seed\(\)|loop\(\)|announce|focus/, "the setup does not run the box or answer anything");
  // The page prints the energy text from the model and the slider outputs with the same formats.
  assert.match(lab, /\$\("energy-text"\)\.textContent = M\.energyText\(run, settings\);/);
  assert.match(lab, /Ea: \{pct\} react", \{pct: M\.percent\(f\)\}/);
  // The hook is registered before the lab's first run, and the adapter asks the lab for nothing else.
  assert.ok(lab.indexOf("zsa-kt:request-lab") < lab.lastIndexOf("newRun(true);"));
  assert.match(adapter, /activity: "KLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.match(adapter, /"zsa-kn:request-model"/);
  assert.doesNotMatch(adapter, /20%|45%|9\.0%|16%|3\.33|2\.49|3326|8\.314|innerHTML|Math\.random|\b600\b|\b400\b/, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.3\.2" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "sim.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("sim.js") && at("sim.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.3\.2">/);
  assert.doesNotMatch(html, /\?v=1\.1\.3|content="1\.1\.3"/);
  assert.equal((html.match(/id="zsa-kt-check"/g) || []).length, 1);
  assert.match(html, /<\/section>\n<\/div>\n<\/div>\n<div class="zsa-kn-checkmount" id="zsa-kt-check"><\/div>\n<p class="zsa-sr-only" id="zsa-kn-live"/);
  // The lab's own Check my answers button and questions stay as they were.
  assert.equal((html.match(/id="zsa-kn-check"/g) || []).length, 1);
  assert.match(lab, /\$\("check"\)\.addEventListener\("click", function \(\) \{/);
  assert.equal(M.QUESTIONS.length, 6);
  assert.doesNotMatch(read("kinetics-lab/data.js") + adapter, /zsa-kn-check/);
  const readme = read("kinetics-lab/README.md");
  assert.match(readme, /^Version: 1\.3\.2$/m);
  assert.match(readme, /Only the Lab check issues a completion code\./);
  assert.doesNotMatch(readme, /\*\*No completion code\*\* for now|and no completion code: the sandbox/);
});
