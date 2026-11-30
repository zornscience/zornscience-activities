(function () {
  "use strict";
  // Freezing Point Depression Lab: the science and the checks, with no DOM. Each run comes from a seed (mulberry32), so
  // a teacher can open the same numbers with ?seed=. Runs in Node (module.exports) for the unit tests and in the page
  // through the one-use "fpd-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // The lab: four test tubes, each with 20.0 g of water, go into a -10 °C ice and salt bath with a digital thermometer.
  // One tube is pure water. The other three hold the same number of moles of sucrose, sodium chloride or calcium
  // chloride. Sucrose stays as whole molecules (1 particle per formula unit), NaCl splits into 2 ions and CaCl2 into 3.
  // The freezing point drops by i × Kf × m (Kf = 1.86 °C·kg/mol for water), so the drops come out about 1 : 2 : 3.
  // The model uses the ideal number of particles; real salt solutions drop a little less (the About this model section
  // says so). The thermometer has a small calibration offset, so pure water may read 0.2 °C instead of 0.0 °C. That is
  // why students measure pure water too and find each drop from their own water reading.

  const KF = 1.86;                  // °C·kg/mol, water
  const WATER_G = 20.0;             // grams of water in every tube
  const BATH = -10.0;               // °C, the ice and salt bath
  const COOL_RATE = 0.0065;         // per second, Newton's law of cooling toward the bath
  const STEP_S = 10;                // seconds between readings
  const RUN_S = 600;                // seconds in a run
  const MOLES = Object.freeze([0.0080, 0.0090, 0.0100, 0.0110, 0.0120, 0.0130, 0.0140, 0.0150, 0.0160]);
  const OFFSETS = Object.freeze([-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]);
  // How far a solution keeps drifting down while it freezes: this share of its drop over the rest of the run. As ice
  // forms, the water left behind gets more concentrated, so a solution's freezing curve slopes down a little.
  const DRIFT = 0.25;
  // Tolerances (see README "Checking answers"). Readings are to 0.1 °C, so a typed freezing point must be the reading.
  const TOL = Object.freeze({reading: 0.051, drop: 0.051, ratio: 0.051});

  // The samples, in lab order. particles: dissolved particles per formula unit. molarMass in g/mol.
  const SAMPLES = Object.freeze([
    Object.freeze({id: "water", particles: 0, molarMass: null, name: "Pure water", formula: "H2O"}),
    Object.freeze({id: "sucrose", particles: 1, molarMass: 342.30, name: "Sugar (sucrose)", formula: "C12H22O11"}),
    Object.freeze({id: "nacl", particles: 2, molarMass: 58.44, name: "Table salt (sodium chloride)", formula: "NaCl"}),
    Object.freeze({id: "cacl2", particles: 3, molarMass: 110.98, name: "Calcium chloride", formula: "CaCl2"})
  ]);
  const SOLUTES = Object.freeze(SAMPLES.filter(x => x.particles > 0));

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
  function round(value, places) { const f = Math.pow(10, places); return Math.round((value + Number.EPSILON * Math.sign(value)) * f) / f; }
  // A thermometer reading to 0.1 °C, never "-0.0".
  function reading(value) { const r = round(value, 1); return r === 0 ? 0 : r; }

  // The cooling curve of one tube: readings every STEP_S seconds from 0 to RUN_S. The liquid cools toward the bath,
  // dips below its freezing point (supercooling) until the first ice crystals form, jumps back up to the freezing point
  // as the ice releases heat, then holds there (pure water) or drifts slowly down (a solution).
  function curve(o) {
    const points = [];
    let nucleated = null, dip = null;
    for (let t = 0; t <= RUN_S; t += STEP_S) {
      let temp;
      if (nucleated === null) {
        temp = BATH + (o.start - BATH) * Math.exp(-COOL_RATE * t);
        if (temp <= o.freezing - o.supercool) { temp = o.freezing - o.supercool; dip = t; nucleated = t + STEP_S; }
      } else if (t >= nucleated) {
        const span = RUN_S - nucleated;
        temp = o.freezing - o.drift * (t - nucleated) / span;
      } else {
        temp = o.freezing - o.supercool;
      }
      points.push(Object.freeze({t, temp: reading(temp)}));
    }
    return {points: Object.freeze(points), dip, nucleated};
  }

  // The whole run for a seed.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const moles = MOLES[int(rand, 0, MOLES.length - 1)];
    const offset = OFFSETS[int(rand, 0, OFFSETS.length - 1)];
    const molality = moles / (WATER_G / 1000);
    const trials = SAMPLES.map(sample => {
      const drop = sample.particles * KF * molality;                // the true drop, °C
      const freezing = offset - drop;                                // what this thermometer would show at freezing
      const start = round(20 + int(rand, 0, 15) / 10, 1);            // 20.0 to 21.5 °C, room temperature
      const supercool = round(0.5 + int(rand, 0, 7) / 10, 1);        // 0.5 to 1.2 °C below the freezing point
      const c = curve({start, freezing, supercool, drift: DRIFT * drop});
      const at = t => c.points[t / STEP_S].temp;
      return Object.freeze({
        id: sample.id, sample, moles: sample.particles ? moles : 0,
        grams: sample.particles ? round(moles * sample.molarMass, 2) : 0,
        trueDrop: drop, start, supercool, points: c.points, dipTime: c.dip, freezeTime: c.nucleated,
        // The readings a student uses: the start, the bottom of the dip, the freezing point (where the curve levels off
        // after the dip) and the last reading.
        startReading: at(0), dipReading: at(c.dip), freezingPoint: at(c.nucleated), endReading: at(RUN_S)
      });
    });
    return Object.freeze({seed, moles, molality, offset, waterGrams: WATER_G, trials: Object.freeze(trials)});
  }
  function trial(run, id) { return run.trials.find(x => x.id === id); }

  // Typed numbers: an optional minus sign (- or the Unicode minus), digits and a decimal point. "°C" and "C" are allowed
  // at the end. A decimal comma alone ("1,9") is read as a point. Returns {value, decimals} or null.
  function parse(text) {
    if (text === null || text === undefined) return null;
    let s = String(text).trim().replace(/\s+/g, "").replace(/°?C$/i, "").replace(/°$/, "").replace(/−/g, "-");
    let sign = 1;
    if (/^[+-]/.test(s)) { if (s[0] === "-") sign = -1; s = s.slice(1); }
    if (/^\d*,\d+$/.test(s)) s = s.replace(",", ".");
    if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    const value = sign * Number(s);
    if (!Number.isFinite(value)) return null;
    const dot = s.indexOf(".");
    return {value: value === 0 ? 0 : value, decimals: dot < 0 ? 0 : s.length - dot - 1};
  }
  const near = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;

  // ---- Checks. Each returns {ok, key}; key names the feedback message in data.js. ----

  // Step 2: the freezing point read from the curve. The right answer is the reading where the curve levels off right
  // after the dip. Common slips: the bottom of the dip, the starting temperature, the last reading, a dropped minus
  // sign, and (for pure water) typing 0.0 when this thermometer reads a little off.
  function judgeFreezing(t, text) {
    const p = parse(text);
    if (!p) return {ok: false, key: "number"};
    const v = p.value, fp = t.freezingPoint;
    if (near(v, fp, TOL.reading)) return {ok: true, key: "freeze-ok"};
    if (near(v, t.dipReading, TOL.reading)) return {ok: false, key: "freeze-dip"};
    if (near(v, t.startReading, TOL.reading)) return {ok: false, key: "freeze-start"};
    if (fp < 0 && near(v, -fp, TOL.reading)) return {ok: false, key: "freeze-sign"};
    if (t.id === "water" && near(v, 0, TOL.reading)) return {ok: false, key: "freeze-zero"};
    if (t.id !== "water" && near(v, t.endReading, TOL.reading)) return {ok: false, key: "freeze-end"};
    return {ok: false, key: "freeze-read"};
  }

  // Step 3: the drop for one solution, from the student's own (checked) readings: water reading − solution reading.
  function dropOf(waterFP, solutionFP) { return round(waterFP - solutionFP, 1); }
  function judgeDrop(waterFP, solutionFP, text) {
    const p = parse(text);
    if (!p) return {ok: false, key: "number"};
    const exact = dropOf(waterFP, solutionFP), v = p.value;
    if (near(v, exact, TOL.drop)) return {ok: true, key: "drop-ok"};
    if (near(v, -exact, TOL.drop)) return {ok: false, key: "drop-sign"};
    if (waterFP !== 0 && near(Math.abs(v), Math.abs(solutionFP), TOL.drop)) return {ok: false, key: "drop-zero"};
    if (near(v, round(waterFP + solutionFP, 1), TOL.drop) || near(v, Math.abs(solutionFP), TOL.drop)) return {ok: false, key: "drop-subtract"};
    return {ok: false, key: "drop-check"};
  }
  // Step 3: particles per formula unit. choice is 1 to 4.
  function judgeParticles(sampleId, choice) {
    const s = SAMPLES.find(x => x.id === sampleId);
    if (!s || !s.particles) return {ok: false, key: "particles-pick"};
    const n = Number(choice);
    if (!(n >= 1 && n <= 4)) return {ok: false, key: "particles-pick"};
    if (n === s.particles) return {ok: true, key: "particles-ok-" + s.id};
    if (s.id === "sucrose") return {ok: false, key: "particles-sugar"};
    if (s.id === "nacl") return {ok: false, key: n === 1 ? "particles-nacl-whole" : "particles-nacl-many"};
    if (n === 2) return {ok: false, key: "particles-cacl2-two"};
    if (n === 1) return {ok: false, key: "particles-cacl2-whole"};
    return {ok: false, key: "particles-cacl2-four"};
  }
  // Step 3: how many times the sugar drop. From the student's own drops, rounded to 1 decimal place.
  function ratioOf(drop, sugarDrop) { return sugarDrop > 0 ? round(drop / sugarDrop, 1) : null; }
  function judgeRatio(drop, sugarDrop, text) {
    const p = parse(text);
    if (!p) return {ok: false, key: "number"};
    const exact = ratioOf(drop, sugarDrop), v = p.value;
    if (exact === null) return {ok: false, key: "ratio-check"};
    if (near(v, exact, TOL.ratio)) return {ok: true, key: "ratio-ok"};
    if (drop > 0 && near(v, round(sugarDrop / drop, 1), TOL.ratio)) return {ok: false, key: "ratio-flip"};
    if (near(v, round(drop - sugarDrop, 1), TOL.ratio)) return {ok: false, key: "ratio-subtract"};
    if (near(v, exact, 0.15)) return {ok: false, key: "ratio-round"};
    return {ok: false, key: "ratio-check"};
  }
  // Step 4: what decides the size of the drop. "particles" is right.
  const CONCLUSIONS = Object.freeze(["particles", "mass", "ions-only", "kind"]);
  function judgeConclusion(choice) {
    if (choice === "particles") return {ok: true, key: "conclude-ok"};
    if (CONCLUSIONS.includes(choice)) return {ok: false, key: "conclude-" + choice};
    return {ok: false, key: "conclude-pick"};
  }
  // The freezing point this model predicts for any number of dissolved particles per formula unit at the run's
  // concentration (used by the reflection's prediction for a new salt).
  function predictedDrop(run, particles) { return round(particles * KF * run.molality, 1); }

  const api = Object.freeze({KF, WATER_G, BATH, COOL_RATE, STEP_S, RUN_S, MOLES, OFFSETS, DRIFT, TOL, SAMPLES, SOLUTES,
    normalizeSeed, random, round, reading, curve, generate, trial, parse, judgeFreezing, dropOf, judgeDrop, judgeParticles,
    ratioOf, judgeRatio, CONCLUSIONS, judgeConclusion, predictedDrop});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="freezing-point-lab"]');
  if (root) root.addEventListener("fpd-model", event => event.detail.receive(api));
}());
