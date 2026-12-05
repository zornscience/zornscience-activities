(function () {
  "use strict";
  // Codon Translator and Mutation Lab: the genetic code, the gene generator, transcription, translation, mutations and
  // the classifier. Pure functions only: no DOM, no clock and no Math.random. Every random draw comes from the seed, so
  // the same seed and level always give the same gene. Runs in Node (module.exports) for the unit tests and in the page
  // through the one-use "codon-model" event on the root.
  //
  // Strands are strings written 5' to 3' for the coding strand and the mRNA, with the template strand written under
  // them base by base (3' to 5'), as in the Biology 9.5 Transcription lesson: template TAC gives mRNA AUG.
  //
  // The model's simplifications (also in About this model): a gene is 18 bases, a start codon, four codons and a stop
  // codon. The ribosome starts at the first base of the gene. If that codon is not AUG, no protein is made. It reads
  // three bases at a time until a stop codon or the end of the message. Only one mutation is made at a time.

  const DNA = Object.freeze(["A", "T", "G", "C"]);
  const RNA = Object.freeze(["A", "U", "G", "C"]);
  const STOP = "Stop";
  // The standard genetic code, by first base (rows), second base (columns) and third base (U, C, A, G in each box).
  const ORDER = "UCAG";
  const BOXES = {
    UU: ["Phe", "Phe", "Leu", "Leu"], UC: ["Ser", "Ser", "Ser", "Ser"], UA: ["Tyr", "Tyr", STOP, STOP], UG: ["Cys", "Cys", STOP, "Trp"],
    CU: ["Leu", "Leu", "Leu", "Leu"], CC: ["Pro", "Pro", "Pro", "Pro"], CA: ["His", "His", "Gln", "Gln"], CG: ["Arg", "Arg", "Arg", "Arg"],
    AU: ["Ile", "Ile", "Ile", "Met"], AC: ["Thr", "Thr", "Thr", "Thr"], AA: ["Asn", "Asn", "Lys", "Lys"], AG: ["Ser", "Ser", "Arg", "Arg"],
    GU: ["Val", "Val", "Val", "Val"], GC: ["Ala", "Ala", "Ala", "Ala"], GA: ["Asp", "Asp", "Glu", "Glu"], GG: ["Gly", "Gly", "Gly", "Gly"]
  };
  const CODE = {};
  Object.keys(BOXES).forEach(pair => ORDER.split("").forEach((third, i) => { CODE[pair + third] = BOXES[pair][i]; }));
  Object.freeze(CODE);
  const CODONS = Object.freeze(Object.keys(CODE).sort());
  const AMINO_ACIDS = Object.freeze(["Ala", "Arg", "Asn", "Asp", "Cys", "Gln", "Glu", "Gly", "His", "Ile", "Leu", "Lys", "Met", "Phe", "Pro", "Ser", "Thr", "Trp", "Tyr", "Val"]);
  const STOP_DNA = Object.freeze(["TAA", "TAG", "TGA"]);
  const GENE_LENGTH = 18;
  const CODON_COUNT = 6;
  const CLASSES = Object.freeze(["silent", "missense", "nonsense", "frameshift", "inFrame"]);
  const TRAITS = Object.freeze(["bright", "dim", "none"]);
  // Level 1: substitutions only (guided). Levels 2 and 3: substitutions, insertions and deletions of 1 or 3 bases.
  // Level 3 adds three challenge cards per gene.
  const LEVELS = Object.freeze({
    1: Object.freeze({types: ["sub"], sizes: [1], cards: 0}),
    2: Object.freeze({types: ["sub", "ins", "del"], sizes: [1, 3], cards: 0}),
    3: Object.freeze({types: ["sub", "ins", "del"], sizes: [1, 3], cards: 3})
  });
  const CARDS = Object.freeze(["silent", "missense", "nonsense", "longer", "noProtein", "addOne", "dim", "shiftKeep3", "shiftEarlyStop"]);
  const MAX_ATTEMPTS = 5000;

  function normalizeSeed(value) {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" && value.trim() === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return (Math.trunc(n) % 4294967296 + 4294967296) % 4294967296;
  }
  function normalizeLevel(value) {
    const n = Number(value);
    return n === 2 || n === 3 ? n : 1;
  }
  // mulberry32: a small, well-tested 32-bit generator (the same one the other seeded labs use).
  function random(seed) {
    let state = seed >>> 0;
    return function () {
      state = (state + 0x6D2B79F5) >>> 0;
      let n = Math.imul(state ^ state >>> 15, state | 1);
      n ^= n + Math.imul(n ^ n >>> 7, n | 61);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }
  function pick(rand, list) { return list[Math.floor(rand() * list.length)]; }
  function shuffle(rand, list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const x = out[i]; out[i] = out[j]; out[j] = x; }
    return out;
  }

  // ---- Base pairing, transcription and translation ----
  const DNA_PAIR = Object.freeze({A: "T", T: "A", G: "C", C: "G"});
  const RNA_FROM_TEMPLATE = Object.freeze({A: "U", T: "A", G: "C", C: "G"});
  const RNA_PAIR = Object.freeze({A: "U", U: "A", G: "C", C: "G"});
  function templateOf(coding) { return coding.split("").map(b => DNA_PAIR[b]).join(""); }
  // RNA polymerase reads the template and adds the RNA base that pairs with each one (U, never T).
  function rnaPartner(templateBase) { return RNA_FROM_TEMPLATE[templateBase]; }
  function transcribe(template) { return template.split("").map(rnaPartner).join(""); }
  function anticodon(codon) { return codon.split("").map(b => RNA_PAIR[b]).join(""); }
  function aminoAcid(codon) { return CODE[codon]; }
  function translate(mrna) {
    const out = {started: mrna.slice(0, 3) === "AUG", codons: [], chain: [], ended: "noStart", leftover: ""};
    if (!out.started) return out;
    let i = 0;
    for (; i + 3 <= mrna.length; i += 3) {
      const codon = mrna.slice(i, i + 3), aa = CODE[codon];
      out.codons.push({codon, aa, at: i});
      if (aa === STOP) { out.ended = "stop"; return out; }
      out.chain.push(aa);
    }
    out.ended = "end";
    out.leftover = mrna.slice(i);
    return out;
  }
  // The message cut into codons from the first base, even past a stop (to show the reading frame). A last piece of one
  // or two bases (left over after a frameshift) is kept as its own piece.
  function frame(mrna) {
    const list = [];
    for (let i = 0; i < mrna.length; i += 3) list.push(mrna.slice(i, i + 3));
    return list;
  }

  // ---- Mutations ----
  // {type: "sub", at, base}: replace the coding strand base at index at (0 to 17).
  // {type: "ins", at, bases}: insert bases (1 or 3) after the first at bases. at is 1 to 15: between two bases, from
  // after the first base to just before the stop codon. (An insertion inside the stop codon can rebuild the same stop,
  // which would be a frameshift that changes nothing, so the model does not offer it.)
  // {type: "del", at, size}: delete size bases (1 or 3) starting at index at.
  function size(m) { return m.type === "sub" ? 1 : m.type === "ins" ? m.bases.length : m.size; }
  function valid(coding, m, level) {
    const rules = LEVELS[normalizeLevel(level)];
    if (!m || rules.types.indexOf(m.type) < 0) return false;
    const n = coding.length;
    if (m.type === "sub") return Number.isInteger(m.at) && m.at >= 0 && m.at < n && DNA.indexOf(m.base) >= 0 && m.base !== coding[m.at];
    if (m.type === "ins") return Number.isInteger(m.at) && m.at >= 1 && m.at <= n - 3 && typeof m.bases === "string" && rules.sizes.indexOf(m.bases.length) >= 0 && m.bases.split("").every(b => DNA.indexOf(b) >= 0);
    return Number.isInteger(m.at) && rules.sizes.indexOf(m.size) >= 0 && m.at >= 0 && m.at + m.size <= n;
  }
  function apply(coding, m) {
    if (m.type === "sub") return coding.slice(0, m.at) + m.base + coding.slice(m.at + 1);
    if (m.type === "ins") return coding.slice(0, m.at) + m.bases + coding.slice(m.at);
    return coding.slice(0, m.at) + coding.slice(m.at + m.size);
  }
  // Every mutation a level allows on a gene (for the challenge check and the tests).
  function allMutations(coding, level) {
    const rules = LEVELS[normalizeLevel(level)], out = [];
    for (let at = 0; at < coding.length; at++) DNA.forEach(base => { if (base !== coding[at]) out.push({type: "sub", at, base}); });
    if (rules.types.indexOf("ins") >= 0) {
      const triples = [];
      DNA.forEach(a => DNA.forEach(b => DNA.forEach(c => triples.push(a + b + c))));
      for (let at = 1; at <= coding.length - 3; at++) {
        DNA.forEach(bases => out.push({type: "ins", at, bases}));
        if (rules.sizes.indexOf(3) >= 0) triples.forEach(bases => out.push({type: "ins", at, bases}));
      }
      for (let at = 0; at < coding.length; at++) rules.sizes.forEach(n => { if (at + n <= coding.length) out.push({type: "del", at, size: n}); });
    }
    return out;
  }

  // ---- Comparing chains ----
  // Substitutions and frameshifts compare the chains bead by bead from the start, because the ribosome reads them in
  // the same reading frame position by position. An in-frame insertion or deletion adds or removes whole codons, so its
  // chains are lined up with the fewest changes (an edit distance), and the beads after it are not counted as changed.
  // Each slot is {kind: "same" | "changed" | "added" | "missing", old, new}.
  function positional(a, b) {
    const out = [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (i >= b.length) out.push({kind: "missing", old: a[i], new: null});
      else if (i >= a.length) out.push({kind: "added", old: null, new: b[i]});
      else out.push({kind: a[i] === b[i] ? "same" : "changed", old: a[i], new: b[i]});
    }
    return out;
  }
  function aligned(a, b) {
    const d = [];
    for (let i = 0; i <= a.length; i++) { d.push([]); for (let j = 0; j <= b.length; j++) d[i].push(i === 0 ? j : j === 0 ? i : 0); }
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    const out = [];
    let i = a.length, j = b.length;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
        out.unshift({kind: a[i - 1] === b[j - 1] ? "same" : "changed", old: a[i - 1], new: b[j - 1]}); i--; j--;
      } else if (j > 0 && d[i][j] === d[i][j - 1] + 1) { out.unshift({kind: "added", old: null, new: b[j - 1]}); j--; }
      else { out.unshift({kind: "missing", old: a[i - 1], new: null}); i--; }
    }
    return out;
  }
  function bucket(count) { return Math.min(count, 4); }

  // ---- The classifier ----
  // frameshift: an insertion or deletion of a number of bases not divisible by 3.
  // nonsense: otherwise, the new chain ends at a stop codon earlier than the original (a new stop codon).
  // inFrame: otherwise, an insertion or deletion of 3 bases (whole codons added or removed; not a frameshift).
  // silent / missense: a substitution whose codon still codes for the same amino acid (or a stop for a stop), or for a
  // different one. A start codon change (no protein) and a stop codon change to an amino acid (stop lost) are missense
  // with a note. Notes: startLost, stopLost (no stop codon in the message: the ribosome reaches the end), earlyStop.
  function analyze(gene, m) {
    const coding = apply(gene.coding, m), template = templateOf(coding), mrna = transcribe(template);
    const result = translate(mrna), before = gene.result.chain, n = size(m);
    const shift = m.type !== "sub" && n % 3 !== 0;
    const slots = m.type !== "sub" && !shift ? aligned(before, result.chain) : positional(before, result.chain);
    const changed = slots.filter(s => s.kind !== "same").length;
    const notes = [];
    if (!result.started) notes.push("startLost");
    if (result.started && result.ended === "end") notes.push("stopLost");
    // An early stop: a new stop codon ends the chain before its original length. The ribosome stops before the place the
    // original stop codon moved to (or the original stop codon was changed), and the chain is shorter. An in-frame
    // deletion makes the chain shorter but still ends at the original stop codon, so it is not an early stop.
    const stopAt = result.ended === "stop" ? result.codons[result.codons.length - 1].at : -1;
    const moved = originalStopAt(gene.coding.length - 3, m);
    const earlyStop = result.started && stopAt >= 0 && result.chain.length < before.length && (moved === null || stopAt < moved);
    if (earlyStop) notes.push("earlyStop");
    let type;
    if (shift) type = "frameshift";
    else if (earlyStop) type = "nonsense";
    else if (m.type !== "sub") type = "inFrame";
    else {
      const k = Math.floor(m.at / 3), old = gene.mrna.slice(k * 3, k * 3 + 3), now = mrna.slice(k * 3, k * 3 + 3);
      type = CODE[old] === CODE[now] ? "silent" : "missense";
    }
    // Codons in the new reading frame that differ from the original codon in the same place (or have no partner).
    // For a frameshift this marks every codon after the change, so students see the frame shift.
    const oldFrame = frame(gene.mrna), newFrame = frame(mrna);
    const changedCodons = [];
    if (m.type !== "sub" && !shift) {
      // In-frame: only the codons that the change touched (the new ones between the matching codons on each side).
      let left = 0, right = 0;
      while (left < Math.min(oldFrame.length, newFrame.length) && oldFrame[left] === newFrame[left]) left++;
      while (right < Math.min(oldFrame.length, newFrame.length) - left && oldFrame[oldFrame.length - 1 - right] === newFrame[newFrame.length - 1 - right]) right++;
      for (let k = left; k < newFrame.length - right; k++) changedCodons.push(k);
    } else newFrame.forEach((codon, k) => { if (codon !== oldFrame[k]) changedCodons.push(k); });
    return {mutation: m, size: n, coding, template, mrna, result, slots, changed, bucket: bucket(changed), type, notes,
      changedCodons, firstChange: firstChangedBase(gene.coding, coding), trait: trait(result, changed, earlyStop)};
  }
  // Where the original stop codon (first base at index stop) is after the mutation, or null if the mutation changed it.
  function originalStopAt(stop, m) {
    if (m.type === "sub") return m.at >= stop ? null : stop;
    if (m.type === "ins") return m.at <= stop ? stop + m.bases.length : null;
    return m.at + m.size <= stop ? stop - m.size : null;
  }
  function firstChangedBase(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i;
  }
  // The made-up glow protein: the same chain glows brightly; one changed, added or missing amino acid (or a lost stop
  // codon) glows dimly; no protein, a chain cut short by an early stop, or two or more changes do not glow.
  function trait(result, changed, earlyStop) {
    if (!result.started || earlyStop) return "none";
    if (changed === 0) return result.ended === "stop" ? "bright" : "dim";
    return changed === 1 ? "dim" : "none";
  }

  // ---- Challenge cards (level 3) ----
  const CARD_TESTS = Object.freeze({
    silent: a => a.type === "silent",
    // The missense card wants an ordinary missense change: not the start codon (no protein) or the stop codon (stop lost).
    missense: a => a.type === "missense" && a.notes.length === 0,
    nonsense: a => a.type === "nonsense",
    longer: a => a.result.started && a.result.chain.length > a.base.length,
    noProtein: a => !a.result.started,
    addOne: a => a.type === "inFrame" && a.result.chain.length === a.base.length + 1,
    dim: a => a.trait === "dim",
    shiftKeep3: a => a.type === "frameshift" && a.result.chain.length >= 3 && a.result.chain.slice(0, 3).join() === a.base.slice(0, 3).join(),
    shiftEarlyStop: a => a.type === "frameshift" && a.notes.indexOf("earlyStop") >= 0
  });
  function meets(gene, card, a) { return CARD_TESTS[card](Object.assign({base: gene.result.chain}, a)); }
  function solutions(gene, card, level) {
    return allMutations(gene.coding, level || 3).filter(m => meets(gene, card, analyze(gene, m)));
  }

  // ---- Translation choices ----
  // The right amino acid and three others a student might read by mistake: codons one base away first.
  function choices(rand, codon) {
    const right = CODE[codon], near = [];
    for (let i = 0; i < 3; i++) RNA.forEach(b => {
      if (b === codon[i]) return;
      const aa = CODE[codon.slice(0, i) + b + codon.slice(i + 1)];
      if (aa !== right && near.indexOf(aa) < 0) near.push(aa);
    });
    const others = shuffle(rand, near);
    AMINO_ACIDS.concat([STOP]).forEach(aa => { if (aa !== right && others.indexOf(aa) < 0) others.push(aa); });
    return shuffle(rand, [right].concat(others.slice(0, 3)));
  }

  // ---- The gene generator ----
  const SENSE = CODONS.filter(c => CODE[c] !== STOP && c !== "AUG");
  function check(gene) {
    const problems = [], c = gene.coding;
    if (c.length !== GENE_LENGTH) problems.push("length");
    if (c.slice(0, 3) !== "ATG") problems.push("start");
    if (STOP_DNA.indexOf(c.slice(15)) < 0) problems.push("end");
    const r = gene.result;
    if (!r.started || r.ended !== "stop" || r.chain.length !== CODON_COUNT - 1) problems.push("early stop");
    if (new Set(r.chain.slice(1)).size !== CODON_COUNT - 2 || r.chain.slice(1).indexOf("Met") >= 0) problems.push("repeats");
    // The chances a student needs: a silent, a nonsense and a missense substitution exist, and a 1-base frameshift
    // can make an early stop (so every kind of result can happen at levels 2 and 3).
    const subs = allMutations(c, 1).map(m => analyze(gene, m));
    ["silent", "nonsense", "missense"].forEach(type => { if (!subs.some(a => a.type === type)) problems.push("no " + type); });
    if (gene.level > 1) {
      const shifts = allMutations(c, 2).filter(m => m.type !== "sub" && size(m) === 1).map(m => analyze(gene, m));
      if (!shifts.some(a => a.notes.indexOf("earlyStop") >= 0)) problems.push("no early stop frameshift");
      if (shifts.some(a => a.changed === 0 && a.result.ended === "stop")) problems.push("frameshift without a change");
    }
    return problems;
  }
  function generate(seed, level) {
    const s = normalizeSeed(seed);
    if (s === null) throw new Error("Bad seed");
    const lv = normalizeLevel(level);
    const rand = random(s ^ (lv * 0x9E3779B1));
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const middle = [];
      while (middle.length < CODON_COUNT - 2) {
        const codon = pick(rand, SENSE);
        if (middle.every(x => CODE[x] !== CODE[codon])) middle.push(codon);
      }
      const coding = "ATG" + middle.map(x => x.replace(/U/g, "T")).join("") + pick(rand, STOP_DNA);
      const template = templateOf(coding), mrna = transcribe(template);
      const gene = {seed: s, level: lv, coding, template, mrna, result: translate(mrna), cards: []};
      if (check(gene).length) continue;
      gene.chain = gene.result.chain.slice();
      gene.options = gene.result.codons.map(x => choices(rand, x.codon));
      if (LEVELS[lv].cards) {
        const ready = shuffle(rand, CARDS).filter(card => solutions(gene, card, lv).length > 0);
        if (ready.length < LEVELS[lv].cards) continue;
        gene.cards = ready.slice(0, LEVELS[lv].cards);
      }
      return gene;
    }
    throw new Error("No valid gene for seed " + s + " level " + lv);
  }

  const api = Object.freeze({DNA, RNA, STOP, CODE, CODONS, ORDER, AMINO_ACIDS, STOP_DNA, GENE_LENGTH, CODON_COUNT, CLASSES, TRAITS, LEVELS, CARDS,
    normalizeSeed, normalizeLevel, random, templateOf, rnaPartner, transcribe, anticodon, aminoAcid, translate, frame,
    size, valid, apply, allMutations, analyze, bucket, positional, aligned, trait, meets, solutions, choices, check, generate});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="codon-lab"]');
  if (root) root.addEventListener("codon-model", event => event.detail.receive(api), {once: true});
}());
