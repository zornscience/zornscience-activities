// Kinetics and Collision Theory Sandbox: the model in kinetics-lab/sim.js. Starting runs (no overlaps, the right
// counts, temperature and no drift), energy kept by elastic collisions, collision energies against the exponential
// distribution of collision theory (mean RT, share above Ea = e^(−Ea/RT)), successful collisions at that share, the
// rate law's dependence on concentration, temperature and a catalyst, changes during a run and their marks, the log,
// the end of a run, rates, the questions, the text and the CSV.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var M = require("../../kinetics-lab/sim.js");

function near(a, b, tol, label) { assert.ok(Math.abs(a - b) <= tol, (label || "") + " " + a + " vs " + b); }
function S(conc, T, ea, catalyst) { return {conc: conc, T: T, ea: ea, catalyst: !!catalyst, volume: 1, form: "mixed"}; }
function runFor(run, seconds) { var events = []; while (run.t < seconds - 1e-9 && run.doneAt === null) events = events.concat(M.step(run, 1 / 60)); return events; }
// Successful collisions in the first few seconds, summed over several seeds.
function early(settings, seconds, seeds) {
  var total = 0;
  for (var s = 1; s <= seeds; s++) { var r = M.createRun(settings, s * 7919); runFor(r, seconds); total += r.successes; }
  return total;
}

test("collision theory: RT, e^(−Ea/RT), the catalyst and collision energies", function () {
  near(M.RT(300), 2.4942, 1e-4);
  near(M.fractionAbove(8, 300), Math.exp(-8000 / (8.314 * 300)), 1e-12);
  near(M.fractionAbove(8, 300), 0.0405, 1e-3, "default 4%");
  assert.equal(M.effectiveEa(8, true), 4);
  assert.equal(M.effectiveEa(8, false), 8);
  // A collision with vn such that ½μvn² = KB·T is RT in kJ/mol.
  var vn = Math.sqrt(4 * M.KB * 300 / M.MASS);
  near(M.collisionEnergy(vn), M.RT(300), 1e-9);
  near(M.rms(300), 150, 1e-9, "rms speed at 300 K");
  assert.equal(M.particles(0.5), 50);
  assert.equal(M.particles(0.15), 15);
});

test("a new run: counts, no overlaps, exactly T, no drift, and repeatable from its seed", function () {
  [S(0.1, 200, 8), S(0.5, 300, 8), S(1, 600, 2)].forEach(function (s) {
    var r = M.createRun(s, 42), n0 = M.particles(s.conc);
    assert.equal(r.n0, n0);
    assert.equal(r.n, 2 * n0);
    assert.equal(r.nA, n0);
    assert.equal(Array.prototype.filter.call(r.kind, function (k) { return k === 0; }).length, n0);
    assert.equal(Array.prototype.filter.call(r.kind, function (k) { return k === 1; }).length, n0);
    near(M.temperature(r), s.T, 1e-9, "temperature");
    var px = 0, py = 0;
    for (var i = 0; i < r.n; i++) {
      px += r.vx[i]; py += r.vy[i];
      assert.ok(r.x[i] >= M.RADIUS && r.x[i] <= M.BOX.w - M.RADIUS && r.y[i] >= M.RADIUS && r.y[i] <= M.BOX.h - M.RADIUS, "inside");
      for (var j = 0; j < i; j++) assert.ok(Math.hypot(r.x[i] - r.x[j], r.y[i] - r.y[j]) >= 2 * M.RADIUS, "no overlap " + i + " " + j);
    }
    near(px, 0, 1e-6, "momentum x");
    near(py, 0, 1e-6, "momentum y");
    assert.deepEqual(r.log, [[0, n0, 0, 0, 0]]);
    assert.deepEqual(r.start, s);
  });
  var a = M.createRun(S(0.5, 300, 8), 7), b = M.createRun(S(0.5, 300, 8), 7);
  runFor(a, 5); runFor(b, 5);
  assert.deepEqual(Array.from(a.x), Array.from(b.x));
  assert.equal(a.successes, b.successes);
});

