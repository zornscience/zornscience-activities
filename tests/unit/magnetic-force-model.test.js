"use strict";
// Magnetic Force Lab, the science only. Every path in the model is a closed formula. Here the same flights are worked
// out a second way, by stepping m dv/dt = q(E + v × B) with Runge-Kutta and a full 3D cross product, so a sign or a
// factor that is wrong in one of them shows up. The constants are written out, not read from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const m = require("../../magnetic-force-lab/model.js");

const e = 1.60e-19, u = 1.66e-27, mp = 1.67e-27;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || "") + " " + a + " vs " + b);
const rel = (a, b, tol, msg) => assert.ok(Math.abs(a / b - 1) <= tol, (msg || "") + " " + a + " vs " + b);
const SEEDS = Array.from({length: 3000}, (_, i) => i * 7919 + 13);
const r3 = x => Number(x.toPrecision(3));

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// Position and velocity after time t, from (0, 0) moving right at v.
function integrate(q, mass, v, E, B, t, steps) {
  const acc = w => { const c = cross(w, B); return [0, 1, 2].map(i => q / mass * (E[i] + c[i])); };
  let p = [0, 0, 0], w = [v, 0, 0];
  const h = t / steps, add = (a, b, k) => a.map((x, i) => x + k * b[i]);
  for (let n = 0; n < steps; n += 1) {
    const a1 = acc(w), w2 = add(w, a1, h / 2), a2 = acc(w2), w3 = add(w, a2, h / 2), a3 = acc(w3), w4 = add(w, a3, h), a4 = acc(w4);
    p = p.map((x, i) => x + h / 6 * (w[i] + 2 * w2[i] + 2 * w3[i] + w4[i]));
    w = w.map((x, i) => x + h / 6 * (a1[i] + 2 * a2[i] + 2 * a3[i] + a4[i]));
  }
  return {p, w};
}
const Bvec = (B, dir) => [0, 0, dir === "in" ? -B : B];

test("magnetic-force: every free-play flight matches a step-by-step solution of F = q v × B, and the speed never changes", () => {
  for (const [name, c] of Object.entries({proton: [1, mp], hminus: [-1, mp], alpha: [2, 6.64e-27], neutron: [0, mp]})) {
    for (const v of m.SPEEDS) for (const B of m.FIELDS) for (const dir of ["in", "out"]) {
      const f = m.free(name, v, B, dir), label = [name, v, B, dir].join(" ");
      const end = integrate(c[0] * e, c[1], v * 1e6, [0, 0, 0], Bvec(B, dir), f.t, 400);
      near(end.p[0], f.x, 2e-6, label); near(end.p[1], f.y, 2e-6, label); near(end.p[2], 0, 1e-12, label);
      for (const k of [0.25, 0.5, 1]) { const s = f.at(k); rel(Math.hypot(s.vx, s.vy), v * 1e6, 1e-12, label); }
      near(f.at(1).x, f.x, 1e-9, label); near(f.at(1).y, f.y, 1e-9, label);
      // It stops on the wall it says, and it never left the chamber on the way.
      const wall = {detector: Math.abs(f.at(1).x) < 1e-9, right: Math.abs(f.x - 0.30) < 1e-9, top: Math.abs(f.y - 0.20) < 1e-9, bottom: Math.abs(f.y + 0.20) < 1e-9};
      assert.ok(wall[f.hit], label + " " + f.hit);
      for (let i = 1; i < 40; i += 1) { const s = f.at(i / 40); assert.ok(s.x >= -1e-12 && s.x <= 0.30 + 1e-9 && Math.abs(s.y) <= 0.20 + 1e-9, label); }
      near(f.F, Math.abs(c[0]) * e * v * 1e6 * B, 1e-20, label);
    }
  }
});

test("magnetic-force: directions, by the right-hand rule written out", () => {
  // A positive charge moving right: into the page, up; out of the page, down. A negative charge: the reverse.
  assert.deepEqual([m.free("proton", 2, 0.5, "in").side, m.free("proton", 2, 0.5, "out").side], [1, -1]);
  assert.deepEqual([m.free("hminus", 2, 0.5, "in").side, m.free("hminus", 2, 0.5, "out").side], [-1, 1]);
  assert.deepEqual([m.free("neutron", 2, 0.5, "in").side, m.free("proton", 2, 0, "in").side], [0, 0]);
  // Around a wire with its current out of the page: right of the wire B points up, above it B points left.
  const close = (a, b) => a.forEach((x, i) => near(x, b[i], 1e-12));
  close(m.wireDirection(0, "out"), [0, 1]); close(m.wireDirection(Math.PI / 2, "out"), [-1, 0]);
  close(m.wireDirection(0, "in"), [0, -1]); close(m.wireDirection(Math.PI / 2, "in"), [1, 0]);
  // And from the Biot-Savart cross product, I × r̂, at any angle.
  for (let a = 0; a < 6.3; a += 0.37) for (const dir of ["in", "out"]) {
    close(m.wireDirection(a, dir), cross([0, 0, dir === "out" ? 1 : -1], [Math.cos(a), Math.sin(a), 0]).slice(0, 2));
  }
});

