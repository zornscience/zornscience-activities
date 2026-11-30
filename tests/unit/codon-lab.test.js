"use strict";
// Codon Translator and Mutation Lab: the genetic code, transcription, translation, the gene generator and the
// classifier. Expected answers come from an independent reference in this file: the standard code written as the NCBI
// one-letter table (not the model's boxes), the mRNA made by swapping T for U on the coding strand (not through the
// template), and a classifier and counter written separately from the model's.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../codon-lab/model.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// ---- An independent reference -------------------------------------------------------------------------------------
const NCBI = {
  aas: "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG",
  b1: "TTTTTTTTTTTTTTTTCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAGGGGGGGGGGGGGGGG",
  b2: "TTTTCCCCAAAAGGGGTTTTCCCCAAAAGGGGTTTTCCCCAAAAGGGGTTTTCCCCAAAAGGGG",
  b3: "TCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAGTCAG"
};
const THREE = {A: "Ala", R: "Arg", N: "Asn", D: "Asp", C: "Cys", Q: "Gln", E: "Glu", G: "Gly", H: "His", I: "Ile", L: "Leu", K: "Lys",
  M: "Met", F: "Phe", P: "Pro", S: "Ser", T: "Thr", W: "Trp", Y: "Tyr", V: "Val", "*": "Stop"};
const REF_CODE = {};
for (let i = 0; i < 64; i++) REF_CODE[(NCBI.b1[i] + NCBI.b2[i] + NCBI.b3[i]).replace(/T/g, "U")] = THREE[NCBI.aas[i]];
const toRna = dna => dna.replace(/T/g, "U");
function refTranslate(rna) {
  if (!rna.startsWith("AUG")) return {started: false, chain: [], stop: false};
  const chain = [];
  for (let i = 0; i + 3 <= rna.length; i += 3) {
    const aa = REF_CODE[rna.substr(i, 3)];
    if (aa === "Stop") return {started: true, chain, stop: true, at: i};
    chain.push(aa);
  }
  return {started: true, chain, stop: false};
}
function refApply(dna, mu) {
  const a = dna.split("");
  if (mu.type === "sub") a[mu.at] = mu.base;
  else if (mu.type === "ins") a.splice(mu.at, 0, ...mu.bases.split(""));
  else a.splice(mu.at, mu.size);
  return a.join("");
}
// Where each base of the mutated gene came from: its index in the original gene, or -1 for a new or changed base.
function origins(length, mu) {
  const a = Array.from({length}, (_, i) => i);
  if (mu.type === "sub") a[mu.at] = -1;
  else if (mu.type === "ins") a.splice(mu.at, 0, ...mu.bases.split("").map(() => -1));
  else a.splice(mu.at, mu.size);
  return a;
}
function editDistance(a, b) {
  let prev = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    prev = cur;
  }
  return prev[b.length];
}
// Classify the way the 9.7 lesson defines the types, with this lab's two extra rules written down in the README.
function reference(dna, mu) {
  const before = refTranslate(toRna(dna)), after = refTranslate(toRna(refApply(dna, mu)));
  const n = mu.type === "sub" ? 1 : mu.type === "ins" ? mu.bases.length : mu.size;
  const indel = mu.type !== "sub";
  let changed;
  if (indel && n % 3 === 0) changed = editDistance(before.chain, after.chain);
  else {
    changed = Math.abs(before.chain.length - after.chain.length);
    for (let i = 0; i < Math.min(before.chain.length, after.chain.length); i++) if (before.chain[i] !== after.chain[i]) changed++;
  }
  // A new stop codon: the stop that ends the chain is not the original stop codon's three bases (15, 16, 17), unchanged.
  const from = origins(dna.length, mu);
  const kept = from.join().includes("15,16,17") ? from.indexOf(15) : -1;
  const early = after.started && after.stop && after.chain.length < before.chain.length && (kept < 0 || after.at < kept);
  let type;
  if (indel && n % 3) type = "frameshift";
  else if (early) type = "nonsense";
  else if (indel) type = "inFrame";
  else {
    const k = mu.at - mu.at % 3;
    type = REF_CODE[toRna(dna.substr(k, 3))] === REF_CODE[toRna(refApply(dna, mu).substr(k, 3))] ? "silent" : "missense";
  }
  let trait;
  if (!after.started || early) trait = "none";
  else if (changed === 0) trait = after.stop ? "bright" : "dim";
  else trait = changed === 1 ? "dim" : "none";
  return {type, changed, trait, startLost: !after.started, stopLost: after.started && !after.stop, early, chain: after.chain};
}
// A gene object like the generator's, for hand-written genes.
function geneOf(coding) {
  const mrna = m.transcribe(m.templateOf(coding));
  return {seed: 0, level: 3, coding, template: m.templateOf(coding), mrna, result: m.translate(mrna), cards: []};
}

