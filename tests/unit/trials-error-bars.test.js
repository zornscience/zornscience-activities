// Trials and Error Bars: the math in trials-error-bars/model.js against values worked out here or with exact fractions in
// Python, the lesson's own worked examples, and input that breaks naive tools (one trial, blanks, text, zeros and
// negatives under ln and 1/x, very large and very small numbers). Also units, pasting, the CSV, the drawing's
// positions, the Spanish and how the page is wired.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const test = require("node:test");
const assert = require("node:assert/strict");
const ROOT = path.resolve(__dirname, "../..");
const read = name => fs.readFileSync(path.join(ROOT, name), "utf8");
const M = require("../../trials-error-bars/model.js");
const C = require("../../trials-error-bars/chart.js");
const D = (() => {
  // data.js hands its words over with an event on the page's root, as in the browser.
  const root = new EventTarget();
  class CustomEvent extends Event { constructor(type, init) { super(type); this.detail = init && init.detail; } }
  vm.runInNewContext(read("trials-error-bars/data.js"), {document: {querySelector: () => root}, CustomEvent, module: undefined});
  let data;
  root.dispatchEvent(new CustomEvent("zsa:request-data", {detail: {receive: d => { data = d; }}}));
  return data;
})();

const near = (a, b, tolerance, label) => assert.ok(Math.abs(a - b) <= tolerance, (label || "") + " " + a + " is not " + b);
const close = (a, b, label) => near(a, b, Math.max(1e-12, Math.abs(b) * 1e-9), label);
const stats = list => M.stats(list.map(M.number));

test("the lesson's worked examples: Standard Error and Error Bars, Examples 1 and 2", () => {
  // Example 1: 12, 15, 14, 11, 13. Sum 65, mean 13, squared deviations 1 + 4 + 1 + 4 + 0 = 10, s = √(10/4).
  const control = stats(["12", "15", "14", "11", "13"]);
  assert.equal(control.mean, 13);
  assert.equal(control.ss, 10);
  close(control.sd, Math.sqrt(2.5));
  close(control.se, Math.sqrt(0.5));
  assert.equal(M.sig(control.sd, 2), "1.6");
  assert.equal(control.range, 4);
  const [low, high] = [control.mean - M.reach(control, "2se"), control.mean + M.reach(control, "2se")];
  assert.equal(M.level(low, control, 0) + " " + M.level(high, control, 0), "11.6 14.4");
  // Example 2: 16, 18, 14, 16, 16. Mean 16, squared deviations 0 + 4 + 4 + 0 + 0 = 8, s = √2.
  const fed = stats(["16", "18", "14", "16", "16"]);
  assert.equal(fed.mean, 16);
  close(fed.sd, Math.SQRT2);
  close(fed.se, Math.sqrt(0.4));
  const both = M.compare(control, fed);
  assert.equal(both.overlap, false);
  assert.equal(M.level(both.b[0], fed, 0) + " " + M.level(both.b[1], fed, 0), "14.7 17.3");
  // The practice set is those two rows.
  assert.deepEqual(Array.from(D.examples.plants.rows[0]).slice(1), ["12", "15", "14", "11", "13"]);
  assert.deepEqual(Array.from(D.examples.plants.rows[1]).slice(1), ["16", "18", "14", "16", "16"]);
});

test("mean, s and SE match exact arithmetic (Python fractions), for ordinary, negative, tiny and huge numbers", () => {
  [
    [["0.243", "0.251", "0.238", "0.262", "0.247", "0.255"], 0.24933333333333332, 0.008594571930391103, 0.003508719297850871],
    [["12.041", "12.038", "12.044"], 12.041, 0.003, 0.0017320508075688774],
    [["1.2e-9", "1.5e-9", "1.1e-9", "1.4e-9"], 1.3e-9, 1.8257418583505537e-10, 9.128709291752769e-11],
    [["-3.2", "-2.8", "0.4", "-1.9"], -1.875, 1.6111590031195968, 0.8055795015597984],
    [["10000000.2", "10000000.1", "10000000.3", "10000000.1", "10000000.3"], 10000000.2, 0.1, 0.044721359549995794]
  ].forEach(([list, mean, sd, se]) => {
    const s = stats(list);
    near(s.mean, mean, Math.abs(mean) * 1e-14, "mean");
    near(s.sd, sd, sd * 1e-7, "s");
    near(s.se, se, se * 1e-7, "SE");
  });
  assert.equal(M.level(10000000.2, stats(["10000000.2", "10000000.1", "10000000.3"]), 1), "10000000.20");
});