test("elastic collisions and walls keep the temperature and keep every disk in the box", function () {
  var r = M.createRun(S(1, 400, 1000), 3);
  runFor(r, 20);
  near(M.temperature(r), 400, 1e-6, "temperature after 20 s");
  for (var i = 0; i < r.n; i++) assert.ok(r.x[i] >= M.RADIUS - 1e-9 && r.x[i] <= M.BOX.w - M.RADIUS + 1e-9 && r.y[i] >= M.RADIUS - 1e-9 && r.y[i] <= M.BOX.h - M.RADIUS + 1e-9, "inside");
  assert.equal(r.successes, 0, "nothing reacts with a huge barrier");
  assert.ok(r.collisions > 1000, "collisions " + r.collisions);
});

test("collision energies follow e^(−E/RT)/RT: mean RT and the share above each Ea", function () {
  [300, 500].forEach(function (T) {
    var r = M.createRun(S(1, T, 1000), 11);
    runFor(r, 60);
    var total = r.bins.reduce(function (a, b) { return a + b; }, 0), rt = M.RT(T);
    assert.equal(total, r.collisions);
    assert.ok(total > 5000, "collisions " + total);
    [2, 4, 6, 8].forEach(function (ea) {
      var above = r.bins.slice(ea).reduce(function (a, b) { return a + b; }, 0) / total;
      near(above, M.fractionAbove(ea, T), 0.15 * M.fractionAbove(ea, T) + 0.004, T + " K share above " + ea);
    });
    // The mean from the bins (midpoints), with the exponential's own binning error worked out the same way.
    var mean = 0, expect = 0;
    for (var i = 0; i < M.BINS; i++) {
      mean += r.bins[i] / total * (i + 0.5);
      expect += (Math.exp(-i / rt) - Math.exp(-(i + 1) / rt)) * (i + 0.5);
    }
    near(mean, expect, 0.06 * expect, T + " K mean");
  });
});

test("successful collisions happen at the predicted share, with or without a catalyst", function () {
  [S(1, 300, 8), S(1, 300, 8, true), S(1, 500, 6), S(1, 200, 4)].forEach(function (s, k) {
    var hits = 0, wins = 0;
    for (var seed = 1; seed <= 4; seed++) { var r = M.createRun(s, 100 * k + seed); runFor(r, 15); hits += r.collisions; wins += r.successes; }
    var f = M.fractionAbove(M.effectiveEa(s.ea, s.catalyst), s.T);
    near(wins / hits, f, 0.2 * f + 0.005, JSON.stringify(s));
  });
});

test("rate law: concentration, temperature and a catalyst change the starting rate as collision theory says", function () {
  // Over the first second, before many reactants are used up.
  var base = early(S(0.5, 300, 8), 1, 24);
  var double = early(S(1, 300, 8), 1, 24);
  var ratio = double / base;
  assert.ok(ratio > 3 && ratio < 5.5, "doubling both concentrations: about 4 times, got " + ratio.toFixed(2));
  var hot = early(S(0.5, 500, 8), 1, 24) / base, predicted = Math.sqrt(500 / 300) * M.fractionAbove(8, 500) / M.fractionAbove(8, 300);
  near(hot, predicted, 0.3 * predicted, "500 K against 300 K");
  var cat = early(S(0.5, 300, 8, true), 1, 24) / base, predictedCat = M.fractionAbove(4, 300) / M.fractionAbove(8, 300);
  near(cat, predictedCat, 0.3 * predictedCat, "catalyst");
});

