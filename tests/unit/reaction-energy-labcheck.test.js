// The Reaction Energy Lab check (reaction-energy-lab/labcheck.js): every number, resolved from the lab's model and
// checked against the heat, Hess and bond sums worked here; the question data in English and Mexican Spanish; the RLC
// registry entry (id 28) and every first-try pattern through the teacher checker; and the lab's zsa-re:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../reaction-energy-lab/chem.js");
const data = require("../../reaction-energy-lab/data.js");
const lc = require("../../reaction-energy-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("reaction-energy-lab/lab.js"), html = read("reaction-energy-lab/index.html"), adapter = read("reaction-energy-lab/labcheck.js");
const css = read("reaction-energy-lab/lab.css");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js): f is M.format, exact is one decimal with the lab's minus sign.
const exact = n => n.toFixed(1).replace(/^-/, "−");
const FORMAT = {sig: (n, d) => M.format(n, d || 3), kJ: n => M.format(n / 1000), one: exact};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("RLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("warm"), {right: "7.83 kJ", noMelt: "2.82 kJ", meltOnly: "5.01 kJ", noIce: "7.52 kJ"});
  assert.deepEqual(labels("steam"), {right: "−56.5 kJ", plus: "56.5 kJ", zero: "0 kJ", unit: "−5.65 × 10⁴ kJ"});
  assert.deepEqual(labels("hess"), {right: "226.8 kJ", noRev: "−2372.4 kJ", noMult: "620.3 kJ", wrongRev: "−226.8 kJ"});
  assert.deepEqual(labels("bonds"), {right: "−808 kJ", swap: "808 kJ", measured: "−802 kJ", noWater: "118 kJ"});
  assert.deepEqual(labels("koh"), {right: "Up 13.5 °C. The system released energy.", sysSurr: "Up 13.5 °C. The system absorbed energy.",
    backwards: "Down 13.5 °C. The system absorbed energy.", final: "Up 34.5 °C. The system released energy."});
  assert.equal(resolved("warm").question, "The Heating curve is set to 15.0 g of water, from ice at −10 °C to liquid at 40 °C. Read Total q. How much energy does the sample take in?");
  assert.equal(resolved("warm").feedback.noIce, "That skips segment A, where the ice warms from −10 °C to 0 °C. Add all three segments in the Segment calculator.");
  assert.equal(resolved("warm").explanation, "The path has three parts: warm the ice, melt it, warm the liquid. Segment A is 309 J, segment B is 5.01 × 10³ J and segment C is 2.51 × 10³ J. They add to 7.83 kJ.");
  assert.equal(resolved("steam").question, "The Heating curve is set to 25.0 g of steam at 100 °C turning into liquid water at 100 °C. Read Total q. What does it show?");
  assert.equal(resolved("steam").explanation, "Condensing is a phase change, so q = −mΔH(vap) = −(25.0 g)(2260 J/g) = −5.65 × 10⁴ J, which is −56.5 kJ. Using the heat of fusion by mistake would give −8.35 kJ.");
  assert.equal(resolved("hess").explanation, "Step 1 is reversed: +1299.6 kJ. Step 2 is multiplied by 2: 2 × (−393.5) = −787.0 kJ. Step 3 stays: −285.8 kJ. The sum is 226.8 kJ.");
  // The bond sums with 4 significant figures, as the lab's ΔH line after Check prints them.
  assert.equal(resolved("bonds").explanation, "Broken: 4 C-H + 2 O=O = 2.642 × 10³ kJ. Formed: 2 C=O + 4 O-H = 3.450 × 10³ kJ. ΔH = 2.642 × 10³ − 3.450 × 10³ = −808 kJ. It differs a little from the Measured −802 kJ because bond enthalpies are averages.");
  assert.equal(resolved("koh").question, "Choose a prediction and press Start process. The water goes from 21.0 °C to 34.5 °C. What is the temperature change, and what does it say about the KOH system?");
  assert.equal(resolved("koh").explanation, "ΔT = 34.5 − 21.0 = 13.5 °C. The water is the surroundings and it warmed, so energy flowed from the KOH system to the water. The process is exothermic.");
});