test("one trial has no s, SE or bar; equal trials have a bar of zero; no trials is nothing", () => {
  const one = stats(["4.2"]);
  assert.deepEqual([one.n, one.mean, one.sd, one.se], [1, 4.2, null, null]);
  ["2se", "se", "sd"].forEach(kind => assert.equal(M.reach(one, kind), null));
  assert.equal(M.compare(one, stats(["1", "2"])), null);
  const same = stats(["0.1", "0.1", "0.1"]);
  assert.deepEqual([same.mean, same.sd, same.se], [0.1, 0, 0]);
  assert.equal(M.stats([]), null);
  assert.equal(M.reach(null, "sd"), null);
});

test("the three error bars reach 2 SE, SE and s", () => {
  const s = stats(["2", "4", "4", "4", "5", "5", "7", "9"]);
  // Mean 5, squared deviations 9 + 1 + 1 + 1 + 0 + 0 + 4 + 16 = 32.
  close(M.reach(s, "sd"), Math.sqrt(32 / 7));
  close(M.reach(s, "se"), Math.sqrt(32 / 7 / 8));
  close(M.reach(s, "2se"), 2 * Math.sqrt(32 / 7 / 8));
});

test("comparing: overlap, a gap, one bar inside the other, and bars that just touch", () => {
  const make = (mean, se) => ({mean, se, sd: se, n: 4});
  assert.equal(M.compare(make(10, 1), make(13, 1)).overlap, true);
  assert.deepEqual(M.compare(make(10, 1), make(13, 1)).shared, [11, 12]);
  assert.equal(M.compare(make(10, 1), make(15, 1)).overlap, false);
  assert.equal(M.compare(make(10, 1), make(15, 1)).shared, null);
  assert.deepEqual(M.compare(make(10, 5), make(11, 0.5)).shared, [10, 12]);
  assert.equal(M.compare(make(10, 1), make(14, 1)).overlap, true, "touching counts as overlap");
  assert.equal(M.compare(make(0.1, 0.05), make(0.3, 0.05)).overlap, true, "touching, with floating point noise");
});

test("typed numbers: signs, exponents and a spreadsheet's minus read; text, commas and extremes are named", () => {
  [["1.5", 1.5], [" -2 ", -2], ["\u22122", -2], ["+3", 3], [".5", 0.5], ["7.", 7], ["1.2e-3", 0.0012], ["1.2E3", 1200], ["1.2 \u00d7 10^-3", 0.0012],
    ["1.2 x 10^3", 1200], ["3 \u00d7 10\u207b\u2078", 3e-8], ["0", 0], ["-0.0", 0], ["1e-50", 1e-50]].forEach(([text, value]) => {
    close(M.number(text), value, text); assert.equal(M.problem(text), "", text);
  });
  ["", "   ", null, undefined].forEach(text => { assert.equal(M.number(text), null); assert.equal(M.problem(text), ""); });
  ["abc", "12 cm", "1/2", "1.2.3", "--4", "NaN", "Infinity", "0x10", "1e", "=A1"].forEach(text => { assert.equal(M.number(text), null, text); assert.equal(M.problem(text), "format", text); });
  ["1,5", "-0,25"].forEach(text => assert.equal(M.problem(text), "comma", text));
  ["1e60", "1e-60", "1e999", "1e-999"].forEach(text => { assert.equal(M.number(text), null, text); assert.equal(M.problem(text), "range", text); });
  assert.deepEqual(["1.50", "12", "1.5e-3", "1.5e2"].map(M.places), [2, 0, 4, 0]);
});

