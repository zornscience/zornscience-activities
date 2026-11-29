(function () {
  "use strict";
  // Pedigree Detective: the genetics, the case generator and the solver. Pure functions only: no DOM, no clock and no
  // Math.random. Every random draw comes from the seed, so the same seed and level always give the same case. Runs in
  // Node (module.exports) for the unit tests and in the page through the one-use "pedigree-model" event on the root.
  //
  // Three patterns: "AD" autosomal dominant, "AR" autosomal recessive, "XR" X-linked recessive. Genotypes are strings:
  // "AA", "Aa", "aa" for the autosomal patterns; "XAXA", "XAXa", "XaXa" for X-linked females and "XAY", "XaY" for males.
  //
  // The rare allele rule (from the Biology 10.7 Pedigrees lesson): a person who marries into the family in generation II
  // or III is not a carrier unless they have the trait. Under strict Mendelian rules alone, every X-linked recessive tree
  // also fits autosomal recessive (any unaffected person could be a carrier), so no tree would have just one pattern. With
  // the rule, the generator only makes cases where the true pattern needs no carrier to marry in and every other pattern
  // is either impossible or needs one. The first couple (generation I) is the start of the family and may carry the allele.

  const PATTERNS = Object.freeze(["AD", "AR", "XR"]);
  const AUTOSOMAL = Object.freeze(["AA", "Aa", "aa"]);
  const X_FEMALE = Object.freeze(["XAXA", "XAXa", "XaXa"]);
  const X_MALE = Object.freeze(["XAY", "XaY"]);
  const CANNOT_TELL = "?";
  const PERCENTS = Object.freeze([0, 25, 50, 75, 100]);
  // Width of a tree in symbol slots (a slot is one person). 6.8 slots keep every person at least 48 px wide on a 360 px phone.
  const MAX_WIDTH = 6.8;
  const UNIT_GAP = 0.3;
  const LEVELS = Object.freeze({
    1: Object.freeze({size: [8, 10], width: 6, patterns: ["AD", "AR"], targets: 4, minCluesPerPattern: 2}),
    2: Object.freeze({size: [11, 14], width: MAX_WIDTH, patterns: ["AD", "AR"], targets: 5, minCluesPerPattern: 1}),
    3: Object.freeze({size: [10, 14], width: MAX_WIDTH, patterns: ["XR", "XR", "AD", "AR"], targets: 6, minCluesPerPattern: 1})
  });
  const ANIMALS = Object.freeze(["bunny", "fox", "cat", "mouse"]);
  const TRAITS = Object.freeze(["blueFur", "curlyTail", "spottedEars", "longWhiskers", "starNose", "whiteTail"]);
  const ROMAN = Object.freeze(["I", "II", "III"]);
  const MAX_ATTEMPTS = 20000;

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
  function pick(rand, list) { return list[Math.floor(rand() * list.length)]; }
  function weighted(rand, pairs) {
    const total = pairs.reduce((sum, pair) => sum + pair[1], 0);
    let r = rand() * total;
    for (const pair of pairs) { r -= pair[1]; if (r < 0) return pair[0]; }
    return pairs[pairs.length - 1][0];
  }

  // ---- Genetics ----------------------------------------------------------------------------------------------------
  function assertPattern(pattern) { if (PATTERNS.indexOf(pattern) < 0) throw new RangeError("Unknown pattern " + pattern); }
  function genotypes(pattern, sex) {
    assertPattern(pattern);
    if (pattern !== "XR") return AUTOSOMAL;
    return sex === "M" ? X_MALE : X_FEMALE;
  }
  function isAffected(pattern, genotype) {
    if (pattern === "AD") return genotype === "AA" || genotype === "Aa";
    if (pattern === "AR") return genotype === "aa";
    return genotype === "XaY" || genotype === "XaXa";
  }
  function isCarrier(pattern, genotype) {
    return (pattern === "AR" && genotype === "Aa") || (pattern === "XR" && genotype === "XAXa");
  }
  // The two alleles (or X and Y) a parent can pass on, each with chance 1/2.
  function gametes(pattern, genotype) {
    if (pattern !== "XR") return [genotype[0], genotype[1]];
    if (genotype.length === 3) return [genotype.slice(0, 2), "Y"];
    return [genotype.slice(0, 2), genotype.slice(2, 4)];
  }
  function join(pattern, fromFather, fromMother) {
    if (pattern !== "XR") return [fromFather, fromMother].sort((a, b) => (a === "A" ? 0 : 1) - (b === "A" ? 0 : 1)).join("");
    if (fromFather === "Y") return fromMother + "Y";
    return [fromFather, fromMother].sort((a, b) => (a === "XA" ? 0 : 1) - (b === "XA" ? 0 : 1)).join("");
  }
  function sexOf(genotype) { return genotype.length === 3 ? "M" : "F"; }
  // Every child of a cross: four equally likely boxes of the Punnett square.
  function cross(pattern, father, mother) {
    const f = gametes(pattern, father), m = gametes(pattern, mother);
    const boxes = [];
    m.forEach(fromMother => f.forEach(fromFather => {
      const genotype = join(pattern, fromFather, fromMother);
      boxes.push({fromFather, fromMother, genotype, sex: pattern === "XR" ? sexOf(genotype) : null, affected: isAffected(pattern, genotype)});
    }));
    return {fatherGametes: f, motherGametes: m, boxes};
  }
  function childGenotypes(pattern, father, mother, sex) {
    const out = new Set();
    cross(pattern, father, mother).boxes.forEach(b => { if (pattern !== "XR" || b.sex === sex) out.add(b.genotype); });
    return out;
  }
  // The chance (in percent) that a child is affected: one number for an autosomal trait, boy and girl for X-linked.
  function chance(pattern, father, mother) {
    const boxes = cross(pattern, father, mother).boxes;
    if (pattern !== "XR") return {any: boxes.filter(b => b.affected).length * 25};
    const of = sex => { const list = boxes.filter(b => b.sex === sex); return list.filter(b => b.affected).length / list.length * 100; };
    return {boy: of("M"), girl: of("F")};
  }

  // ---- Solver ------------------------------------------------------------------------------------------------------
  // The genotypes a person can have from their own symbol and the rare allele rule.
  function allowed(pattern, person) {
    return genotypes(pattern, person.sex).filter(g => {
      if (isAffected(pattern, g) !== person.affected) return false;
      if (person.role === "married" && isCarrier(pattern, g)) return false;
      return true;
    });
  }
  // All genotype assignments that fit the whole tree, by backtracking from the first couple down. Returns how many
  // there are and, for each person, every genotype that appears in at least one of them.
  function solve(c, pattern) {
    assertPattern(pattern);
    const order = c.people.slice().sort((a, b) => a.gen - b.gen);
    const byId = index(c);
    const options = {}, seen = {};
    order.forEach(p => { options[p.id] = allowed(pattern, p); seen[p.id] = new Set(); });
    const current = {};
    let count = 0;
    (function step(i) {
      if (i === order.length) {
        count++;
        order.forEach(p => seen[p.id].add(current[p.id]));
        return;
      }
      const p = order[i];
      let list = options[p.id];
      if (p.father) {
        const possible = childGenotypes(pattern, current[byId[p.father].id], current[byId[p.mother].id], p.sex);
        list = list.filter(g => possible.has(g));
      }
      list.forEach(g => { current[p.id] = g; step(i + 1); });
      delete current[p.id];
    }(0));
    const sets = {};
    order.forEach(p => { sets[p.id] = genotypes(pattern, p.sex).filter(g => seen[p.id].has(g)); });
    return {consistent: count > 0, count, sets};
  }
  function index(c) {
    const byId = {};
    c.people.forEach(p => { byId[p.id] = p; });
    return byId;
  }
  // A family (two parents and one child) that does not fit a pattern on its own. The child is the clue.
  function familyFits(pattern, father, mother, child) {
    const childOptions = new Set(allowed(pattern, child));
    return allowed(pattern, father).some(f => allowed(pattern, mother).some(m => {
      for (const g of childGenotypes(pattern, f, m, child.sex)) if (childOptions.has(g)) return true;
      return false;
    }));
  }
  function clues(c) {
    const byId = index(c), out = {AD: [], AR: [], XR: []};
    c.people.forEach(p => {
      if (!p.father) return;
      PATTERNS.forEach(pattern => { if (!familyFits(pattern, byId[p.father], byId[p.mother], p)) out[pattern].push(p.id); });
    });
    return out;
  }
  // What is surprising about a child, in words the CER frames use.
  //   traitNeitherParent  has the trait, but neither parent does            (rules out autosomal dominant)
  //   noTraitBothParents  does not have the trait, but both parents do      (rules out autosomal recessive; X-linked too for a daughter)
  //   traitMarriedParent  has the trait, but a parent who married in does not (rules out recessive patterns)
  //   daughterFather      a daughter with the trait whose father does not have it (rules out X-linked)
  //   sonMother           a son without the trait whose mother has it       (rules out X-linked)
  const OBSERVATIONS = Object.freeze(["traitNeitherParent", "noTraitBothParents", "traitMarriedParent", "daughterFather", "sonMother"]);
  const RULES = Object.freeze(["dominantNeedsParent", "recessiveParents", "marriedNotCarrier", "daughterXFromFather", "sonXFromMother"]);
  function observations(c, id) {
    const byId = index(c), p = byId[id];
    if (!p || !p.father) return [];
    const f = byId[p.father], m = byId[p.mother], out = [];
    if (p.affected && !f.affected && !m.affected) out.push("traitNeitherParent");
    if (!p.affected && f.affected && m.affected) out.push("noTraitBothParents");
    if (p.affected && ((f.role === "married" && !f.affected) || (m.role === "married" && !m.affected))) out.push("traitMarriedParent");
    if (p.sex === "F" && p.affected && !f.affected) out.push("daughterFather");
    if (p.sex === "M" && !p.affected && m.affected) out.push("sonMother");
    return out;
  }
  // Does this evidence sentence and reasoning rule out the pattern? The child must be a real clue against the pattern,
  // the observation must be true, and the reasoning must be the one that observation supports.
  function judgeEvidence(c, id, observation, pattern, rule) {
    const byId = index(c), p = byId[id];
    if (!p || OBSERVATIONS.indexOf(observation) < 0 || PATTERNS.indexOf(pattern) < 0 || RULES.indexOf(rule) < 0) return {ok: false, why: "incomplete"};
    if (observations(c, id).indexOf(observation) < 0) return {ok: false, why: "observationFalse"};
    if (pattern === c.pattern) return {ok: false, why: "truePattern"};
    if (clues(c)[pattern].indexOf(id) < 0) return {ok: false, why: "notClue"};
    // The X-linked reasons depend on the child: a son's only X comes from his mother; a daughter has one X from each parent.
    const byId2 = index(c), father = byId2[p.father], mother = byId2[p.mother];
    const xChild = p.sex === "M" ? "sonXFromMother" : "daughterXFromFather";
    const marriedXR = [];
    if (mother.role === "married" && !mother.affected) marriedXR.push("marriedNotCarrier", ...(p.sex === "M" ? ["sonXFromMother"] : []));
    if (father.role === "married" && !father.affected && p.sex === "F") marriedXR.push("daughterXFromFather");
    const fits = {
      traitNeitherParent: {AD: ["dominantNeedsParent"]},
      noTraitBothParents: {AR: ["recessiveParents"], XR: ["recessiveParents", xChild]},
      traitMarriedParent: {AR: ["marriedNotCarrier"], XR: marriedXR},
      daughterFather: {XR: ["daughterXFromFather"]},
      sonMother: {XR: ["sonXFromMother"]}
    };
    const ok = ((fits[observation] || {})[pattern] || []).indexOf(rule) >= 0;
    if (!ok && !((fits[observation] || {})[pattern])) return {ok: false, why: "observationDoesNotRuleOut"};
    return ok ? {ok: true} : {ok: false, why: "wrongRule"};
  }

  // ---- Step 2: genotype answers and the "which clue helps here?" reason ---------------------------------------------
  function answerFor(set) { return set.length === 1 ? set[0] : CANNOT_TELL; }
  function reason(c, id, sets) {
    const byId = index(c), p = byId[id], pattern = c.pattern;
    const own = allowed(pattern, p);
    const parents = p.father ? [p.father, p.mother] : [];
    const children = c.people.filter(q => q.father === id || q.mother === id).map(q => q.id);
    if (sets[id].length > 1) return {kind: "cannotTell", look: parents.concat(children)};
    if (genotypes(pattern, p.sex).filter(g => isAffected(pattern, g) === p.affected).length === 1) return {kind: "self", look: []};
    if (own.length === 1) return {kind: "rule", look: []};
    // Narrowed by the parents' possible genotypes alone?
    if (p.father) {
      const fromParents = new Set();
      sets[p.father].forEach(f => sets[p.mother].forEach(m => childGenotypes(pattern, f, m, p.sex).forEach(g => fromParents.add(g))));
      if (own.filter(g => fromParents.has(g)).length === 1) return {kind: "parents", look: parents};
    }
    // Otherwise a child settles it. Show the children that settle it on their own.
    const settling = children.filter(kid => {
      const child = byId[kid], spouse = child.father === id ? child.mother : child.father;
      const fits = own.filter(g => sets[spouse].some(s => {
        const possible = child.father === id ? childGenotypes(pattern, g, s, child.sex) : childGenotypes(pattern, s, g, child.sex);
        return sets[kid].some(k => possible.has(k));
      }));
      return fits.length === 1;
    });
    return {kind: "children", look: settling.length ? settling : children};
  }

  // ---- Layout ------------------------------------------------------------------------------------------------------
  // Positions in slot units: x is the center of a symbol (0 is the left edge of the first slot), y is the generation.
  function layout(units, founders) {
    const widths = units.map(u => Math.max(u.spouse ? 2 : 1, u.kids.length));
    const width = widths.reduce((s, w) => s + w, 0) + UNIT_GAP * (units.length - 1);
    const pos = {};
    let x = 0;
    units.forEach((u, i) => {
      const w = widths[i], mid = x + w / 2;
      if (u.spouse) {
        const left = u.spouseLeft ? u.spouse : u.member, right = u.spouseLeft ? u.member : u.spouse;
        pos[left] = mid - 0.5; pos[right] = mid + 0.5;
      } else pos[u.member] = mid;
      u.kids.forEach((k, j) => { pos[k] = mid + (j - (u.kids.length - 1) / 2); });
      x += w + UNIT_GAP;
    });
    const members = units.map(u => pos[u.member]);
    const center = (Math.min.apply(null, members) + Math.max.apply(null, members)) / 2;
    pos[founders[0]] = center - 0.5; pos[founders[1]] = center + 0.5;
    return {pos, width: Math.max(width, 2)};
  }

  // ---- Generator ---------------------------------------------------------------------------------------------------
  function sampleFounders(rand, pattern) {
    if (pattern === "AD") return weighted(rand, [[["Aa", "aa"], 4], [["aa", "Aa"], 4], [["Aa", "Aa"], 2], [["AA", "aa"], 1]]);
    if (pattern === "AR") return weighted(rand, [[["Aa", "Aa"], 6], [["aa", "Aa"], 2], [["Aa", "aa"], 2]]);
    return weighted(rand, [[["XaY", "XAXA"], 4], [["XAY", "XAXa"], 4], [["XaY", "XAXa"], 1]]);
  }
  function sampleSpouse(rand, pattern, sex) {
    if (pattern === "AD") return rand() < 0.15 ? "Aa" : "aa";
    if (pattern === "AR") return rand() < 0.3 ? "aa" : "AA";
    if (sex === "M") return rand() < 0.2 ? "XaY" : "XAY";
    return "XAXA";
  }
  function sampleChild(rand, pattern, father, mother, sex) {
    if (pattern === "XR") {
      const fromMother = pick(rand, gametes(pattern, mother));
      return sex === "M" ? fromMother + "Y" : join(pattern, gametes(pattern, father)[0], fromMother);
    }
    return join(pattern, pick(rand, gametes(pattern, father)), pick(rand, gametes(pattern, mother)));
  }
  // One candidate tree: shape first, then genotypes drawn from the true pattern, then the symbols.
  function candidate(rand, level, pattern) {
    const rules = LEVELS[level];
    const sex = () => (rand() < 0.5 ? "M" : "F");
    const kidsCount = weighted(rand, [[2, 3], [3, 4], [4, 2]]);
    const units = [];
    for (let i = 0; i < kidsCount; i++) {
      const married = rand() < (level === 1 ? 0.55 : 0.7);
      units.push({sex: sex(), married, kids: married ? weighted(rand, [[1, 2], [2, 4], [3, 3], [4, 1]]) : 0, spouseLeft: rand() < 0.25});
    }
    if (!units.some(u => u.married)) return null;
    const size = 2 + units.reduce((s, u) => s + 1 + (u.married ? 1 + u.kids : 0), 0);
    if (size < rules.size[0] || size > rules.size[1]) return null;
    // Build people with temporary keys.
    const people = [];
    const add = (gen, sexValue, role, father, mother) => { const p = {key: people.length, gen, sex: sexValue, role, father, mother}; people.push(p); return p; };
    const male = add(1, "M", "founder", null, null), female = add(1, "F", "founder", null, null);
    const shape = units.map(u => {
      const member = add(2, u.sex, "family", male.key, female.key);
      if (!u.married) return {member: member.key, spouse: null, kids: [], spouseLeft: false};
      const spouse = add(2, u.sex === "M" ? "F" : "M", "married", null, null);
      const dad = member.sex === "M" ? member : spouse, mom = member.sex === "M" ? spouse : member;
      const kids = [];
      for (let k = 0; k < u.kids; k++) kids.push(add(3, sex(), "family", dad.key, mom.key).key);
      return {member: member.key, spouse: spouse.key, kids, spouseLeft: u.spouseLeft};
    });
    const placed = layout(shape, [male.key, female.key]);
    if (placed.width > rules.width + 1e-9) return null;
    // Genotypes from the true pattern.
    const founders = sampleFounders(rand, pattern);
    male.genotype = founders[0]; female.genotype = founders[1];
    people.forEach(p => {
      if (p.gen === 1) return;
      if (p.role === "married") p.genotype = sampleSpouse(rand, pattern, p.sex);
      else p.genotype = sampleChild(rand, pattern, people[p.father].genotype, people[p.mother].genotype, p.sex);
      if (p.role === "married" && isCarrier(pattern, p.genotype)) throw new Error("A spouse who married in cannot be a carrier");
    });
    people.forEach(p => { p.affected = isAffected(pattern, p.genotype); });
    // Name people by generation, left to right: I-1, II-3, ...
    const ids = {};
    [1, 2, 3].forEach(gen => {
      people.filter(p => p.gen === gen).sort((a, b) => placed.pos[a.key] - placed.pos[b.key]).forEach((p, i) => {
        p.number = i + 1; ids[p.key] = ROMAN[gen - 1] + "-" + (i + 1);
      });
    });
    const out = people.map(p => ({id: ids[p.key], gen: p.gen, number: p.number, sex: p.sex, role: p.role, affected: p.affected,
      father: p.father === null ? null : ids[p.father], mother: p.mother === null ? null : ids[p.mother], genotype: p.genotype, x: placed.pos[p.key]}));
    out.sort((a, b) => a.gen - b.gen || a.number - b.number);
    const couples = [{father: ids[male.key], mother: ids[female.key], children: shape.map(u => ids[u.member])}];
    shape.forEach(u => {
      if (!u.spouse) return;
      const member = people[u.member], spouse = people[u.spouse];
      const dad = member.sex === "M" ? member : spouse, mom = member.sex === "M" ? spouse : member;
      couples.push({father: ids[dad.key], mother: ids[mom.key], children: u.kids.map(k => ids[k])});
    });
    return {pattern, people: out, couples, width: placed.width};
  }

  // Step 2 targets: people whose genotype the students work out. Mostly ones a relative settles, a few easy ones to start
  // the chain, and at most one "cannot tell".
  function chooseTargets(rand, c, sets, count) {
    const scored = c.people.map(p => ({p, r: reason(c, p.id, sets)}));
    const groups = {
      chain: scored.filter(s => s.r.kind === "parents" || s.r.kind === "children"),
      self: scored.filter(s => s.r.kind === "self"),
      rule: scored.filter(s => s.r.kind === "rule"),
      unsure: scored.filter(s => s.r.kind === "cannotTell" && !(c.level === 1 && s.p.gen === 1))
    };
    if (groups.chain.length < 2) return null;
    const shuffle = list => {
      const a = list.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    };
    const chosen = [];
    const take = (list, n) => { shuffle(list).forEach(s => { if (n > 0 && chosen.length < count && chosen.indexOf(s) < 0) { chosen.push(s); n--; } }); };
    // In X-linked cases, include a carrier mother or daughter if there is one.
    if (c.pattern === "XR") take(groups.chain.filter(s => s.p.genotype === "XAXa"), 1);
    take(groups.chain, Math.max(2, count - 2));
    take(groups.self, 1);
    if (c.level > 1 && c.pattern !== "AD") take(groups.rule, 1);
    if (c.level > 1 || rand() < 0.5) take(groups.unsure, 1);
    take(groups.chain, count);
    take(groups.self, count);
    if (!chosen.some(s => s.r.kind === "cannotTell")) take(groups.unsure, 1);
    if (chosen.length < Math.min(count, 4)) return null;
    return chosen.map(s => s.p).sort((a, b) => a.gen - b.gen || a.number - b.number).map(p => p.id);
  }

  // Step 3: a couple and the chance that their next child has the trait. Either a couple in the tree plans another
  // child, or a family member who has no partner yet has a child with a new partner (who follows the rare allele rule).
  function choosePrediction(rand, c, sets) {
    const pattern = c.pattern, options = [];
    const known = id => sets[id].length === 1;
    c.couples.forEach(cp => {
      if (!known(cp.father) || !known(cp.mother)) return;
      options.push({kind: "existing", father: cp.father, mother: cp.mother, fatherGenotype: sets[cp.father][0], motherGenotype: sets[cp.mother][0]});
    });
    c.people.forEach(p => {
      if (p.role === "married" || !known(p.id)) return;
      if (c.couples.some(cp => cp.father === p.id || cp.mother === p.id)) return;
      const partnerSex = p.sex === "M" ? "F" : "M";
      const partners = pattern === "AD" ? [false] : (pattern === "XR" && partnerSex === "F" ? [false] : [false, true]);
      partners.forEach(affectedPartner => {
        const partner = {id: "new", sex: partnerSex, role: "married", affected: affectedPartner};
        const partnerSet = allowed(pattern, partner);
        if (partnerSet.length !== 1) return;
        const g = partnerSet[0];
        options.push({kind: "new", member: p.id, partnerSex, partnerAffected: affectedPartner,
          father: p.sex === "M" ? p.id : "new", mother: p.sex === "F" ? p.id : "new",
          fatherGenotype: p.sex === "M" ? sets[p.id][0] : g, motherGenotype: p.sex === "F" ? sets[p.id][0] : g});
      });
    });
    if (!options.length) return null;
    options.forEach(o => {
      o.chance = chance(pattern, o.fatherGenotype, o.motherGenotype);
      const values = pattern === "XR" ? [o.chance.boy, o.chance.girl] : [o.chance.any];
      // Favor answers that take thinking: not 0, and for X-linked, boys and girls that differ.
      let w = values.every(v => v === 0) ? 0.15 : 3;
      if (pattern === "XR" && o.chance.boy !== o.chance.girl) w += 3;
      if (pattern !== "XR" && (o.chance.any === 25 || o.chance.any === 75)) w += 2;
      if (o.kind === "new") w += 1;
      if (o.kind === "new" && o.partnerAffected) w -= 0.5;
      o.weight = w;
    });
    const chosen = weighted(rand, options.map(o => [o, o.weight]));
    delete chosen.weight;
    chosen.square = cross(pattern, chosen.fatherGenotype, chosen.motherGenotype);
    return chosen;
  }

  // Everything a case must pass before a student sees it. Returns a list of problems (empty when valid).
  function check(c) {
    const problems = [];
    const rules = LEVELS[c.level];
    if (c.people.length < 8 || c.people.length > 14) problems.push("size");
    if (new Set(c.people.map(p => p.gen)).size !== 3) problems.push("generations");
    const solved = {};
    PATTERNS.forEach(p => { solved[p] = solve(c, p); });
    if (!solved[c.pattern].consistent) problems.push("true pattern does not fit");
    PATTERNS.forEach(p => { if (p !== c.pattern && solved[p].consistent) problems.push(p + " also fits"); });
    const found = clues(c);
    if (found[c.pattern].length) problems.push("a clue against the true pattern");
    const wrong = PATTERNS.filter(p => p !== c.pattern);
    wrong.forEach(p => { if (found[p].length < rules.minCluesPerPattern) problems.push("too few clues against " + p); });
    const all = new Set(wrong.flatMap(p => found[p]));
    if (all.size < 2) problems.push("fewer than two clue people");
    if (c.level === 3 && !wrong.some(p => found[p].length === 1)) problems.push("no pattern almost fits");
    if (rules.patterns.indexOf(c.pattern) < 0) problems.push("pattern not in level");
    // Step 2 answers are the solver's: one genotype, or "cannot tell" when more than one fits.
    if (c.targets && c.targets.filter(id => c.answers[id] === CANNOT_TELL).length > 1) problems.push("more than one cannot tell");
    if (c.targets) c.targets.forEach(id => {
      if (c.answers[id] !== answerFor(solved[c.pattern].sets[id])) problems.push("answer for " + id);
      if (c.answers[id] !== CANNOT_TELL && c.answers[id] !== c.people.find(p => p.id === id).genotype) problems.push("answer differs from true genotype " + id);
    });
    // A finished case (with targets) must also have a prediction whose parents' genotypes are known.
    if (c.targets && !c.prediction) problems.push("no prediction");
    else if (c.targets) {
      const pr = c.prediction, sets = solved[c.pattern].sets;
      if (pr.kind === "existing" && (sets[pr.father].length !== 1 || sets[pr.mother].length !== 1)) problems.push("prediction parents not known");
      if (pr.kind === "new" && sets[pr.member].length !== 1) problems.push("prediction member not known");
    }
    return problems;
  }

  function generate(seedValue, levelValue) {
    const seed = normalizeSeed(seedValue);
    if (seed === null) throw new RangeError("Seed must be a number");
    const level = normalizeLevel(levelValue);
    const rand = random(seed ^ Math.imul(level, 0x9E3779B1));
    const rules = LEVELS[level];
    // The pattern is drawn once, so each level's mix of patterns holds however often a pattern's trees are rejected.
    const pattern = pick(rand, rules.patterns);
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const c = candidate(rand, level, pattern);
      if (!c) continue;
      c.level = level; c.seed = seed;
      if (check(c).length) continue;
      const sets = solve(c, pattern).sets;
      const targets = chooseTargets(rand, c, sets, rules.targets);
      if (!targets) continue;
      const prediction = choosePrediction(rand, c, sets);
      if (!prediction) continue;
      c.targets = targets;
      c.answers = {};
      targets.forEach(id => { c.answers[id] = answerFor(sets[id]); });
      c.reasons = {};
      targets.forEach(id => { c.reasons[id] = reason(c, id, sets); });
      c.prediction = prediction;
      c.clues = clues(c);
      c.animal = pick(rand, ANIMALS);
      c.trait = pick(rand, TRAITS);
      c.attempts = attempt + 1;
      if (check(c).length) continue;
      return c;
    }
    throw new Error("No valid case for seed " + seed + " level " + level);
  }

  // ---- Step 1 feedback ---------------------------------------------------------------------------------------------
  // How a student's pins and pattern choice compare with the case.
  function judgePattern(c, choice, pins) {
    const found = c.clues, wrong = PATTERNS.filter(p => p !== c.pattern);
    const all = new Set(wrong.flatMap(p => found[p]));
    const parentsOfClues = new Set();
    c.people.forEach(p => { if (all.has(p.id)) { parentsOfClues.add(p.father); parentsOfClues.add(p.mother); } });
    const list = Array.from(new Set(pins || []));
    const extra = list.filter(id => !all.has(id));
    const nearMiss = extra.filter(id => parentsOfClues.has(id));
    const uncovered = wrong.filter(p => !list.some(id => found[p].indexOf(id) >= 0));
    return {
      patternRight: choice === c.pattern,
      // The clue against the student's wrong choice, for a hint that names its kind of evidence.
      against: choice && choice !== c.pattern ? hintClue(c, choice) : null,
      uncovered, extra, nearMiss, solved: choice === c.pattern && uncovered.length === 0 && list.length > 0
    };
  }
  function hintClue(c, pattern) {
    const id = c.clues[pattern][0];
    const p = c.people.find(q => q.id === id);
    const kinds = observations(c, id);
    const order = pattern === "AD" ? ["traitNeitherParent"] : pattern === "AR" ? ["noTraitBothParents", "traitMarriedParent"] : ["daughterFather", "sonMother", "noTraitBothParents", "traitMarriedParent"];
    const kind = order.find(k => kinds.indexOf(k) >= 0) || kinds[0];
    return {pattern, child: id, father: p.father, mother: p.mother, kind};
  }

  function genotypeChoices(pattern, sex) { return genotypes(pattern, sex).concat([CANNOT_TELL]); }
  // Why a chosen genotype is wrong, for instant feedback in step 2.
  function judgeGenotype(c, id, choice) {
    const p = c.people.find(q => q.id === id), answer = c.answers[id];
    if (choice === answer) return {ok: true};
    if (choice === CANNOT_TELL) return {ok: false, why: "canTell"};
    if (genotypes(c.pattern, p.sex).indexOf(choice) < 0) return {ok: false, why: "invalid"};
    if (isAffected(c.pattern, choice) !== p.affected) return {ok: false, why: "phenotype"};
    if (answer === CANNOT_TELL) return {ok: false, why: "notSure"};
    if (p.role === "married" && isCarrier(c.pattern, choice)) return {ok: false, why: "rule"};
    return {ok: false, why: "family"};
  }

  const api = Object.freeze({PATTERNS, LEVELS, CANNOT_TELL, PERCENTS, MAX_WIDTH, UNIT_GAP, ANIMALS, TRAITS, OBSERVATIONS, RULES,
    normalizeSeed, normalizeLevel, random, genotypes, genotypeChoices, isAffected, isCarrier, gametes, cross, childGenotypes, chance,
    allowed, solve, clues, observations, judgeEvidence, reason, generate, check, judgePattern, judgeGenotype, answerFor});
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  const root = document.querySelector('[data-zsa-activity="pedigree-lab"]');
  if (root) root.addEventListener("pedigree-model", event => event.detail.receive(api));
}());