// The sums worked here, not with the model: q = mcΔT and q = mΔH per segment, the Hess steps scaled and added, and bonds
// broken minus bonds formed from the bond table in the lab.
test("the right answers agree with heat, Hess and bond sums worked here", () => {
  const warm = 15 * 2.06 * 10 + 15 * 334 + 15 * 4.18 * 40;
  assert.equal(labels("warm").right, M.format(warm / 1000) + " kJ");
  assert.equal(labels("warm").noMelt, M.format((15 * 2.06 * 10 + 15 * 4.18 * 40) / 1000) + " kJ");
  assert.equal(labels("steam").right, M.format(-25 * 2260 / 1000) + " kJ");
  assert.equal(labels("hess").right, exact(1299.6 + 2 * -393.5 + -285.8) + " kJ");
  const broken = 4 * 413 + 2 * 495, formed = 2 * 799 + 4 * 463;
  assert.equal(labels("bonds").right, M.format(broken - formed) + " kJ");
  assert.equal(labels("bonds").noWater, M.format(broken - (2 * 799 + 2 * 463)) + " kJ");
  assert.equal(labels("koh").right, "Up " + exact(34.5 - 21) + " °C. The system released energy.");
  // The setups are what the questions say, and the Hess solution is the one the lab checks as matching the target.
  assert.deepEqual(q("warm").setup, {course: "chem", mode: "heating", mass: 15, start: -10, end: 40});
  assert.deepEqual(q("steam").setup, {course: "chem", mode: "heating", mass: 25, start: 100, end: 100, startPhase: "steam", endPhase: "liquid"});
  assert.deepEqual(M.HESS.c2h2.solution, [-1, 2, 1]);
  assert.ok(M.sameNet(M.combine(M.HESS.c2h2.steps, [-1, 2, 1]).net, M.HESS.c2h2.target));
  for (const scales of [[1, 2, 1], [-1, 1, 1], [1, -2, -1]]) assert.ok(!M.sameNet(M.combine(M.HESS.c2h2.steps, scales).net, M.HESS.c2h2.target), "a wrong choice does not match the target");
  assert.equal(M.equation(M.HESS.c2h2.target), "2 C(s) + H₂(g) → C₂H₂(g)");
  assert.ok(q("hess").question.includes(M.equation(M.HESS.c2h2.target)));
  assert.equal(M.BOND_RXNS.ch4.equation, "CH₄ + 2O₂ → CO₂ + 2H₂O(g)");
  assert.equal(M.PROCESSES.koh.type, "exothermic");
  // Every setup is inside the lab's ranges and ids (lab.js) and uses the Chemistry course.
  for (const x of check.questions) {
    const s = x.setup;
    assert.equal(s.course, "chem", x.id);
    assert.ok(["heating", "hess", "bonds", "process"].includes(s.mode), x.id);
    if (s.mode === "heating") { assert.ok(s.mass >= 1 && s.mass <= 100 && s.start >= -20 && s.start <= 120 && s.end >= -20 && s.end <= 120, x.id); assert.doesNotThrow(() => M.heating(s.mass, s.start, s.end, s.startPhase || "auto", s.endPhase || "auto", "chem")); }
    else assert.ok(Object.hasOwn({hess: M.HESS, bonds: M.BOND_RXNS, process: M.PROCESSES}[s.mode], s.rxn), x.id);
  }
});

test("RLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["warm", "steam", "hess", "bonds", "koh"]);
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
  for (const x of check.questions.filter(x => x.id !== "koh")) {
    const nums = resolved(x.id).choices.map(c => M.parse(c[1].replace(" kJ", "")));
    nums.forEach(n => assert.ok(Number.isFinite(n), x.id));
    assert.equal(new Set(nums).size, 4, x.id + " numbers");
  }
  // The KOH choices: two different numbers, each with both energy directions, and only one pair is right.
  const koh = resolved("koh").choices.map(c => c[1]);
  assert.equal(new Set(koh.map(c => c.split(". ")[0])).size, 3);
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
  const isotope = require("../../isotope-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], isotope.copy.es[s], s);
  // The questions use the lab's own Spanish names for its tabs, buttons, readouts and columns.
  const spanish = check.questions.map(x => [es(x.question)].concat(Object.values(x.feedback).map(es)).join(" ")).join(" ");
  assert.ok(spanish.includes(ES["Heating curve"].toLowerCase()));
  assert.ok(spanish.includes(ES["Total q = {value} kJ"].replace(" = {value} kJ", "")));
  assert.ok(spanish.includes(ES["Segment calculator"]));
  assert.ok(spanish.includes(ES["Data table"].toLowerCase()));
  for (const english of ["Reverse", "Multiplier", "Bonds broken", "Start process", "Check"]) assert.ok(spanish.includes(ES[english]), english);
  assert.ok(spanish.includes(ES["Net reaction"].toLowerCase()));
  assert.ok(spanish.includes(ES["Segment"].toLowerCase()));
  // Two titles are the lab's own process and heating names, so they read the same in the lab and in the check.
  assert.equal(es(q("steam").title), ES["Steam condensing"]);
  assert.equal(es(q("koh").title), ES["Dissolving KOH"]);
});