test("rounding: half goes up as on paper, two figures for spread, the mean to the place of its error bar", () => {
  assert.equal(M.fixed(1.005, 2), "1.01");
  assert.equal(M.fixed(2.5, 0), "3");
  assert.equal(M.fixed(-0.0001, 2), "0.00");
  assert.equal(M.fixed(-1.25, 1), "\u22121.3");
  assert.equal(M.sig(0.0095, 1), "0.01");
  assert.equal(M.sig(9.96, 2), "10");
  assert.equal(M.sig(1234.5, 3), "1230");
  assert.equal(M.sig(0.00001235, 3), "1.24 \u00d7 10\u207b\u2075");
  assert.equal(M.sig(-9999999, 3), "\u22121.00 \u00d7 10\u2077");
  assert.equal(M.sig(0.00001234, 3), "1.23 \u00d7 10\u207b\u2075");
  const reaction = stats(["0.243", "0.251", "0.238", "0.262", "0.247", "0.255"]);
  assert.equal(M.level(reaction.mean, reaction, 3), "0.2493");
  assert.equal(M.sig(reaction.sd, 2), "0.0086");
});

test("R\u00b2 never reads 1.000 for a fit that is not perfect", () => {
  assert.equal(M.r2(1), "1");
  assert.equal(M.r2(0.926), "0.926");
  assert.equal(M.r2(0.9995), "0.9995");
  assert.equal(M.r2(0.99998), "0.99998");
  assert.equal(M.r2(0), "0.000");
});

test("the line of best fit matches exact least squares (Python fractions)", () => {
  const points = (xs, ys) => xs.map((x, i) => ({x, y: ys[i]}));
  let f = M.fit(points([1, 2, 3, 4, 5], [2.2, 4.1, 6.2, 7.8, 10.1]));
  close(f.slope, 1.95); close(f.intercept, 0.23); close(f.r2, 0.9978219796368216);
  // A first-order reaction: ln[A] against time.
  f = M.fit(points([0, 100, 200, 300, 400], [1, 0.741, 0.549, 0.407, 0.301].map(Math.log)));
  close(f.slope, -0.003000477468320015); close(f.r2, 0.9999983451891338);
  // A second-order reaction: 1/[A] against time, slope k = 0.02.
  f = M.fit(points([0, 100, 200, 300, 400], [0.5, 0.25, 0.1667, 0.125, 0.1].map(a => 1 / a)));
  near(f.slope, 0.02, 1e-9); near(f.intercept, 1.9997600479904019, 1e-9);
  // Far from zero (years on the x-axis) and at extreme sizes the fit keeps its digits.
  f = M.fit(points([2020, 2021, 2022, 2023], [4, 7, 10, 13]));
  close(f.slope, 3); near(f.intercept, -6056, 1e-6); assert.equal(f.r2, 1);
  f = M.fit(points([1e-40, 2e-40, 3e-40], [2e40, 4e40, 6e40]));
  close(f.slope / 2e80, 1); assert.equal(f.intercept, 0);
  // One x value has no slope; a flat line has no R².
  assert.equal(M.fit(points([2, 2, 2], [1, 2, 3])), null);
  assert.equal(M.fit(points([1], [1])), null);
  f = M.fit(points([1, 2, 3], [5, 5, 5]));
  assert.deepEqual([f.slope, f.intercept, f.r2], [0, 5, null]);
});

test("the practice sets straighten the way their hints say, and give the textbook constants", () => {
  const means = id => D.examples[id].rows.map((r, i) => ({row: i, x: Number(r[0]), mean: stats(Array.from(r).slice(1)).mean, e: 0.01, trials: []}));
  const slope = (id, y, x) => M.fit(M.straighten(means(id), y, x).points);
  // Period² against length: 4π²/g, with g = 9.8 m/s².
  const swing = slope("pendulum", "sq", "same");
  near(swing.slope, 4 * Math.PI * Math.PI / 9.8, 0.03); assert.ok(swing.r2 > 0.999);
  // ln[dye] against time: first order.
  const dye = slope("dye", "ln", "same");
  near(dye.slope, -0.02, 0.0005); assert.ok(dye.r2 > 0.999);
  // Pressure against 1/volume: Boyle's law, through zero.
  const gas = slope("gas", "same", "inv");
  assert.ok(gas.r2 > 0.999); assert.ok(Math.abs(gas.intercept) < 2);
  // As measured, each of them is a poorer line than its straightened graph.
  [["pendulum", swing], ["dye", dye], ["gas", gas]].forEach(([id, best]) => assert.ok(slope(id, "same", "same").r2 < best.r2, id));
});