const genes = {1: [], 2: [], 3: []};
for (const level of [1, 2, 3]) for (let seed = 0; seed < (level === 3 ? 60 : 150); seed++) genes[level].push(m.generate(seed * 7919 + level, level));
const all = genes[1].concat(genes[2], genes[3]);

// ---- The genetic code ---------------------------------------------------------------------------------------------
test("codon: all 64 codons match the standard genetic code (NCBI table 1)", () => {
  assert.equal(m.CODONS.length, 64);
  assert.deepEqual(Object.keys(m.CODE).sort(), Object.keys(REF_CODE).sort());
  for (const codon of Object.keys(REF_CODE)) assert.equal(m.aminoAcid(codon), REF_CODE[codon], codon);
  const stops = m.CODONS.filter(c => m.CODE[c] === m.STOP).sort();
  assert.deepEqual(stops, ["UAA", "UAG", "UGA"]);
  assert.equal(new Set(Object.values(m.CODE).filter(aa => aa !== m.STOP)).size, 20);
  assert.deepEqual([...m.AMINO_ACIDS].sort(), [...new Set(Object.values(REF_CODE).filter(aa => aa !== "Stop"))].sort());
  // Codons for each amino acid, as the lesson says: Met and Trp have one, Leu, Ser and Arg have six.
  const count = aa => m.CODONS.filter(c => m.CODE[c] === aa).length;
  assert.equal(count("Met"), 1); assert.equal(count("Trp"), 1);
  for (const aa of ["Leu", "Ser", "Arg"]) assert.equal(count(aa), 6, aa);
});
test("codon: every codon translates after a start codon, and stops end the chain", () => {
  for (const codon of m.CODONS) {
    const r = m.translate("AUG" + codon + "UAA");
    if (REF_CODE[codon] === "Stop") { assert.deepEqual(r.chain, ["Met"]); assert.equal(r.ended, "stop"); assert.equal(r.codons.length, 2); }
    else { assert.deepEqual(r.chain, ["Met", REF_CODE[codon]]); assert.equal(r.ended, "stop"); }
    // Without AUG at the start there is no protein.
    if (codon !== "AUG") assert.equal(m.translate(codon + "AUGUAA").started, false);
  }
  assert.deepEqual(m.translate("AUGUUUGG").chain, ["Met", "Phe"]);
  assert.equal(m.translate("AUGUUUGG").ended, "end");
  assert.equal(m.translate("AUGUUUGG").leftover, "GG");
});
test("codon: base pairing, transcription and anticodons for every base and codon", () => {
  assert.deepEqual(["A", "T", "G", "C"].map(m.rnaPartner), ["U", "A", "C", "G"]);
  for (const codon of m.CODONS) {
    const dna = codon.replace(/U/g, "T");
    assert.equal(m.transcribe(m.templateOf(dna)), codon);
    const anti = m.anticodon(codon);
    for (let i = 0; i < 3; i++) assert.ok(["AU", "UA", "GC", "CG"].includes(codon[i] + anti[i]), codon + " " + anti);
  }
  // The lesson's worked examples (9.5 and 9.6).
  assert.equal(m.transcribe("TACCGACTCAAATTTGCAACCATT"), "AUGGCUGAGUUUAAACGUUGGUAA");
  assert.equal(m.templateOf("ATGGCTGAGTTTAAACGTTGGTAA"), "TACCGACTCAAATTTGCAACCATT");
  assert.deepEqual(m.translate("AUGGCUGAGUUUAAACGUUGGUAA").chain, ["Met", "Ala", "Glu", "Phe", "Lys", "Arg", "Trp"]);
  assert.deepEqual(["AUG", "GCU", "GAG", "UUU"].map(m.anticodon), ["UAC", "CGA", "CUC", "AAA"]);
});

