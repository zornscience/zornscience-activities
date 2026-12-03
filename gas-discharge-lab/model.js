(function () {
  "use strict";
  // Gas Discharge Tube Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open the
  // same unknown tubes with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-gd:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // A high-voltage power supply makes the gas in a sealed discharge tube glow. A spectroscope spreads the glow into its
  // line spectrum on a scale from 400 to 700 nm. The lines are the brightest visible lines of each gas, rounded to the
  // nearest nanometer, and match the Chemistry lesson Emission Spectra: hydrogen 410, 434, 486, 656; helium 447, 471,
  // 492, 502, 588, 668; mercury 405, 436, 546, 577, 579; sodium the yellow pair near 589 (drawn as a pair, read as
  // 589). Neon has dozens of visible lines; nine strong ones at least 5 nm apart are kept (all are strong Ne I lines in the NIST
  // Handbook of Basic Atomic Spectroscopic Data, rounded; 633 stands for the 632.8 and 633.4 nm pair).
  // Unknown A is one of the five gases. Unknown B is a mix of two of the other four, so knowing A does not give B away.
  //
  // Light equations as in the lesson: c = λν and E = hν, with c = 2.998 × 10⁸ m/s and h = 6.626 × 10⁻³⁴ J·s, and every
  // answer to 3 significant figures.

  const C = 2.998e8, H = 6.626e-34;
  const MIN = 400, MAX = 700;
  // Each line: [wavelength in nm, brightness from 0 to 1, color word]. pair: drawn as a close pair, read as one line.
  const GASES = Object.freeze({
    h: Object.freeze({id: "h", symbol: "H", glow: "#d86ad0", lines: Object.freeze([[410, 0.4, "violet"], [434, 0.55, "blue violet"], [486, 0.8, "blue green"], [656, 1, "red"]])}),
    he: Object.freeze({id: "he", symbol: "He", glow: "#f6b18f", lines: Object.freeze([[447, 0.6, "blue"], [471, 0.35, "light blue"], [492, 0.35, "cyan"], [502, 0.55, "green"], [588, 1, "yellow"], [668, 0.6, "red"]])}),
    ne: Object.freeze({id: "ne", symbol: "Ne", glow: "#ff5b2e", lines: Object.freeze([[540, 0.3, "green"], [585, 0.75, "yellow"], [594, 0.6, "orange"], [607, 0.6, "orange"], [614, 0.65, "orange"], [633, 0.7, "red"], [640, 1, "red"], [651, 0.6, "red"], [693, 0.45, "deep red"]])}),
    hg: Object.freeze({id: "hg", symbol: "Hg", glow: "#a8b7ff", lines: Object.freeze([[405, 0.55, "violet"], [436, 0.9, "blue"], [546, 1, "green"], [577, 0.6, "yellow"], [579, 0.6, "yellow"]])}),
    na: Object.freeze({id: "na", symbol: "Na", glow: "#ffb02e", pair: 589, lines: Object.freeze([[589, 1, "yellow"]])})
  });
  const ORDER = Object.freeze(["h", "he", "ne", "hg", "na"]);
  // Hydrogen's visible lines and the drop that makes each one (all end on n = 2).
  const DROPS = Object.freeze({410: 6, 434: 5, 486: 4, 656: 3});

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
  // Every pair of gases, in a fixed order.
  function pairs(ids) {
    const out = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push([ids[i], ids[j]]);
    return out;
  }

  // One run: Unknown A (one gas) and Unknown B (two of the other four gases), drawn in that order.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const a = ORDER[int(rand, 0, ORDER.length - 1)];
    const rest = ORDER.filter(id => id !== a);
    const b = pairs(rest)[int(rand, 0, 5)];
    return {seed, a, b: b.slice()};
  }
  // The gases in a tube: a known gas ("h"...), or Unknown A ("a") or B ("b") of a run.
  function contents(run, tube) { return tube === "a" ? [run.a] : tube === "b" ? run.b.slice() : [tube]; }
  // The lines of a tube, sorted by wavelength: {nm, rel, color, gas}. Two gases can have lines 1 nm apart (helium 588
  // and sodium 589); both stay.
  function lines(run, tube) {
    const out = [];
    contents(run, tube).forEach(id => GASES[id].lines.forEach(l => out.push({nm: l[0], rel: l[1], color: l[2], gas: id})));
    return out.sort((x, y) => x.nm - y.nm);
  }
  const wavelengths = (run, tube) => lines(run, tube).map(l => l.nm);
  // The line under the marker: within 1 nm, the nearest (the shorter wavelength on a tie), or null.
  function lineAt(run, tube, marker) {
    let best = null;
    lines(run, tube).forEach(l => {
      const d = Math.abs(l.nm - marker);
      if (d <= 1 && (best === null || d < Math.abs(best.nm - marker))) best = l;
    });
    return best;
  }
  // The next line to the right (dir 1) or left (dir -1) of the marker, or null at the end of the scale.
  function nextLine(run, tube, marker, dir) {
    const all = wavelengths(run, tube);
    if (dir > 0) { const f = all.find(nm => nm > marker); return f === undefined ? null : f; }
    const back = all.filter(nm => nm < marker);
    return back.length ? back[back.length - 1] : null;
  }
  // The glow of a tube: the average of its gases' glow colors.
  function glow(run, tube) {
    const ids = contents(run, tube);
    const rgb = ids.map(id => [1, 3, 5].map(i => parseInt(GASES[id].glow.slice(i, i + 2), 16)));
    const mix = [0, 1, 2].map(k => Math.round(rgb.reduce((s, c) => s + c[k], 0) / rgb.length));
    return "#" + mix.map(v => v.toString(16).padStart(2, "0")).join("");
  }
  // The color of light of one wavelength, for drawing a line (an approximation of the visible spectrum).
  function lineColor(nm) {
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

  // Identify a tube. picks: the gases chosen. Returns {ok} or, when wrong, the reason: a chosen gas has a line the tube
  // does not have ({why: "missing", gas, nm}), a line of the tube is not explained ({why: "extra", nm}), or the wrong
  // number of gases ({why: "count"}). One missing line rules a gas out, as in the lesson.
  function identify(run, tube, picks) {
    const truth = contents(run, tube).slice().sort(), chosen = picks.slice().sort();
    if (chosen.length !== truth.length) return {ok: false, why: "count"};
    if (chosen.join() === truth.join()) return {ok: true};
    const have = wavelengths(run, tube);
    for (const id of chosen) {
      const miss = GASES[id].lines.find(l => have.indexOf(l[0]) < 0);
      if (miss) return {ok: false, why: "missing", gas: id, nm: miss[0]};
    }
    const explained = new Set();
    chosen.forEach(id => GASES[id].lines.forEach(l => explained.add(l[0])));
    return {ok: false, why: "extra", nm: have.find(nm => !explained.has(nm))};
  }
  // A line of a gas that another tube does not have (for feedback that rules a gas out).
  function missingLine(run, tube, id) {
    const have = wavelengths(run, tube);
    const l = GASES[id].lines.find(x => have.indexOf(x[0]) < 0);
    return l ? l[0] : null;
  }
  // The brightest line of a gas (Part 3 finds the energy of the brightest line of Unknown A).
  function brightest(id) { return GASES[id].lines.reduce((best, l) => l[1] > best[1] ? l : best)[0]; }

  // ---- Numbers to 3 significant figures, written as on the lesson page: 4.57 × 10¹⁴ ----
  const SUP = {"-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹"};
  function parts(x) {
    let exp = Math.floor(Math.log10(Math.abs(x)));
    let man = Math.round(x / Math.pow(10, exp) * 100) / 100;
    if (man >= 10) { man = man / 10; exp += 1; }
    return {man: man.toFixed(2), exp};
  }
  function sci(x) { const p = parts(x); return p.man + " × 10" + String(p.exp).split("").map(ch => SUP[ch]).join(""); }
  // The value a student gets after rounding to 3 significant figures (used for the next step, as in the lesson).
  function round3(x) { const p = parts(x); return Number(p.man) * Math.pow(10, p.exp); }

  // The light equations for one line, each step from the rounded result of the step before (as in the lesson's worked
  // examples), and the common mistakes the choices are built from:
  //   meters: nine (kept 10⁻⁹ after moving the decimal), eleven (moved the exponent the wrong way), up (× 10⁹)
  //   frequency: flip (λ ÷ c), times (c × λ), nm (used nanometers)
  //   energy: divide (h ÷ ν), lambda (h × λ), nm (from the frequency in nanometers)
  function light(nm) {
    const man = (nm / 100).toFixed(2);
    const m = nm * 1e-9;
    const meters = {right: man + " × 10⁻⁷ m", nine: man + " × 10⁻⁹ m", eleven: man + " × 10⁻¹¹ m", up: man + " × 10¹¹ m"};
    const nu = round3(C / m);
    const frequency = {right: sci(nu) + " s⁻¹", flip: sci(m / C) + " s⁻¹", times: sci(C * m) + " s⁻¹", nm: sci(C / nm) + " s⁻¹"};
    const energy = {right: sci(H * nu) + " J", divide: sci(H / nu) + " J", lambda: sci(H * m) + " J", nm: sci(H * round3(C / nm)) + " J"};
    return {nm, meters, frequency, energy, nu, e: round3(H * nu), direct: round3(H * C / m)};
  }

  const api = Object.freeze({C, H, MIN, MAX, GASES, ORDER, DROPS, normalizeSeed, random, pairs, generate, contents, lines,
    wavelengths, lineAt, nextLine, glow, lineColor, identify, missingLine, brightest, sci, round3, light});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="gas-discharge-lab"]');
  if (root) root.addEventListener("zsa-gd:request-model", event => event.detail.receive(api));
}());