test("straightening: both ends of a bar go through the same math, and what has no value is left out and named", () => {
  const run = (y, x, p) => M.straighten([Object.assign({row: 0, x: 2, mean: 4, e: 1, trials: [3, 5]}, p)], y, x);
  let p = run("sq", "same", {}).points[0];
  assert.deepEqual([p.y, p.bar.lo, p.bar.hi], [16, 9, 25]);
  assert.deepEqual(p.trials, [9, 25]);
  p = run("inv", "inv2", {}).points[0];
  assert.deepEqual([p.x, p.y, p.bar.lo, p.bar.hi], [0.25, 0.25, 0.2, 1 / 3]);
  // A bar that crosses zero: x² bottoms out at 0, ln and 1/y run off the graph.
  p = run("sq", "same", {mean: 1, e: 2, trials: []}).points[0];
  assert.deepEqual([p.bar.lo, p.bar.hi], [0, 9]);
  p = run("ln", "same", {mean: 1, e: 2, trials: [-1, 3]}).points[0];
  assert.deepEqual([p.bar.lo, p.bar.openLo, p.trials.length], [null, true, 1]);
  p = run("inv", "same", {mean: 1, e: 2, trials: [0]}).points[0];
  assert.deepEqual([p.bar.hi, p.bar.openHi, p.trials.length], [null, true, 0]);
  p = run("inv", "same", {mean: -1, e: 2, trials: []}).points[0];
  assert.deepEqual([p.bar.lo, p.bar.openLo], [null, true]);
  // No value at all.
  assert.deepEqual(run("same", "inv", {x: 0}), {points: [], skipped: [{row: 0, axis: "x", value: 0}]});
  assert.equal(run("same", "ln", {x: -1}).skipped[0].axis, "x");
  assert.equal(run("same", "sqrt", {x: -1}).skipped[0].axis, "x");
  assert.equal(run("ln", "same", {mean: 0}).skipped[0].axis, "y");
  assert.equal(run("inv", "same", {mean: 0}).skipped[0].axis, "y");
  // One trial has no bar to carry.
  assert.equal(run("ln", "same", {e: null}).points[0].bar, null);
  // Nothing infinite ever reaches the drawing.
  [-1e50, -1, 0, 1e-50, 1, 1e50].forEach(v => Object.keys(M.CHANGE).forEach(id => {
    M.straighten([{row: 0, x: v, mean: v, e: Math.abs(v), trials: [v]}], id === "inv2" ? "inv" : id, id).points.forEach(q =>
      [q.x, q.y].concat(q.trials, q.bar.lo === null ? [] : q.bar.lo, q.bar.hi === null ? [] : q.bar.hi).forEach(n => assert.ok(Number.isFinite(n), id + " of " + v)));
  }));
});

test("slope units follow the axes", () => {
  const slope = (y, yp, x, xp) => M.writeUnit(M.over(M.raise(M.unit(y), yp), M.raise(M.unit(x), xp)));
  assert.equal(slope("s", 2, "m", 1), "s\u00b2/m");
  assert.equal(slope("m", 1, "s", 2), "m/s\u00b2");
  assert.equal(slope("kPa", 1, "mL", -1), "kPa\u00b7mL");
  assert.equal(slope("M", -1, "s", 1), "M\u207b\u00b9 s\u207b\u00b9");
  assert.equal(M.writeUnit(M.over({}, M.unit("s"))), "s\u207b\u00b9");
  assert.equal(slope("m/s", 1, "s", 1), "m/s\u00b2");
  assert.equal(slope("cm", 1, "cm", 1), "");
  assert.equal(slope("m\u00b7s\u207b\u00b9", 1, "s", 1), "m/s\u00b2");
  assert.equal(slope("leaf disks", 1, "min", 1), "leaf disks/min");
  assert.equal(slope("s", 1, "m", 0.5), "s/\u221am");
  assert.equal(M.writeUnit(M.unit("\u03bcM")), M.writeUnit(M.unit("\u00b5M")), "both micro signs");
});

