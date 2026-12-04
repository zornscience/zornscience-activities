(function () {
  "use strict";
  // Molar Volume of Hydrogen Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can
  // open the same numbers with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-mv:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A weighed piece of magnesium ribbon reacts with hydrochloric acid in a gas measuring tube turned upside down in
  // water:   Mg(s) + 2 HCl(aq) → MgCl2(aq) + H2(g)
  // One mole of magnesium makes one mole of hydrogen. The hydrogen collects at the top of the tube, mixed with water
  // vapor. Once the water levels inside and outside the tube are lined up, the gas is at the room's air pressure, so
  //   pressure of the dry hydrogen = barometric pressure − water vapor pressure (Dalton's law),
  //   volume at STP = volume collected × (pressure of the hydrogen ÷ 760 mmHg) × (273 K ÷ temperature in K),
  //   molar volume = volume at STP (L) ÷ moles of hydrogen, compared with 22.4 L/mol.
  //
  // The real volume is worked out with the ideal gas molar volume (22.414 L/mol at 273.15 K and 760 mmHg), then nudged
  // by up to 1.5% (the gas not quite at the water temperature, a reading between the lines, a little hydrogen that
  // dissolves), and read to 0.1 mL. Students use 273 K and 24.31 g/mol, as in the lessons, so their molar volume comes
  // out 22.0 to 22.9 L/mol. Optional error: the tube is not filled to the very top, so an air bubble of 2.0 to 3.5 mL
  // stays in it and adds to the gas read, and the molar volume comes out high.

  const MG = 24.31;              // g/mol, as in the lessons
  const STD_T = 273;             // K, as students use it
  const STD_P = 760;             // mmHg
  const ACCEPTED = 22.4;         // L/mol at STP, from the 1-Step Conversions lesson
  // Water vapor pressure in mmHg at each whole degree Celsius the water can be in this lab.
  const VAPOR = Object.freeze({18: 15.5, 19: 16.5, 20: 17.5, 21: 18.7, 22: 19.8, 23: 21.1, 24: 22.4, 25: 23.8, 26: 25.2});
  // Ranges each run draws from. Mass in units of 0.0001 g (the analytical balance), bubble in 0.1 mL.
  const RANGES = Object.freeze({mass: [300, 420], temp: [19, 25], bar: [735, 758], noise: [-0.015, 0.015], bubble: [20, 35]});
  const TUBE = 50;               // mL, the gas measuring tube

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
  function between(rand, range) { return range[0] + rand() * (range[1] - range[0]); }

  // The run's numbers, drawn in a fixed order so that the error never changes the mass, the temperature or the
  // barometer of the same seed.
  function draw(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const mass = int(rand, RANGES.mass);
    const temp = int(rand, RANGES.temp);
    const bar = int(rand, RANGES.bar);
    const noise = between(rand, RANGES.noise);
    const bubble = int(rand, RANGES.bubble);
    return {seed, mass, temp, bar, noise, bubble};
  }

  // One run: generate(seed, {bubble: true or false}).
  //   mass: magnesium in units of 0.0001 g. volume: the gas read on the tube in units of 0.1 mL (with the air bubble
  //   in the error run). temp: the water in °C. bar: the barometer in mmHg. vapor: water vapor pressure in mmHg.
  function generate(seedValue, options) {
    const o = options || {};
    const d = draw(seedValue);
    const bubble = !!o.bubble;
    const vapor = VAPOR[d.temp];
    const moles = d.mass / 10000 / 24.305;
    const pressure = d.bar - vapor;
    const real = moles * 22414 * (STD_P / pressure) * ((d.temp + 273.15) / 273.15) * (1 + d.noise);
    const gas = Math.round(real * 10);
    const air = bubble ? d.bubble : 0;
    return {seed: d.seed, bubble, mass: d.mass, temp: d.temp, bar: d.bar, vapor, volume: gas + air, gas, air};
  }

  // The calculation from the readings, as a student with a calculator would do it, and the numbers the common
  // mistakes give (the wrong choices in the checks). Each step is carried forward as the page shows it (moles to three
  // significant figures, pressure and volume at STP to 0.1), so the molar volume is exactly what a student gets from
  // the values on the screen and the worksheet.
  function results(run) {
    const grams = run.mass / 10000, mL = run.volume / 10, liters = mL / 1000;
    const molH2 = Number((grams / MG).toPrecision(3));
    const tK = run.temp + STD_T;
    const pH2 = Math.round((run.bar - run.vapor) * 10) / 10;
    const stpmL = Math.round(mL * (pH2 / STD_P) * (STD_T / tK) * 10) / 10;
    const stpL = stpmL / 1000;
    const molar = stpL / molH2;
    return {grams, mL, liters, molH2, tK, pH2, stpmL, stpL, molar,
      mistakes: {
        // Moles: H2's molar mass, multiplying by the molar mass, and the 2 from 2 HCl.
        moles: {h2: grams / 2.02, times: grams * MG, double: molH2 * 2},
        // Pressure: the barometer alone (forgot the water vapor), adding the vapor, and 760 mmHg instead of the barometer.
        pressure: {barometer: run.bar, added: run.bar + run.vapor, standard: STD_P - run.vapor},
        // Volume at STP: no water vapor correction, the temperature in °C, and the temperature ratio upside down.
        stp: {noVapor: mL * (run.bar / STD_P) * (STD_T / tK), celsius: mL * (pH2 / STD_P) * (STD_T / run.temp), flipped: mL * (pH2 / STD_P) * (tK / STD_T)},
        // Molar volume: the volume at room conditions, the volume left in mL, and moles ÷ liters.
        molar: {room: liters / molH2, milliliters: stpmL / molH2, flipped: molH2 / stpL}
      }};
  }

  // Percent error of a molar volume (as shown, to 0.1 L/mol) from the accepted 22.4 L/mol.
  function percentError(molar) { return Math.abs(Number(molar.toFixed(1)) - ACCEPTED) / ACCEPTED * 100; }

  // Formatting, the same in the page, the Lab check and Copy my data.
  const fmt = Object.freeze({
    grams: mass => (mass / 10000).toFixed(4),
    mL: volume => (volume / 10).toFixed(1),
    moles: x => x.toPrecision(3),
    mmHg: x => x.toFixed(1),
    stp: x => x.toFixed(1),
    // A molar volume: whole numbers from 100 up, one decimal from 1 to 100, three significant figures below 1.
    molar: x => x >= 100 ? String(Math.round(x)) : x >= 1 ? x.toFixed(1) : x.toPrecision(3),
    percent: x => x.toFixed(1)
  });

  const api = Object.freeze({MG, STD_T, STD_P, ACCEPTED, VAPOR, RANGES, TUBE, normalizeSeed, random, draw, generate,
    results, percentError, fmt});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="molar-volume-lab"]');
  if (root) root.addEventListener("zsa-mv:request-model", event => event.detail.receive(api));
}());
