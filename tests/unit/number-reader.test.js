"use strict";
// Typed answers in the Equilibrium K, Reaction Energy and Free Energy labs (shared/zsa-number.js): the usual ways to
// write a right number are right, a wrong number stays wrong however it is written, and a decimal comma is never read as
// some other number.
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const N = require("../../shared/zsa-number.js");
const EK = require("../../equilibrium-k-lab/chem.js"), RE = require("../../reaction-energy-lab/chem.js"), FE = require("../../free-energy-lab/chem.js");
const LABS = ["equilibrium-k-lab", "reaction-energy-lab", "free-energy-lab"];
const READERS = {"Equilibrium K": EK.parseNumber, "Reaction Energy": RE.parse, "Free Energy": FE.parseNumber};

test("all three labs read the usual ways to type one number", () => {
  const same = {
    0.0036: ["0.0036", ".0036", "0.00360", "3.6e-3", "3.60E-3", "3.60 x 10^-3", "3.60 X 10^-3", "3.60x10^-3", "3.60*10^-3", "3.60 * 10**-3", "3.60 × 10^-3",
      "3.60 × 10^−3", "3.60 × 10^(-3)", "3.60 × 10⁻³", "3.60 x 10⁻³", "3.60·10^-3", " 3.60 x 10 ^ -3 "],
    580000: ["580000", "580,000", "5.8e5", "5.8 x 10^5", "5.8 × 10^5", "5.8*10^5", "5.8 × 10⁵", "5.8 x 10^+5"],
    "-1420": ["-1420", "−1420", "–1420", "-1,420", "−1,420", "-1.42e3", "-1.42 x 10^3", "−1.42 × 10³", "−1.42 × 10^3", "-1.42*10^3"],
    1234567.5: ["1,234,567.5"], 100000: ["10^5", "10⁵"], 0.001: ["10^-3"]
  };
  for (const [name, read] of Object.entries(READERS)) for (const [value, list] of Object.entries(same)) for (const typed of list) {
    assert.ok(Math.abs(read(typed) - Number(value)) <= Math.abs(value) * 1e-12, name + " reads " + typed + " as " + read(typed));
  }
});

test("a decimal comma or anything else that is not one plain number is refused, never read as another number", () => {
  for (const [name, read] of Object.entries(READERS)) for (const typed of ["0,0036", "0,036", "0,360", "00,360", "2,25", "2,2", "1,42", "-890,3", "−141,8", "1.420,5", "1,2345", "1234,567",
    "12,34,567", "1,420,5", "3,6 x 10^-3", "3.6 x 10^1,000", "3.6e1,000", "3.6 x 10^-1,000", "3.6 x 10^2.5", "3.6 x 10", "3.6 x 10-3", "3.6 x 10 -3", "3.6 10^3", "210^3",
    "x10^3", "3e2 x 10^3", "2 x 3", "1,420 kJ", "abc", "", " ", ",", "10^", "0x10", "Infinity"]) {
    assert.ok(Number.isNaN(read(typed)), name + " must refuse " + JSON.stringify(typed) + ", read " + read(typed));
  }
});

test("each refused entry gets the message that fits", () => {
  const why = {comma: ["0,0036", "2,25", "-890,3", "1.420,5", "3,6 x 10^-3"], power: ["3.6 x 10", "3.6 x 10-3", "3.6×10 -3"], number: ["abc", "-1420 kJ", "2 x 3"], empty: ["", "  "]};
  for (const [reason, list] of Object.entries(why)) for (const typed of list) {
    assert.equal(N.issue(typed), reason, typed);
    for (const M of [EK, RE, FE]) assert.equal(M.numberProblem(typed), N.MESSAGES[reason], typed);
  }
  for (const typed of ["3.60 x 10^-3", "−1,420", "580,000"]) for (const M of [EK, RE, FE]) assert.equal(M.numberProblem(typed), "", typed);
  assert.equal(FE.sumProblem("353,5"), N.MESSAGES.comma);
  assert.equal(FE.sumProblem("213.7 + 2 × 69.9"), "");
  assert.equal(EK.cellProblem("0,100 - x"), N.MESSAGES.comma);
  for (const typed of ["0.100 - x", "2x", "sin(x)", ""]) assert.equal(EK.cellProblem(typed), "", typed);
});