test("the RLC entry is id 28 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("RLC");
  assert.equal(spec.id, 28); assert.equal(spec.slug, "reaction-energy-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Reaction Energy"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("reaction-energy-lab").prefix, "RLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.3.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "RLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^RLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "RLC"); assert.equal(d.activity.id, 28); assert.equal(d.activity.name, "Reaction Energy");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.3"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("RLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "RLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("RLC") !== 0 && "RLC".indexOf(p) !== 0, p);
  assert.equal(codes.ACTIVITIES.filter(a => a.id === 28).length, 1);
  // Codes made before RLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check a setup that only sets the lab, and its number formats; the course is a let", () => {
  assert.equal((lab.match(/addEventListener\('zsa-re:request-lab'/g) || []).length, 1);
  assert.match(lab, /const params=new URLSearchParams\(location\.search\);let chem=params\.get\('course'\)==='chem',course=chem\?'chem':'ap',unit=chem\?'kJ':'kJ\/molrxn';/);
  assert.match(lab, /format:\{sig:\(n,d\)=>f\(n,d\),kJ:n=>f\(n\/1000\),one:exact\}/);
  // The screen prints with the same formats: Total q, the Hess sum, the bond ΔH line and the KOH water line.
  assert.match(lab, /'Total q = \{value\} kJ',\{value:f\(h\.total\/1000\)\}/);
  assert.match(lab, /result\.textContent='Σ ΔH = '\+exact\(combined\.dh\)\+' '\+unit/);
  assert.match(lab, /result\.textContent='ΔH = '\+f\(M\.bondSum\(broken\),4\)\+' − '\+f\(M\.bondSum\(formed\),4\)\+' = '\+f\(M\.bondSum\(broken\)-M\.bondSum\(formed\)\)\+' '\+unit/);
  assert.match(lab, /'21\.0 °C → 34\.5 °C'/);
  assert.equal(exact(M.PROCESSES.koh.start) + " °C → " + exact(M.PROCESSES.koh.end) + " °C", "21.0 °C → 34.5 °C");
  const setup = lab.slice(lab.indexOf("    setup(s){"), lab.indexOf("    format:{"));
  assert.match(setup, /chem=s\.course==='chem';course=chem\?'chem':'ap';unit=chem\?'kJ':'kJ\/molrxn';/);
  assert.match(setup, /sync\(\);render\(\);/);
  assert.doesNotMatch(setup, /click|focus|\.checked|start-process|'check-|stoich|prediction|scales|broken|formed/, "setup does not press anything, answer anything or use diagram or stoichiometry");
  // The hook is registered before the lab's first render, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("zsa-re:request-lab") < lab.lastIndexOf("sync();render();\n}());"));
  assert.match(adapter, /activity: "RLC"/);
  // ?check=1 opens the RLC check unless the page opens in the Cooling curve mode, which has its own check (CCLC).
  assert.match(adapter, /wanted = params\.get\("check"\) === "1"/);
  assert.match(adapter, /open: wanted && !coolPage/);
  assert.doesNotMatch(adapter, /7\.83|56\.5|226\.8|808|802|13\.5|34\.5|2260|334|innerHTML|Math\.random|window\./, "no answer or constant written in the adapter");
  assert.equal(lc.temp(-10), "−10");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.3\.0" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "chem.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("lab.js") && at("chem.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.doesNotMatch(html, /\?v=1\.1\.1/);
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.3\.0">/);
  assert.equal((html.match(/id="zsa-re-check"/g) || []).length, 1);
  assert.match(html, /aria-label="Experiment data" tabindex="0"><\/div><\/section>\n<div class="labcheck-mount" id="zsa-re-check"><\/div>\n<div class="labcheck-mount" id="zsa-re-cool-check" hidden><\/div>\n<p class="zsa-sr-only" id="live"/);
  // The lab's ids with "check" in them are made by lab.js; none is the mount, and the Lab check CSS never uses the
  // lab's checkbox class .zsa-re-check.
  for (const id of ["check-diagram", "check-sketch", "check-stoich", "check-bonds", "check-heating", "check-sum-", "check-formation", "check-hess", "check-unknown"]) assert.ok(lab.includes("'" + id), id);
  const added = css.slice(css.indexOf("/* Lab check"));
  assert.ok(added.length > 0);
  assert.doesNotMatch(added, /\.zsa-re-check\b/);
  assert.match(adapter, /root\.querySelector\("#zsa-re-check"\)/);
  assert.match(read("reaction-energy-lab/README.md"), /Only the Lab check issues a completion code\./);
  assert.match(read("reaction-energy-lab/README.md"), /\| labcheck\.js \|/);
});
