// The Physics Graphing Lab check (physics-graphing-lab/labcheck.js): every value from the lab's model (physics.js) and
// on the printed Lab check sheet (phys-motion-graphs-lab-check.pdf); the question data in English and Spanish; the PHLC
// registry entry (id 16) and every first-try pattern; and the lab's wiring.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../physics-graphing-lab/physics.js");
const data = require("../../physics-graphing-lab/data.js");
const lc = require("../../physics-graphing-lab/labcheck.js");
const common = require("../support/first-group-labcheck.js");
const lab = fs.readFileSync("physics-graphing-lab/lab.js", "utf8");
const o = {slug: "physics-graphing-lab", prefix: "PHLC", id: 16, name: "Physics Graphing Lab", version: "1.2.0",
  example: "PHLC-02R2-SG02-2MRH-GC8", mount: "zsa-pg-labcheck", data, words: lc.words,
  ids: ["steady", "speedup", "turn", "stop", "left"], resolve: (q, text) => lc.resolve(q, M, text)};
const labels = id => Object.fromEntries(lc.resolve(data.check.questions.find(q => q.id === id), M, s => s).choices.map(c => [c[0], c[1]]));

test("PHLC choices match the model and the printed sheet's setups", () => {
  assert.deepEqual(labels("steady"), {right: "8.00 m", velocity: "2.00 m", half: "4.00 m", squared: "32.00 m"});
  assert.deepEqual(labels("speedup"), {right: "3.00 m/s", accel: "0.60 m/s", position: "7.50 m/s", halfV: "1.50 m/s"});
  assert.deepEqual(labels("turn"), {right: "5.00 s", half: "2.50 s", end: "10.00 s", position: "7.50 s"});
  assert.deepEqual(labels("stop"), {right: "0.00 m/s", accel: "−0.40 m/s", position: "10.00 m/s", start: "4.00 m/s"});
  assert.deepEqual(labels("left"), {right: "−5.00 m", sign: "5.00 m", noA: "4.00 m", velocity: "−4.00 m"});
  // Each right answer is the readout the lab shows at that scenario and time (the same stateAt and fmt as the readouts).
  for (const q of data.check.questions) {
    const c = M.SCENARIOS.find(s => s.id === q.setup.scenario);
    assert.ok(c, q.id);
    const st = M.stateAt(c.x0, c.v0, c.a, q.time);
    if (q.id === "turn") assert.equal(M.fmt(M.stateAt(c.x0, c.v0, c.a, M.turnTime(c.v0, c.a)).v), "0.00");
    else assert.ok([M.fmt(st.x) + " m", M.fmt(st.v) + " m/s"].includes(labels(q.id).right), q.id);
    // The time the question asks about is a stop on the Time slider (0 to 10 s in 0.1 s steps).
    assert.ok(q.time >= 0 && q.time <= 10 && Math.abs(q.time * 10 - Math.round(q.time * 10)) < 1e-9, q.id);
  }
  // The printed sheet gives these starting values for each scenario.
  assert.deepEqual(["cruise", "speed", "turn", "stop", "left"].map(id => { const c = M.SCENARIOS.find(s => s.id === id); return [c.x0, c.v0, c.a]; }),
    [[0, 2, 0], [0, 0, 0.6], [0, 3, -0.6], [-10, 4, -0.4], [10, -1, -0.5]]);
});

test("PHLC questions: one right choice, four different values, feedback for each wrong choice, in English and Spanish", () => {
  common.shape(o);
  const es = s => data.copy.es[s] || s;
  assert.match(lc.resolve(data.check.questions[2], M, es).explanation, /t = −v₀ \/ a = −3\.00 \/ \(−0\.60\) = 5\.00 s/);
});
test("Spanish has every PHLC string with the same {slots}", () => common.spanish(o));
test("the PHLC entry is id 16, and every first-try pattern round-trips through the teacher checker", () => common.registry(o));
test("the page loads the Lab check, and the lab's setup only loads a scenario in Explore mode", () => {
  common.wiring(o);
  assert.match(lab, /root\.addEventListener\("zsa-pg:request-lab", function \(event\) \{ event\.detail\.receive\(\{setup: labSetup\}\); \}\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(setup) {"), lab.indexOf('root.addEventListener("zsa-pg:request-lab"'));
  assert.match(setup, /setMode\("explore"\);/);
  assert.doesNotMatch(setup, /\bt = |\$\("time"\)|reveal|focus\(/, "setup moves no slider, reveals nothing and keeps focus");
});
