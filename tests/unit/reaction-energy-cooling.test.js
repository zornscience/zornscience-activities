// The Reaction Energy Lab Cooling curve mode (reaction-energy-lab 1.3.0): the cooling model in chem.js (M.cooling, from the
// curve() of freezing-point-lab/model.js), the segment label check, the Cooling curve Lab check (CCLC, registry id 46) in
// English and Mexican Spanish, and the Spanish for every string the mode prints.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../reaction-energy-lab/chem.js");
const data = require("../../reaction-energy-lab/data.js");
const lc = require("../../reaction-energy-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const FP = require("../../freezing-point-lab/model.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("reaction-energy-lab/lab.js"), html = read("reaction-energy-lab/index.html"), adapter = read("reaction-energy-lab/labcheck.js");
const ES = data.copy.es, cool = data.coolCheck;
const exact = n => n.toFixed(1).replace(/^-/, "−");
const FORMAT = {sig: (n, d) => M.format(n, d || 3), kJ: n => M.format(n / 1000), one: exact};
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const q = id => cool.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));
const ALL = [];
for (const id of ["water", "lauric"]) for (const mass of M.COOL_MASSES) for (const supercool of [false, true]) ALL.push([id, mass, supercool]);

test("every run: liquid falls, the flat segment holds at the freezing point, then the solid falls toward the bath", () => {
  for (const [id, mass, supercool] of ALL) {
    const c = M.cooling(id, mass, supercool), s = M.COOLING[id], name = id + " " + mass + " g " + supercool;
    assert.equal(c.step, 20, name);
    c.points.forEach((p, i) => assert.equal(p.t, i * 20, name));
    assert.equal(c.points[0].temp, s.start, name);
    assert.equal(c.points[c.points.length - 1].t, c.end, name);
    // Segments come in order A, B, C, and each has readings.
    const order = c.points.map(p => p.segment).join("").replace(/(.)\1+/g, "$1");
    assert.equal(order, "ABC", name);
    const seg = k => c.points.filter(p => p.segment === k);
    // A falls (the dip is its last reading when supercooling is on); B is exactly the freezing point; C falls toward the bath.
    const A = seg("A"), B = seg("B"), C = seg("C");
    for (let i = 1; i < A.length; i++) assert.ok(A[i].temp < A[i - 1].temp, name + " A falls");
    B.forEach(p => assert.equal(p.temp, s.freezing, name + " B flat"));
    assert.ok(B.length >= 14, name + " B has many readings");
    for (let i = 1; i < C.length; i++) assert.ok(C[i].temp <= C[i - 1].temp, name + " C falls");
    C.forEach(p => assert.ok(p.temp < s.freezing && p.temp > s.bath, name + " C between bath and freezing point"));
    assert.ok(c.endReading <= s.bath + s.endGap + 0.05 && c.endReading > s.bath, name + " ends near the bath");
    // The flat segment: 60 s per gram, less the heat of fusion used by the jump back up after a dip.
    const flat = 60 * mass * (supercool ? 1 - s.cLiquid * s.supercool / s.fus : 1);
    assert.ok(Math.abs(c.flat - flat) < 1e-9, name + " flat length");
    assert.ok(Math.abs(c.flatEnd - c.flatStart - flat) < 1e-9, name);
    assert.ok(Math.abs(B.length * 20 - flat) <= 40, name + " readings on the flat segment match its length");
    // Phases follow the segments; supercooled readings are liquid below the freezing point.
    c.points.forEach(p => assert.equal(p.phase, p.segment === "B" ? "freezing" : p.segment === "C" ? "solid" : p.temp < s.freezing ? "supercooled" : "liquid", name));
    if (supercool) {
      assert.equal(c.dip.temp, Math.round((s.freezing - s.supercool) * 10) / 10, name);
      const at = c.points.findIndex(p => p.t === c.dip.t);
      assert.equal(c.points[at].segment, "A", name);
      assert.equal(c.points[at].temp, c.dip.temp, name);
      assert.equal(c.points[at + 1].temp, s.freezing, name + " jumps back up at the next reading");
      assert.ok(c.points[at - 1].temp > c.dip.temp, name);
      assert.equal(c.points.filter(p => p.temp < s.freezing && p.segment === "A").length >= 1, true, name);
    } else {
      assert.equal(c.dip, null, name);
      A.forEach(p => assert.ok(p.temp > s.freezing, name + " no reading below the freezing point before freezing"));
    }
  }
  // Twice the mass holds flat twice as long, at the same temperature.
  for (const id of ["water", "lauric"]) {
    assert.equal(M.cooling(id, 20, false).flat, 2 * M.cooling(id, 10, false).flat);
    assert.equal(M.cooling(id, 10, false).flat, 2 * M.cooling(id, 5, false).flat);
    assert.equal(M.cooling(id, 20, false).freezing, M.cooling(id, 5, false).freezing);
  }
});