test("axes: round steps that hold every value, at any size", () => {
  [[0, 18], [0.78, 2.14], [-5, 3], [7, 7], [0, 0], [1e-9, 3e-9], [1e49, 1e50], [1e6, 1e6 + 1], [-3, -1]].forEach(([lo, hi]) => [false, true].forEach(zero => {
    const ax = M.axis(lo, hi, 5, zero);
    assert.ok(ax.min <= lo && ax.max >= hi, lo + " to " + hi);
    assert.ok(ax.ticks.length >= 2 && ax.ticks.length <= 12, lo + " to " + hi + ": " + ax.ticks.length + " ticks");
    if (zero) assert.ok(ax.min <= 0 && ax.max >= 0);
    const names = ax.ticks.map(v => M.tick(v, ax));
    assert.equal(new Set(names).size, names.length, "two ticks read the same: " + names);
    names.forEach(n => assert.doesNotMatch(n, /NaN|Infinity|undefined/));
  }));
});

test("the x-axis stops just past the data and keeps every point on the graph", () => {
  [[[0, 20, 40, 60, 80, 100], true], [[0.2, 0.4, 0.6, 0.8, 1], true], [[10, 15, 20, 25, 30], false], [[-3, -1, 2], false], [[5, 5.01, 5.02], false], [[7], false]].forEach(([xs, zeroX]) => [[345, 352], [760, 456]].forEach(([w, h]) => {
    const g = C.build({kind: "points", title: "t", xLabel: "x", yLabel: "y", zeroX, key: [], marks: xs.map(x => ({name: "" + x, x, mean: 5, lo: 4, hi: 6, trials: [5, 5]}))}, w, h), end = g.plot.x + g.plot.w;
    g.marks.forEach(m => assert.ok(m.x >= g.plot.x - 0.01 && m.x <= end + 0.01, xs + " at " + w));
    assert.ok(g.xTicks.length >= 2 && g.xTicks.every(t => t.x >= g.plot.x - 0.01 && t.x <= end + 0.01), xs + " at " + w);
    if (xs.length > 1) assert.ok(end - g.marks[g.marks.length - 1].x < g.plot.w * 0.25, "wasted width for " + xs + " at " + w);
  }));
});

test("pasting: tabs, commas and semicolons, quoted cells, a header row, uneven rows", () => {
  const plain = value => JSON.parse(JSON.stringify(value));
  const t1 = M.table("Length (m)\tTrial 1\tTrial 2\n0.2\t0.9\t0.91\n0.4\t1.27\t\n");
  assert.deepEqual(plain(t1.head), {name: "Length", unit: "m"});
  assert.equal(t1.trials, 2);
  assert.deepEqual(plain(t1.rows), [{x: "0.2", trials: ["0.9", "0.91"]}, {x: "0.4", trials: ["1.27", ""]}]);
  assert.equal(M.table("Control,12,15\r\nFertilizer,16,18").head, null);
  assert.equal(M.table('"Red, warm",1,2\n"Blue ""ice""",3,4').rows[0].x, "Red, warm");
  assert.equal(M.table('"Red, warm",1,2\n"Blue ""ice""",3,4').rows[1].x, 'Blue "ice"');
  assert.equal(M.table("a\nb\nc"), null, "one column has no trials");
  assert.equal(M.table(""), null);
  assert.deepEqual(plain(M.splitLabel("[Dye] (µM)")), {name: "[Dye]", unit: "µM"});
  assert.deepEqual(plain(M.splitLabel("[Dye]")), {name: "[Dye]", unit: ""});
});

