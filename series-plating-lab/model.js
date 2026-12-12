(function () {
  "use strict";
  // Series Plating Lab: the chemistry, with no DOM. Runs in Node (module.exports) for the unit tests and in the page
  // through the "zsa-sp:request-model" event on the root. No random numbers, no clock and no storage.
  //
  // Two idealized electrolytic cells are joined in series to one DC power supply. Cell 1 plates copper from Cu²⁺(aq)
  // and cell 2 plates silver from Ag⁺(aq). In a series circuit there is one path, so the same charge passes through
  // both cells. Faraday's law, as in the lesson 9.11 Electrolysis and Faraday's Law (AP Topic 9.11), turns that charge
  // into the mass plated at each cathode:
  //   q = I × t                      (t in seconds)
  //   mol e⁻ = q ÷ F                 (F = 96,485 C/mol e⁻, the value on the AP equation sheet and in the lesson)
  //   mol metal = mol e⁻ ÷ (electrons per ion)   (2 for Cu²⁺ + 2e⁻ → Cu, 1 for Ag⁺ + e⁻ → Ag)
  //   mass = mol metal × molar mass  (Cu 63.55 g/mol, Ag 107.87 g/mol, the College Board AP periodic table masses)
  // The model assumes enough metal ions in each cell, a constant current and 100% current efficiency (every electron
  // that passes reduces a metal ion; no water or other ion is reduced instead).
  //
  // Significant figures: the current and the time each have 3, so the charge and the plated masses are given to 3.
  // The steps between (moles of electrons, moles of metal) are shown to 4 significant figures, one guard digit, as in
  // the lesson's worked examples. Every step is worked from the unrounded value before it. The settings below were
  // chosen so that working each step from the shown 4-figure value gives the same 3-figure masses (a unit test checks
  // all nine settings both ways).

  const F = 96485;
  // The power supply's settings. The text keeps the significant figures (0.500 A, 15.0 min).
  const CURRENTS = Object.freeze([
    Object.freeze({value: 0.5, text: "0.500"}),
    Object.freeze({value: 1, text: "1.00"}),
    Object.freeze({value: 2, text: "2.00"})
  ]);
  const TIMES = Object.freeze([
    Object.freeze({minutes: 15, text: "15.0"}),
    Object.freeze({minutes: 30, text: "30.0"}),
    Object.freeze({minutes: 60, text: "60.0"})
  ]);
  const START = Object.freeze({current: "1.00", time: "30.0"});
  // Cell 1 is copper and cell 2 is silver. Each anode is a bar of the same metal, so it puts back the ions the
  // cathode uses up (as in the lesson's silver plating example).
  const METALS = Object.freeze({
    cu: Object.freeze({id: "cu", cell: 1, symbol: "Cu", ion: "Cu²⁺", electrons: 2, molarMass: 63.55, molarMassText: "63.55",
      half: "Cu²⁺(aq) + 2e⁻ → Cu(s)", anode: "Cu(s) → Cu²⁺(aq) + 2e⁻"}),
    ag: Object.freeze({id: "ag", cell: 2, symbol: "Ag", ion: "Ag⁺", electrons: 1, molarMass: 107.87, molarMassText: "107.87",
      half: "Ag⁺(aq) + e⁻ → Ag(s)", anode: "Ag(s) → Ag⁺(aq) + e⁻"})
  });
  const ORDER = Object.freeze(["cu", "ag"]);
  // The rows of the comparison table, top to bottom.
  const ROWS = Object.freeze(["current", "time", "charge", "electrons", "perIon", "metal", "molarMass", "mass"]);

  // ---- Numbers ----
  const SUP = {"-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹"};
  const sup = n => String(n).split("").map(ch => SUP[ch]).join("");
  // n significant figures in plain decimal form (0.01866, 0.593). Every value in this lab is between 0.001 and 10.
  function sig(x, n) {
    const s = Number(x).toPrecision(n);
    if (!/e/.test(s)) return s;
    throw new Error("Out of range for plain form: " + x);
  }
  // 3 significant figures in scientific notation, written as on the lesson page: 1.80 × 10³
  function sci(x) {
    let exp = Math.floor(Math.log10(Math.abs(x)));
    let man = Math.round(x / Math.pow(10, exp) * 100) / 100;
    if (man >= 10) { man /= 10; exp += 1; }
    return man.toFixed(2) + " × 10" + sup(exp);
  }
  function currentOf(text) { const c = CURRENTS.find(x => x.text === text); if (!c) throw new Error("Bad current: " + text); return c; }
  function timeOf(text) { const c = TIMES.find(x => x.text === text); if (!c) throw new Error("Bad time: " + text); return c; }

  // ---- One run: both cells for one current and one time ----
  function run(currentText, timeText) {
    const I = currentOf(currentText), T = timeOf(timeText);
    const seconds = T.minutes * 60;
    const charge = I.value * seconds;
    const molE = charge / F;
    const cells = {};
    ORDER.forEach(id => {
      const m = METALS[id], mol = molE / m.electrons;
      cells[id] = {electrons: m.electrons, mol, molarMass: m.molarMass, mass: mol * m.molarMass};
    });
    return {current: I.text, time: T.text, amps: I.value, minutes: T.minutes, seconds, charge, molE, cells};
  }
  // What each row of the table says for each cell. A row is the same when both cells show the same text.
  function cellText(r, id, row) {
    const c = r.cells[id], m = METALS[id];
    switch (row) {
      case "current": return r.current + " A";
      case "time": return r.time + " min = " + sci(r.seconds) + " s";
      case "charge": return sci(r.charge) + " C";
      case "electrons": return sig(r.molE, 4) + " mol e⁻";
      case "perIon": return String(c.electrons);
      case "metal": return sig(c.mol, 4) + " mol " + m.symbol;
      case "molarMass": return m.molarMassText + " g/mol";
      case "mass": return sig(c.mass, 3) + " g " + m.symbol;
      default: throw new Error("Bad row: " + row);
    }
  }
  function rows(r) {
    return ROWS.map(id => {
      const cu = cellText(r, "cu", id), ag = cellText(r, "ag", id);
      return {id, cu, ag, same: cu === ag};
    });
  }
  // The first row where the two cells differ (electrons per metal ion).
  function firstDifference(r) { return rows(r).findIndex(row => !row.same); }
  // The silver mass divided by the copper mass: (107.87 ÷ 1) ÷ (63.55 ÷ 2), the same for every charge.
  const ratio = r => r.cells.ag.mass / r.cells.cu.mass;
  const RATIO = (METALS.ag.molarMass / METALS.ag.electrons) / (METALS.cu.molarMass / METALS.cu.electrons);
  // Two runs pass the same charge (to well within rounding).
  const sameCharge = (a, b) => Math.abs(a.charge - b.charge) < 1e-9;
  const sameSetting = (a, b) => a.current === b.current && a.time === b.time;
  // Every pair of settings with the same charge and a different current and time, for the notes and the tests.
  function pairs() {
    const all = [];
    CURRENTS.forEach(i => TIMES.forEach(t => all.push(run(i.text, t.text))));
    const out = [];
    all.forEach((a, i) => all.slice(i + 1).forEach(b => { if (sameCharge(a, b)) out.push([a, b]); }));
    return out;
  }

  // ---- Predictions and their right answers ----
  // charge: "same" (right), "cu" (more through the copper cell) or "ag" (more through the silver cell).
  // mass: "ag" (right, the silver cathode gains more), "cu" or "same".
  const RIGHT = Object.freeze({charge: "same", mass: "ag"});
  const judge = (kind, value) => value === RIGHT[kind];

  const api = Object.freeze({F, CURRENTS, TIMES, START, METALS, ORDER, ROWS, RIGHT, RATIO,
    sig, sci, run, cellText, rows, firstDifference, ratio, sameCharge, sameSetting, pairs, judge});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="series-plating-lab"]');
  if (root) root.addEventListener("zsa-sp:request-model", event => event.detail.receive(api));
}());