test("the liquid follows Newton's law of cooling, worked here, and the substances are the ones the page names", () => {
  // Water, 10 g: k = 334 / (60 × 10) J/(s·°C); the liquid's rate is k / (10 g × 4.18 J/(g·°C)).
  const k = 334 / (60 * 10), rate = k / (10 * 4.18);
  const water = M.cooling("water", 10, false);
  for (const t of [20, 40, 60]) assert.equal(water.points[t / 20].temp, Math.round((-10 + 30 * Math.exp(-rate * t)) * 10) / 10);
  assert.deepEqual(water.points.slice(0, 5).map(p => p.temp), [20, 13, 7.6, 3.5, 0.3]);
  assert.equal(water.freezing, 0); assert.equal(water.bath, -10); assert.equal(water.start, 20);
  const lauric = M.cooling("lauric", 10, false);
  assert.equal(lauric.freezing, 43.8); assert.equal(lauric.bath, 20); assert.equal(lauric.start, 70);
  // The same exponential form as the Freezing Point Depression Lab's curve: T = bath + (start - bath) e^(-rt).
  const fp = FP.curve({start: 20, freezing: 0, supercool: 1, drift: 0});
  assert.equal(fp.points[1].temp, Math.round((FP.BATH + 30 * Math.exp(-FP.COOL_RATE * 10)) * 10) / 10);
  // Bad input is refused.
  for (const bad of [["steam", 10, false], ["water", 15, false], ["water", "10", false], ["constructor", 10, false], ["__proto__", 10, false]])
    assert.throws(() => M.cooling(...bad), RangeError, String(bad));
});

test("the segment label check: sloped segments are KE, the flat segment is PE", () => {
  assert.deepEqual(M.COOL_ANSWER, {A: "ke", B: "pe", C: "ke"});
  assert.deepEqual(M.checkCooling({A: "ke", B: "pe", C: "ke"}), {rows: {A: true, B: true, C: true}, correct: 3, complete: true, all: true});
  assert.deepEqual(M.checkCooling({A: "pe", B: "ke", C: "pe"}), {rows: {A: false, B: false, C: false}, correct: 0, complete: true, all: false});
  assert.equal(M.checkCooling({A: "ke", B: "ke", C: "ke"}).correct, 2);
  assert.equal(M.checkCooling({A: "ke", B: "pe", C: ""}).complete, false);
  assert.equal(M.checkCooling({}).complete, false);
  assert.equal(M.checkCooling().correct, 0);
});

