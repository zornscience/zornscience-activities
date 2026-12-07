(function () {
  "use strict";
  // Is This Water Safe? Copper Dilution Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a
  // teacher can open the same numbers with ?seed=. Runs in Node (module.exports) for the unit tests and in the page
  // through the "zsa-ws:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A town has four taps that may have too much copper. The federal action level for copper in drinking water is
  // 1.3 mg/L (EPA Lead and Copper Rule), and 1.3 mg/L ÷ 1000 mg/g ÷ 63.55 g/mol = 2.0 × 10⁻⁵ mol/L.
  //   Standards: 10.00 mL of 0.0100 M CuSO4 stock into a 100.0 mL volumetric flask gives 1.00 × 10⁻³ M (M1V1 = M2V2).
  //   Then 1.00, 2.00, 3.00 and 4.00 mL of that into 100.0 mL flasks give 1.00 to 4.00 × 10⁻⁵ M. Going straight from
  //   the stock would take 0.200 mL for the 2.00 × 10⁻⁵ M standard, too little to measure well, so it is done in two steps.
  //   Colorimeter: copper ions are almost colorless this dilute, so a color reagent (bicinchoninate, as in water test
  //   kits) is added to every standard and sample. It is a powder and does not change the volume. The purple color's
  //   absorbance is proportional to the concentration (Beer's law): 7700 per mol/L in a 1 cm cell, so the standards read
  //   0.077, 0.154, 0.231 and 0.308. Calibrated with the standards, the colorimeter reads up to the top standard,
  //   4.00 × 10⁻⁵ M; above that it shows Over range.
  //   An over range sample is diluted 5.00 mL into a 25.00 mL flask (dilution factor 25.00 ÷ 5.00 = 5.00), read again,
  //   and the reading is multiplied by 5.00 to give the tap water's concentration.
  //
  // Each run gives the four taps four roles in a shuffled order:
  //   safe: on scale and below the limit (0.40 to 1.60 × 10⁻⁵ M)
  //   over: on scale and above the limit (2.40 to 3.80 × 10⁻⁵ M)
  //   high: over range; the diluted sample reads 2.40 to 3.80 × 10⁻⁵ M, so it is above the limit even without the
  //         factor, and the tap is 1.20 to 1.90 × 10⁻⁴ M
  //   trap: over range; the diluted sample reads 0.84 to 1.60 × 10⁻⁵ M, below the limit, but the tap is 4.20 to
  //         8.00 × 10⁻⁵ M, above it. Forgetting the dilution factor makes this tap look safe.
  // Concentrations are whole units of 1 × 10⁻⁷ M (the colorimeter's last digit), so every reading and every reading
  // × 5.00 is exact to three significant figures.

  const CU = 63.55;               // g/mol
  const LIMIT_MG = 1.3;           // mg/L, the action level for copper
  const LIMIT = 2.0e-5;           // mol/L, the action level at two significant figures
  const UNIT = 1e-7;              // mol/L in one reading unit
  const STOCK = 0.0100;           // M CuSO4
  const STEP1 = Object.freeze({pipet: 10.00, flask: 100.0});
  const STANDARDS = Object.freeze([1.00, 2.00, 3.00, 4.00]);   // mL of the 1.00 × 10⁻³ M solution into 100.0 mL
  const SLOPE = 7700;             // absorbance per mol/L, 1 cm cell
  const TOP = 400;                // units, the top standard (4.00 × 10⁻⁵ M)
  const DILUTE = Object.freeze({pipet: 5.00, flask: 25.00, factor: 5});
  const TAPS = Object.freeze(["A", "B", "C", "D"]);
  const ROLES = Object.freeze(["safe", "over", "high", "trap"]);
  // Ranges in units of 1 × 10⁻⁷ M: for safe and over the reading, for high and trap the diluted reading.
  const RANGES = Object.freeze({safe: [40, 160], over: [240, 380], high: [120, 190], trap: [84, 160]});

  function normalizeSeed(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" && value.trim() === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return (Math.trunc(n) % 4294967296 + 4294967296) % 4294967296;
  }
  // mulberry32: a small, well-tested 32-bit generator.
  function random(seed) {
    let state = seed >>> 0;
    return function () {
      state = (state + 0x6D2B79F5) >>> 0;
      let n = Math.imul(state ^ state >>> 15, state | 1);
      n ^= n + Math.imul(n ^ n >>> 7, n | 61);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }
  function int(rand, range) { return range[0] + Math.floor(rand() * (range[1] - range[0] + 1)); }

  // One run: the roles shuffled over taps A to D, then one reading per role, always drawn in the same order.
  //   taps: [{tap, role, reading, diluted, conc}] in the order A to D. reading: units, or null when over range.
  //   diluted: units read after the dilution, or null. conc: the tap water's copper in units.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const roles = ROLES.slice();
    for (let i = roles.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [roles[i], roles[j]] = [roles[j], roles[i]]; }
    const value = {};
    // The high tap's diluted reading is drawn in steps of 2 units, so 5 × it ends in 0 and stays exact at 3 figures.
    value.safe = int(rand, RANGES.safe);
    value.over = int(rand, RANGES.over);
    value.high = 2 * int(rand, RANGES.high);
    value.trap = int(rand, RANGES.trap);
    const taps = TAPS.map((tap, i) => {
      const role = roles[i], v = value[role], diluted = role === "high" || role === "trap";
      return {tap, role, reading: diluted ? null : v, diluted: diluted ? v : null, conc: diluted ? v * DILUTE.factor : v};
    });
    return {seed, taps};
  }
  const byRole = (run, role) => run.taps.find(x => x.role === role);
  const overRange = run => run.taps.filter(x => x.reading === null);
  const safe = conc => conc * UNIT < LIMIT_MG / 1000 / CU;

  // The checks: each right value and the common mistakes (the wrong choices). Values in mol/L or mL.
  function results(run) {
    const limit = LIMIT_MG / 1000 / CU;
    const step1 = STOCK * STEP1.pipet / STEP1.flask;
    const tapCheck = role => {
      const r = byRole(run, role).diluted * UNIT;
      return {right: r * DILUTE.factor, mistakes: {forgot: r, divided: r / DILUTE.factor, four: r * 4}};
    };
    return {
      // Part 1: the limit in mol/L. Mistakes: mg left as g, multiplied by the molar mass, grams per liter read as M.
      limit: {right: limit, mistakes: {mg: LIMIT_MG / CU, times: LIMIT_MG / 1000 * CU, grams: LIMIT_MG / 1000}},
      // Part 2: 10.00 mL of stock to 100.0 mL. Mistakes: the ratio upside down, 100.0 mL of water added to the
      // 10.00 mL, and the 90.0 mL of water used as the final volume.
      step1: {right: step1, mistakes: {flipped: STOCK * STEP1.flask / STEP1.pipet, added: STOCK * STEP1.pipet / (STEP1.flask + STEP1.pipet),
        water: STOCK * STEP1.pipet / (STEP1.flask - STEP1.pipet)}},
      // Part 2: mL of the 1.00 × 10⁻³ M solution for 100.0 mL of 2.00 × 10⁻⁵ M. Mistakes: straight from the stock,
      // the ratio upside down, and the water to add instead of the solution to pipet.
      volume: {right: 2.00e-5 * 100.0 / step1, mistakes: {stock: 2.00e-5 * 100.0 / STOCK, flipped: step1 * 100.0 / 2.00e-5,
        water: 100.0 - 2.00e-5 * 100.0 / step1}},
      // Part 4: the dilution factor. Mistakes: the 20.00 mL of water added, 25.00 mL of water added to the 5.00 mL,
      // and the ratio upside down.
      factor: {right: DILUTE.flask / DILUTE.pipet, mistakes: {water: (DILUTE.flask - DILUTE.pipet) / DILUTE.pipet,
        added: (DILUTE.flask + DILUTE.pipet) / DILUTE.pipet, flipped: DILUTE.pipet / DILUTE.flask}},
      // Part 4: each over range tap. Mistakes: the diluted reading itself, divided by 5.00, and times 4.00.
      high: tapCheck("high"),
      trap: tapCheck("trap"),
      // Part 4: the verdict for each tap.
      verdict: Object.fromEntries(run.taps.map(x => [x.tap, safe(x.conc) ? "safe" : "above"]))
    };
  }
  // Copper in mg/L from mol/L.
  const mgPerL = molar => molar * CU * 1000;

  // Formatting, the same in the page, the Lab check and Copy my data.
  const SUP = {"-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹"};
  // Scientific notation with figs significant figures: 2.41 × 10⁻⁵. Numbers from 0.1 to 1000 are written plainly.
  function sci(x, figs) {
    const [mantissa, exponent] = x.toExponential(figs - 1).split("e");
    const e = Number(exponent);
    return mantissa + " × 10" + String(e).split("").map(c => SUP[c]).join("");
  }
  function plain(x, figs) {
    const s = x.toPrecision(figs);
    return /e/.test(s) ? String(Math.round(x)) : s;
  }
  const fmt = Object.freeze({
    sci,
    units: u => sci(u * UNIT, 3) + " M",
    molar: (x, figs) => sci(x, figs || 3) + " M",
    mL: x => x >= 1000 ? String(Math.round(x)) : plain(x, 3),
    factor: x => x.toPrecision(3),
    mgL: x => x.toPrecision(2),
    absorbance: x => x.toFixed(3)
  });

  const api = Object.freeze({CU, LIMIT_MG, LIMIT, UNIT, STOCK, STEP1, STANDARDS, SLOPE, TOP, DILUTE, TAPS, ROLES, RANGES,
    normalizeSeed, random, generate, results, byRole, overRange, safe, mgPerL, fmt});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="water-safe-lab"]');
  if (root) root.addEventListener("zsa-ws:request-model", event => event.detail.receive(api));
}());
