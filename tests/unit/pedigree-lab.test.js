"use strict";
// Pedigree Detective: the case generator, the solver, the probability math and the text. Expected answers come from a
// separate brute-force enumeration in this file (every combination of genotypes, checked family by family), not from the
// model's own backtracking solver.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../pedigree-lab/model.js");
const data = require("../../pedigree-lab/data.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// ---- An independent reference -------------------------------------------------------------------------------------
const REF = {
  AD: {M: ["AA", "Aa", "aa"], F: ["AA", "Aa", "aa"], affected: g => g.includes("A"), carrier: () => false},
  AR: {M: ["AA", "Aa", "aa"], F: ["AA", "Aa", "aa"], affected: g => g === "aa", carrier: g => g === "Aa"},
  XR: {M: ["XAY", "XaY"], F: ["XAXA", "XAXa", "XaXa"], affected: g => g === "XaY" || g === "XaXa", carrier: g => g === "XAXa"}
};
function alleles(pattern, g) {
  if (pattern !== "XR") return [g[0], g[1]];
  return g.length === 3 ? [g.slice(0, 2), "Y"] : [g.slice(0, 2), g.slice(2)];
}
// Children a pair can have: all four combinations, written the same way as the reference genotype lists.
function kids(pattern, f, mo) {
  const out = [];
  for (const a of alleles(pattern, f)) for (const b of alleles(pattern, mo)) {
    if (pattern !== "XR") out.push(a === "A" || b !== "A" ? a + b : b + a);
    else if (a === "Y") out.push(b + "Y");
    else out.push(a === "XA" || b !== "XA" ? a + b : b + a);
  }
  return out;
}
function options(pattern, p, rule) {
  const r = REF[pattern];
  return r[p.sex].filter(g => r.affected(g) === p.affected && !(rule && p.role === "married" && r.carrier(g)));
}
// Every full assignment that fits, by plain Cartesian product (no pruning).
function enumerate(c, pattern, rule = true) {
  const people = c.people, lists = people.map(p => options(pattern, p, rule));
  const index = Object.fromEntries(people.map((p, i) => [p.id, i]));
  const found = people.map(() => new Set());
  let count = 0;
  const pick = new Array(people.length);
  (function next(i) {
    if (i === people.length) {
      for (let k = 0; k < people.length; k++) {
        const p = people[k];
        if (p.father && !kids(pattern, pick[index[p.father]], pick[index[p.mother]]).includes(pick[k])) return;
      }
      count++;
      pick.forEach((g, k) => found[k].add(g));
      return;
    }
    for (const g of lists[i]) { pick[i] = g; next(i + 1); }
  }(0));
  return {count, sets: Object.fromEntries(people.map((p, i) => [p.id, REF[pattern][p.sex].filter(g => found[i].has(g))]))};
}
const cases = {1: [], 2: [], 3: []};
for (const level of [1, 2, 3]) for (let seed = 0; seed < 150; seed++) cases[level].push(m.generate(seed * 7919 + level, level));
const all = cases[1].concat(cases[2], cases[3]);

// ---- Generator ----------------------------------------------------------------------------------------------------
test("pedigree: every case passes the model's own checks, at every level", () => {
  for (const c of all) assert.deepEqual(m.check(c), [], "seed " + c.seed + " level " + c.level);
});
test("pedigree: size, three generations, width, and the patterns each level allows", () => {
  const seen = {1: new Set(), 2: new Set(), 3: new Set()};
  for (const c of all) {
    const rules = m.LEVELS[c.level];
    assert.ok(c.people.length >= rules.size[0] && c.people.length <= rules.size[1], "size " + c.people.length);
    assert.deepEqual(Array.from(new Set(c.people.map(p => p.gen))).sort(), [1, 2, 3]);
    assert.ok(c.width <= rules.width + 1e-9 && c.width <= m.MAX_WIDTH + 1e-9);
    assert.ok(rules.patterns.includes(c.pattern));
    seen[c.level].add(c.pattern);
    // Names: Roman numeral generation, numbered left to right with no gaps.
    for (const gen of [1, 2, 3]) {
      const row = c.people.filter(p => p.gen === gen).sort((a, b) => a.x - b.x);
      row.forEach((p, i) => assert.equal(p.id, ["I", "II", "III"][gen - 1] + "-" + (i + 1)));
      for (let i = 1; i < row.length; i++) assert.ok(row[i].x - row[i - 1].x >= 1 - 1e-9, "symbols overlap");
    }
  }
  assert.deepEqual([...seen[1]].sort(), ["AD", "AR"]);
  assert.deepEqual([...seen[2]].sort(), ["AD", "AR"]);
  assert.deepEqual([...seen[3]].sort(), ["AD", "AR", "XR"]);
});
test("pedigree: on a 360 px phone every family member is at least 48 px wide", () => {
  // lab.js draws 100 units per slot plus 40 units for the generation numerals and 4 on the right; the phone board is 352 px.
  for (const c of all) assert.ok(352 * 100 / (40 + c.width * 100 + 4) >= 48, "width " + c.width);
});
test("pedigree: level 3 is about half X-linked, levels 1 and 2 are about half dominant", () => {
  const share = (list, p) => list.filter(c => c.pattern === p).length / list.length;
  assert.ok(share(cases[3], "XR") > 0.35 && share(cases[3], "XR") < 0.65);
  assert.ok(share(cases[1], "AD") > 0.3 && share(cases[1], "AD") < 0.7);
  assert.ok(share(cases[2], "AD") > 0.3 && share(cases[2], "AD") < 0.7);
});
test("pedigree: the same seed and level give the same case; seeds are unsigned 32-bit", () => {
  assert.deepEqual(m.generate(42, 2), m.generate(42, 2));
  assert.deepEqual(m.generate(-1, 1), m.generate(4294967295, 1));
  assert.deepEqual(m.generate("17", 3), m.generate(17, 3));
  assert.notDeepEqual(m.generate(42, 1).people, m.generate(43, 1).people);
  assert.equal(m.generate(0, 1).seed, 0);
  assert.equal(m.normalizeLevel("9"), 1);
  assert.throws(() => m.generate("abc", 1), RangeError);
  assert.throws(() => m.generate(NaN, 1), RangeError);
  const src = read("pedigree-lab/model.js").replace(/\/\/[^\n]*/g, "");
  assert.doesNotMatch(src, /Math\.random|Date\.|performance\.|crypto/);
});
test("pedigree: true genotypes are Mendelian, and nobody who married in is a carrier", () => {
  for (const c of all) {
    const byId = Object.fromEntries(c.people.map(p => [p.id, p]));
    for (const p of c.people) {
      assert.equal(REF[c.pattern].affected(p.genotype), p.affected);
      if (p.role === "married") assert.ok(!REF[c.pattern].carrier(p.genotype), p.id + " married in as a carrier");
      if (p.father) assert.ok(kids(c.pattern, byId[p.father].genotype, byId[p.mother].genotype).includes(p.genotype));
    }
    assert.ok(c.people.some(p => p.affected), "someone has the trait");
  }
});

// ---- Solver -------------------------------------------------------------------------------------------------------
test("pedigree: exactly one pattern fits each tree (independent enumeration with the lesson's rule)", () => {
  for (const c of all) for (const p of m.PATTERNS) {
    const n = enumerate(c, p).count;
    if (p === c.pattern) assert.ok(n > 0, "seed " + c.seed + " true pattern");
    else assert.equal(n, 0, "seed " + c.seed + " level " + c.level + ": " + p + " also fits");
  }
});
test("pedigree: without the rule, every X-linked tree also fits autosomal recessive (why the rule is needed)", () => {
  const xr = cases[3].filter(c => c.pattern === "XR").slice(0, 40);
  assert.ok(xr.length >= 20);
  for (const c of xr) assert.ok(enumerate(c, "AR", false).count > 0, "seed " + c.seed);
});
test("pedigree: the solver's genotype sets equal the enumeration, and step 2 answers are settled or truly cannot tell", () => {
  for (const c of all.slice(0, 300)) {
    const ref = enumerate(c, c.pattern), mine = m.solve(c, c.pattern);
    assert.equal(mine.count, ref.count, "seed " + c.seed);
    assert.deepEqual(mine.sets, ref.sets, "seed " + c.seed);
    for (const id of c.targets) {
      const set = ref.sets[id];
      assert.equal(c.answers[id], set.length === 1 ? set[0] : m.CANNOT_TELL, id);
      assert.ok(set.includes(c.people.find(p => p.id === id).genotype));
    }
  }
});
test("pedigree: step 2 has 4 to 6 targets, at least two settled by a relative, and at most one cannot tell", () => {
  for (const c of all) {
    assert.ok(c.targets.length >= 4 && c.targets.length <= m.LEVELS[c.level].targets, "targets " + c.targets.length);
    const kinds = c.targets.map(id => c.reasons[id].kind);
    assert.ok(kinds.filter(k => k === "parents" || k === "children").length >= 2);
    assert.ok(kinds.filter(k => k === "cannotTell").length <= 1);
    for (const id of c.targets) {
      const r = c.reasons[id];
      if (r.kind === "parents") assert.deepEqual(r.look, [c.people.find(p => p.id === id).father, c.people.find(p => p.id === id).mother]);
      if (r.kind === "children") assert.ok(r.look.length && r.look.every(k => { const kid = c.people.find(p => p.id === k); return kid.father === id || kid.mother === id; }));
    }
  }
});
test("pedigree: clues are real (each one breaks its pattern on its own), at least two per case, and level rules hold", () => {
  for (const c of all) {
    const wrong = m.PATTERNS.filter(p => p !== c.pattern);
    const union = new Set(wrong.flatMap(p => c.clues[p]));
    assert.ok(union.size >= 2, "seed " + c.seed);
    assert.equal(c.clues[c.pattern].length, 0);
    for (const p of wrong) {
      assert.ok(c.clues[p].length >= m.LEVELS[c.level].minCluesPerPattern);
      for (const id of c.clues[p]) {
        // A family of three on its own: no genotypes fit it under that pattern.
        const kid = c.people.find(q => q.id === id), f = c.people.find(q => q.id === kid.father), mo = c.people.find(q => q.id === kid.mother);
        const mini = {people: [Object.assign({}, f, {father: null, mother: null}), Object.assign({}, mo, {father: null, mother: null}), kid]};
        assert.equal(enumerate(mini, p).count, 0, id + " is not a clue against " + p);
        assert.ok(m.observations(c, id).length > 0);
      }
    }
    if (c.level === 3) assert.ok(wrong.some(p => c.clues[p].length === 1), "level 3 needs a pattern that almost fits");
  }
});

// ---- Probability --------------------------------------------------------------------------------------------------
test("pedigree: probability math for every cross, autosomal and X-linked, against the enumeration", () => {
  for (const pattern of ["AD", "AR"]) for (const f of REF[pattern].M) for (const mo of REF[pattern].F) {
    const expected = kids(pattern, f, mo).filter(REF[pattern].affected).length * 25;
    assert.deepEqual(m.chance(pattern, f, mo), {any: expected});
  }
  for (const f of REF.XR.M) for (const mo of REF.XR.F) {
    const k = kids("XR", f, mo), sons = k.filter(g => g.endsWith("Y")), daughters = k.filter(g => !g.endsWith("Y"));
    assert.deepEqual(m.chance("XR", f, mo), {boy: sons.filter(REF.XR.affected).length * 50, girl: daughters.filter(REF.XR.affected).length * 50});
  }
  assert.deepEqual(m.chance("AR", "Aa", "Aa"), {any: 25});
  assert.deepEqual(m.chance("AR", "Aa", "aa"), {any: 50});
  assert.deepEqual(m.chance("AR", "AA", "aa"), {any: 0});
  assert.deepEqual(m.chance("AD", "Aa", "Aa"), {any: 75});
  assert.deepEqual(m.chance("AD", "Aa", "aa"), {any: 50});
  assert.deepEqual(m.chance("XR", "XAY", "XAXa"), {boy: 50, girl: 0});
  assert.deepEqual(m.chance("XR", "XaY", "XAXa"), {boy: 50, girl: 50});
  assert.deepEqual(m.chance("XR", "XAY", "XaXa"), {boy: 100, girl: 0});
  assert.deepEqual(m.chance("XR", "XaY", "XAXA"), {boy: 0, girl: 0});
  const sq = m.cross("XR", "XaY", "XAXa");
  assert.deepEqual(sq.fatherGametes, ["Xa", "Y"]);
  assert.deepEqual(sq.boxes.map(b => b.genotype), ["XAXa", "XAY", "XaXa", "XaY"]);
});
test("pedigree: each case's prediction uses settled genotypes, and the answers cover the whole range", () => {
  const answers = new Set(), xr = new Set();
  for (const c of all) {
    const pr = c.prediction, sets = enumerate(c, c.pattern).sets;
    if (pr.kind === "existing") {
      assert.ok(c.couples.some(cp => cp.father === pr.father && cp.mother === pr.mother));
      assert.deepEqual([sets[pr.father], sets[pr.mother]], [[pr.fatherGenotype], [pr.motherGenotype]]);
    } else {
      assert.deepEqual(sets[pr.member], [pr.member === pr.father ? pr.fatherGenotype : pr.motherGenotype]);
      const partner = pr.father === "new" ? pr.fatherGenotype : pr.motherGenotype;
      assert.ok(!REF[c.pattern].carrier(partner) && REF[c.pattern].affected(partner) === pr.partnerAffected, "a new partner follows the rule");
    }
    assert.deepEqual(pr.chance, m.chance(c.pattern, pr.fatherGenotype, pr.motherGenotype));
    if (c.pattern === "XR") xr.add(pr.chance.boy + "/" + pr.chance.girl); else answers.add(pr.chance.any);
  }
  for (const p of [0, 25, 50, 75, 100]) assert.ok(answers.has(p), p + "% never asked");
  assert.ok(xr.has("50/0") && xr.has("50/50"), [...xr].join());
});

// ---- Feedback -----------------------------------------------------------------------------------------------------
test("pedigree: step 1 judging: pattern, uncovered patterns, extra pins and the hint's clue", () => {
  for (const c of all.slice(0, 120)) {
    const wrong = m.PATTERNS.filter(p => p !== c.pattern);
    const good = wrong.map(p => c.clues[p][0]);
    assert.equal(m.judgePattern(c, c.pattern, good).solved, true);
    const partial = m.judgePattern(c, c.pattern, [c.clues[wrong[0]][0]]);
    if (!c.clues[wrong[1]].includes(c.clues[wrong[0]][0])) assert.deepEqual(partial.uncovered, [wrong[1]]);
    const miss = m.judgePattern(c, wrong[0], good);
    assert.equal(miss.patternRight, false);
    assert.ok(c.clues[wrong[0]].includes(miss.against.child));
    assert.ok(m.observations(c, miss.against.child).includes(miss.against.kind));
    const founder = c.people[0].id;
    assert.deepEqual(m.judgePattern(c, c.pattern, good.concat([founder])).extra, [founder]);
    assert.equal(m.judgePattern(c, c.pattern, []).solved, false);
  }
});
test("pedigree: step 2 judging names the mistake", () => {
  for (const c of all.slice(0, 200)) for (const id of c.targets) {
    const p = c.people.find(q => q.id === id), answer = c.answers[id];
    assert.deepEqual(m.judgeGenotype(c, id, answer), {ok: true});
    for (const g of m.genotypeChoices(c.pattern, p.sex)) {
      if (g === answer) continue;
      const why = m.judgeGenotype(c, id, g).why;
      if (g === m.CANNOT_TELL) assert.equal(why, "canTell");
      else if (REF[c.pattern].affected(g) !== p.affected) assert.equal(why, "phenotype");
      else if (answer === m.CANNOT_TELL) assert.equal(why, "notSure");
      else assert.ok(why === "family" || why === "rule");
    }
  }
});
test("pedigree: CER accepts exactly the reasons that explain each true fact (independent table)", () => {
  // Which reasons explain why an observation rules out a pattern. A daughter without the trait whose parents both have
  // it rules out X-linked recessive too: she gets an X from each parent.
  // The X-linked reasons follow the child's sex and which parent married in without the trait.
  function fits(c, id, obs, p) {
    const kid = c.people.find(q => q.id === id), f = c.people.find(q => q.id === kid.father), mo = c.people.find(q => q.id === kid.mother);
    const son = kid.sex === "M";
    if (obs === "traitNeitherParent") return p === "AD" ? ["dominantNeedsParent"] : null;
    if (obs === "noTraitBothParents") return p === "AR" ? ["recessiveParents"] : p === "XR" ? ["recessiveParents", son ? "sonXFromMother" : "daughterXFromFather"] : null;
    if (obs === "traitMarriedParent") {
      if (p === "AR") return ["marriedNotCarrier"];
      if (p !== "XR") return null;
      const out = [];
      if (mo.role === "married" && !mo.affected) out.push("marriedNotCarrier", ...(son ? ["sonXFromMother"] : []));
      if (f.role === "married" && !f.affected && !son) out.push("daughterXFromFather");
      return out;
    }
    if (obs === "daughterFather") return p === "XR" ? ["daughterXFromFather"] : null;
    if (obs === "sonMother") return p === "XR" ? ["sonXFromMother"] : null;
    return null;
  }
  let checked = 0, sons = 0;
  for (const c of all.slice(0, 300)) for (const p of m.PATTERNS.filter(q => q !== c.pattern)) for (const id of c.clues[p]) {
    for (const obs of m.observations(c, id)) {
      const allowed = fits(c, id, obs, p);
      if (!allowed) continue;
      if (p === "XR" && obs === "noTraitBothParents" && c.people.find(q => q.id === id).sex === "M") sons++;
      for (const rule of m.RULES) {
        assert.equal(m.judgeEvidence(c, id, obs, p, rule).ok, allowed.includes(rule), [c.seed, id, obs, p, rule].join(" "));
        checked++;
      }
    }
  }
  assert.ok(checked > 1000, "checked " + checked);
  assert.ok(sons > 0, "a son without the trait whose parents both have it is checked");
  // The case Codex found: an unaffected son of two affected parents is not explained by "a daughter gets one X from her father".
  const c12 = m.generate(12, 1), son = c12.people.find(q => q.id === "II-4");
  if (son && son.sex === "M" && m.observations(c12, "II-4").includes("noTraitBothParents") && c12.clues.XR.includes("II-4")) {
    assert.equal(m.judgeEvidence(c12, "II-4", "noTraitBothParents", "XR", "daughterXFromFather").ok, false);
    assert.equal(m.judgeEvidence(c12, "II-4", "noTraitBothParents", "XR", "sonXFromMother").ok, true);
  }
});
test("pedigree: CER evidence is judged by truth, by pattern and by reason", () => {
  let checked = 0;
  for (const c of all.slice(0, 200)) {
    for (const p of m.PATTERNS.filter(q => q !== c.pattern)) for (const id of c.clues[p]) {
      const good = m.OBSERVATIONS.flatMap(o => m.RULES.map(r => [o, r])).filter(([o, r]) => m.judgeEvidence(c, id, o, p, r).ok);
      assert.ok(good.length >= 1, "no valid sentence for " + id);
      const [obs, rule] = good[0];
      assert.equal(m.judgeEvidence(c, id, obs, c.pattern, rule).why, "truePattern");
      const falseObs = m.OBSERVATIONS.find(o => !m.observations(c, id).includes(o));
      assert.equal(m.judgeEvidence(c, id, falseObs, p, rule).why, "observationFalse");
      const otherRule = m.RULES.find(r => !good.some(([o, rr]) => o === obs && rr === r));
      assert.equal(m.judgeEvidence(c, id, obs, p, otherRule).ok, false);
      checked++;
    }
  }
  assert.ok(checked > 300);
  assert.equal(m.judgeEvidence(all[0], "I-1", "sonMother", "AD", "sonXFromMother").why, "observationFalse");
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("pedigree: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("pedigree-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  // Strings in lab.js maps that reach t() through a variable.
  for (const [name, end] of [["NOT_ALLOW", "};"], ["HINTS", "};"], ["OBS", "};"], ["RULE", "};"], ["STEPS", "];"]]) {
    const start = lab.indexOf("const " + name + " =");
    const block = lab.slice(start, lab.indexOf(end, start) + 2);
    for (const match of block.matchAll(/"([^"]{4,})"/g)) if (/ |^[A-Z]/.test(match[1]) && !/^[A-Z][A-Z]$/.test(match[1])) used.add(match[1]);
  }
  for (const s of ["Small trees", "Bigger trees", "X-linked and close calls", "Step 1. Find the pattern", "Step 2. Work out genotypes",
    "Step 3. Predict the next child", "Step 4. Claim, evidence and reasoning", "Case closed", "Autosomal dominant", "Autosomal recessive",
    "X-linked recessive", "son, has the trait", "son, no trait", "daughter, has the trait", "daughter, carrier", "daughter, no trait", "carrier", "no trait"]) used.add(s);
  Object.values(data.animals).concat(Object.values(data.traits)).forEach(s => used.add(s));
  const missing = [...used].filter(s => !Object.hasOwn(es, s) && /[a-z]/.test(s) && !/^(use strict|\(prefers|person:|level:)/.test(s));
  assert.deepEqual(missing, []);
  // Static text in the page.
  const html = read("pedigree-lab/index.html").replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s.replace(/&quot;/g, '"'))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
  // Spanish percents and numbers stay as written (25%).
  assert.match(es["{n} of 4 boxes have the trait, so the chance is {p}."], /\{p\}/);
});
test("pedigree: Style Kit glossary terms are used in the Spanish", () => {
  const all = Object.values(data.copy.es).join(" ");
  for (const term of ["árbol genealógico", "autosómico", "dominante", "recesivo", "ligado al X", "portador", "genotipo", "fenotipo", "alelo", "probabilidad", "cuadro de Punnett", "afectad", "Afirmación", "Evidencia", "Razonamiento", "banco de palabras"]) {
    assert.ok(all.toLowerCase().includes(term.toLowerCase()), term);
  }
});
test("pedigree: no real genetic conditions are named", () => {
  const text = read("pedigree-lab/data.js") + read("pedigree-lab/lab.js") + read("pedigree-lab/index.html");
  assert.doesNotMatch(text, /hemophilia|hemofilia|color ?blind|daltonism|cystic|fibrosis|sickle|falciforme|huntington|duchenne|albinism|albinismo|PKU|phenylketonuria|tay-sachs/i);
});
test("pedigree: the page loads the shared files, publishes Spanish, and its back link is the Pedigrees lesson", () => {
  const html = read("pedigree-lab/index.html");
  for (const f of ["zsa-base.css", "zsa-lab-a11y.css", "zsa-header.css", "zsa-embed.js", "zsa-i18n.js", "zsa-labkit.js", "zsa-header.js", "zsa-about.css"]) assert.match(html, new RegExp("\\.\\./shared/" + f.replace(".", "\\.")));
  assert.match(html, /<link rel="alternate" hreflang="es" href="https:\/\/activities\.zornscience\.org\/pedigree-lab\/\?lang=es">/);
  assert.match(html, /id="zsa-pd-back"[^>]*href="https:\/\/zornscience\.org\/science\/biology\/unit-10-heredity\/pedigrees\/"/);
  const locales = require("../../shared/zsa-locales.js");
  assert.equal(locales.status("pedigree-lab/"), "es");
  assert.ok(require("../../tools/seo-pages.js")["pedigree-lab"].es);
  // No completion code or lab check.
  assert.doesNotMatch(html + read("pedigree-lab/lab.js"), /zsa-codes|labcheck/);
});
