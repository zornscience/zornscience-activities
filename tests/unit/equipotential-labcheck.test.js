// The Equipotential Lab check (equipotential-lab/labcheck.js): every reading from the lab's model (model.js sample and
// format) and on the printed Lab check sheet (phys-equipotential-lab-check.pdf); the probe moves the questions ask for;
// the question data in English and Spanish; the ELC registry entry (id 18) and every first-try pattern; and the wiring.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const F = require("../../equipotential-lab/model.js");
const data = require("../../equipotential-lab/data.js");
const lc = require("../../equipotential-lab/labcheck.js");
const common = require("../support/first-group-labcheck.js");
const lab = fs.readFileSync("equipotential-lab/lab.js", "utf8");
const o = {slug: "equipotential-lab", prefix: "ELC", id: 18, name: "Equipotential & Electric Field Mapping", version: "1.3.0",
  example: "ELC-0378-SG02-2MRS-JJP", mount: "zsa-eq-labcheck", data, words: lc.words,
  ids: ["closer", "field", "dipole", "like", "around"], resolve: (q, text) => lc.resolve(q, F, text)};
const labels = id => Object.fromEntries(lc.resolve(data.check.questions.find(q => q.id === id), F, s => s).choices.map(c => [c[0], c[1]]));

test("ELC choices match the model and the printed sheet", () => {
  assert.deepEqual(labels("closer"), {right: "8.99 V", squared: "17.98 V", falls: "2.25 V", same: "4.49 V"});
  assert.deepEqual(labels("field"), {right: "22.5 V/m", half: "44.9 V/m", same: "89.9 V/m", grows: "359.5 V/m"});
  assert.deepEqual(labels("dipole"), {right: "179.8 V/m", zero: "0.0 V/m", one: "89.9 V/m", volt: "8.99 V/m"});
  assert.deepEqual(labels("like"), {right: "17.98 V", zero: "0.00 V", one: "8.99 V", twenty: "4.49 V"});
  assert.deepEqual(labels("around"), {right: "6.42 V", zero: "0.00 V", path: "3.21 V", straight: "4.54 V"});
});

test("the key presses in each question take the probe from its start to the point the answer is read at", () => {
  // Shift + an arrow moves the probe 2 cm (lab.js keyMove); y on the readout is measured up.
  const moves = {Left: [-2, 0], Right: [2, 0], Up: [0, 2], Down: [0, -2]};
  const target = {closer: [40, 20], field: [50, 20], dipole: [30, 20], like: [30, 20], around: [30, 34]};
  assert.match(lab, /const step=e\.shiftKey\?2:\.5;/);
  for (const q of data.check.questions) {
    let [x, y] = [q.setup.probe.x, q.setup.probe.y];
    for (const m of q.question.matchAll(/Shift \+ (Left|Right|Up|Down) Arrow (\d+) times/g)) { x += moves[m[1]][0] * Number(m[2]); y += moves[m[1]][1] * Number(m[2]); }
    assert.deepEqual([x, y], target[q.id], q.id);
    assert.ok(q.question.includes("x = " + x.toFixed(1) + " cm"), q.id);
  }
});

test("the readouts and the check use one format", () => {
  assert.match(lab, /\$\('voltage'\)\.value=f\.near\?'OL':FieldModel\.format\.voltage\(f\.v\);/);
  assert.match(lab, /\{e:FieldModel\.format\.field\(f\.ex,f\.ey\)\}/);
  assert.equal(F.format.voltage(-0.001), "0.00");
  assert.equal(F.format.field(3, 4), "5.0");
});

test("ELC questions: one right choice, four different values, feedback for each wrong choice, in English and Spanish", () => common.shape(o));
test("Spanish has every ELC string with the same {slots}", () => common.spanish(o));
test("the ELC entry is id 18, and every first-try pattern round-trips through the teacher checker", () => common.registry(o));
test("the page loads the Lab check, and the setup only loads a starting setup and places the probe", () => {
  common.wiring(o);
  assert.match(lab, /labRoot\.addEventListener\('zsa-eq:request-lab',e=>e\.detail\.receive\(\{setup:labSetup\}\)\);/);
  assert.match(lab, /function labSetup\(s\)\{freeInquiry\(\);\$\('preset'\)\.value=s\.preset;load\(s\.preset\);probe=\{x:s\.probe\.x,y:40-s\.probe\.y\};schedule\(true\);\}/);
});
