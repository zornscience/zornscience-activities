(function () {
  "use strict";
  // Nuclear stability model for the first 20 elements. Stable mass numbers follow the standard table of stable
  // nuclides (IUPAC isotopic compositions; NUBASE2020). Calcium-48 decays far too slowly to notice, but it does
  // decay, so it is listed as radioactive. Everything not in STABLE is radioactive.
  const MAX_Z = 20, MAX_N = 30;
  const ELEMENTS = [null,
    ["H", "hydrogen", "hidrógeno"], ["He", "helium", "helio"], ["Li", "lithium", "litio"], ["Be", "beryllium", "berilio"],
    ["B", "boron", "boro"], ["C", "carbon", "carbono"], ["N", "nitrogen", "nitrógeno"], ["O", "oxygen", "oxígeno"],
    ["F", "fluorine", "flúor"], ["Ne", "neon", "neón"], ["Na", "sodium", "sodio"], ["Mg", "magnesium", "magnesio"],
    ["Al", "aluminum", "aluminio"], ["Si", "silicon", "silicio"], ["P", "phosphorus", "fósforo"], ["S", "sulfur", "azufre"],
    ["Cl", "chlorine", "cloro"], ["Ar", "argon", "argón"], ["K", "potassium", "potasio"], ["Ca", "calcium", "calcio"]];
  const STABLE = {1: [1, 2], 2: [3, 4], 3: [6, 7], 4: [9], 5: [10, 11], 6: [12, 13], 7: [14, 15], 8: [16, 17, 18], 9: [19],
    10: [20, 21, 22], 11: [23], 12: [24, 25, 26], 13: [27], 14: [28, 29, 30], 15: [31], 16: [32, 33, 34, 36], 17: [35, 37],
    18: [36, 38, 40], 19: [39, 41], 20: [40, 42, 43, 44, 46]};
  function element(z) {
    const e = ELEMENTS[z];
    return e ? {z, symbol: e[0], en: e[1], es: e[2]} : null;
  }
  function stableNeutrons(z) { return (STABLE[z] || []).map(a => a - z); }
  // status: "none" (no protons), "stable", or "radioactive" with a reason:
  // "many" (more neutrons than any stable isotope), "few" (fewer than any stable isotope) or "gap" (in between).
  function classify(z, n) {
    if (z < 1) return {status: "none", reason: null};
    const list = stableNeutrons(z);
    if (list.indexOf(n) >= 0) return {status: "stable", reason: null};
    const lo = Math.min.apply(null, list), hi = Math.max.apply(null, list);
    return {status: "radioactive", reason: n > hi ? "many" : n < lo ? "few" : "gap"};
  }
  function ratio(z, n) { return z > 0 ? n / z : null; }
  function stableList() {
    const out = [];
    for (let z = 1; z <= MAX_Z; z++) STABLE[z].forEach(a => out.push({z, n: a - z, a}));
    return out;
  }
  const model = {MAX_Z, MAX_N, element, stableNeutrons, classify, ratio, stableList};
  if (typeof module !== "undefined") module.exports = model;
  if (typeof document !== "undefined") {
    const host = document.querySelector('[data-zsa-activity="nuclear-stability"]');
    if (host) host.addEventListener("ns-model", event => event.detail.receive(model));
  }
}());