test("changes during a run: speeds scale, marks merge within 1 s, and a change at the start sets the starting conditions", function () {
  var r = M.createRun(S(0.5, 300, 8), 5);
  M.setTemperature(r, 400);
  M.setBarrier(r, 8, true);
  assert.deepEqual(r.marks, []);
  assert.deepEqual(r.start, S(0.5, 400, 8, true));
  near(M.temperature(r), 400, 1e-9);
  runFor(r, 2);
  var x0 = r.vx[0];
  M.setTemperature(r, 500);
  near(r.vx[0], x0 * Math.sqrt(500 / 400), 1e-9, "speeds scale by the square root");
  near(M.temperature(r), 500, 1e-9);
  M.setTemperature(r, 510);
  assert.equal(r.marks.length, 1, "same kind within 1 s shares a mark");
  assert.equal(r.marks[0].text, "510 K");
  M.setBarrier(r, 6, true);
  M.setBarrier(r, 6, false);
  assert.deepEqual(r.marks.map(function (m) { return m.text; }), ["510 K", "Ea 6.0", "Catalyst removed"]);
  M.setBarrier(r, 6, false);
  assert.equal(r.marks.length, 3, "no change, no mark");
  runFor(r, 4);
  M.setTemperature(r, 300);
  assert.equal(r.marks.length, 4);
  assert.deepEqual(r.start, S(0.5, 400, 8, true), "the starting conditions stay");
  assert.equal(M.runText(r), "0.50 M, 400 K, Ea 8.0 kJ/mol with a catalyst (Ea 4.0), then changed");
});

test("the log, half of A, the end of a run, the 10 minute limit and rates", function () {
  var r = M.createRun(S(0.2, 300, 0), 9);
  while (r.doneAt === null) M.step(r, 0.5);
  assert.ok(r.doneAt < M.MAX_TIME, "with no barrier every A-B collision reacts");
  assert.equal(r.nA, 0);
  assert.equal(r.successes, 20);
  assert.equal(r.successes, r.collisions);
  assert.ok(r.halfAt > 0 && r.halfAt <= r.doneAt);
  r.log.forEach(function (e, i) {
    if (i && i < r.log.length - 1) near(e[0], i * M.LOG_STEP, 1e-6, "every 0.25 s");
    assert.equal(e[1] + e[2], 20);
  });
  var last = r.log[r.log.length - 1];
  near(last[0], r.doneAt, 1e-9);
  assert.equal(last[1], 0);
  assert.deepEqual(M.step(r, 1), [], "a finished run does not move");

  var slow = M.createRun(S(0.1, 200, 16), 2);
  while (slow.doneAt === null) M.step(slow, 0.5);
  near(slow.doneAt, M.MAX_TIME, 1e-6, "stops at 10 minutes");
  assert.ok(slow.nA > 0);

  var q = M.createRun(S(1, 300, 8), 4);
  assert.deepEqual(M.rates(q), {collisions: 0, successes: 0, rate: 0});
  var events = runFor(q, 8);
  var rt = M.rates(q);
  near(rt.collisions, q.hits.length / 5, 1e-9);
  assert.ok(q.hits.every(function (t) { return t > q.t - 5; }), "rates count only the last 5 s");
  near(rt.rate, rt.successes * 0.01, 1e-12);
  assert.equal(events.filter(function (e) { return e.ok; }).length, q.successes);
  assert.equal(events.length, q.collisions);
});

test("questions: each has one right answer, and blanks and wrong answers get feedback", function () {
  assert.equal(M.QUESTIONS.length, 6);
  M.QUESTIONS.forEach(function (q) {
    assert.equal(q.choices.filter(function (c) { return c.id === q.answer; }).length, 1, q.id);
    assert.equal(new Set(q.choices.map(function (c) { return c.id; })).size, q.choices.length);
  });
  var right = {}, wrong = {};
  M.QUESTIONS.forEach(function (q) { right[q.id] = q.answer; wrong[q.id] = q.choices.filter(function (c) { return c.id !== q.answer; })[0].id; });
  assert.ok(M.check(right).every(function (r) { return r.ok && /^Yes\./.test(r.text); }));
  assert.ok(M.check(wrong).every(function (r) { return !r.ok && !/^Yes/.test(r.text); }));
  assert.deepEqual(M.check({}).map(function (r) { return r.text; }), ["No answer yet.", "No answer yet.", "No answer yet.", "No answer yet.", "No answer yet.", "No answer yet."]);
});