test("magnetic-force: the lessons' own worked numbers", () => {
  near(m.free("proton", 2.0, 0.3, "in").F, 9.6e-14, 1e-20);                          // 12.2 example 1
  rel(m.radius(9.11e-31, e, 8.0e6, 0.020), 2.3e-3, 0.02);                            // 12.2 example 2
  rel(m.radius(mp, e, 1.2e6, 0.25), 0.050, 0.01);                                    // 12.2 check question
  rel(m.selector(39.962 * u, 1, 4.0e5, 6.0e4, 0.15).balance, 4.0e5, 1e-12);          // 12.2 example 4
  rel(m.wireField(10, 0.050), 4.0e-5, 1e-12);                                        // B = (2.0 × 10⁻⁷)I/r
  rel(m.MU2PI, 4 * Math.PI * 1e-7 / (2 * Math.PI), 1e-12);
});

test("magnetic-force: each target can be hit, by more than one setting", () => {
  const hits = [0, 0, 0];
  for (const p of Object.keys(m.PARTICLES)) for (const v of m.SPEEDS) for (const B of m.FIELDS) for (const d of ["in", "out"]) {
    const f = m.free(p, v, B, d);
    for (let i = 0; i < 3; i += 1) if (m.onTarget(i, p, f)) { hits[i] += 1; near(f.y * 100, [12, -8, 16][i], 0.5); if (i === 2) assert.equal(p, "alpha"); }
  }
  hits.forEach(n => assert.ok(n >= 3, hits.join()));
});

test("magnetic-force: Ion X's mass comes back from one shot and from the slope, and the time does not depend on the speed", () => {
  // Neighbors on the list are far enough apart to tell.
  m.IONS.slice(1).forEach((x, i) => assert.ok(x[1] / m.IONS[i][1] > 1.12, x[0]));
  const seen = new Set();
  for (const seed of SEEDS) {
    const run = m.generate(seed), shots = m.ION_SPEEDS.map(v => m.ionShot(run, v)), mass = run.ion[1] * u;
    seen.add(run.ion[0]);
    for (const s of shots) {
      assert.equal(s.flight.hit, "detector"); assert.equal(s.flight.side, 1);
      const r = mass * s.v * 1e5 / (e * 1.00) * 100;
      assert.ok(Math.abs(s.r - r) <= r * 0.0051 + 0.0026, seed + " " + s.v);
      rel(s.t, Math.PI * mass / (e * 1.00) * 1e6, 0.0101);                            // the same at every speed
      assert.equal(s.t, r3(s.t));
      assert.equal(m.nearestIon(s.u).name, run.ion[0], seed + " " + s.v);
      const st = m.ionSteps(s);
      rel(st.m.right, s.mass, 1e-12);
      for (const set of [st.r, st.m]) assert.equal(new Set(Object.values(set).map(x => x.toPrecision(2))).size, Object.keys(set).length);
    }
    // Any three shots give the ion from the slope.
    for (const pick of [[0, 1, 2], [0, 1, 4], [1, 2, 3], [2, 3, 4], [0, 1, 2, 3, 4]]) {
      const fit = m.fit(pick.map(i => [shots[i].v, shots[i].r]));
      assert.equal(m.nearestIon(m.slopeMass(fit.slope).u).name, run.ion[0], seed + " " + pick);
    }
    const all = m.fit(shots.map(s => [s.v, s.r]));
    rel(m.slopeMass(all.slope).u, run.ion[1], 0.02); assert.ok(all.r2 > 0.999);
  }
  assert.equal(seen.size, m.IONS.length);
});