// ---- The generator ------------------------------------------------------------------------------------------------
test("codon: every gene is 18 bases, starts with ATG, has no early stop and ends in a stop codon (many seeds)", () => {
  for (const g of all) {
    assert.deepEqual(m.check(g), [], g.seed + " " + g.level);
    assert.equal(g.coding.length, 18);
    assert.ok(g.coding.startsWith("ATG"));
    assert.ok(["TAA", "TAG", "TGA"].includes(g.coding.slice(15)), g.coding);
    const ref = refTranslate(toRna(g.coding));
    assert.ok(ref.stop);
    assert.equal(ref.chain.length, 5, g.coding);
    // No stop codon in frame before the last codon.
    for (let i = 0; i < 15; i += 3) assert.notEqual(REF_CODE[toRna(g.coding.substr(i, 3))], "Stop", g.coding);
    assert.deepEqual(g.chain, ref.chain);
    assert.equal(g.mrna, toRna(g.coding));
    assert.equal(g.template, g.coding.split("").map(b => ({A: "T", T: "A", G: "C", C: "G"})[b]).join(""));
    // Four different amino acids after Met, so every bead in the chain is different.
    assert.equal(new Set(g.chain).size, 5);
  }
});
test("codon: the same seed and level give the same gene; seeds are unsigned 32-bit; no Math.random or clock", () => {
  assert.deepEqual(m.generate(12345, 2), m.generate(12345, 2));
  assert.deepEqual(m.generate(-1, 1), m.generate(4294967295, 1));
  assert.deepEqual(m.generate("42", 3), m.generate(42, 3));
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed(null), null);
  assert.equal(m.normalizeSeed(0), 0);
  assert.throws(() => m.generate("abc", 1));
  assert.equal(m.normalizeLevel("7"), 1); assert.equal(m.normalizeLevel("3"), 3);
  const source = read("codon-lab/model.js");
  assert.doesNotMatch(source.replace(/\/\/.*$/gm, ""), /Math\.random|Date\.|performance\.|crypto/);
  // Different seeds give different genes.
  assert.ok(new Set(genes[1].map(g => g.coding)).size > 140);
});
test("codon: each translation question offers the right amino acid and three others, all different", () => {
  for (const g of all) {
    assert.equal(g.options.length, 6);
    g.options.forEach((list, k) => {
      const right = REF_CODE[g.mrna.substr(k * 3, 3)];
      assert.equal(list.length, 4);
      assert.equal(new Set(list).size, 4);
      assert.ok(list.includes(right), g.coding + " " + k);
      list.forEach(aa => assert.ok(aa === "Stop" || m.AMINO_ACIDS.includes(aa), aa));
    });
  }
});
test("codon: every gene allows silent, missense and nonsense substitutions, and level 2 and 3 genes a frameshift early stop", () => {
  for (const g of all) {
    const subs = m.allMutations(g.coding, 1).map(mu => reference(g.coding, mu).type);
    for (const type of ["silent", "missense", "nonsense"]) assert.ok(subs.includes(type), g.coding + " " + type);
    if (g.level > 1) {
      const shifts = m.allMutations(g.coding, 2).filter(mu => mu.type !== "sub" && m.size(mu) === 1).map(mu => reference(g.coding, mu));
      assert.ok(shifts.some(r => r.type === "frameshift" && r.early), g.coding);
      // Every 1-base insertion or deletion changes the chain or loses the stop codon.
      assert.ok(shifts.every(r => r.changed > 0 || r.stopLost || r.startLost), g.coding);
    }
  }
});