test("text, numbers and the CSV", function () {
  assert.equal(M.fmt(-0.001), "0.00");
  assert.equal(M.fmt(-20, 0), "−20");
  assert.equal(M.percent(0.0412), "4.1%");
  assert.equal(M.percent(M.fractionAbove(8, 300)), "4.0%");
  assert.equal(M.percent(0.2), "20%");
  assert.equal(M.percent(0.0017), "0.17%");
  assert.equal(M.settingsText(S(0.5, 300, 8)), "0.50 M, 300 K, Ea 8.0 kJ/mol");
  assert.equal(M.settingsText(S(1, 450, 7.5, true)), "1.00 M, 450 K, Ea 7.5 kJ/mol with a catalyst (Ea 3.8)");
  var r = M.createRun(S(0.5, 300, 8), 1);
  assert.match(M.describeBox(r), /^Box at 300 K after 0\.0 s: 50 A and 50 B particles, 0 C and 0 D particles\./);
  assert.equal(M.describeGraph(r, 30, 0.6, []), "Concentration versus time graph, 0 to 30 s, 0 to 0.6 M. No data yet.");
  assert.equal(M.energyText(r), "At 300 K, the average collision energy (RT) is 2.49 kJ/mol. Collision theory predicts that 4.0% of A-B collisions have at least Ea = 8.0 kJ/mol.");
  runFor(r, 3);
  assert.match(M.describeGraph(r, 30, 0.6, []), /\[A\] falls from 0\.50 to 0\.\d\d M and \[C\] rises from 0\.00 to 0\.\d\d M over 3\.0 s\./);
  assert.match(M.energyText(r, S(0.5, 300, 8, true)), /predicts that 20% of A-B collisions have at least Ea = 4\.0 kJ\/mol\. So far this run, \d+ of \d+ A-B collisions/);
  assert.equal(M.csv([[0, 50, 0, 0, 0], [0.25, 49, 1, 7, 1]]),
    "Time (s),[A] (M),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions\n0.00,0.50,0.50,0.00,0.00,0,0\n0.25,0.49,0.49,0.01,0.01,7,1\n");
});

// Runs with a smaller volume (sq) or with A as a solid (solid), over several seeds: collisions, successes, seconds.
function totals(extra, seconds, seeds) {
  var sum = {hits: 0, wins: 0};
  for (var s = 1; s <= seeds; s++) {
    var r = M.createRun(Object.assign(S(0.5, 300, 8), extra), s * 7919);
    runFor(r, seconds);
    sum.hits += r.collisions; sum.wins += r.successes;
  }
  return sum;
}

test("volume: the same particles in less space, at the same temperature, collide more often with the same share over Ea", function () {
  var s = Object.assign(S(0.5, 300, 8), {volume: 0.5}), r = M.createRun(s, 3);
  assert.equal(r.n0, 50, "the same number of particles");
  assert.equal(r.width, M.BOX.w / 2);
  near(M.conc(r.n0, r), 1, 1e-12, "0.50 M in half the volume is 1.00 M");
  near(M.conc(50), 0.5, 1e-12, "the full box");
  assert.equal(M.pressureRatio(0.5), 2, "Boyle's law");
  runFor(r, 10);
  near(M.temperature(r), 300, 1e-6);
  for (var i = 0; i < r.n; i++) assert.ok(r.x[i] >= M.RADIUS - 1e-9 && r.x[i] <= r.width - M.RADIUS + 1e-9, "inside the piston");
  near(M.rates(r).rate, r.wins.length / 5 * 0.02, 1e-12, "each success uses 0.02 M in half the volume");
  // Nothing used up (a huge barrier). Twice the density gives twice the collisions in an ideal gas; these disks have a
  // size, so the smaller box is more crowded and gives a little more than that.
  var full = totals({ea: 1000}, 4, 8), half = totals({ea: 1000, volume: 0.5}, 4, 8), ratio = half.hits / full.hits;
  assert.ok(ratio > 1.9 && ratio < 2.6, "collisions at half the volume: " + ratio.toFixed(2) + " times");
  var win = totals({volume: 0.5, catalyst: true}, 2, 16);
  near(win.wins / win.hits, M.fractionAbove(4, 300), 0.2 * M.fractionAbove(4, 300), "share over Ea");
});