test("magnetic-force: crossed fields match a step-by-step solution, and v = E ÷ B goes straight for any charge", () => {
  for (const [name, c] of Object.entries({ar: [1, 39.962 * u], ar2: [2, 39.962 * u], cl: [-1, 34.969 * u]})) {
    for (const B of [0, ...m.SELECTOR_B]) for (const E of [0, 7, 20, 40, 55, 90, 160]) for (const v of [1.3, 2.0, 2.8]) {
      const s = m.selector(c[1], c[0], v * 1e5, E * 1e3, B), label = [name, B, E, v].join(" ");
      const end = integrate(c[0] * e, c[1], v * 1e5, [0, -E * 1e3, 0], [0, 0, -B], s.t, 600);
      near(end.p[0], s.x, 2e-6, label); near(end.p[1], s.y, 2e-6, label);
      assert.ok(s.hit === "plate" ? Math.abs(Math.abs(s.y) - 0.020) < 1e-8 && s.x < 0.20 : Math.abs(s.x - 0.20) < 1e-8 && Math.abs(s.y) <= 0.020 + 1e-8, label + " " + s.hit);
      assert.equal(s.hit === "slit", s.hit !== "plate" && Math.abs(s.y) <= 0.0005, label);
    }
    for (const B of m.SELECTOR_B) { const s = m.known(name, 200 * B, B); assert.equal(s.hit, "slit"); near(s.y, 0, 1e-12); assert.equal(s.mm, 0); rel(s.Fe, s.Fb, 1e-12); }
    // Too fast: the magnetic force wins, so a positive ion bends up and a negative ion bends down.
    assert.equal(m.selector(c[1], c[0], 2.4e5, 4.0e4, 0.20).side, Math.sign(c[0]));
    assert.equal(m.selector(c[1], c[0], 1.6e5, 4.0e4, 0.20).side, -Math.sign(c[0]));
  }
});

test("magnetic-force: Beam Y's speed can be found, at every field and from the slope", () => {
  for (const beam of m.BEAM_Y) {
    const run = {beam}, mid = [];
    for (const B of m.SELECTOR_B) {
      const ok = [];
      for (let E = 0; E <= m.E_MAX; E += m.E_STEP) if (m.beamY(run, E, B).hit === "slit") ok.push(E);
      assert.ok(ok.length >= 1, beam + " " + B);
      ok.forEach(E => rel(E * 1e3 / B, beam * 1e5, 0.03, beam + " " + B));           // whichever E a student stops at
      mid.push([B, ok[0]], [B, ok[ok.length - 1]]);
    }
    for (const side of [0, 1]) rel(m.slopeSpeed(m.fit(mid.filter((_, i) => i % 2 === side)).slope).right, beam * 1e5, 0.03, String(beam));
  }
});

test("magnetic-force: Wire X's current comes back from one reading and from the slope", () => {
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    for (const r of m.DISTANCES) {
      const B = m.wire(run, r);
      assert.equal(B, r3(B));
      rel(B, 4 * Math.PI * 1e-7 * run.I / (2 * Math.PI * r / 100) * 1e6, 0.0151);
      const st = m.wireSteps(B, r);
      rel(st.right, run.I, 0.0151);
      // The page asks these steps at 4 cm, and the Lab check at one of CHECK_R: the four choices always differ there.
      if (r === 4 || m.CHECK_R.includes(r)) assert.equal(new Set(Object.values(st).map(x => x.toPrecision(2))).size, 4, seed + " " + r);
    }
    const fit = m.fit(m.DISTANCES.map(r => [100 / r, m.wire(run, r)]));
    rel(m.slopeCurrent(fit.slope).right, run.I, 0.025); assert.ok(fit.r2 > 0.998);
  }
});

test("magnetic-force: runs are seeded, and numbers keep their zeros", () => {
  assert.deepEqual(m.generate(2026), m.generate("2026"));
  assert.throws(() => m.generate("abc"));
  assert.deepEqual(m.sci(2.326e-26, 3), ["2.33", -26]);
  assert.deepEqual(m.sci(9.999e-26, 3), ["1.00", -25]);
  assert.deepEqual(m.sci(-4.0e4, 2), ["−4.0", 4]);
  assert.equal(m.fix(40, 3), "40.0");
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(!m.CHECK_V.includes(2.0) && !m.CHECK_B.includes(0.20) && !m.CHECK_R.includes(4));
    assert.ok(m.CHECK_V.includes(r.cv) && m.CHECK_B.includes(r.cB) && m.CHECK_R.includes(r.cr) && m.BEAM_Y.includes(r.beam) && r.beam !== m.SELECTOR_V);
  }
});
