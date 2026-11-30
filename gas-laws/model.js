// The Gas Laws Sandbox model: PV = nRT with R = 0.0821 L·atm/(mol·K), at full precision. activity.js runs the lab with
// it and the Lab check (labcheck.js) fills its numbers from it, so there is one copy. Nothing here is random.
(function () {
  "use strict";
  const R = 0.0821, STANDARD = {P: 1, V: R * 273, n: 1, T: 273};
  // Solve PV = nRT for k ("P", "V", "T" or "n") from the other three values in s.
  function solve(s, k) {
    if (k === "P") return s.n * R * s.T / s.V;
    if (k === "V") return s.n * R * s.T / s.P;
    if (k === "T") return s.P * s.V / (s.n * R);
    return s.P * s.V / (R * s.T);
  }
  // The readouts print 3 significant figures.
  const api = Object.freeze({R: R, STANDARD: Object.freeze(STANDARD), solve: solve, fmt: function (v) { return Number(v).toPrecision(3); }});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="gas-laws"]');
  if (root) root.addEventListener("gas-laws-model", function (event) { event.detail.receive(api); });
}());
