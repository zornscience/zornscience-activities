// The Faraday Lab check (faraday-lab/labcheck.js): the drop model moved to physics.js unchanged; every total time from
// it and on the printed Lab check sheet (phys-faraday-lab-check.pdf); the question data in English and Spanish; the FLC
// registry entry (id 19) and every first-try pattern; and the wiring.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const F = require("../../faraday-lab/physics.js");
const data = require("../../faraday-lab/data.js");
const lc = require("../../faraday-lab/labcheck.js");
const common = require("../support/first-group-labcheck.js");
const lab = fs.readFileSync("faraday-lab/lab.js", "utf8");
const o = {slug: "faraday-lab", prefix: "FLC", id: 19, name: "Faraday’s Law: Magnet Drop", version: "1.3.0",
  example: "FLC-0378-SG02-2MRS-K9V", mount: "zsa-fl-labcheck", data, words: lc.words,
  ids: ["plastic", "copper", "slot", "strong", "poles"], resolve: (q, text) => lc.resolve(q, F, text)};
const labels = id => Object.fromEntries(lc.resolve(data.check.questions.find(q => q.id === id), F, s => s).choices.map(c => [c[0], c[1]]));

// The drop model as lab.js 1.2.4 had it, before it moved to physics.js.
function oldDuration(material, strength) {
  const end = 1.13;
  const dragAt = pos => (material === "copper" ? 34 : material === "slotted" ? 0.65 : 0) * strength ** 2 * Math.max(0, Math.min(1, (pos + .025) / .07, (1.025 - pos) / .07));
  const integrate = (state, h) => {
    let [pos, vel, free, freeVel] = state;
    if (pos < end) { vel += h * (9.81 - dragAt(pos) * vel); pos = Math.min(end, pos + h * vel); if (pos === end) vel = 0; }
    if (free < end) { freeVel += h * 9.81; free = Math.min(end, free + h * freeVel); if (free === end) freeVel = 0; }
    return [pos, vel, free, freeVel];
  };
  let state = [0, 0, 0, 0], frames = [state];
  for (let i = 1; i < 12000; i++) { state = integrate(state, .002); frames.push(state); if (state[0] === end && state[2] === end) break; }
  return {frames, duration: (frames.length - 1) * .002};
}

test("physics.js gives the same drop, frame for frame, as lab.js did", () => {
  for (const material of ["copper", "slotted", "plastic"]) {
    for (const strength of [0.5, 0.8, 1, 1.2, 1.5]) {
      const before = oldDuration(material, strength);
      assert.deepEqual(F.frames(material, strength), before.frames, material + " " + strength);
      assert.equal(F.fallTime(material, strength), before.duration, material + " " + strength);
    }
  }
  assert.match(lab, /replayFrames=FaradayModel\.frames\(\$\('material'\)\.value,Number\(\$\('strength'\)\.value\)\);/);
  assert.match(lab, /FaradayModel\.format\(clock\)\+' s \/ '\+FaradayModel\.format\(duration\)\+' s'/);
  assert.doesNotMatch(lab, /copper'?:\s*34|0\.65|9\.81\s*-/, "no second copy of the model in lab.js");
});

test("FLC choices match the model and the printed sheet", () => {
  assert.deepEqual(labels("plastic"), {right: "0.48 s", copper: "3.55 s", slot: "0.50 s", weak: "1.05 s"});
  assert.deepEqual(labels("copper"), {right: "3.55 s", free: "0.48 s", double: "7.09 s", half: "1.77 s"});
  assert.deepEqual(labels("slot"), {right: "0.50 s", copper: "3.55 s", free: "0.48 s", mid: "2.01 s"});
  assert.deepEqual(labels("strong"), {right: "7.76 s", same: "3.55 s", linear: "5.32 s", weak: "1.05 s"});
  assert.deepEqual(labels("poles"), {right: "3.55 s", free: "0.48 s", double: "7.09 s", weak: "1.05 s"});
  for (const q of data.check.questions) assert.equal(labels(q.id).right, F.format(F.fallTime(q.setup.material, q.setup.strength)) + " s", q.id);
});

test("FLC questions: one right choice, four different values, feedback for each wrong choice, in English and Spanish", () => common.shape(o));
test("Spanish has every FLC string with the same {slots}", () => common.spanish(o));
test("the FLC entry is id 19, and every first-try pattern round-trips through the teacher checker", () => common.registry(o));
test("the page loads physics.js before the lab and the Lab check after it; the setup releases nothing", () => {
  common.wiring(o);
  const html = fs.readFileSync("faraday-lab/index.html", "utf8");
  assert.ok(html.indexOf('"physics.js?v=') > 0 && html.indexOf('"physics.js?v=') < html.indexOf('"lab.js?v='));
  assert.match(lab, /root\.addEventListener\('zsa-fl:request-lab',e=>e\.detail\.receive\(\{setup:labSetup\}\)\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s){"), lab.indexOf("if(root)root.addEventListener('zsa-fl:request-lab'"));
  assert.doesNotMatch(setup, /release'\)\.click|phase='running'/);
});
