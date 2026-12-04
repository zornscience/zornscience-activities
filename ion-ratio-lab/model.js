(function () {
  "use strict";
  // Ion Ratio Lab: the science, with no DOM. Runs in Node (module.exports) for the unit tests and in the page through
  // the "zsa-ir:request-model" event on the root. No random numbers of its own, no clock and no storage: the only
  // random part, the Part 3 round, comes from a seed (mulberry32), so a teacher can open the same round with ?seed=.
  //
  // The lesson (Chemistry Unit 3, Lewis Structures): metals give their valence electrons to nonmetals until every
  // nonmetal has an octet. Electrons lost = electrons gained, so the charges add to zero, and the formula is the
  // smallest whole-number ratio of the ions. Mg gives 2 at a time and N takes 3 at a time, so 3 Mg and 2 N: Mg3N2.
  //
  // Formulas are written here with Unicode subscript digits (Mg₃N₂) and charges with superscripts (Mg²⁺, N³⁻); the
  // page turns every run of them into true <sub> and <sup> elements, and Copy my data keeps them as they are.

  // Main group elements that form one common ion. valence = valence electrons; charge = the ion's charge.
  const ELEMENTS = Object.freeze({
    li: Object.freeze({id: "li", symbol: "Li", group: 1, valence: 1, charge: 1, metal: true}),
    na: Object.freeze({id: "na", symbol: "Na", group: 1, valence: 1, charge: 1, metal: true}),
    k: Object.freeze({id: "k", symbol: "K", group: 1, valence: 1, charge: 1, metal: true}),
    mg: Object.freeze({id: "mg", symbol: "Mg", group: 2, valence: 2, charge: 2, metal: true}),
    ca: Object.freeze({id: "ca", symbol: "Ca", group: 2, valence: 2, charge: 2, metal: true}),
    al: Object.freeze({id: "al", symbol: "Al", group: 13, valence: 3, charge: 3, metal: true}),
    n: Object.freeze({id: "n", symbol: "N", group: 15, valence: 5, charge: -3, metal: false}),
    p: Object.freeze({id: "p", symbol: "P", group: 15, valence: 5, charge: -3, metal: false}),
    o: Object.freeze({id: "o", symbol: "O", group: 16, valence: 6, charge: -2, metal: false}),
    s: Object.freeze({id: "s", symbol: "S", group: 16, valence: 6, charge: -2, metal: false}),
    f: Object.freeze({id: "f", symbol: "F", group: 17, valence: 7, charge: -1, metal: false}),
    cl: Object.freeze({id: "cl", symbol: "Cl", group: 17, valence: 7, charge: -1, metal: false}),
    br: Object.freeze({id: "br", symbol: "Br", group: 17, valence: 7, charge: -1, metal: false}),
    i: Object.freeze({id: "i", symbol: "I", group: 17, valence: 7, charge: -1, metal: false})
  });
  const METALS = Object.freeze(["li", "na", "k", "mg", "ca", "al"]);
  const NONMETALS = Object.freeze(["n", "p", "o", "s", "f", "cl", "br", "i"]);
  // Part 1 (move the electrons) follows the lesson's notes and examples; Part 2 (fit the cutouts) uses new pairs,
  // including one with equal charges, where two of each also fit, and the 3+ and 2− pair.
  const ELECTRON_PAIRS = Object.freeze(["na-cl", "mg-cl", "k-s", "mg-n"]);
  const CUTOUT_PAIRS = Object.freeze(["ca-o", "al-cl", "li-n", "al-o"]);
  const ROUND = 6;          // Part 3: compounds in a round
  const MAX_ATOMS = 4;      // Part 1: atoms of each element on the bench
  const MAX_PIECES = 6;     // Part 2: cutouts of each ion on the bench

  const SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const sub = n => String(n).split("").map(d => SUB[+d]).join("");
  const sup = n => String(n).split("").map(d => SUP[+d]).join("");
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

  function split(pair) { const [m, x] = pair.split("-"); return {metal: ELEMENTS[m], nonmetal: ELEMENTS[x]}; }
  // The ion's symbol with its charge: Na⁺, Mg²⁺, Cl⁻, N³⁻ (a charge of 1 is written as the sign alone).
  function ion(id) {
    const e = ELEMENTS[id], size = Math.abs(e.charge);
    return e.symbol + (size === 1 ? "" : sup(size)) + (e.charge > 0 ? "⁺" : "⁻");
  }
  // The formula for any counts, metal first, no subscript of 1: formula("mg-n", 3, 2) = "Mg₃N₂".
  function formula(pair, m, x) {
    const {metal, nonmetal} = split(pair);
    return metal.symbol + (m === 1 ? "" : sub(m)) + nonmetal.symbol + (x === 1 ? "" : sub(x));
  }
  // The smallest whole-number ratio of the ions: the counts that make the charges add to zero.
  function ratio(pair) {
    const {metal, nonmetal} = split(pair), a = metal.charge, b = -nonmetal.charge, g = gcd(a, b);
    return {m: b / g, x: a / g};
  }
  function answer(pair) { const r = ratio(pair); return formula(pair, r.m, r.x); }
  // The total charge of m metal ions and x nonmetal ions, and the check written out: "2(+3) + 3(−2) = 0".
  function total(pair, m, x) { const {metal, nonmetal} = split(pair); return m * metal.charge + x * nonmetal.charge; }
  function signed(n) { return n > 0 ? "+" + n : n < 0 ? "−" + Math.abs(n) : "0"; }
  function chargeCheck(pair, m, x) {
    const {metal, nonmetal} = split(pair);
    const term = (count, charge) => (count === 1 ? "" : count) + "(" + signed(charge) + ")";
    return term(m, metal.charge) + " + " + term(x, nonmetal.charge) + " = " + signed(total(pair, m, x));
  }
  // Electrons that move in the smallest formula: Mg₃N₂ moves 6.
  function electrons(pair) { const r = ratio(pair); return r.m * split(pair).metal.charge; }

  // ---- Part 1: moving electrons one at a time ----
  // A bench holds m metal atoms and x nonmetal atoms. Each metal atom keeps the valence electrons it has not given
  // yet; each nonmetal atom counts the electrons it has gained. One move takes one electron from metal atom i to
  // nonmetal atom j, if i has one left and j has an open spot (fewer than 8 valence electrons).
  function bench(pair, m, x) {
    const {metal, nonmetal} = split(pair);
    return {pair, metals: Array.from({length: m}, () => metal.valence), gained: Array.from({length: x}, () => 0)};
  }
  function need(state, j) { return 8 - split(state.pair).nonmetal.valence - state.gained[j]; }
  // Returns "moved", "empty" (the metal has no electron left) or "full" (the nonmetal has no open spot).
  function move(state, i, j) {
    if (!(state.metals[i] > 0)) return "empty";
    if (!(need(state, j) > 0)) return "full";
    state.metals[i] -= 1;
    state.gained[j] += 1;
    return "moved";
  }
  function lost(state) { const v = split(state.pair).metal.valence; return state.metals.reduce((s, left) => s + v - left, 0); }
  function gainedTotal(state) { return state.gained.reduce((s, g) => s + g, 0); }
  // Where the bench stands: balanced (every metal atom is an ion and every nonmetal has an octet), or stuck because
  // electrons are left with nowhere to go ("add-nonmetal"), or open spots are left with no electrons to fill them
  // ("add-metal"), or still in progress ("moving").
  function status(state) {
    const left = state.metals.reduce((s, n) => s + n, 0);
    const open = state.gained.reduce((s, g, j) => s + need(state, j), 0);
    if (!left && !open) return "balanced";
    if (left && !open) return "add-nonmetal";
    if (!left && open) return "add-metal";
    return "moving";
  }
  // The smallest counts are the ratio; a balanced bench with more atoms is a multiple of it.
  function smallest(pair, m, x) { const r = ratio(pair); return m === r.m && x === r.x; }

  // ---- Choices for a formula: the right one and three common mistakes ----
  // Each choice is [formula, key]; key is null for the right one. The mistakes: one of each atom ("one"), the
  // subscripts the wrong way round ("swap"), the charges copied without reducing ("unreduced"), a multiple of the
  // right ratio ("double"), and near misses ("near") to make up four.
  function choices(pair) {
    const {metal, nonmetal} = split(pair), a = metal.charge, b = -nonmetal.charge, r = ratio(pair);
    const list = [[r.m, r.x, null], [r.x, r.m, "swap"], [b, a, "unreduced"], [1, 1, "one"], [2 * r.m, 2 * r.x, "double"],
      [r.m + 1, r.x, "near"], [r.m, r.x + 1, "near"], [r.m + 1, r.x + 1, "near"]];
    const seen = new Set(), out = [];
    list.forEach(([m, x, key]) => {
      const f = formula(pair, m, x);
      if (out.length >= 4 || seen.has(f)) return;
      seen.add(f);
      out.push({formula: f, m, x, key});
    });
    return out;
  }

  // ---- Part 3: a seeded round ----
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
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // The shape of a pair's ratio, so a round mixes them: "1:1", "1:2" (2:1 too), "1:3" (3:1 too) and "2:3" (3:2 too).
  function kind(pair) { const r = ratio(pair); return [Math.min(r.m, r.x), Math.max(r.m, r.x)].join(":"); }
  const KINDS = Object.freeze(["1:1", "1:2", "1:3", "2:3"]);
  const BANK = Object.freeze(METALS.flatMap(m => NONMETALS.map(x => m + "-" + x))
    .filter(p => ELECTRON_PAIRS.indexOf(p) < 0 && CUTOUT_PAIRS.indexOf(p) < 0));
  // Six compounds: one of each kind of ratio first, then two more, never the same metal more than twice or a pair
  // from Parts 1 and 2, in a shuffled order.
  function generate(seedValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new Error("Bad seed: " + seedValue);
    const rand = random(seed), pool = shuffle(BANK, rand), picked = [];
    const metalCount = p => picked.filter(q => q.split("-")[0] === p.split("-")[0]).length;
    const ok = p => picked.indexOf(p) < 0 && metalCount(p) < 2;
    KINDS.forEach(k => { const p = pool.find(q => kind(q) === k && ok(q)); picked.push(p); });
    pool.forEach(p => { if (picked.length < ROUND && ok(p)) picked.push(p); });
    return {seed, round: shuffle(picked, rand)};
  }

  const api = Object.freeze({ELEMENTS, METALS, NONMETALS, ELECTRON_PAIRS, CUTOUT_PAIRS, ROUND, MAX_ATOMS, MAX_PIECES,
    BANK, KINDS, sub, sup, gcd, split, ion, formula, ratio, answer, total, signed, chargeCheck, electrons, bench, need,
    move, lost, gainedTotal, status, smallest, choices, normalizeSeed, random, kind, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="ion-ratio-lab"]');
  if (root) root.addEventListener("zsa-ir:request-model", event => event.detail.receive(api));
}());
