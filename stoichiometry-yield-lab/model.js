(function () {
  "use strict";
  // Stoichiometry Yield Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open
  // the same masses with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-sy:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A weighed amount of copper(II) chloride is dissolved in water and a weighed amount of a more active metal is added.
  // The metal replaces the copper, and copper metal forms:
  //   2 Al(s) + 3 CuCl2(aq) → 2 AlCl3(aq) + 3 Cu(s)        Fe(s) + CuCl2(aq) → FeCl2(aq) + Cu(s)
  // Students find the limiting reactant (the one that can make less copper), the theoretical yield of copper, then
  // filter, rinse and dry the copper to constant mass for the actual yield, and calculate the percent yield.
  //
  // In every run one metal is the limiting reactant and the other is in excess, so the two trials show both cases.
  // When the metal is in excess, the leftover metal is dissolved with a little hydrochloric acid before filtering
  // (copper does not react with it). The copper is anhydrous copper(II) chloride, CuCl2, 134.45 g/mol, so the molar mass
  // matches the equation. Some copper is always lost (stuck to the glassware or through the paper), so the percent
  // yield is 90.0% to 97.5% at constant mass.
  //
  // The balance reads to 0.001 g. Each drying removes more water: readings before the copper is dry fall by at least
  // 0.004 g per drying; once it is dry, each reading may wobble by 0.001 g (balance drift), so constant mass means two
  // readings in a row that differ by 0.002 g or less. Optional error: the copper is weighed after one short drying.
  // The water left in it counts as copper, so the percent yield comes out over 100%.

  const CU = 63.55, CUCL2 = 134.45;                 // g/mol
  const METALS = Object.freeze({
    // perCu: moles of copper made per mole of metal (from the coefficients); per: the coefficients metal : CuCl2 : Cu.
    al: Object.freeze({id: "al", symbol: "Al", molar: 26.98, perCu: 1.5, coef: Object.freeze([2, 3, 3]), salt: "AlCl3"}),
    fe: Object.freeze({id: "fe", symbol: "Fe", molar: 55.85, perCu: 1, coef: Object.freeze([1, 1, 1]), salt: "FeCl2"})
  });
  const IDS = Object.freeze(["al", "fe"]);
  const CUCL2_MASS = Object.freeze([2000, 3000]);    // mg of copper(II) chloride
  const LIMITED = Object.freeze([0.55, 0.80]);       // metal ÷ the metal the CuCl2 needs, when the metal is limiting
  const EXCESS = Object.freeze([1.30, 1.80]);        // the same share when the metal is in excess
  const PAPER = Object.freeze([800, 1000]);          // mg of dry filter paper
  const RECOVERY = Object.freeze([0.900, 0.975]);    // share of the copper that ends up weighed
  const WATER = Object.freeze([[80, 160], [10, 30]]); // mg of water left after drying 1 and 2 while it is still wet
  const WET = Object.freeze([0.15, 0.30]);           // error run: water left after one short drying, as a share of the copper
  const AGREE = 0.002;                               // g: two readings in a row this close are constant mass
  const MAX_DRYINGS = 8;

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
  function int(rand, low, high) { return low + Math.floor(rand() * (high - low + 1)); }
  function between(rand, range) { return range[0] + rand() * (range[1] - range[0]); }
  // Grams to the balance's 0.001 g, as an exact number of milligrams (no floating point drift in the readings).
  function mg(grams) { return Math.round(grams * 1000 + 1e-9); }
  function g3(milligrams) { return (milligrams / 1000).toFixed(3); }

  // The calculation from the masses a student weighed (in milligrams), as a student with a calculator would do it.
  // Every yield is worked out from these masses, never from hidden values.
  function stoich(metalId, cucl2Mg, metalMg) {
    const m = METALS[metalId];
    const cucl2G = cucl2Mg / 1000, metalG = metalMg / 1000;
    const molCucl2 = cucl2G / CUCL2, molMetal = metalG / m.molar;
    const cuFromCucl2 = molCucl2, cuFromMetal = molMetal * m.perCu;
    const limiting = cuFromMetal < cuFromCucl2 ? "metal" : "cucl2";
    const molCu = Math.min(cuFromCucl2, cuFromMetal), excessCu = Math.max(cuFromCucl2, cuFromMetal);
    const theoretical = molCu * CU;
    // The excess reactant used and left over (lesson: leftover = start − used).
    const used = limiting === "metal" ? molCu * CUCL2 : molCu / m.perCu * m.molar;
    const start = limiting === "metal" ? cucl2G : metalG;
    return {cucl2G, metalG, molCucl2, molMetal, cuFromCucl2, cuFromMetal, limiting, excess: limiting === "metal" ? "cucl2" : "metal",
      molCu, excessCu, theoretical, limitingG: limiting === "metal" ? metalG : cucl2G, used, left: start - used,
      // Wrong turns the theoretical yield check names: the excess reactant's copper, the molar mass of CuCl2 or of the
      // metal in place of Cu, and "the product weighs the same as the limiting reactant". When CuCl2 is limiting, the
      // last is the same number as the CuCl2 molar mass mistake, so the check uses the metal's molar mass instead.
      fromExcess: excessCu * CU, wrongMolar: molCu * CUCL2, wrongMetal: molCu * m.molar, sameMass: limiting === "metal" ? metalG : cucl2G};
  }

  // The run's numbers for both metals, drawn in a fixed order so that switching the metal or the error never changes
  // the masses of the same seed.
  function draw(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const alLimits = rand() < 0.5;
    const metals = {};
    IDS.forEach(id => {
      const metalLimits = id === "al" ? alLimits : !alLimits;
      const cucl2 = int(rand, CUCL2_MASS[0], CUCL2_MASS[1]);
      const share = between(rand, metalLimits ? LIMITED : EXCESS);
      const paper = int(rand, PAPER[0], PAPER[1]);
      const recovery = between(rand, RECOVERY);
      const cycles = int(rand, 2, 3);
      const water = WATER.map(range => int(rand, range[0], range[1]));
      const wobble = [];
      for (let i = 0; i < MAX_DRYINGS; i++) wobble.push(int(rand, -1, 1));
      const wet = between(rand, WET);
      // The metal that would use up all the CuCl2 exactly, then the share of it in the beaker.
      const m = METALS[id];
      const needed = cucl2 / 1000 / CUCL2 / m.perCu * m.molar;
      metals[id] = {cucl2, metal: mg(needed * share), share, paper, recovery, cycles, water, wobble, wet};
    });
    return {seed, alLimits, metals};
  }

  // One trial: generate(seed, {metal: "al" or "fe", wet: true or false}). Masses are in milligrams.
  //   cucl2, metalMass: the two balance readings of the reactants. paper: the dry filter paper.
  //   copper: the copper that ends up on the paper. dryings[k]: the reading of paper and copper after drying k + 1.
  //   complete: the drying (1 based) after which the copper is dry (null in the error run, which dries once).
  function generate(seedValue, options) {
    const o = options || {};
    const metal = o.metal === "fe" ? "fe" : "al";
    const wet = !!o.wet;
    const d = draw(seedValue), r = d.metals[metal], m = METALS[metal];
    const s = stoich(metal, r.cucl2, r.metal);
    const copper = mg(s.theoretical * r.recovery);
    let dryings, complete;
    if (wet) {
      complete = null;
      dryings = [r.paper + copper + mg(copper / 1000 * r.wet)];
    } else {
      complete = r.cycles;
      dryings = [];
      for (let k = 0; k < MAX_DRYINGS; k++) {
        const water = k < complete - 1 ? r.water[k] : 0;
        // Once the copper is dry, each reading may differ by 0.001 g (balance drift); never before it.
        const drift = k >= complete ? r.wobble[k] : 0;
        dryings.push(r.paper + copper + water + drift);
      }
    }
    return {seed: d.seed, metal, wet, symbol: m.symbol, molar: m.molar, perCu: m.perCu, coef: m.coef, salt: m.salt,
      cucl2: r.cucl2, metalMass: r.metal, paper: r.paper, copper, dryings, complete,
      limiting: s.limiting, excess: s.excess, metalLeft: s.limiting === "cucl2"};
  }

  // Constant mass: the first drying (1 based, at least the 2nd) whose reading is within 0.002 g of the one before it.
  function constantAt(run) {
    for (let k = 1; k < run.dryings.length; k++) if (Math.abs(run.dryings[k] - run.dryings[k - 1]) <= AGREE * 1000) return k + 1;
    return null;
  }
  // Is it right to stop after n dryings? {ok} or {ok: false, key, a, b, diff}.
  function judgeStop(run, n) {
    if (n < 2) return {ok: false, key: "stop-one"};
    const a = run.dryings[n - 2], b = run.dryings[n - 1], diff = Math.abs(b - a);
    if (diff <= AGREE * 1000) return {ok: true, key: "stop-ok", a, b, diff};
    return {ok: false, key: "stop-early", a, b, diff};
  }

  // Everything a student works out, from the balance readings (milligrams): the reactants, the paper and the final
  // reading of paper and copper.
  function results(run, finalReading) {
    const s = stoich(run.metal, run.cucl2, run.metalMass);
    const actual = (finalReading - run.paper) / 1000;
    const percent = actual / s.theoretical * 100;
    return Object.assign(s, {final: finalReading, actual, percent,
      // Wrong turns the percent yield check names: theoretical ÷ actual, the paper left in, the actual yield divided
      // by the mass of the limiting reactant, and the actual yield divided by the copper the excess reactant could make.
      flipped: s.theoretical / actual * 100, withPaper: finalReading / 1000 / s.theoretical * 100,
      overReactant: actual / s.limitingG * 100, overExcess: actual / s.fromExcess * 100});
  }

  // What the beaker looks like once a share f (0 to 1) of the reaction is done: how much copper(II) chloride and metal
  // are left (shares of the start) and how much copper has formed (share of the theoretical yield).
  function progress(run, f) {
    const s = stoich(run.metal, run.cucl2, run.metalMass);
    const x = Math.max(0, Math.min(1, f));
    const metalUsed = s.molCu / run.perCu / s.molMetal;  // share of the metal used by the end
    return {cucl2: 1 - x * s.molCu / s.molCucl2, metal: 1 - x * metalUsed, copper: x};
  }

  const api = Object.freeze({CU, CUCL2, METALS, IDS, CUCL2_MASS, LIMITED, EXCESS, PAPER, RECOVERY, WATER, WET, AGREE,
    MAX_DRYINGS, normalizeSeed, random, draw, stoich, generate, constantAt, judgeStop, results, progress, g3, mg});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="stoichiometry-yield-lab"]');
  if (root) root.addEventListener("zsa-sy:request-model", event => event.detail.receive(api));
}());
