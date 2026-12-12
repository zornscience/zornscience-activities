(function () {
  "use strict";
  // Initial Rates Lab: the science, with no DOM. Each set of reactions comes from a seed (mulberry32), so a teacher can
  // open the same hidden rate laws with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through
  // the "zsa-ir:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // The reaction A + B → products runs at one constant temperature, so k is the same in every trial. Each trial starts
  // from chosen concentrations of A and B, and the lab returns the initial rate from a hidden rate law,
  // rate = k[A]^m[B]^n, with orders of 0, 1 or 2. Rates are exact (no measurement error), so every ratio is a whole
  // number or one half, and the rate changes by (factor)^order, as in the lesson 5.2 Introduction to Rate Law.
  //
  // Numbers are kept as whole numbers so nothing is lost to floating point: concentrations in mM (written in M with 3
  // decimal places) and rates in units of 10^−4 M/s (written to 2 significant figures). Exponents in the text use a
  // caret token (10^−3, [A]^2, M^−1 s^−1) that the page turns into real superscripts.
  //
  // Case 1: trials 1 and 2 double [A] and [B] together and the rate doubles, so rate = k[A] and rate = k[B] both fit.
  // The hidden law is one of the two. The student plans trial 3 from five plans, predicts its rate under each law and
  // runs it. Case 2: a new reaction whose law has a zero or a second order. The student runs trials that change one
  // concentration at a time, finds both orders, then k with its units from trial 1.

  // ---- Seeds ----
  function normalizeSeed(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" && value.trim() === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return (Math.trunc(n) % 4294967296 + 4294967296) % 4294967296;
  }
  function random(seed) {
    let state = seed >>> 0;
    return function () {
      state = (state + 0x6D2B79F5) >>> 0;
      let n = Math.imul(state ^ state >>> 15, state | 1);
      n ^= n + Math.imul(n ^ n >>> 7, n | 61);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }
  function int(rand, low, high) { return low + Math.floor(rand() * (high - low + 1)); }

  // ---- Writing numbers ----
  const MINUS = "−";
  // A whole number N (1 or 2 significant digits) times 10^E, written to 2 significant figures: 75, −4 gives
  // "7.5 × 10^−3".
  function sci(N, E) {
    if (!Number.isInteger(N) || N < 1 || N > 99) throw new Error("Bad mantissa: " + N);
    const digits = N >= 10 ? 2 : 1;
    const mantissa = (N / Math.pow(10, digits - 1)).toFixed(1);
    const exp = E + digits - 1;
    return mantissa + " × 10^" + (exp < 0 ? MINUS + (-exp) : String(exp));
  }
  // A rate in units of 10^−4 M/s, as a number (no unit).
  const rateText = r => sci(r, -4);
  // A concentration in mM, written in M with 3 decimal places (0.100).
  const conc = mM => (mM / 1000).toFixed(3);
  // The units of k for an overall order (lesson 5.2's table).
  const UNITS = {0: "M/s", 1: "s^" + MINUS + "1", 2: "M^" + MINUS + "1 s^" + MINUS + "1", 3: "M^" + MINUS + "2 s^" + MINUS + "1"};
  // The concentration part of a rate law: [A]^2[B]; a first order has no exponent and a zero order drops out.
  function lawTerm(m, n) {
    const one = (x, o) => o === 0 ? "" : o === 1 ? "[" + x + "]" : "[" + x + "]^" + o;
    return one("A", m) + one("B", n);
  }

  // ---- Case 1: two laws fit the first two trials ----
  const CASE1 = Object.freeze({
    trials: Object.freeze([Object.freeze({a: 100, b: 100, rate: 20}), Object.freeze({a: 200, b: 200, rate: 40})]),
    // The plans for trial 3, each from trial 1's concentrations.
    plans: Object.freeze({
      a2: Object.freeze({a: 200, b: 100}),
      b2: Object.freeze({a: 100, b: 200}),
      ab2: Object.freeze({a: 200, b: 200}),
      a3: Object.freeze({a: 300, b: 100}),
      bh: Object.freeze({a: 100, b: 50})
    }),
    // The prediction choices, in units of 10^−4 M/s.
    predictions: Object.freeze([10, 20, 40, 60])
  });
  const PLANS1 = Object.freeze(["a2", "b2", "ab2", "a3", "bh"]);
  // The rate (10^−4 M/s) under law "A" (rate = k[A]) or "B" (rate = k[B]); k = 2.0 × 10^−2 s^−1 for both.
  function rate1(law, a, b) { return law === "A" ? 20 * a / 100 : 20 * b / 100; }
  function predict1(law, planId) { const p = CASE1.plans[planId]; return rate1(law, p.a, p.b); }
  const distinguishes = planId => predict1("A", planId) !== predict1("B", planId);
  // How a concentration changes from trial 1: "double", "triple", "same" or "half".
  function change(from, to) { return to === from ? "same" : to === 2 * from ? "double" : to === 3 * from ? "triple" : to * 2 === from ? "half" : "other"; }
  // The reactant a plan holds at trial 1's value ("A" or "B"), or null when it changes both.
  function held(base, row) { return row.a === base.a && row.b !== base.b ? "A" : row.b === base.b && row.a !== base.a ? "B" : null; }

  // ---- Case 2: a new reaction with a zero or a second order ----
  const BASE2 = Object.freeze({a: 200, b: 100, rate: 3});
  const PLANS2 = Object.freeze(["a2", "a3", "b2", "b3", "ab2"]);
  const PLAN2 = Object.freeze({
    a2: Object.freeze({a: 400, b: 100}),
    a3: Object.freeze({a: 600, b: 100}),
    b2: Object.freeze({a: 200, b: 200}),
    b3: Object.freeze({a: 200, b: 300}),
    ab2: Object.freeze({a: 400, b: 200})
  });
  const LAWS2 = Object.freeze([[2, 0], [0, 2], [2, 1], [1, 2], [1, 0], [0, 1]].map(Object.freeze));
  // The rate (10^−4 M/s): trial 1's rate times (factor)^order for each reactant.
  function rate2(law, a, b) { return BASE2.rate * Math.pow(a / BASE2.a, law[0]) * Math.pow(b / BASE2.b, law[1]); }
  // k from trial 1 as N × 10^E. k = 3 × 10^−4 ÷ ((0.200)^m (0.100)^n) = 3·5^m × 10^(n − 4).
  const kOf = (m, n) => ({N: 3 * Math.pow(5, m), E: n - 4});
  // The k choices: the right one, the right number with the units of another overall order, a slip with the orders
  // (forgot to square, or divided by a zero-order reactant), and k multiplied instead of divided.
  const WRONG_UNITS = {1: 2, 2: 3, 3: 2};
  function kChoices(law) {
    const [m, n] = law, o = m + n, right = kOf(m, n);
    const slipLaw = m === 2 || n === 2 ? [Math.min(m, 1), Math.min(n, 1)] : [1, 1];
    const slip = kOf(slipLaw[0], slipLaw[1]);
    const times = {N: 3 * Math.pow(2, m), E: -4 - m - n};
    return [["right", sci(right.N, right.E) + " " + UNITS[o]], ["units", sci(right.N, right.E) + " " + UNITS[WRONG_UNITS[o]]],
      ["slip", sci(slip.N, slip.E) + " " + UNITS[o]], ["multiply", sci(times.N, times.E) + " " + UNITS[o]]];
  }
  // k = rate ÷ (concentration term), with trial 1's numbers: 3.0 × 10^−4 M/s ÷ ((0.200 M)^2(0.100 M)).
  function kSetup(law) {
    const one = (mM, o) => o === 0 ? "" : o === 1 ? "(" + conc(mM) + " M)" : "(" + conc(mM) + " M)^" + o;
    const term = one(BASE2.a, law[0]) + one(BASE2.b, law[1]);
    return rateText(BASE2.rate) + " M/s ÷ " + (law[0] && law[1] ? "(" + term + ")" : term);
  }

  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const law1 = rand() < 0.5 ? "A" : "B";
    const law2 = LAWS2[int(rand, 0, LAWS2.length - 1)];
    return {seed, law1, law2};
  }

  const api = Object.freeze({MINUS, UNITS, CASE1, PLANS1, BASE2, PLANS2, PLAN2, LAWS2, normalizeSeed, random, sci, rateText, conc,
    lawTerm, rate1, predict1, distinguishes, change, held, rate2, kOf, kChoices, kSetup, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="initial-rates-lab"]');
  if (root) root.addEventListener("zsa-ir:request-model", event => event.detail.receive(api));
}());
