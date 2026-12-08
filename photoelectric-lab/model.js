(function () {
  "use strict";
  // Photoelectric Effect Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open
  // the same unknown metal with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-pe:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A lamp shines light of one wavelength (200 to 700 nm, ultraviolet and visible) and one brightness (1 to 5) on a
  // clean metal plate inside a vacuum phototube. If the light's frequency is at or above the metal's threshold
  // frequency ν₀, each photon that hits frees one electron right away; below ν₀ no electron comes out, however bright
  // the lamp is. The counter shows how many electrons leave each second (it goes up with the brightness only) and the
  // speed bar shows the kinetic energy of each electron, KE = hν − hν₀ (it goes up with the frequency only).
  //
  // Threshold wavelengths come from the work functions of the polycrystalline metals in the CRC Handbook of
  // Chemistry and Physics (cesium 2.14 eV, potassium 2.29, sodium 2.36, barium 2.52, calcium 2.87, magnesium 3.66,
  // zinc 4.33),
  // λ₀ = hc ÷ φ rounded to the nearest nanometer. Measured work functions vary with the surface by a few tenths of an
  // eV, so other tables give other values. Each metal's threshold frequency in the table is ν₀ = c ÷ λ₀ to 3
  // significant figures, exactly what a student gets from the threshold wavelength found on the lamp.
  //
  // Part 1 uses potassium, a known metal. The unknown metal (Metal X) is cesium, sodium, barium or calcium. Potassium,
  // magnesium and zinc are in the table to compare with but are never Metal X (magnesium and zinc need ultraviolet
  // light, and no part 3 wavelength for them keeps 3 significant figures both ways).
  //
  // Equations as in the lesson Photoelectric Effect: c = λν, E = hν and KE = hν − hν₀ = h(ν − ν₀), with c = 2.998 ×
  // 10⁸ m/s and h = 6.626 × 10⁻³⁴ J·s, every answer to 3 significant figures, and each step from the rounded result of
  // the step before. The part 3 wavelength is chosen so that ν − ν₀ keeps 3 significant figures (at least 1.00 × 10¹⁴
  // s⁻¹, with ν below 1.00 × 10¹⁵ s⁻¹) and so that h(ν − ν₀) and hν − hν₀ round to the same answer.

  const C = 2.998e8, H = 6.626e-34;
  const MIN = 200, MAX = 700, VISIBLE = 380;
  const LEVELS = Object.freeze([1, 2, 3, 4, 5]);
  const PER_LEVEL = 200; // electrons counted per second for each brightness level (a scaled count)
  const METALS = Object.freeze({
    cs: Object.freeze({id: "cs", symbol: "Cs", ev: 2.14, threshold: 579}),
    k: Object.freeze({id: "k", symbol: "K", ev: 2.29, threshold: 541}),
    na: Object.freeze({id: "na", symbol: "Na", ev: 2.36, threshold: 525}),
    ba: Object.freeze({id: "ba", symbol: "Ba", ev: 2.52, threshold: 492}),
    ca: Object.freeze({id: "ca", symbol: "Ca", ev: 2.87, threshold: 432}),
    mg: Object.freeze({id: "mg", symbol: "Mg", ev: 3.66, threshold: 339}),
    zn: Object.freeze({id: "zn", symbol: "Zn", ev: 4.33, threshold: 286})
  });
  const ORDER = Object.freeze(["cs", "k", "na", "ba", "ca", "mg", "zn"]);
  const KNOWN = "k";
  const UNKNOWNS = Object.freeze(["cs", "na", "ba", "ca"]);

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

  // ---- Numbers to 3 significant figures, written as on the lesson page: 5.18 × 10¹⁴ ----
  const SUP = {"-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹"};
  function parts(x) {
    let exp = Math.floor(Math.log10(Math.abs(x)));
    let man = Math.round(Math.abs(x) / Math.pow(10, exp) * 100) / 100;
    if (man >= 10) { man = man / 10; exp += 1; }
    return {man: (x < 0 ? "−" : "") + man.toFixed(2), exp, value: (x < 0 ? -1 : 1) * man * Math.pow(10, exp)};
  }
  const sup = n => String(n).split("").map(ch => SUP[ch]).join("");
  function sci(x) { const p = parts(x); return p.man + " × 10" + sup(p.exp); }
  // The value a student gets after rounding to 3 significant figures (used for the next step, as in the lesson).
  function round3(x) { return Number(parts(x).value.toPrecision(3)); }

  // ---- The metals ----
  const meters = nm => nm * 1e-9;
  const nu0 = id => round3(C / meters(METALS[id].threshold)); // the table value
  // Light at nm frees electrons from a metal when its frequency is at or above ν₀, that is, when nm ≤ λ₀.
  const ejects = (id, nm) => nm <= METALS[id].threshold;
  // What the phototube shows for a metal, a wavelength and a brightness level (lamp on). ke is in joules, from the
  // exact frequencies (the bench is a measurement, not a worked answer).
  function reading(id, nm, level) {
    if (!ejects(id, nm)) return {ejects: false, count: 0, ke: 0, speed: "none"};
    const ke = Math.max(0, H * (C / meters(nm) - C / meters(METALS[id].threshold)));
    return {ejects: true, count: level * PER_LEVEL, ke, speed: speed(ke)};
  }
  // The speed bar's words: none, very slow, slow, medium, fast.
  function speed(ke) {
    if (ke < 0.5e-19) return "very slow";
    if (ke < 1.5e-19) return "slow";
    if (ke < 3e-19) return "medium";
    return "fast";
  }
  const BAR_TOP = 6.5e-19; // the kinetic energy that fills the speed bar (potassium at 200 nm is 6.26 × 10⁻¹⁹ J)
  const barFraction = ke => Math.max(0, Math.min(1, ke / BAR_TOP));

  // The color of light of one wavelength, for drawing the beam (an approximation of the visible spectrum). Ultraviolet
  // light is invisible; the drawing shows it as a dashed gray-violet beam.
  function lightColor(nm) {
    if (nm < VISIBLE) return "#7c6fb0";
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
    else r = 1;
    const fade = nm < 420 ? 0.45 + 0.55 * (nm - 380) / 40 : nm > 680 ? 0.45 + 0.55 * (720 - nm) / 40 : 1;
    const hex = v => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v * fade)), 0.8)).toString(16).padStart(2, "0");
    return "#" + hex(r) + hex(g) + hex(b);
  }
  // The color word for a wavelength (the lamp readout and the trial table).
  function colorWord(nm) {
    if (nm < VISIBLE) return "ultraviolet";
    if (nm < 450) return "violet";
    if (nm < 495) return "blue";
    if (nm < 570) return "green";
    if (nm < 590) return "yellow";
    if (nm < 620) return "orange";
    return "red";
  }

  // ---- Worked answers, each step from the rounded result of the step before ----
  // Light of nm nanometers: meters, frequency and photon energy, with the common mistakes the choices are built from:
  //   meters: nine (kept 10⁻⁹ after moving the decimal), eleven (moved the exponent the wrong way), up (× 10⁹)
  //   frequency: flip (λ ÷ c), times (c × λ), nm (used nanometers)
  //   energy: divide (h ÷ ν), lambda (h × λ), nm (from the frequency in nanometers)
  function light(nm) {
    const man = (nm / 100).toFixed(2), m = meters(nm);
    const metersText = {right: man + " × 10⁻⁷ m", nine: man + " × 10⁻⁹ m", eleven: man + " × 10⁻¹¹ m", up: man + " × 10¹¹ m"};
    const nu = round3(C / m);
    const frequency = {right: sci(nu) + " s⁻¹", flip: sci(m / C) + " s⁻¹", times: sci(C * m) + " s⁻¹", nm: sci(C / nm) + " s⁻¹"};
    const e = round3(H * nu);
    const energy = {right: sci(e) + " J", divide: sci(H / nu) + " J", lambda: sci(H * m) + " J", nm: sci(H * round3(C / nm)) + " J"};
    return {nm, meters: metersText, frequency, energy, nu, e};
  }
  // The kinetic energy of each electron for light of nm on a metal, from the rounded ν and the table ν₀:
  //   right: h(ν − ν₀); forgot: hν alone; added: h(ν + ν₀); swap: h(ν₀ − ν), a negative energy.
  // diff is ν − ν₀ worked out on the 3-significant-figure values. split is hν − hν₀ with each term rounded first.
  function kinetic(id, nm) {
    const L = light(nm), n0 = nu0(id);
    const diff = (Math.round(L.nu / 1e12) - Math.round(n0 / 1e12)) * 1e12;
    const ke = round3(H * diff), split = round3(L.e - round3(H * n0));
    return {nu: L.nu, nu0: n0, diff, ke, split, e0: round3(H * n0),
      text: {right: sci(ke) + " J", forgot: L.energy.right, added: sci(H * (L.nu + n0)) + " J", swap: sci(-H * diff) + " J",
        diff: sci(diff) + " s⁻¹", nu0: sci(n0) + " s⁻¹", e0: sci(round3(H * n0)) + " J"}};
  }
  // A part 3 wavelength for a metal keeps 3 significant figures and gives the same answer both ways.
  function goodTest(id, nm) {
    const k = kinetic(id, nm);
    return nm >= 300 && k.nu < 1e15 && k.diff >= 1e14 - 1 && sci(k.ke) === sci(k.split);
  }
  function tests(id) {
    const out = [];
    for (let nm = 300; nm <= MAX; nm += 10) if (goodTest(id, nm)) out.push(nm);
    return out;
  }
  // Part 4 and the Lab check use a longer wavelength that frees no electrons from Metal X: 30 to 120 nm past λ₀, a
  // multiple of 10 nm, never past 700 nm.
  function longs(id) {
    const out = [], t = METALS[id].threshold;
    for (let nm = Math.ceil((t + 30) / 10) * 10; nm <= Math.min(MAX, t + 120); nm += 10) out.push(nm);
    return out;
  }

  // One run: Metal X, then the part 3 wavelength, then the long wavelength, drawn in that order.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const metal = UNKNOWNS[int(rand, 0, UNKNOWNS.length - 1)];
    const t = tests(metal), l = longs(metal);
    return {seed, metal, test: t[int(rand, 0, t.length - 1)], long: l[int(rand, 0, l.length - 1)]};
  }
  // Identify Metal X from a threshold frequency: right, or the chosen metal's own ν₀ to compare.
  function identify(run, pick) { return pick === run.metal ? {ok: true} : {ok: false, nu0: nu0(pick)}; }
  // Record a threshold: the lamp's wavelength is the longest that still frees electrons from the metal.
  function judgeThreshold(id, nm) {
    if (!ejects(id, nm)) return {ok: false, why: "none"};
    if (nm < MAX && ejects(id, nm + 1)) return {ok: false, why: "longer"};
    return {ok: true};
  }

  const api = Object.freeze({C, H, MIN, MAX, VISIBLE, LEVELS, PER_LEVEL, METALS, ORDER, KNOWN, UNKNOWNS, BAR_TOP,
    normalizeSeed, random, sci, round3, meters, nu0, ejects, reading, speed, barFraction, lightColor, colorWord, light,
    kinetic, tests, longs, generate, identify, judgeThreshold});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="photoelectric-lab"]');
  if (root) root.addEventListener("zsa-pe:request-model", event => event.detail.receive(api));
}());
