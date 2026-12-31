"use strict";
// Uncertainty Calculator: the math against answers worked out here another way (calculus by hand, corner cases of the
// ranges, and simulated labs), awkward input, the formula reader's safety, the labs and tools, and the words.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../../uncertainty-calculator/model.js");
const P = require("../../uncertainty-calculator/presets.js");
const COPY = require("../../uncertainty-calculator/copy.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// vars: {A: [value, u, unit]}
function solve(formula, vars, rule) {
  const parsed = M.parse(formula, Object.keys(vars));
  assert.ok(parsed.ok, formula + ": " + parsed.reason);
  return M.solve({tree: parsed.tree, rule: rule || "add", vars: Object.keys(vars).map(id => ({id, value: vars[id][0], u: vars[id][1], unit: M.UNITS[vars[id][2] || ""]}))});
}
const near = (a, b, rel, what) => assert.ok(Math.abs(a - b) <= Math.abs(b) * rel + 1e-300, (what || "") + " got " + a + ", expected " + b);
const text = r => { const x = M.report(r.value, r.total); return x.value + " ± " + x.u + (x.power === null ? "" : " e" + x.power) + (M.unitText(r.unit) ? " " + M.unitText(r.unit) : ""); };

// ---- Worked examples (each number below was worked out by hand with the percent rules) --------------------------------
test("uncertainty: worked lab examples give the answer, the ± and the unit", () => {
  // 43.5/16 = 2.71875; 0.1/43.5 = 0.22989%, 0.5/16 = 3.125%; together 3.35489% of 2.71875 = 0.09121
  let r = solve("m/V", {m: [43.5, 0.1, "g"], V: [16, 0.5, "mL"]});
  near(r.value, 2.71875, 1e-12); near(r.total, 0.09121, 2e-3); assert.equal(text(r), "2.72 ± 0.09 g/mL");
  // square rule: 2.71875 * sqrt(0.0022989^2 + 0.03125^2) = 0.085190
  r = solve("m/V", {m: [43.5, 0.1, "g"], V: [16, 0.5, "mL"]}, "square");
  near(r.total, 0.08519, 2e-3);
  // 1.12/1.27 = 88.189%; 0.01/1.27*2 + 1.12*0.01/1.27^2 = 2.2692%
  r = solve("(A-B)/C*100", {A: [2.47, 0.01, "g"], B: [1.35, 0.01, "g"], C: [1.27, 0.01, "g"]});
  near(r.value, 88.18898, 1e-6); near(r.total, 2.2692, 1e-3); assert.equal(text(r), "88 ± 2");
  // 2.000/1.60 = 1.25; 0.05% + 3.125% = 3.175% of 1.25 = 0.0396875
  r = solve("d/t", {d: [2, 0.001, "m"], t: [1.6, 0.05, "s"]});
  near(r.total, 0.0396875, 2e-3); assert.equal(text(r), "1.25 ± 0.04 m/s");
  // g = 4 pi^2 L/T^2: 0.125% + 2(0.278552%) = 0.682103% of 9.80212 = 0.066861
  r = solve("4*π^2*L/(t/10)^2", {L: [0.8, 0.001, "m"], t: [17.95, 0.05, "s"]});
  near(r.value, 9.80212, 1e-5); near(r.total, 0.066861, 1e-3); assert.equal(text(r), "9.80 ± 0.07 m/s²");
  // q = 50.0(4.18)(6.5) = 1358.5; 4.18(6.5)(0.1) + 2(50)(4.18)(0.5) = 2.717 + 209 = 211.717
  r = solve("m*C*(A-B)", {m: [50, 0.1, "g"], C: [4.18, 0, "J/(g·°C)"], A: [28, 0.5, "°C"], B: [21.5, 0.5, "°C"]});
  near(r.value, 1358.5, 1e-12); near(r.total, 211.717, 1e-9); assert.equal(text(r), "1400 ± 200 J");
});

test("uncertainty: adding the ±s matches the OpenStax percent rule for × and ÷, and plain adding for + and −", () => {
  // OpenStax College Physics 2e, 1.3: a 4.00 m by 3.00 m floor, 2% and 1%, has an area of 12.0 m² with 3%.
  let r = solve("A*B", {A: [4, 0.08, "m"], B: [3, 0.03, "m"]});
  near(r.percent, 3, 1e-9); assert.equal(text(r), "12.0 ± 0.4 m²");
  r = solve("A+B-C", {A: [10, 0.1, "cm"], B: [5, 0.2, "cm"], C: [3, 0.3, "cm"]});
  near(r.value, 12, 1e-12); near(r.total, 0.6, 1e-9);
  near(solve("A+B-C", {A: [10, 0.1, "cm"], B: [5, 0.2, "cm"], C: [3, 0.3, "cm"]}, "square").total, Math.sqrt(0.14), 1e-9);
});

// ---- Second method 1: calculus --------------------------------------------------------------------------------------
// Each formula again as JavaScript with its partial derivatives worked out by hand; nothing here uses the reader.
const CASES = [
  ["A*B/C", {A: [12.5, 0.02], B: [3.1, 0.01], C: [7.7, 0.03]}, v => v.A * v.B / v.C, {A: v => v.B / v.C, B: v => v.A / v.C, C: v => -v.A * v.B / v.C ** 2}],
  ["A^3", {A: [2.5, 0.01]}, v => v.A ** 3, {A: v => 3 * v.A ** 2}],
  ["sqrt(A/B)", {A: [9.2, 0.05], B: [2.1, 0.01]}, v => Math.sqrt(v.A / v.B), {A: v => 0.5 / Math.sqrt(v.A * v.B), B: v => -0.5 * Math.sqrt(v.A) / v.B ** 1.5}],
  ["A/(A+B)", {A: [3, 0.02], B: [7, 0.03]}, v => v.A / (v.A + v.B), {A: v => v.B / (v.A + v.B) ** 2, B: v => -v.A / (v.A + v.B) ** 2}],
  ["ln(A)-ln(B)", {A: [80, 0.4], B: [20, 0.1]}, v => Math.log(v.A / v.B), {A: v => 1 / v.A, B: v => -1 / v.B}],
  ["-log(A)", {A: [0.0032, 0.00002]}, v => -Math.log10(v.A), {A: v => -1 / (v.A * Math.LN10)}],
  ["A*sin(B)", {A: [9.8, 0.05], B: [30, 0.5]}, v => v.A * Math.sin(v.B * Math.PI / 180), {A: v => Math.sin(v.B * Math.PI / 180), B: v => v.A * Math.cos(v.B * Math.PI / 180) * Math.PI / 180}],
  ["2*π*sqrt(A/B)", {A: [0.8, 0.001], B: [9.8, 0.01]}, v => 2 * Math.PI * Math.sqrt(v.A / v.B), {A: v => Math.PI / Math.sqrt(v.A * v.B), B: v => -Math.PI * Math.sqrt(v.A) / v.B ** 1.5}],
  ["0.5*A*B^2", {A: [1.2, 0.01], B: [3.4, 0.02]}, v => 0.5 * v.A * v.B ** 2, {A: v => 0.5 * v.B ** 2, B: v => v.A * v.B}],
  ["A^-2", {A: [5, 0.03]}, v => v.A ** -2, {A: v => -2 * v.A ** -3}]
];
test("uncertainty: small ±s give the same change as the derivative, one measurement at a time and combined", () => {
  for (const [formula, vars, f, slopes] of CASES) {
    const at = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v[0]]));
    const sizes = Object.fromEntries(Object.keys(vars).map(k => [k, Math.abs(slopes[k](at)) * vars[k][1]]));
    for (const rule of ["add", "square"]) {
      const r = solve(formula, vars, rule), all = Object.values(sizes);
      near(r.value, f(at), 1e-12, formula);
      r.terms.forEach(t => near(t.size, sizes[t.id], 1e-3, formula + " " + t.id));
      near(r.total, rule === "add" ? all.reduce((a, b) => a + b) : Math.sqrt(all.reduce((a, b) => a + b * b, 0)), 1e-3, formula + " " + rule);
      near(r.terms.reduce((s, t) => s + t.share, 0), 100, 1e-9);
    }
  }
});