test("the labs' own answers: right in every notation, and a wrong number is wrong in every notation", () => {
  const forms = s => { // s is a plain number: the same number written six ways
    const [m, e] = Number(s).toExponential(3).split("e"), p = String(Number(e)), whole = /^-?\d{4,}$/.test(s) ? s.replace(/\B(?=(\d{3})+$)/g, ",") : s;
    return [s, whole, s.replace("-", "−"), m + "e" + p, m + " x 10^" + p, m + "*10^" + p, m.replace("-", "−") + " × 10^" + p.replace("-", "−")];
  };
  const burn = RE.stoichiometry("ch4", 0, 25.6), k = FE.toK(-32.9, 298).k;
  const cases = [
    ["K rules", v => EK.matchesNumber(v, 0.0036, 3), ["0.0036"], ["0.036", "-0.0036", "0.0037", "36", "277.8"]],
    ["methane", v => RE.matches(v, burn.q, burn.digits), [String(Math.round(burn.q))], ["1420", "-142", "-1.42", "-14200", "-890"]],
    ["K from ΔG°", v => FE.matchesNumber(v, k, 2), ["580000"], ["58000", "5800000", "-580000", "5.8", "590000"]]
  ];
  assert.equal(Math.round(burn.q), -1420);
  for (const [name, ok, right, wrong] of cases) {
    for (const s of right) for (const typed of forms(s)) assert.equal(ok(typed), true, name + ": " + typed);
    for (const s of wrong) for (const typed of forms(s)) assert.equal(ok(typed), false, name + ": " + typed);
  }
});

test("ICE cells and entropy sums still read expressions", () => {
  assert.deepEqual(EK.parseLinear("0.100 – 2x"), {a: 0.1, b: -2});
  assert.deepEqual(EK.parseLinear("1.0 x 10^-3 + 2x"), {a: 0.001, b: 2});
  assert.deepEqual(EK.parseLinear("2 x"), {a: 0, b: 2});
  assert.equal(EK.parseLinear("x*x"), null);
  assert.equal(FE.parseSum("213.7 + 2 x 69.9"), FE.parseSum("213.7 + 2 × 69.9"));
  assert.ok(Number.isNaN(FE.parseSum("213,7 + 2 × 69,9")));
  assert.equal(EK.sigDigits("1.0 x 10^-2"), 2);
  assert.equal(EK.sigDigits("−0.0250"), 3);
  assert.equal(FE.sigDigits("5.8 × 10⁵"), 2);
});

test("the messages have Mexican Spanish in all three labs, and each page loads the reader before the model", () => {
  const practice = require("../../shared/zsa-practice-model.js").interfaceEs;
  for (const lab of LABS) {
    const es = require("../../" + lab + "/data.js").es || require("../../" + lab + "/data.js").copy.es;
    for (const s of new Set(Object.values(N.MESSAGES))) {
      assert.ok(Object.hasOwn(es, s) && es[s] !== s, lab + ": " + s);
      if (practice && practice[s]) assert.equal(es[s], practice[s], "the practice pages' words: " + s);
      assert.doesNotMatch(es[s], /\busted\b|\d,\d|[\u2013\u2014]/);
    }
    const html = fs.readFileSync(__dirname + "/../../" + lab + "/index.html", "utf8");
    assert.ok(html.indexOf("../shared/zsa-number.js?v=") > 0 && html.indexOf("../shared/zsa-number.js?v=") < html.indexOf('src="chem.js?v='), lab);
  }
});