test("the CSV opens in a spreadsheet as text and numbers, never as a formula", () => {
  const out = M.csv([["Group", "Trial 1"], ["=SUM(A1)", "-2"], ['say "hi", ok', "1.5"], ["@x", ""]]);
  assert.ok(out.startsWith("\ufeff"));
  assert.match(out, /'=SUM\(A1\)/);
  assert.match(out, /"say ""hi"", ok"/);
  assert.match(out, /'@x/);
  assert.match(out, /(^|,)"?-2"?\r\n/m, "a negative number stays a number");
});

test("the drawing: bar heights and points sit where the axis says, bars start at zero, open ends stay inside", () => {
  const spec = {kind: "bars", title: "Height", xLabel: "Group", yLabel: "Height (cm)", key: [["bar", "Mean"]], marks: [
    {name: "A", mean: 13, lo: 11.6, hi: 14.4, trials: [12, 15], hue: 0, label: "13.0"}, {name: "B", mean: 16, lo: 14.7, hi: 17.3, trials: [16], hue: 1, label: "16.0"}]};
  [[960, 620], [345, 352]].forEach(([w, h]) => {
    const g = C.build(spec, w, h), scale = (v) => g.base - v * (g.base - g.marks[0].y) / 13;
    assert.equal(g.yTicks[0].text, "0");
    near(g.marks[1].y, scale(16), 1e-6);
    near(g.marks[0].lo, scale(11.6), 1e-6);
    near(g.marks[1].hi, scale(17.3), 1e-6);
    near(g.marks[0].trials[1].y, scale(15), 1e-6);
    g.marks.forEach(m => assert.ok(m.x - m.bw / 2 >= g.plot.x && m.x + m.bw / 2 <= g.plot.x + g.plot.w));
  });
  const open = C.build({kind: "points", title: "t", xLabel: "x", yLabel: "y", key: [], marks: [
    {name: "1", x: 1, mean: 2, lo: 1.8, hi: null, openHi: true, trials: []}, {name: "2", x: 2, mean: 3, lo: -5000, hi: 5000, trials: []}, {name: "3", x: 3, mean: 4, lo: 3.9, hi: 4.1, trials: []}]}, 700, 430);
  assert.equal(open.marks[0].hi, open.plot.y);
  assert.ok(open.marks[1].openLo && open.marks[1].openHi, "a bar far past the data runs off instead of flattening the graph");
  open.marks.forEach(m => [m.y, m.lo, m.hi].forEach(v => assert.ok(v >= open.plot.y - 1e-6 && v <= open.plot.y + open.plot.h + 1e-6)));
  // No trial hides behind the mean of a point, or on top of the y-axis numbers.
  const dots = C.build({kind: "points", title: "t", xLabel: "x", yLabel: "y", zeroX: true, key: [], marks: [0, 1, 2].map(x => ({name: "" + x, x, mean: 5, lo: 4, hi: 6, trials: [5, 5, 5, 5, 5]}))}, 345, 352);
  dots.marks.forEach(m => m.trials.forEach(d => { assert.ok(Math.abs(d.x - m.x) >= 8); assert.ok(d.x > dots.plot.x); }));
  // An empty graph still draws.
  assert.ok(C.build({kind: "points", title: "", xLabel: "x", yLabel: "y", key: [], marks: []}, 345, 352).yTicks.length > 1);
});

test("the slope triangle runs between grid lines, and rise over run is the slope", () => {
  const points = [0, 20, 40, 60, 80, 100].map(x => ({name: "" + x, x, mean: 8 - 0.07 * x, lo: null, hi: null, trials: []}));
  const g = C.build({kind: "points", title: "t", xLabel: "x", yLabel: "y", key: [], marks: points, fit: M.fit(points.map(p => ({x: p.x, y: p.mean}))), triangle: v => v}, 760, 456);
  assert.ok(g.xTicks.some(t => Math.abs(t.x - g.triangle.x1) < 0.01) && g.xTicks.some(t => Math.abs(t.x - g.triangle.x2) < 0.01));
  near(Number(g.triangle.rise.replace("\u2212", "-")) / Number(g.triangle.run), -0.07, 1e-9);
});

test("sliding: the start and end of a move are the two graphs, and different graphs never mix", () => {
  const make = (dy, n) => C.build({kind: "points", title: "t", xLabel: "x", yLabel: "y", key: [], marks: Array.from({length: n || 3}, (_, i) => ({name: "" + i, x: i, mean: i * dy + 1, lo: i, hi: i + 2, trials: [i]}))}, 700, 430);
  const a = make(1), b = make(3);
  assert.equal(C.mix(a, b, 1), b);
  assert.equal(C.mix(null, b, 0.5), b);
  assert.equal(C.mix(make(1, 4), b, 0.5), b);
  near(C.mix(a, b, 0).marks[2].y, a.marks[2].y, 1e-9);
  near(C.mix(a, b, 0.5).marks[2].y, (a.marks[2].y + b.marks[2].y) / 2, 1e-9);
});

test("long names wrap or end in an ellipsis instead of running into each other", () => {
  assert.deepEqual(C.wrap("Plant height", 200, 13, 2), ["Plant height"]);
  assert.equal(C.wrap("Average plant height after three weeks", 120, 13, 2).length, 2);
  assert.match(C.wrap("Average plant height after three weeks", 120, 13, 2)[1], /…$/);
  assert.match(C.wrap("Supercalifragilistic", 60, 13, 1)[0], /…$/);
});

test("every word on the page has its Mexican Spanish, with the terms of the Statistics lessons", () => {
  const es = D.es, html = read("trials-error-bars/index.html"), lab = read("trials-error-bars/lab.js");
  const wanted = new Set();
  for (const m of lab.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) wanted.add(JSON.parse('"' + m[1] + '"'));
  for (const m of lab.matchAll(/"((?:When \{x\}|\{y\} stays)[^"]*)"/g)) wanted.add(m[1]);
  Object.values(D.hints).forEach(h => wanted.add(h));
  Object.values(D.examples).forEach(e => ["xname", "yname"].forEach(k => wanted.add(e[k])));
  D.examples.plants.rows.forEach(r => wanted.add(r[0]));
  const body = html.slice(html.indexOf("<main"), html.indexOf("<!-- zsa-about -->")).replace(/<noscript>[\s\S]*?<\/noscript>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "");
  for (const m of body.matchAll(/>([^<]+)</g)) wanted.add(m[1].trim());
  for (const m of body.matchAll(/aria-label="([^"]+)"/g)) wanted.add(m[1]);
  // Symbols read the same in both languages.
  const symbol = /^(|[.]|\+\/\u2212|[nsxy]|R\u00b2|x \u2212 x\u0304|\(x \u2212 x\u0304\)\u00b2|(ln |1\/|\u221a)?[xy]\u00b2?)$/;
  const missing = [...wanted].filter(w => !symbol.test(w) && !Object.hasOwn(es, w));
  assert.deepEqual(missing, []);
  for (const [en, sp] of Object.entries(es)) {
    assert.ok(sp && !/[\u2013\u2014]/.test(en + sp), en);
    assert.deepEqual((sp.match(/\{\w+\}/g) || []).sort(), (en.match(/\{\w+\}/g) || []).sort(), "placeholders: " + en);
    assert.doesNotMatch(sp, /\b(vosotros|ordenador|solap)/i, en);
  }
  assert.equal(es["Trials and Error Bars"], "Ensayos y barras de error");
  assert.equal(es["Standard deviation"], "Desviación estándar");
  assert.equal(es["Standard error"], "Error estándar");
  assert.equal(es["\u00b12 SE"], "\u00b12 EE");
  assert.match(es["The bars overlap"], /traslapan/);
});

test("trials and error bars: no dashes in its files, balanced styles, and the page is wired like the other lab tools", () => {
  for (const f of ["index.html", "lab.js", "chart.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md"]) assert.doesNotMatch(read("trials-error-bars/" + f), /[\u2013\u2014]/, f);
  let depth = 0;
  for (const c of read("trials-error-bars/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("trials-error-bars/index.html"), version = html.match(/<meta name="zsa-version" content="([^"]+)">/)[1];
  // data and model come before the drawing, and the page comes last: each asks the ones before it.
  const order = ["../shared/zsa-i18n.js", "data.js", "model.js", "chart.js", "lab.js", "../shared/zsa-header.js"].map(a => html.indexOf('src="' + a + "?v=" + version + '"'));
  order.forEach((at, i) => assert.ok(at > 0 && (!i || at > order[i - 1]), "script " + i));
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /zsa-codes|zsa-labcheck/, "a tool for a student's own data makes no completion code");
  // Every id the page script asks for exists.
  const ids = new Set([...html.matchAll(/id="zsa-teb-([^"]+)"/g)].map(m => m[1]));
  for (const m of read("trials-error-bars/lab.js").matchAll(/\$\("([a-z0-9-]+)"\)/g)) assert.ok(ids.has(m[1]), "#zsa-teb-" + m[1]);
  assert.match(read("index.html"), /<a href="trials-error-bars\/">Trials and Error Bars<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "trials-error-bars"));
});

test("Lab tools on the landing page lists this tool and the Video Analysis Lab, which keeps its Physics card", () => {
  const html = read("index.html"), section = id => html.slice(html.indexOf('id="' + id + '"')).split("</section>")[0];
  const tools = section("lab-tools");
  assert.match(tools, /href="trials-error-bars\/"/);
  assert.match(tools, /href="video-analysis-lab\/"/);
  assert.match(section("physics"), /href="video-analysis-lab\/"/);
});
