// The Circuit Builder Lab check (circuit-builder/labcheck.js): every meter reading from the lab's model (model.js
// solve, amps, volts) and on the printed Lab check sheet (phys-circuits-lab-check.pdf); the question data in English
// and Spanish; the CILC registry entry (id 17) and every first-try pattern; and the lab's wiring.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../circuit-builder/model.js");
const data = require("../../circuit-builder/data.js");
const lc = require("../../circuit-builder/labcheck.js");
const common = require("../support/first-group-labcheck.js");
const lab = fs.readFileSync("circuit-builder/lab.js", "utf8");
const o = {slug: "circuit-builder", prefix: "CILC", id: 17, name: "Circuit Builder", version: "1.2.0",
  example: "CILC-0378-SG02-2MRH-HX9", mount: "zsa-cb-labcheck", data, words: lc.words,
  ids: ["onebulb", "series", "share", "parallel", "mixed"], resolve: (q, text) => lc.resolve(q, M, text)};
const labels = id => Object.fromEntries(lc.resolve(data.check.questions.find(q => q.id === id), M, s => s).choices.map(c => [c[0], c[1]]));

test("CILC choices match the model and the printed sheet", () => {
  assert.deepEqual(labels("onebulb"), {right: "0.600 A", series: "0.300 A", parallel: "1.200 A", volts: "6.00 A"});
  assert.deepEqual(labels("series"), {right: "0.300 A", one: "0.600 A", half: "0.150 A", parallel: "1.200 A"});
  assert.deepEqual(labels("share"), {right: "4.00 V", battery: "6.00 V", r1: "2.00 V", equal: "3.00 V"});
  assert.deepEqual(labels("parallel"), {right: "1.200 A", one: "0.600 A", series: "0.300 A", three: "1.800 A"});
  assert.deepEqual(labels("mixed"), {right: "0.400 A", branch: "0.200 A", one: "0.600 A", twice: "0.800 A"});
  // The right answer is what the meter shows with the setup: the current through the part, or the voltage across it.
  for (const q of data.check.questions) {
    const parts = M.preset(q.setup.preset), res = M.solve(parts), r = res.parts[q.setup.part];
    assert.ok(r, q.id + " part " + q.setup.part);
    const shown = q.setup.mode === "current" ? M.meterText(parts, res, {mode: "current", part: q.setup.part}).display : M.volts(Math.abs(r.voltage));
    assert.equal(labels(q.id).right, shown, q.id);
  }
});

test("CILC questions: one right choice, four different values, feedback for each wrong choice, in English and Spanish", () => common.shape(o));
test("Spanish has every CILC string with the same {slots}", () => common.spanish(o));
test("the CILC entry is id 17, and every first-try pattern round-trips through the teacher checker", () => common.registry(o));
test("the page loads the Lab check apart from Check your thinking, and the setup only loads a circuit and places the meter", () => {
  common.wiring(o);
  const html = fs.readFileSync("circuit-builder/index.html", "utf8");
  assert.match(html, /id="zsa-cb-check" type="button">Check my answers<\/button>/, "Check your thinking keeps its button");
  assert.match(lab, /root\.addEventListener\("zsa-cb:request-lab", function \(event\) \{ event\.detail\.receive\(\{setup: labSetup\}\); \}\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf('root.addEventListener("zsa-cb:request-lab"'));
  assert.match(setup, /load\(setup\.preset\);/);
  assert.match(setup, /probesAcross\(M\.byId\(parts, setup\.part\)\);/);
  assert.match(setup, /history = \[\];/);
  assert.doesNotMatch(setup, /focus\(|announce\(/);
});