// ---- Second method 2: corners and simulated labs ------------------------------------------------------------------------
function corners(f, vars) {
  const ids = Object.keys(vars), out = [];
  for (let i = 0; i < 2 ** ids.length; i++) out.push(f(Object.fromEntries(ids.map((k, j) => [k, vars[k][0] + (i >> j & 1 ? 1 : -1) * vars[k][1]]))));
  return (Math.max(...out) - Math.min(...out)) / 2;
}
// A generator of its own (not the model's), and the bell curve from it.
function lehmer(seed) { let s = seed; return () => (s = s * 48271 % 2147483647) / 2147483647; }
function bell(rng) { return Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng()); }
test("uncertainty: the adding rule is the worst case of every corner, and the square rule is the spread of 200,000 simulated labs", () => {
  for (const [formula, vars, f] of CASES) {
    near(solve(formula, vars, "add").total, corners(f, vars), 2e-3, formula + " worst case");
    const rng = lehmer(20261231), n = 200000;
    let sum = 0, squares = 0;
    const best = f(Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v[0]])));
    for (let i = 0; i < n; i++) {
      const y = f(Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v[0] + bell(rng) * v[1]]))) - best;
      sum += y; squares += y * y;
    }
    near(solve(formula, vars, "square").total, Math.sqrt(squares / n - (sum / n) ** 2), 0.012, formula + " simulation");
  }
});
test("uncertainty: the page's 300 labs stay inside the ± of the adding rule and repeat exactly from their seed", () => {
  for (const lab of P.LABS) {
    const r = lab1(lab), ys = M.repeat(r, 300, M.random(7));
    assert.equal(ys.length, 300);
    const inside = ys.filter(y => Math.abs(y - r.value) <= r.total).length;
    assert.ok(inside >= 294, lab.id + ": " + inside + " of 300 inside");
    assert.deepEqual(M.repeat(r, 300, M.random(7)), ys);
  }
});

