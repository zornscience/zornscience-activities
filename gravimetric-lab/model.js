(function () {
  "use strict";
  // Gravimetric Analysis: the lab's numbers in one place, with no DOM. lab.js shows these masses on the balance and
  // labcheck.js builds the Lab check from them, so there is one copy. Runs in Node (module.exports) for the unit tests
  // and in the page through the "zsa-gv:request-model" event on the activity root (no globals).
  //
  // A 2 g sample of an unknown Group 1 carbonate M2CO3 reacts with excess calcium chloride. Recovery is quantitative,
  // so one mole of M2CO3 gives one mole of CaCO3. The first weighing of paper + solid still holds 0.032 g of water;
  // every later weighing is the constant mass.
  var M = {crucible: 18.642, paper: 0.598, sample: 2, caco3: 100.09, residual: 0.032, molar: {Li: 73.89, Na: 105.99, K: 138.21}};
  // g of CaCO3 formed from the 2 g sample of carbonate u ("Li", "Na" or "K").
  M.solid = function (u) { return M.sample / M.molar[u] * M.caco3; };
  // The masses the balance shows, before rounding to 3 decimals: empty crucible, crucible + sample, dry filter paper,
  // the first paper + solid weighing (still wet) and the constant paper + solid mass.
  M.readings = function (u) {
    var s = M.solid(u);
    return {empty: M.crucible, withSample: M.crucible + M.sample, paper: M.paper,
      first: M.paper + s + M.residual, constant: M.paper + s, solid: s};
  };
  Object.freeze(M.molar); Object.freeze(M);
  if (typeof module === "object" && module.exports) module.exports = M;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="gravimetric-lab"]');
  if (root) root.addEventListener("zsa-gv:request-model", function (event) { event.detail.receive(M); });
}());