// ---- Mutations and the classifier ---------------------------------------------------------------------------------
test("codon: which mutations each level allows", () => {
  const c = "ATGGCTGAGTTTAAATAA";
  assert.ok(m.valid(c, {type: "sub", at: 0, base: "C"}, 1));
  assert.ok(!m.valid(c, {type: "sub", at: 0, base: "A"}, 1), "same base");
  assert.ok(!m.valid(c, {type: "sub", at: 18, base: "A"}, 1));
  assert.ok(!m.valid(c, {type: "ins", at: 3, bases: "A"}, 1), "level 1 is substitutions only");
  assert.ok(m.valid(c, {type: "ins", at: 3, bases: "A"}, 2));
  assert.ok(m.valid(c, {type: "ins", at: 15, bases: "CCC"}, 2));
  assert.ok(!m.valid(c, {type: "ins", at: 0, bases: "A"}, 2), "not before the gene");
  assert.ok(!m.valid(c, {type: "ins", at: 16, bases: "A"}, 2), "not inside the stop codon");
  assert.ok(!m.valid(c, {type: "ins", at: 3, bases: "AA"}, 2), "1 or 3 bases");
  assert.ok(!m.valid(c, {type: "ins", at: 3, bases: "AU"}, 2), "DNA letters only");
  assert.ok(m.valid(c, {type: "del", at: 17, size: 1}, 2));
  assert.ok(m.valid(c, {type: "del", at: 15, size: 3}, 3));
  assert.ok(!m.valid(c, {type: "del", at: 16, size: 3}, 3));
  assert.ok(!m.valid(c, {type: "del", at: 3, size: 2}, 3));
  assert.equal(m.allMutations(c, 1).length, 54);
  assert.equal(m.allMutations(c, 2).filter(x => x.type === "ins").length, 15 * (4 + 64));
  assert.equal(m.allMutations(c, 2).filter(x => x.type === "del").length, 18 + 16);
  assert.ok(m.allMutations(c, 3).every(x => m.valid(c, x, 3)));
});
test("codon: named cases from the 9.7 lesson rules, one for every type and edge case", () => {
  // ATG GCT GAG TTT AAA TAA = Met-Ala-Glu-Phe-Lys
  const g = geneOf("ATGGCTGAGTTTAAATAA");
  const cases = [
    [{type: "sub", at: 8, base: "A"}, "silent", 0, "bright", [], "Met-Ala-Glu-Phe-Lys"],
    [{type: "sub", at: 7, base: "T"}, "missense", 1, "dim", [], "Met-Ala-Val-Phe-Lys"],
    [{type: "sub", at: 12, base: "T"}, "nonsense", 1, "none", ["earlyStop"], "Met-Ala-Glu-Phe"],
    [{type: "sub", at: 6, base: "T"}, "nonsense", 3, "none", ["earlyStop"], "Met-Ala"],
    [{type: "sub", at: 2, base: "A"}, "missense", 5, "none", ["startLost"], ""],
    [{type: "sub", at: 15, base: "C"}, "missense", 1, "dim", ["stopLost"], "Met-Ala-Glu-Phe-Lys-Gln"],
    [{type: "sub", at: 16, base: "G"}, "silent", 0, "bright", [], "Met-Ala-Glu-Phe-Lys"],
    // Frameshift that makes an early stop: AUG UGC UGA.
    [{type: "ins", at: 3, bases: "T"}, "frameshift", 4, "none", ["earlyStop"], "Met-Cys"],
    // Frameshift that removes the stop codon: AUG GUG AGU UUA AAU AA.
    [{type: "del", at: 4, size: 1}, "frameshift", 4, "none", ["stopLost"], "Met-Val-Ser-Leu-Asn"],
    // Frameshift in the start codon: no protein.
    [{type: "del", at: 1, size: 1}, "frameshift", 5, "none", ["startLost"], ""],
    // Deleting the last base keeps every amino acid but loses the stop codon.
    [{type: "del", at: 17, size: 1}, "frameshift", 0, "dim", ["stopLost"], "Met-Ala-Glu-Phe-Lys"],
    // In-frame: 3 bases add or remove one amino acid and keep the reading frame.
    [{type: "ins", at: 6, bases: "CCC"}, "inFrame", 1, "dim", [], "Met-Ala-Pro-Glu-Phe-Lys"],
    [{type: "del", at: 3, size: 3}, "inFrame", 1, "dim", [], "Met-Glu-Phe-Lys"],
    [{type: "del", at: 4, size: 3}, "inFrame", 1, "dim", [], "Met-Glu-Phe-Lys"],
    [{type: "ins", at: 4, bases: "AAA"}, "inFrame", 2, "none", [], "Met-Glu-Thr-Glu-Phe-Lys"],
    // An in-frame insertion of a stop codon is nonsense.
    [{type: "ins", at: 6, bases: "TAG"}, "nonsense", 3, "none", ["earlyStop"], "Met-Ala"],
    // Deleting the whole stop codon in frame.
    [{type: "del", at: 15, size: 3}, "inFrame", 0, "dim", ["stopLost"], "Met-Ala-Glu-Phe-Lys"],
    // Inserting a stop codon just before the stop: the same chain.
    [{type: "ins", at: 15, bases: "TGA"}, "inFrame", 0, "bright", [], "Met-Ala-Glu-Phe-Lys"]
  ];
  for (const [mu, type, changed, trait, notes, chain] of cases) {
    const a = m.analyze(g, mu), label = JSON.stringify(mu);
    assert.equal(a.type, type, label);
    assert.equal(a.changed, changed, label);
    assert.equal(a.bucket, Math.min(changed, 4), label);
    assert.equal(a.trait, trait, label);
    assert.deepEqual(a.notes, notes, label);
    assert.equal(a.result.chain.join("-"), chain, label);
  }
});
test("codon: the classifier, the count and the trait agree with the reference for every mutation of many genes", () => {
  let checked = 0;
  const seen = new Set();
  for (const g of genes[3].slice(0, 25).concat(genes[1].slice(0, 25))) {
    for (const mu of m.allMutations(g.coding, 3)) {
      const a = m.analyze(g, mu), r = reference(g.coding, mu), label = g.coding + " " + JSON.stringify(mu);
      assert.equal(a.type, r.type, label);
      assert.equal(a.changed, r.changed, label);
      assert.equal(a.trait, r.trait, label);
      assert.deepEqual(a.result.chain, r.chain, label);
      assert.equal(a.notes.includes("startLost"), r.startLost, label);
      assert.equal(a.notes.includes("stopLost"), r.stopLost, label);
      assert.equal(a.notes.includes("earlyStop"), r.early, label);
      assert.equal(a.coding, refApply(g.coding, mu));
      assert.equal(a.mrna, toRna(a.coding));
      seen.add(a.type + ":" + a.notes.join(","));
      checked++;
    }
  }
  assert.ok(checked > 50000, checked + " mutations");
  // Every type and edge case happens somewhere.
  for (const k of ["silent:", "missense:", "missense:startLost", "missense:stopLost", "nonsense:earlyStop", "frameshift:earlyStop", "frameshift:stopLost",
    "frameshift:startLost", "inFrame:", "inFrame:startLost", "inFrame:stopLost"]) assert.ok(seen.has(k), k);
});
test("codon: in-frame insertions and deletions of 3 bases are never frameshifts; 1-base ones always are", () => {
  for (const g of genes[2].slice(0, 40)) {
    for (const mu of m.allMutations(g.coding, 2).filter(x => x.type !== "sub")) {
      const a = m.analyze(g, mu);
      if (m.size(mu) === 3) assert.ok(a.type === "inFrame" || a.type === "nonsense", JSON.stringify(mu) + " " + a.type);
      else assert.equal(a.type, "frameshift");
    }
  }
});
test("codon: a frameshift marks every downstream codon that changed; substitutions mark one codon", () => {
  for (const g of genes[2].slice(0, 40)) {
    for (const mu of m.allMutations(g.coding, 2)) {
      const a = m.analyze(g, mu), oldCodons = g.mrna.match(/.{1,3}/g), newCodons = a.mrna.match(/.{1,3}/g);
      if (mu.type === "sub") { assert.deepEqual(a.changedCodons, [Math.floor(mu.at / 3)]); continue; }
      if (a.type !== "frameshift") continue;
      const expected = newCodons.map((c, k) => c !== oldCodons[k] ? k : -1).filter(k => k >= 0);
      assert.deepEqual(a.changedCodons, expected, JSON.stringify(mu));
      // The changes start at the codon with the change and include the last piece of the message.
      assert.ok(a.changedCodons.includes(newCodons.length - 1), JSON.stringify(mu));
      assert.ok(a.changedCodons.every(k => k >= Math.floor(a.firstChange / 3)), JSON.stringify(mu));
    }
  }
});
test("codon: the side-by-side slots line up the chains (bead by bead, or around an in-frame change)", () => {
  const g = geneOf("ATGGCTGAGTTTAAATAA");
  assert.deepEqual(m.analyze(g, {type: "ins", at: 6, bases: "CCC"}).slots.map(s => s.kind), ["same", "same", "added", "same", "same", "same"]);
  assert.deepEqual(m.analyze(g, {type: "del", at: 3, size: 3}).slots.map(s => s.kind), ["same", "missing", "same", "same", "same"]);
  assert.deepEqual(m.analyze(g, {type: "sub", at: 12, base: "T"}).slots.map(s => s.kind), ["same", "same", "same", "same", "missing"]);
  assert.deepEqual(m.analyze(g, {type: "ins", at: 3, bases: "T"}).slots.map(s => s.kind), ["same", "changed", "missing", "missing", "missing"]);
  // The number of slots not "same" is the count students predict.
  for (const mu of m.allMutations(g.coding, 3)) { const a = m.analyze(g, mu); assert.equal(a.slots.filter(s => s.kind !== "same").length, a.changed); }
});