// ---- Awkward input ------------------------------------------------------------------------------------------------------
test("uncertainty: zero, missing and only-one ±, a measured zero, and a flat spot", () => {
  let r = solve("A*B", {A: [4, 0, "m"], B: [3, 0, "m"]});
  assert.equal(r.total, 0); assert.equal(r.terms.length, 0); near(r.value, 12, 1e-12);
  r = solve("A*B", {A: [4, 0, "m"], B: [3, 0.1, "m"]});
  assert.equal(r.terms.length, 1); near(r.total, 0.4, 1e-9);
  r = solve("A-B", {A: [5, 0.1, "g"], B: [5, 0.1, "g"]});
  assert.equal(r.value, 0); near(r.total, 0.2, 1e-9); assert.equal(r.percent, null); assert.equal(text(r), "0.0 ± 0.2 g");
  // Zero squared: both ends give 0.01, so half the distance between them would wrongly say ±0.
  r = solve("A^2", {A: [0, 0.1, "cm"]});
  near(r.total, 0.01, 1e-9); assert.ok(r.terms[0].turn);
  r = solve("sin(A)", {A: [90, 2, "°"]});
  near(r.total, 1 - Math.cos(2 * Math.PI / 180), 1e-9);
});
test("uncertainty: a bottom that could be zero, dividing by zero and formulas with no answer are refused, not guessed", () => {
  let r = solve("A/B", {A: [1, 0.1], B: [0.5, 0.5]});
  assert.ok(r.ok && !r.safe && r.pinch); assert.ok(Number.isNaN(r.total));
  r = solve("A/(B-C)", {A: [1, 0.1], B: [5.0, 0.1], C: [4.9, 0.1]});
  assert.ok(!r.safe); near(r.pinch.value, 0.1, 1e-9); near(r.pinch.reach, 0.2, 1e-9);
  assert.equal(solve("A/B", {A: [1, 0.1], B: [0, 0.1]}).reason, "zero");
  assert.equal(solve("sqrt(A)", {A: [-4, 0.1]}).reason, "domain");
  assert.equal(solve("ln(A)", {A: [0, 0.1]}).ok, false);
  assert.equal(solve("sqrt(A)", {A: [0.05, 0.1]}).safe, false);
  assert.equal(M.solve({tree: M.parse("2+3", ["A"]).tree, vars: [], rule: "add"}).reason, "none");
});
test("uncertainty: a measurement used twice changes in both places together", () => {
  let r = solve("A-A", {A: [5, 0.5, "g"]});
  near(r.total + 1, 1, 1e-9);
  r = solve("A/A", {A: [5, 0.5, "g"]});
  near(r.total + 1, 1, 1e-9);
  r = solve("A*A", {A: [5, 0.05, "cm"]});
  near(r.total, solve("A^2", {A: [5, 0.05, "cm"]}).total, 1e-12); near(r.total, 0.5, 1e-9); assert.equal(r.terms[0].uses, 2);
});
test("uncertainty: very large and very small numbers keep their digits", () => {
  let r = solve("A*B", {A: [6.02e23, 0.01e23], B: [2.5e-3, 0.1e-3]});
  near(r.value, 1.505e21, 1e-12); near(r.total, 1.505e21 * (0.01 / 6.02 + 0.04), 1e-3); assert.equal(text(r), "1.51 ± 0.06 e21");
  r = solve("A/B", {A: [1.6e-19, 0.1e-19], B: [9.11e-31, 0.01e-31]});
  near(r.percent, 6.25 + 0.10977, 1e-3);
  assert.equal(text(solve("A", {A: [0.00005, 0.000002, "mol"]})), "5.0 ± 0.2 e-5 mol");
});
test("uncertainty: units combine, matching kinds are converted, and mixed kinds are refused by name", () => {
  let r = solve("A+B", {A: [500, 1, "g"], B: [1.2, 0.001, "kg"]});
  near(r.value, 1700, 1e-12); near(r.total, 2, 1e-9); assert.equal(M.unitText(r.unit), "g"); assert.deepEqual(r.changes, [["kg", "g"]]);
  r = solve("A+B", {A: [5, 0.1, "g"], B: [2, 0.1, "mL"]});
  assert.equal(r.reason, "units"); assert.deepEqual(r.values, {a: "g", b: "mL"});
  r = solve("A/B", {A: [5, 0.1, "g"], B: [2, 0.1, "cm³"]});
  assert.equal(M.unitText(r.unit), "g/cm³");
  r = solve("A/(B*C)", {A: [5.844, 0.001, "g"], B: [58.44, 0, "g/mol"], C: [100, 0.1, "mL"]});
  near(r.value, 1, 1e-9); assert.equal(M.unitText(r.unit), "mol/L");
  assert.equal(M.unitText(solve("sqrt(A/B)", {A: [2, 0.1, "m"], B: [9.8, 0.1, "m/s²"]}).unit), "s");
  assert.equal(M.unitText(solve("A/B", {A: [9, 0.1, "V"], B: [2, 0.1, "A"]}).unit), "Ω");
  assert.equal(solve("A^B", {A: [2, 0.1, "m"], B: [2, 0.1, "s"]}).reason, "power");
  // 28.0 °C is 301.15 K. Taking 21.5 °C from 301.15 K would give 279.65 instead of 6.5, so mixed scales are refused.
  const water = (a, au, b, bu) => solve("m*C*(A-B)", {m: [50, 0.1, "g"], C: [4.18, 0, "J/(g·°C)"], A: [a, 0.5, au], B: [b, 0.5, bu]});
  assert.equal(water(301.15, "K", 21.5, "°C").reason, "scales"); assert.equal(water(28, "°C", 294.65, "K").reason, "scales");
  r = water(301.15, "K", 294.65, "K"); near(r.value, 1358.5, 1e-9); near(r.total, 211.717, 1e-9);
  assert.equal(solve("A/B", {A: [25, 0.5, "°C"], B: [300, 0.5, "K"]}).reason, "scales");
  // 25 °C + 273.15 is already in kelvins, so it can meet a reading in kelvins: 300.15 - 298.15 = 2 has a fair answer.
  near(solve("A+273.15-B", {A: [27, 0.1, "°C"], B: [298.15, 0.1, "K"]}).value, 2, 1e-9);
});