test("CCLC values come from the model and match the live lab readouts", () => {
  assert.deepEqual(labels("lauric"), {right: "43.8 °C", start: "70.0 °C", bath: "20.0 °C", end: "24.4 °C"});
  assert.deepEqual(labels("dip"), {right: "0.0 °C", dip: "−2.0 °C", end: "−8.7 °C", avg: "−1.0 °C"});
  assert.deepEqual(labels("mass"), {right: "About 1200 s. Twice the mass has to lose twice the energy to freeze.", same: "About 600 s. The freezing point does not depend on the mass.",
    hotter: "About 1200 s. More mass freezes at a higher temperature.", half: "About 300 s. More mass cools faster."});
  assert.equal(resolved("lauric").question, "The Cooling curve is set to 10 g of liquid lauric acid at 70.0 °C in a beaker of water at 20.0 °C. Play the run. At what temperature does the curve stay flat?");
  assert.equal(resolved("dip").question, "Supercooling is on. The water curve dips to −2.0 °C, then jumps back up and levels off. What is the freezing point of water from this curve?");
  assert.equal(resolved("mass").question, "With 10 g, play the run: the flat segment lasts about 600 s. Now choose 20 g and play it again. How long does the flat segment last, and why?");
  assert.equal(resolved("plateau").feedback.slow, "Temperature measures average kinetic energy. The temperature holds at 43.8 °C, so the kinetic energy does not change on B.");
  assert.equal(resolved("labels").explanation, "On the sloped segments there is one phase and the temperature falls, so the particles slow down: kinetic energy changes. On the flat segment the water freezes at 0.0 °C. The temperature holds, so the potential energy changes.");
  // The right answers, worked from the readings: the flat segment's reading, and the line the lab prints after the run.
  const c = M.cooling("lauric", 10, false), B = c.points.filter(p => p.segment === "B");
  assert.equal(labels("lauric").right, exact(B[0].temp) + " °C");
  assert.equal(labels("dip").right, exact(M.cooling("water", 10, true).points.find(p => p.segment === "B").temp) + " °C");
  assert.match(lab, /t\('The temperature held at \{fp\} °C for about \{flat\} s\.',\{fp:exact\(c\.freezing\),flat:Math\.round\(c\.flat\/10\)\*10\}\)/);
  assert.match(adapter, /function flatSeconds\(c\) \{ return String\(Math\.round\(c\.flat \/ 10\) \* 10\); \}/);
  // Setups are inside the lab's choices and every question uses the Cooling curve mode.
  for (const x of cool.questions) {
    assert.equal(x.setup.mode, "cooling", x.id);
    assert.ok(Object.hasOwn(M.COOLING, x.setup.substance) && M.COOL_MASSES.includes(x.setup.mass), x.id);
    assert.equal(typeof x.setup.supercool, "boolean", x.id);
  }
  assert.ok(M.COOL_MASSES.includes(q("mass").setup.mass * 2));
});

test("CCLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(cool.questions.map(x => x.id), ["lauric", "labels", "plateau", "dip", "mass"]);
  for (const text of [en, es]) {
    for (const x of cool.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name + " values");
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
    }
  }
  for (const id of ["lauric", "dip"]) assert.equal(new Set(resolved(id).choices.map(c => M.parse(c[1].replace(" °C", "")))).size, 4, id);
});

test("Spanish has every string the Cooling curve mode and its Lab check print, with the same {slots} and glossary terms", () => {
  const strings = [].concat(...cool.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)])).filter(lc.words);
  // Every t('...') key in the cooling code of lab.js.
  const code = lab.slice(lab.indexOf("  function coolingMode(host)"), lab.indexOf("  function drawHeating("));
  const keys = [...code.matchAll(/(?:t|para|title|button|select|check|say)\((?:[a-z]+,)?'([^']*[A-Za-z]{2}[^']*)'/g)].map(m => m[1])
    .concat(["Water", "Lauric acid", "Not labeled", "Kinetic energy changing", "Potential energy changing", "KE", "PE", "Time (s)", "Your label", "Right.", "Not yet.",
      "The water starts at {start} °C in an ice and salt bath at {bath} °C.", "The lauric acid starts as a liquid at {start} °C in a beaker of water at {bath} °C.",
      "Correct. The sloped segments show kinetic energy changing. The flat segment shows potential energy changing.",
      "{correct} of 3 labels are right. Temperature follows average kinetic energy. Where the temperature falls, KE changes. Where it holds flat, PE changes."]);
  assert.ok(keys.length > 25);
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of new Set(strings.concat(keys))) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s] + s, /\d,\d|[–—]/, s);
  }
  // Glossary terms (Style Kit section 6): curva de enfriamiento, tramo plano, tramo inclinado, sobreenfriamiento.
  assert.equal(ES["Cooling curve"], "Curva de enfriamiento");
  assert.equal(ES["Supercooling"], "Sobreenfriamiento");
  const spanish = Object.values(ES).join(" ");
  for (const term of ["tramo plano", "tramos inclinados", "sobreenfriamiento", "energía cinética", "energía potencial", "baño de hielo y sal", "ensayo"]) assert.ok(spanish.includes(term), term);
  // The questions use the lab's own Spanish names for the tab, the buttons and the segment.
  const qs = cool.questions.map(x => [es(x.question)].concat(Object.values(x.feedback).map(es), es(x.explanation)).join(" ")).join(" ");
  assert.ok(qs.includes(ES["Cooling curve"].toLowerCase()));
  assert.ok(qs.includes(ES["Check"]));
  assert.ok(qs.includes("tramo plano"));
  assert.equal(es(q("labels").title), ES["Label the segments"]);
  assert.equal(es(q("dip").title), ES["Supercooling"]);
});