// ---- Challenge cards ----------------------------------------------------------------------------------------------
test("codon: level 3 has three different challenge cards, and each one has a mutation that meets it", () => {
  for (const g of genes[3]) {
    assert.equal(g.cards.length, 3);
    assert.equal(new Set(g.cards).size, 3);
    for (const card of g.cards) assert.ok(m.solutions(g, card, 3).length > 0, g.seed + " " + card);
  }
  for (const g of genes[1].concat(genes[2])) assert.deepEqual(g.cards, []);
  // Every card appears.
  const used = new Set(genes[3].flatMap(g => g.cards));
  assert.deepEqual([...used].sort(), [...m.CARDS].sort());
});
test("codon: each challenge card is judged by what it says", () => {
  const g = geneOf("ATGGCTGAGTTTAAATAA");
  const yes = (card, mu) => assert.ok(m.meets(g, card, m.analyze(g, mu)), card + " " + JSON.stringify(mu));
  const no = (card, mu) => assert.ok(!m.meets(g, card, m.analyze(g, mu)), card + " " + JSON.stringify(mu));
  yes("silent", {type: "sub", at: 8, base: "A"}); no("silent", {type: "sub", at: 7, base: "T"});
  yes("missense", {type: "sub", at: 7, base: "T"}); no("missense", {type: "sub", at: 8, base: "A"});
  no("missense", {type: "sub", at: 2, base: "A"}); no("missense", {type: "sub", at: 15, base: "C"});
  yes("nonsense", {type: "sub", at: 12, base: "T"}); no("nonsense", {type: "ins", at: 3, bases: "T"});
  yes("longer", {type: "sub", at: 15, base: "C"}); yes("longer", {type: "ins", at: 6, bases: "CCC"}); no("longer", {type: "sub", at: 8, base: "A"});
  yes("noProtein", {type: "sub", at: 2, base: "A"}); no("noProtein", {type: "sub", at: 6, base: "T"});
  yes("addOne", {type: "ins", at: 6, bases: "CCC"}); no("addOne", {type: "sub", at: 15, base: "C"});
  yes("dim", {type: "sub", at: 7, base: "T"}); no("dim", {type: "sub", at: 8, base: "A"});
  yes("shiftKeep3", {type: "del", at: 17, size: 1}); no("shiftKeep3", {type: "ins", at: 3, bases: "T"});
  yes("shiftEarlyStop", {type: "ins", at: 3, bases: "T"}); no("shiftEarlyStop", {type: "sub", at: 12, base: "T"});
});