test("a solid's pieces: the same particles, more exposed surface as the pieces get smaller", function () {
  [10, 50, 85, 100].forEach(function (n) {
    var sides = ["large", "medium", "small"].map(function (form) {
      assert.equal(M.pieces(n, form).reduce(function (a, p) { return a + p.count; }, 0), n, form + " keeps all " + n);
      // The exposed sides counted on the placed particles: a side is covered when another A touches it there.
      [1, 0.5].forEach(function (volume) {
        var r = M.createRun({conc: n / 100, T: 300, ea: 8, catalyst: false, volume: volume, form: form}, 1), open = 0;
        for (var i = 0; i < n; i++) {
          assert.ok(r.fixed[i] === 1 && r.kind[i] === 0 && r.vx[i] === 0 && r.vy[i] === 0, "held");
          assert.ok(r.x[i] >= M.RADIUS && r.x[i] <= r.width - M.RADIUS && r.y[i] >= M.RADIUS && r.y[i] <= M.BOX.h - M.RADIUS, "inside");
          [[16, 0], [-16, 0], [0, 16], [0, -16]].forEach(function (d) {
            for (var j = 0; j < n; j++) if (Math.hypot(r.x[j] - r.x[i] - d[0], r.y[j] - r.y[i] - d[1]) < 1e-6) return;
            open++;
          });
          for (var k = i + 1; k < r.n; k++) assert.ok(Math.hypot(r.x[i] - r.x[k], r.y[i] - r.y[k]) >= 2 * M.RADIUS - 1e-9, "no overlap");
        }
        assert.equal(open, M.exposed(n, form), n + " " + form + " at " + volume + " L");
      });
      return M.exposed(n, form);
    });
    assert.ok(sides[0] < sides[1] && sides[1] < sides[2], sides.join(" < "));
  });
  assert.deepEqual(["large", "medium", "small"].map(function (f) { return M.exposed(50, f); }), [30, 70, 102]);
});

test("a solid: smaller pieces collide more often, the share over Ea stays e^(−Ea/RT), and the solid is used up", function () {
  var hits = ["large", "medium", "small"].map(function (form) { return totals({ea: 1000, form: form}, 10, 6).hits; });
  assert.ok(hits[1] > 1.6 * hits[0] && hits[2] > 1.3 * hits[1], "collisions " + hits.join(", "));
  assert.ok(hits[2] < totals({ea: 1000}, 10, 6).hits, "fewer than when A is mixed with B");
  ["large", "small"].forEach(function (form) {
    var sum = totals({form: form, T: 500, ea: 6}, 10, 24), f = M.fractionAbove(6, 500);
    near(sum.wins / sum.hits, f, 0.15 * f, form + " share");
  });
  var r = M.createRun(Object.assign(S(0.5, 500, 6), {form: "small"}), 5), before = Array.from(r.x).slice(0, 50);
  near(M.temperature(r), 500, 1e-9, "the moving particles start at the set temperature");
  for (var k = 0; k < 40 && r.doneAt === null; k++) {
    runFor(r, r.t + 2);
    near(M.temperature(r), 500, 1e-6, "held at its temperature");
    for (var i = 0; i < 50; i++) if (r.kind[i] === 0) assert.equal(r.x[i], before[i], "A stays in place until it reacts");
    var held = 0;
    for (i = 0; i < r.n; i++) held += r.fixed[i];
    assert.equal(held, r.nA, "only the A left are held");
    assert.ok(Array.prototype.every.call(r.x, function (x) { return x >= M.RADIUS - 1e-9 && x <= M.BOX.w - M.RADIUS + 1e-9; }), "inside");
  }
  assert.ok(r.halfAt > 0);
  // The time to use up half of A, over a few seeds: one large piece takes the longest.
  var half = ["large", "small"].map(function (form) {
    var sum = 0;
    for (var seed = 1; seed <= 4; seed++) { var q = M.createRun(Object.assign(S(0.5, 500, 6), {form: form}), seed); while (q.halfAt === null) M.step(q, 0.1); sum += q.halfAt / 4; }
    return sum;
  });
  assert.ok(half[0] > 2 * half[1], "half of A at " + half.map(function (h) { return h.toFixed(1); }).join(" and ") + " s");
  // The same seed repeats a run with a solid too.
  var a = M.createRun(Object.assign(S(0.5, 500, 6), {form: "medium"}), 7), b = M.createRun(Object.assign(S(0.5, 500, 6), {form: "medium"}), 7);
  runFor(a, 5); runFor(b, 5);
  assert.deepEqual(Array.from(a.x), Array.from(b.x));
});