test("the CCLC entry is id 46 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("CCLC");
  assert.equal(spec.id, 46); assert.equal(spec.slug, "reaction-energy-lab"); assert.equal(spec.setting, "Cooling curve Lab check");
  assert.equal(spec.name, "Reaction Energy"); assert.equal(spec.maxItems, 5);
  // The RLC entry is still the one found by the slug, and it is unchanged.
  assert.equal(codes.activity("reaction-energy-lab").prefix, "RLC");
  assert.equal(codes.activity("RLC").id, 28);
  assert.deepEqual(spec.stats, cool.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, cool.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15);
  for (const p of codes.ACTIVITIES.filter(a => a.prefix !== "CCLC").map(a => a.prefix)) assert.ok(p.indexOf("CCLC") !== 0 && "CCLC".indexOf(p) !== 0, p);
  assert.equal(codes.ACTIVITIES.filter(a => a.id === 46).length, 1);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.3.0");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    cool.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "CCLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "CCLC"); assert.equal(d.activity.id, 46);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.3"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("the page has the Cooling curve tab, a second Lab check mount and an adapter that writes no answer", () => {
  assert.match(html, /aria-selected="false" tabindex="-1">Heating curve<\/button><button class="zsa-btn" role="tab" id="tab-cooling" aria-controls="panel-cooling" aria-selected="false" tabindex="-1">Cooling curve<\/button>/);
  assert.equal((html.match(/id="panel-cooling"/g) || []).length, 1);
  assert.equal((html.match(/id="zsa-re-cool-check"/g) || []).length, 1);
  assert.match(lab, /modes=\['diagram','process','heating','cooling','stoich','bonds','formation','hess'\]/);
  // lab.js shows only the Lab check for the mode; the setup only sets the sample and starts the run fresh.
  assert.match(lab, /\$\('zsa-re-check'\)\.hidden=mode==='cooling';/);
  assert.match(lab, /\$\('zsa-re-cool-check'\)\.hidden=mode!=='cooling';/);
  const setup = lab.slice(lab.indexOf("    setup(s){"), lab.indexOf("    format:{"));
  assert.match(setup, /else if\(s\.mode==='cooling'\)\{substance=s\.substance;coolMass=s\.mass;supercool=!!s\.supercool;coolTime=0;coolLabels=\{A:'',B:'',C:''\};\}/);
  assert.doesNotMatch(setup, /click|focus|coolLabels\.[ABC]=|coolTime=c\.end/);
  // No typed boxes in the cooling mode: no text or number input, only selects, a checkbox, a range and buttons.
  const code = lab.slice(lab.indexOf("  function coolingMode(host)"), lab.indexOf("  function drawCooling("));
  assert.doesNotMatch(code, /numeric\(|input\([^)]*'[^']*',''|type:'number'|type:'text'/);
  assert.match(code, /type:'range'/);
  assert.match(adapter, /activity: "CCLC"/);
  assert.match(adapter, /open: wanted && coolPage/);
  assert.doesNotMatch(adapter, /43\.8|1200|600|−2\.0|innerHTML|Math\.random/, "no answer written in the adapter");
});