// ---- Rounding -------------------------------------------------------------------------------------------------------------
test("uncertainty: the ± keeps one digit, or two when it starts with 1, and the answer ends at the same place", () => {
  const cases = [[2.71875, 0.0912, "2.72", "0.09"], [60, 1.7, "60.0", "1.7"], [1358.5, 211.7, "1400", "200"], [9.8021, 0.0669, "9.80", "0.07"], [12.348, 0.0951, "12.35", "0.10"],
    [12.3, 0.96, "12.3", "1.0"], [2.675, 0.02, "2.68", "0.02"], [0.999317, 0.00671, "0.999", "0.007"], [-3.14159, 0.05, "-3.14", "0.05"], [250, 30, "250", "30"], [4.996, 0.03, "5.00", "0.03"]];
  for (const [value, u, v, uu] of cases) {
    const r = M.report(value, u);
    assert.deepEqual([r.value, r.u], [v, uu], value + " ± " + u);
  }
  const big = M.report(1.505e21, 6.27e19);
  assert.deepEqual([big.value, big.u, big.power], ["1.51", "0.06", 21]);
});

// ---- Typed numbers and formulas ----------------------------------------------------------------------------------------------
test("uncertainty: typed numbers are read the ways students write them, and anything else is refused with a reason", () => {
  for (const [typed, value] of [["12.5", 12.5], [" .5 ", 0.5], ["5.", 5], ["-3", -3], ["−3", -3], ["1.2e-3", 0.0012], ["1.2E3", 1200], ["1.2×10^-3", 0.0012], ["1.2 x 10^3", 1200], ["1.2*10^3", 1200], ["6.02×10²³", 6.02e23], ["+4", 4]]) assert.equal(M.readNumber(typed).value, value, typed);
  for (const [typed, reason] of [["", "empty"], ["  ", "empty"], [undefined, "empty"], ["1,5", "comma"], ["1,000", "comma"], ["abc", "number"], ["1.2.3", "number"], ["5 g", "number"], ["1e999", "size"], ["Infinity", "number"], ["NaN", "number"], ["0x10", "number"]]) assert.equal(M.readNumber(typed).reason, reason, String(typed));
});
test("uncertainty: formulas are read with the usual order of operations", () => {
  const value = (f, x) => M.walk(M.parse(f, ["A", "B", "C", "m1", "m2"]).tree, Object.assign({A: 2, B: 3, C: 4, m1: 5, m2: 7}, x));
  for (const [f, y] of [["A+B*C", 14], ["(A+B)*C", 20], ["A-B-C", -5], ["C/A/A", 1], ["-A^2", -4], ["A^B^A", 512], ["2A", 4], ["2(A+B)", 10], ["AB", 6], ["A B", 6], ["m2-m1", 2], ["A²", 4], ["A³·B", 24], ["A×B÷C", 1.5], ["√(C)", 2], ["sqrt(C)", 2], ["raíz(C)", 2], ["sin(30)", 0.5], ["sen(30)", 0.5], ["log(100)", 2], ["π*A", 2 * Math.PI], ["1.5e2*A", 300]]) near(value(f), y, 1e-12, f);
});
test("uncertainty: a formula is never run as code, and bad ones say what is wrong", () => {
  for (const f of ["alert(1)", "constructor", "__proto__", "A.constructor", "A;B", "A=B", "this", "window", "A?B:C", "`A`", "A[0]", "eval(A)", "toString()", "function(){}", "A&&B", "A//B", "<b>A</b>", "\\u0041"]) assert.equal(M.parse(f, ["A", "B", "C"]).ok, false, f);
  assert.equal(M.parse("", ["A"]).reason, "empty");
  assert.equal(M.parse("(A+B", ["A", "B"]).reason, "parens");
  assert.equal(M.parse("A+", ["A"]).reason, "missing");
  assert.equal(M.parse("A+Z", ["A"]).reason, "letter");
  assert.equal(M.parse("A".repeat(400), ["A"]).reason, "long");
  assert.equal(M.parse("(".repeat(60) + "A" + ")".repeat(60), ["A"]).ok, false);
  for (const file of ["model.js", "uncertainty.js", "presets.js", "scene.js", "copy.js"]) assert.doesNotMatch(read("uncertainty-calculator/" + file), /\beval\s*\(|new Function|innerHTML|localStorage|sessionStorage|document\.cookie|fetch\(/, file);
});
test("uncertainty: the percent shortcut is offered only where it is true", () => {
  const shortcut = f => M.shortcut(M.parse(f, ["A", "B", "C"]).tree);
  assert.deepEqual(shortcut("A*B/C"), {kind: "percent", powers: {A: 1, B: 1, C: -1}});
  assert.deepEqual(shortcut("4*A/B^2"), {kind: "percent", powers: {A: 1, B: -2}});
  assert.deepEqual(shortcut("sqrt(A)"), {kind: "percent", powers: {A: 0.5}});
  assert.deepEqual(shortcut("A+B-2"), {kind: "plain"});
  for (const f of ["A/(A+B)", "(A-B)/C", "A*A", "ln(A)", "A^B"]) assert.equal(shortcut(f), null, f);
});

// ---- The labs and tools -----------------------------------------------------------------------------------------------------------
function lab1(lab, change) {
  const tree = M.parse(lab.formula, lab.vars.map(v => v.id)).tree;
  return M.solve({tree, rule: "add", vars: lab.vars.map(v => {
    const to = M.UNITS[v.calc || v.unit], c = M.changeUnit(v.value, Number(v.value), M.UNITS[v.unit], to);
    return {id: v.id, value: c.value, u: (change && change[v.id] !== undefined ? change[v.id] : Number(v.u || 0)) * c.k, unit: to};
  })});
}
test("uncertainty: every ready-made lab works, agrees with its accepted value before and after the challenge, and its challenge takes the tools it says", () => {
  assert.equal(P.LABS.length, 6);
  for (const lab of P.LABS) {
    const r = lab1(lab);
    assert.ok(r.ok && r.safe && r.total > 0, lab.id);
    assert.ok(r.percent > lab.goal, lab.id + " starts above its goal");
    // The best tool that can take the reading, for the measurements that matter most.
    const best = Object.fromEntries(lab.vars.filter(v => !v.exact).map(v => [v.id, Math.min(...P.TOOLS[v.kind].map(tool => {
      const here = M.changeUnit("1", Number(v.value), M.UNITS[v.unit], tool.unit === "%" ? M.UNITS[v.unit] : M.UNITS[tool.unit]).value;
      if (tool.max && here > tool.max || tool.only && Math.abs(here - tool.only) > tool.only * 0.005) return Infinity;
      return tool.unit === "%" ? Number(v.value) * tool.u / 100 : M.changeUnit("1", Number(tool.u), M.UNITS[tool.unit], M.UNITS[v.unit]).value;
    }))]));
    const order = r.terms.slice().sort((a, b) => b.size - a.size).map(t => t.id), n = lab.tools || 1;
    const swapped = k => lab1(lab, Object.fromEntries(order.slice(0, k).map(id => [id, best[id]])));
    assert.ok(swapped(n).percent < lab.goal, lab.id + ": " + swapped(n).percent + "% after " + n + " swaps");
    if (n > 1) assert.ok(swapped(1).percent >= lab.goal, lab.id + " needs more than one swap");
    if (lab.accepted) for (const now of [r, swapped(n)]) assert.ok(Math.abs(now.value - Number(lab.accepted)) <= now.total, lab.id + " agrees with " + lab.accepted);
  }
});
test("uncertainty: the tools follow the rules on the page: half of the smallest mark, 1 in the last digit", () => {
  for (const tool of Object.values(P.TOOLS).flat()) {
    if (tool.why === "marks") near(Number(tool.u), parseFloat(tool.mark) / 2, 1e-12, tool.id);
    if (tool.why === "ends") near(Number(tool.u), parseFloat(tool.mark), 1e-12, tool.id);
    if (tool.why === "digital" && tool.show) assert.equal((tool.show.split(".")[1] || "").length, (tool.u.split(".")[1] || "").length, tool.id);
    assert.ok(P.WHY[tool.why], tool.id);
    if (tool.unit !== "%") assert.ok(M.UNITS[tool.unit], tool.id);
  }
});

// ---- Words and files ---------------------------------------------------------------------------------------------------------------
test("uncertainty: every lab, tool and page text has Mexican Spanish with the same blanks, and no dashes", () => {
  const es = COPY.es, need = [];
  for (const lab of P.LABS.concat(P.OWN)) need.push(lab.name, lab.story, ...lab.vars.map(v => v.name), ...[lab.answer.name, lab.answer.says, lab.acceptedNote].filter(Boolean));
  for (const tool of Object.values(P.TOOLS).flat()) need.push(tool.name);
  need.push(...Object.values(P.WHY));
  const page = read("uncertainty-calculator/uncertainty.js").replace(/" \+ PM \+ "/g, "±").replace(/PM \+ "/g, '"±').replace(/" \+ PM\)/g, '±")').replace(/\\u2212/g, "−").replace(/\\u00d7/g, "×").replace(/\\u00f7/g, "÷");
  for (const m of page.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) need.push(m[1]);
  assert.ok(need.length > 150, "found " + need.length + " texts");
  for (const s of need) assert.ok(Object.hasOwn(es, s), "no Spanish for: " + s);
  for (const [en, sp] of Object.entries(es)) {
    assert.deepEqual((sp.match(/\{\w+\}/g) || []).sort(), (en.match(/\{\w+\}/g) || []).sort(), en);
    assert.doesNotMatch(en + sp, /[\u2013\u2014]/, en);
    assert.doesNotMatch(sp, /\b(usted|vosotros|ordenador|pulsa|coged)\b/i, en);
  }
});
test("uncertainty: the page is listed, says it saves nothing, and sends nothing", () => {
  const html = read("uncertainty-calculator/index.html");
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /Nothing is saved or sent/);
  assert.match(read("index.html"), /href="uncertainty-calculator\/"/);
  assert.match(read("sitemap.xml"), /\/uncertainty-calculator\//);
});