test("text and the CSV with a smaller volume and with a solid", function () {
  var squeezed = Object.assign(S(0.5, 300, 8), {volume: 0.5}), solid = Object.assign(S(0.5, 300, 8), {form: "small"});
  assert.equal(M.settingsText(squeezed), "0.50 M, 300 K, Ea 8.0 kJ/mol, squeezed to 0.50 L");
  assert.equal(M.settingsText(solid), "0.50 M, 300 K, Ea 8.0 kJ/mol, solid A in small pieces");
  assert.equal(M.settingsText(Object.assign({}, solid, {form: "large", volume: 0.8})), "0.50 M, 300 K, Ea 8.0 kJ/mol, solid A in one large piece, squeezed to 0.80 L");
  assert.equal(M.volumeText(squeezed), "The same 50 A and 50 B in 0.50 L: the pressure is 2.00 times as high, and [A] = [B] = 1.00 M.");
  assert.equal(M.volumeText(Object.assign({}, solid, {volume: 0.8})), "The same 50 B in 0.80 L: the pressure is 1.25 times as high, and [B] = 0.63 M.");
  assert.equal(M.formText(Object.assign({}, solid, {form: "large"})), "All 50 A are held in one piece. B can hit only the ones at the surface.");
  assert.equal(M.formText(solid), "The same 50 A, cut into 13 pieces: 3.4 times the exposed surface of one large piece.");
  var a = M.createRun(squeezed, 1), b = M.createRun(solid, 1);
  assert.match(M.describeBox(a), /^Box at 300 K after 0\.0 s: 50 A and 50 B particles, 0 C and 0 D particles\. The piston holds the volume at 0\.50 L\./);
  assert.match(M.describeBox(b), /^Box at 300 K after 0\.0 s: 50 A particles held in the solid, 50 B, 0 C and 0 D particles moving around it\. In the last/);
  runFor(a, 3); runFor(b, 3);
  b.number = 1;
  assert.match(M.describeGraph(a, 30, 1, [b]), /\[A\] falls from 1\.00 to 0\.\d\d M .*Earlier run 1 \(0\.50 M, 300 K, Ea 8\.0 kJ\/mol, solid A in small pieces\): \[B\] 0\.\d\d M after 3\.0 s\./);
  assert.match(M.describeGraph(b, 30, 1, []), /\[B\] falls from 0\.50 to 0\.\d\d M/);
  var log = [[0, 50, 0, 0, 0], [0.25, 49, 1, 7, 1]];
  assert.equal(M.csv(log, a).split("\n")[2], "0.25,0.98,0.98,0.02,0.02,7,1");
  assert.deepEqual(M.csv(log, b).split("\n").slice(0, 3), ["Time (s),A in the solid (particles),[B] (M),[C] (M),[D] (M),A-B collisions,Successful collisions", "0.00,50,0.50,0.00,0.00,0,0", "0.25,49,0.49,0.01,0.01,7,1"]);
});
