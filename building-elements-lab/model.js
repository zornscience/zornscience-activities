(function () {
  "use strict";
  // Building Elements Lab: the science, with no DOM. Each run comes from a seed (mulberry32), so a teacher can open
  // the same atoms with ?seed=. Runs in Node (module.exports) for the unit tests and in the page through the
  // "zsa-be:request-model" event on the root. No random numbers of its own, no clock and no storage.
  //
  // Atoms with atomic numbers 1 to 36 (hydrogen to krypton), so the sublevels are 1s to 4p. Electrons fill the
  // sublevels in the filling order of the Chemistry lesson Orbital Filling Diagrams (Aufbau principle, the diagonal
  // rule): 1s 2s 2p 3s 3p 4s 3d 4p. In a diagram each orbital is one box that holds at most 2 electrons with opposite
  // spins (Pauli exclusion principle), and in a sublevel with more than one box each box gets one electron, all
  // pointing up, before any box gets a second (Hund's rule). Chromium and copper are the two exceptions in this range:
  // their measured ground states are [Ar] 4s¹ 3d⁵ and [Ar] 4s¹ 3d¹⁰ (Chemistry lesson Ions and Exceptions).
  //
  // A diagram is a list with one entry per box, in sublevel order (1s, 2s, the three 2p boxes, ... the three 4p
  // boxes): 0 (empty), 1 (one electron, spin up) or 2 (a pair, opposite spins). The page lets a box hold only these
  // three states, so a diagram always follows the Pauli exclusion principle; check() looks for the Aufbau principle,
  // Hund's rule and the electron count.
  //
  // Each run builds three atoms, one from each pool, always drawn in the same order:
  //   first: boron to fluorine (period 2, 2p is partly filled): build its nucleus (most common isotope) and its
  //          diagram from 1s.
  //   second: aluminum to chlorine, potassium or calcium (period 3 p-block, or 4s): its diagram starts with the 10
  //          electrons of neon filled in; then its full electron configuration.
  //   third: scandium to bromine except chromium and copper (4s, 3d and 4p): its diagram starts with the 18 electrons
  //          of argon filled in; then its full configuration and its noble gas notation.
  // The exception question is always chromium.

  // Symbol, English name, and the mass number of the most common isotope (NIST abundances).
  const TABLE = [
    ["H", "Hydrogen", 1], ["He", "Helium", 4], ["Li", "Lithium", 7], ["Be", "Beryllium", 9], ["B", "Boron", 11],
    ["C", "Carbon", 12], ["N", "Nitrogen", 14], ["O", "Oxygen", 16], ["F", "Fluorine", 19], ["Ne", "Neon", 20],
    ["Na", "Sodium", 23], ["Mg", "Magnesium", 24], ["Al", "Aluminum", 27], ["Si", "Silicon", 28], ["P", "Phosphorus", 31],
    ["S", "Sulfur", 32], ["Cl", "Chlorine", 35], ["Ar", "Argon", 40], ["K", "Potassium", 39], ["Ca", "Calcium", 40],
    ["Sc", "Scandium", 45], ["Ti", "Titanium", 48], ["V", "Vanadium", 51], ["Cr", "Chromium", 52], ["Mn", "Manganese", 55],
    ["Fe", "Iron", 56], ["Co", "Cobalt", 59], ["Ni", "Nickel", 58], ["Cu", "Copper", 63], ["Zn", "Zinc", 64],
    ["Ga", "Gallium", 69], ["Ge", "Germanium", 74], ["As", "Arsenic", 75], ["Se", "Selenium", 80], ["Br", "Bromine", 79],
    ["Kr", "Krypton", 84]
  ];
  const ELEMENTS = Object.freeze(TABLE.map(([symbol, name, mass], i) => Object.freeze({z: i + 1, symbol, name, mass})));
  const MAX_Z = ELEMENTS.length;   // 36
  const MAX_N = 50;                // neutrons on the free build stepper (krypton-86 has 50)
  // Sublevels in filling order, with their number of boxes (orbitals).
  const SUBLEVELS = Object.freeze([
    {id: "1s", n: 1, type: "s", boxes: 1}, {id: "2s", n: 2, type: "s", boxes: 1}, {id: "2p", n: 2, type: "p", boxes: 3},
    {id: "3s", n: 3, type: "s", boxes: 1}, {id: "3p", n: 3, type: "p", boxes: 3}, {id: "4s", n: 4, type: "s", boxes: 1},
    {id: "3d", n: 3, type: "d", boxes: 5}, {id: "4p", n: 4, type: "p", boxes: 3}
  ].map(s => Object.freeze(Object.assign(s, {cap: s.boxes * 2}))));
  // Where each sublevel's boxes start in a diagram.
  const START = Object.freeze(SUBLEVELS.reduce((list, s, i) => list.concat(i === 0 ? 0 : list[i - 1] + SUBLEVELS[i - 1].boxes), []));
  const BOXES = START[START.length - 1] + SUBLEVELS[SUBLEVELS.length - 1].boxes;   // 18
  // Noble gases used as cores: [symbol, atomic number].
  const CORES = Object.freeze([["He", 2], ["Ne", 10], ["Ar", 18]]);
  // Measured ground states that break the filling order (electrons per sublevel, in filling order).
  const EXCEPTIONS = Object.freeze({24: [2, 2, 6, 2, 6, 1, 5, 0], 29: [2, 2, 6, 2, 6, 1, 10, 0]});
  const POOLS = Object.freeze({
    first: Object.freeze([5, 6, 7, 8, 9]),
    second: Object.freeze([13, 14, 15, 16, 17, 19, 20]),
    third: Object.freeze([21, 22, 23, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35])
  });
  // The cores filled in before the student starts each diagram (electrons).
  const PREFILL = Object.freeze({first: 0, second: 10, third: 18});

  const element = z => ELEMENTS[z - 1] || null;

  // Electrons per sublevel by the filling order alone.
  function filling(electrons) {
    let left = electrons;
    return SUBLEVELS.map(s => { const k = Math.min(s.cap, Math.max(0, left)); left -= k; return k; });
  }
  // The ground state of a neutral atom: the filling order, with chromium and copper as measured.
  function ground(z) { return (EXCEPTIONS[z] || filling(z)).slice(); }
  // A diagram from electrons per sublevel, following Hund's rule (singles first, all spin up, then pairs).
  function diagramOf(counts) {
    const boxes = new Array(BOXES).fill(0);
    SUBLEVELS.forEach((s, i) => {
      for (let b = 0; b < s.boxes; b++) boxes[START[i] + b] = (counts[i] > b ? 1 : 0) + (counts[i] > s.boxes + b ? 1 : 0);
    });
    return boxes;
  }
  // Electrons per sublevel in a diagram.
  function countsOf(boxes) { return SUBLEVELS.map((s, i) => boxes.slice(START[i], START[i] + s.boxes).reduce((a, b) => a + b, 0)); }
  const total = boxes => boxes.reduce((a, b) => a + b, 0);
  const unpaired = boxes => boxes.filter(b => b === 1).length;
  // The boxes of a sublevel, by index in SUBLEVELS.
  const boxesOf = (boxes, i) => boxes.slice(START[i], START[i] + SUBLEVELS[i].boxes);

  // A diagram checked against the three rules and a number of electrons. Returns {ok: true} or the first problem:
  //   {key: "aufbau", sub, room}: an electron in sub while an earlier sublevel, room, still has space
  //   {key: "hund", sub}: a pair in sub while one of its boxes is empty
  //   {key: "few" | "many", have, need}: the rules are followed, but the count is wrong
  function check(boxes, need) {
    const counts = countsOf(boxes);
    for (let i = 0; i < SUBLEVELS.length; i++) {
      if (!counts[i]) continue;
      const room = SUBLEVELS.findIndex((s, j) => j < i && counts[j] < s.cap);
      if (room >= 0) return {ok: false, key: "aufbau", sub: SUBLEVELS[i].id, room: SUBLEVELS[room].id};
    }
    for (let i = 0; i < SUBLEVELS.length; i++) {
      const b = boxesOf(boxes, i);
      if (b.includes(2) && b.includes(0)) return {ok: false, key: "hund", sub: SUBLEVELS[i].id};
    }
    const have = total(boxes);
    if (have < need) return {ok: false, key: "few", have, need};
    if (have > need) return {ok: false, key: "many", have, need};
    return {ok: true};
  }

  // ---- Electrons that place themselves (the + and - electron buttons of free build) ----
  // Ground state of an atom with z protons and e electrons. A positive ion loses its highest energy level first (4p, then
  // 4s, then 3d), so iron 2+ is [Ar] 3d6, not [Ar] 4s2 3d4 (Chemistry lesson Ions and Exceptions).
  const LEAVE = ["4p", "4s", "3d", "3p", "3s", "2p", "2s", "1s"].map(id => SUBLEVELS.findIndex(s => s.id === id));
  function ionGround(z, e) {
    if (e > z || !z) return filling(e);
    const c = ground(z);
    let out = z - e;
    LEAVE.forEach(i => { const k = Math.min(out, c[i]); c[i] -= k; out -= k; });
    return c;
  }
  const same = (a, b) => a.every((k, i) => k === b[i]);
  const paired = boxes => SUBLEVELS.some((s, i) => { const b = boxesOf(boxes, i); return b.includes(2) && b.includes(0); });
  // The ground state in any order of the boxes: the boxes of a sublevel have the same energy, so carbon's two 2p electrons
  // can be in any two of them.
  const isGround = (boxes, z) => same(countsOf(boxes), ionGround(z, total(boxes))) && !paired(boxes);
  // The arrangements the + and - buttons make, with each sublevel filled from its first box.
  const placedGround = (boxes, z) => same(boxes, diagramOf(ionGround(z, total(boxes))));
  const placedFilling = boxes => same(boxes, diagramOf(filling(total(boxes))));
  // One more electron: up the filling order, and into the measured ground state when the atom becomes neutral. An
  // arrangement the student made another way is kept, and the electron goes in the lowest sublevel with room.
  function addElectron(boxes, z) {
    const e = total(boxes);
    if (e >= MAX_Z) return boxes.slice();
    if (placedFilling(boxes)) return diagramOf(e + 1 === z ? ground(z) : filling(e + 1));
    if (placedGround(boxes, z)) return diagramOf(ionGround(z, e + 1));
    const next = boxes.slice(), counts = countsOf(boxes), i = SUBLEVELS.findIndex((s, k) => counts[k] < s.cap);
    const group = boxesOf(boxes, i), b = group.includes(0) ? group.indexOf(0) : group.indexOf(1);
    next[START[i] + b] += 1;
    return next;
  }
  // One electron fewer: the electron that leaves the ground state, or the last one of any other arrangement.
  function removeElectron(boxes, z) {
    const e = total(boxes);
    if (!e) return boxes.slice();
    if (placedGround(boxes, z)) return diagramOf(e - 1 === z ? ground(z) : ionGround(z, e - 1));
    if (placedFilling(boxes)) return diagramOf(filling(e - 1));
    const next = boxes.slice(), counts = countsOf(boxes), i = counts.reduce((at, k, j) => k > 0 ? j : at, 0);
    const group = boxesOf(boxes, i), b = group.includes(2) ? group.lastIndexOf(2) : group.lastIndexOf(1);
    next[START[i] + b] -= 1;
    return next;
  }

  // ---- Writing configurations ----
  const SUP = {"0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹"};
  const sup = n => String(n).split("").map(c => SUP[c]).join("");
  // Sublevels with their counts, in filling order, as written in the lessons: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶".
  // list is [[sublevel id, count], ...] so a mistake can be written in any order or with any label.
  const write = list => list.filter(([, k]) => k > 0).map(([id, k]) => id + sup(k)).join(" ");
  const pairs = counts => SUBLEVELS.map((s, i) => [s.id, counts[i]]);
  const config = counts => write(pairs(counts));
  // The noble gas core of a neutral atom: the largest noble gas with fewer electrons. None for hydrogen and helium.
  function coreOf(z) { return CORES.filter(([, n]) => n < z).pop() || null; }
  function noble(z, counts) {
    const c = counts || ground(z), core = coreOf(z);
    if (!core) return config(c);
    const inCore = filling(core[1]);
    return "[" + core[0] + "] " + write(pairs(c.map((k, i) => k - inCore[i])));
  }
  // Isotope in hyphen notation, with the name from a translator: "Nitrogen-14".
  const isotope = (z, mass, name) => (name || element(z).name) + "-" + mass;
  // A charge as on the lesson pages: 2+, 1−, or 0.
  const charge = q => q === 0 ? "0" : Math.abs(q) + (q > 0 ? "+" : "−");

  // ---- Runs ----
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
  // One run: {seed, first, second, third}, each {z, symbol, name, mass, protons, neutrons}.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed);
    const pick = pool => element(pool[Math.floor(rand() * pool.length)]);
    const atom = e => Object.freeze(Object.assign({protons: e.z, neutrons: e.mass - e.z}, e));
    return Object.freeze({seed, first: atom(pick(POOLS.first)), second: atom(pick(POOLS.second)), third: atom(pick(POOLS.third))});
  }

  // ---- The checks: each right answer and its common mistakes (the wrong choices) ----
  // A configuration that adds up to one electron too few (or one too many when the last sublevel has only one).
  function offByOne(z) {
    const c = ground(z), last = c.reduce((at, k, i) => k > 0 ? i : at, 0);
    if (c[last] > 1) c[last] -= 1; else c[last] += 1;
    return {text: config(c), electrons: c.reduce((a, b) => a + b, 0)};
  }
  // The full configuration of the second atom. Mistakes:
  //   count: the superscripts add up to the wrong number of electrons
  //   order: a sublevel out of the filling order (3d before 4s for potassium and calcium; 3s skipped for Al to Cl,
  //          so 3p takes its electrons, and for chlorine holds 7, more than it can)
  //   overfill: 2p written with 8 electrons and 3s left out (2p holds at most 6)
  function secondConfig(z) {
    const c = ground(z), list = pairs(c);
    const order = z >= 19
      ? write(list.slice(0, 5).concat([["3d", c[5]]]))
      : write(list.slice(0, 3).concat([["3p", c[3] + c[4]]]));
    const over = write(list.map(([id, k]) => id === "2p" ? [id, 8] : id === "3s" ? [id, 0] : [id, k]));
    return {right: config(c), mistakes: {count: offByOne(z).text, order, overfill: over}};
  }
  // The full configuration of the third atom. Mistakes:
  //   count: the superscripts add up to the wrong number of electrons
  //   order: 3d before 4s for scandium to zinc (4s left out, so 3d takes its electrons); 3d left out for gallium to
  //          bromine (4p right after 4s, 10 electrons short)
  //   label: the d sublevel after 4s written as 4d instead of 3d
  function thirdConfig(z) {
    const c = ground(z), list = pairs(c);
    // Leaving out 4s puts its 2 electrons in 3d, and past 10 (zinc) the extra go on to 4p, so no sublevel is overfilled.
    const d = c[5] + c[6];
    const order = z <= 30
      ? write(list.slice(0, 5).concat([["3d", Math.min(d, 10)]], d > 10 ? [["4p", d - 10]] : []))
      : write(list.filter(([id]) => id !== "3d"));
    const label = write(list.map(([id, k]) => [id === "3d" ? "4d" : id, k]));
    return {right: config(c), mistakes: {count: offByOne(z).text, order, label}};
  }
  // The noble gas notation of the third atom. Mistakes (from the lesson Noble Gas Notation):
  //   double: the core's electrons written again after [Ar]
  //   small: the core is neon, a noble gas from an earlier row
  //   after: the core is krypton, which comes after the atom
  function thirdNoble(z) {
    const c = ground(z), rest = noble(z).replace(/^\[Ar\] /, "");
    return {right: noble(z), mistakes: {double: "[Ar] 3s² 3p⁶ " + rest, small: "[Ne] " + rest, after: "[Kr] " + rest}, counts: c};
  }
  // The neutrons of an isotope from its mass number and atomic number.
  const neutrons = (mass, z) => mass - z;

  const api = Object.freeze({ELEMENTS, MAX_Z, MAX_N, SUBLEVELS, START, BOXES, CORES, EXCEPTIONS, POOLS, PREFILL,
    element, filling, ground, diagramOf, countsOf, total, unpaired, boxesOf, check, ionGround, isGround, addElectron, removeElectron, sup, write, pairs, config, coreOf,
    noble, isotope, charge, normalizeSeed, random, generate, offByOne, secondConfig, thirdConfig, thirdNoble, neutrons});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="building-elements-lab"]');
  if (root) root.addEventListener("zsa-be:request-model", event => event.detail.receive(api));
}());