// ---- Text and page ------------------------------------------------------------------------------------------------
const data = require("../../codon-lab/data.js");
const kit = require("../../shared/zsa-labkit.js");
test("codon: every English string in lab.js, index.html and the shared kit has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("codon-lab/lab.js").replace(/^\s*\/\/.*$/gm, "");
  const used = new Set(kit.STRINGS);
  for (const match of lab.matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
    const s = JSON.parse('"' + match[1] + '"');
    if (/^ ?zsa-|^(Home|End|Enter|use strict)$|^\(prefers/.test(s)) continue;
    if (/[a-z] [a-z]/i.test(s) || /^[A-Z][a-z]/.test(s) || /^\(.+\)$/.test(s)) used.add(s);
  }
  Object.values(data.aminoAcids).forEach(s => used.add(s));
  const missing = [...used].filter(s => !Object.hasOwn(es, s));
  assert.deepEqual(missing, []);
  const html = read("codon-lab/index.html").replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s)), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[\u2013\u2014]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    // Spanish letter order for the nucleic acids: ADN, ARN, ARNm, ARNt, never DNA or RNA.
    assert.doesNotMatch(sp, /\b(DNA|RNA|mRNA|tRNA)\b/, sp);
  }
});
test("codon: no em or en dashes anywhere in the lab, its tests or its notes", () => {
  for (const f of ["codon-lab/index.html", "codon-lab/lab.js", "codon-lab/lab.css", "codon-lab/model.js", "codon-lab/data.js", "codon-lab/README.md",
    "codon-lab/TESTING.md", "codon-lab/TEACHER_NOTES.md", "shared/zsa-labkit.js", "tests/unit/codon-lab.test.js", "tests/e2e/codon-lab.spec.js"]) {
    assert.doesNotMatch(read(f), /[\u2013\u2014]/, f);
  }
});
test("codon: Style Kit glossary terms are used in the Spanish", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["ADN", "ARN", "ARNm", "ARNt", "transcripción", "traducción", "ARN polimerasa", "cadena molde", "cadena codificante", "codón", "anticodón",
    "código genético", "marco de lectura", "codón de inicio", "codón de terminación", "aminoácidos", "polipéptido", "ribosoma", "mutación", "sustitución",
    "inserción", "deleción", "silenciosa", "de sentido erróneo", "sin sentido", "de cambio del marco de lectura", "uracilo", "adenina", "timina", "guanina",
    "citosina", "Afirmación", "Evidencia", "Razonamiento", "banco de palabras"]) assert.ok(all.includes(term.toLowerCase()), term);
});
test("codon: no real genetic conditions or people are named", () => {
  const text = read("codon-lab/data.js") + read("codon-lab/lab.js") + read("codon-lab/index.html");
  assert.doesNotMatch(text, /hemophilia|hemofilia|color ?blind|daltonism|cystic|fibrosis|sickle|falciforme|huntington|duchenne|albinism|albinismo|PKU|phenylketonuria|tay-sachs|cancer|cáncer/i);
});
test("codon: the page loads the shared files, publishes Spanish, links the Mutations lesson, and has no completion code", () => {
  const html = read("codon-lab/index.html");
  for (const f of ["zsa-base.css", "zsa-lab-a11y.css", "zsa-header.css", "zsa-embed.js", "zsa-i18n.js", "zsa-labkit.js", "zsa-header.js", "zsa-about.css"]) assert.match(html, new RegExp("\\.\\./shared/" + f.replace(".", "\\.")));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.1">/);
  assert.equal((html.match(/\?v=(\d+\.\d+\.\d+)/g) || []).filter(v => v !== "?v=1.0.1").length, 0);
  assert.match(html, /<link rel="alternate" hreflang="es" href="https:\/\/activities\.zornscience\.org\/codon-lab\/\?lang=es">/);
  assert.match(html, /id="zsa-cl-back"[^>]*href="https:\/\/zornscience\.org\/science\/biology\/unit-9-dna-and-gene-expression\/mutations\/"/);
  assert.match(html, /CC BY-NC-SA 4\.0/);
  assert.match(html, /ZornScience/);
  const locales = require("../../shared/zsa-locales.js");
  assert.equal(locales.status("codon-lab/"), "es");
  assert.ok(require("../../tools/seo-pages.js")["codon-lab"].es);
  assert.match(read("index.html"), /<p class="zsa-home-topic">DNA and Gene Expression<\/p>\n<h3><a href="codon-lab\/">Codon Translator and Mutation Lab<\/a><\/h3>/);
  assert.doesNotMatch(html + read("codon-lab/lab.js"), /zsa-codes|labcheck/);
  // Under 2 MB in all (it is far under).
  const size = fs.readdirSync(path.join(ROOT, "codon-lab")).reduce((sum, f) => sum + fs.statSync(path.join(ROOT, "codon-lab", f)).size, 0);
  assert.ok(size < 2 * 1024 * 1024, size + " bytes");
});
