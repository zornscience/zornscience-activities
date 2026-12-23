"use strict";
// Building Elements Lab: the elements, the filling order and ground states, the diagram check, configurations and
// noble gas notation, the run generator and its common mistakes, and the page's text and wiring. Expected values
// are written out here, not taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../building-elements-lab/model.js");
const data = require("../../building-elements-lab/data.js");
const lc = require("../../building-elements-lab/labcheck.js");
const {teacherKey, keyHas, keyMatch} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
// Electrons in a written configuration: the sum of its superscripts.
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const electrons = text => (text.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g) || []).reduce((sum, s) => sum + Number(s.split("").map(c => SUPS.indexOf(c)).join("")), 0);

test("building elements: 36 elements with symbols, names and the most common isotope", () => {
  assert.equal(m.ELEMENTS.length, 36);
  assert.deepEqual(m.ELEMENTS.map(e => e.z), Array.from({length: 36}, (_, i) => i + 1));
  const pick = z => [m.element(z).symbol, m.element(z).name, m.element(z).mass];
  assert.deepEqual(pick(1), ["H", "Hydrogen", 1]);
  assert.deepEqual(pick(7), ["N", "Nitrogen", 14]);
  assert.deepEqual(pick(17), ["Cl", "Chlorine", 35]);
  assert.deepEqual(pick(18), ["Ar", "Argon", 40]);
  assert.deepEqual(pick(24), ["Cr", "Chromium", 52]);
  assert.deepEqual(pick(28), ["Ni", "Nickel", 58]);
  assert.deepEqual(pick(36), ["Kr", "Krypton", 84]);
  for (const e of m.ELEMENTS) assert.ok(e.mass >= e.z && e.mass - e.z <= m.MAX_N, e.symbol);
  // Names match the Periodic Table activity, so the Spanish is the same.
  const table = read("periodic-table/data.js");
  for (const e of m.ELEMENTS) assert.ok(table.includes('"' + e.name + '"'), e.name);
});

test("building elements: the filling order, ground states and the two exceptions", () => {
  assert.deepEqual(m.SUBLEVELS.map(s => s.id), ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p"]);
  assert.deepEqual(m.SUBLEVELS.map(s => s.boxes), [1, 1, 3, 1, 3, 1, 5, 3]);
  assert.equal(m.BOXES, 18);
  assert.equal(m.config(m.ground(1)), "1s¹");
  assert.equal(m.config(m.ground(7)), "1s² 2s² 2p³");
  assert.equal(m.config(m.ground(17)), "1s² 2s² 2p⁶ 3s² 3p⁵");
  assert.equal(m.config(m.ground(19)), "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹");
  assert.equal(m.config(m.ground(26)), "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶");
  assert.equal(m.config(m.ground(24)), "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵");
  assert.equal(m.config(m.ground(29)), "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d¹⁰");
  assert.equal(m.config(m.ground(36)), "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁶");
  assert.equal(m.noble(2), "1s²");
  assert.equal(m.noble(3), "[He] 2s¹");
  assert.equal(m.noble(10), "[He] 2s² 2p⁶");
  assert.equal(m.noble(11), "[Ne] 3s¹");
  assert.equal(m.noble(24), "[Ar] 4s¹ 3d⁵");
  assert.equal(m.noble(31), "[Ar] 4s² 3d¹⁰ 4p¹");
  for (let z = 1; z <= 36; z++) {
    assert.equal(electrons(m.config(m.ground(z))), z, "z " + z);
    assert.equal(m.total(m.diagramOf(m.ground(z))), z);
    assert.deepEqual(m.countsOf(m.diagramOf(m.ground(z))), m.ground(z));
    // Every ground state passes the diagram check except the two exceptions, which break the filling order.
    const c = m.check(m.diagramOf(m.ground(z)), z);
    if (z === 24 || z === 29) assert.equal(c.key, "aufbau"); else assert.deepEqual(c, {ok: true}, "z " + z);
  }
  // Hund's rule: nitrogen has 3 unpaired electrons, oxygen 2, iron 4, chromium 6.
  assert.deepEqual([7, 8, 26, 24].map(z => m.unpaired(m.diagramOf(m.ground(z)))), [3, 2, 4, 6]);
  assert.equal(m.charge(0), "0");
  assert.equal(m.charge(2), "2+");
  assert.equal(m.charge(-1), "1−");
});

test("building elements: Free build's electron buttons fill to the ground state, and a transition metal loses 4s first", () => {
  for (let z = 1; z <= 36; z++) {
    let boxes = new Array(m.BOXES).fill(0);
    for (let e = 1; e <= z; e++) { boxes = m.addElectron(boxes, z); assert.equal(m.total(boxes), e, z + " +" + e); }
    assert.deepEqual(m.countsOf(boxes), m.ground(z), "built " + z);
    assert.ok(m.isGround(boxes, z), "ground " + z);
    for (let e = z - 1; e >= 0; e--) { boxes = m.removeElectron(boxes, z); assert.equal(m.total(boxes), e, z + " -" + e); }
  }
  const lose = (z, k) => { let b = m.diagramOf(m.ground(z)); for (let i = 0; i < k; i++) b = m.removeElectron(b, z); return m.config(m.countsOf(b)); };
  assert.equal(lose(26, 2), "1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶");       // Fe2+
  assert.equal(lose(26, 3), "1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵");       // Fe3+
  assert.equal(lose(29, 1), "1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰");      // Cu+
  assert.equal(lose(30, 2), "1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰");      // Zn2+
  assert.equal(lose(20, 2), "1s² 2s² 2p⁶ 3s² 3p⁶");           // Ca2+
  assert.equal(lose(11, 1), "1s² 2s² 2p⁶");                   // Na+
  // Chlorine gains one electron and has argon's configuration.
  assert.equal(m.config(m.countsOf(m.addElectron(m.diagramOf(m.ground(17)), 17))), "1s² 2s² 2p⁶ 3s² 3p⁶");
  // A paired 2p with an empty box, or the predicted chromium, is not the ground state.
  assert.equal(m.isGround([2, 2, 2, 0, 0].concat(new Array(13).fill(0)), 6), false);
  assert.equal(m.isGround(m.diagramOf(m.filling(24)), 24), false);
  // The boxes of a sublevel have the same energy, so any order of them is the ground state, and + keeps the student's boxes.
  const order = (z, sub, group) => { const b = m.diagramOf(m.ground(z)); b.splice(m.START[sub], group.length, ...group); return b; };
  for (const [z, sub, group] of [[6, 2, [0, 1, 1]], [6, 2, [1, 0, 1]], [8, 2, [1, 2, 1]], [22, 6, [0, 0, 1, 0, 1]], [34, 7, [1, 1, 2]]]) assert.ok(m.isGround(order(z, sub, group), z), z + " " + group);
  assert.equal(m.isGround(order(8, 2, [2, 0, 2]), 8), false);
  assert.deepEqual(m.addElectron(order(6, 2, [0, 1, 1]), 7).slice(2, 5), [1, 1, 1]);
});

test("building elements: the diagram check names the Aufbau principle, Hund's rule or the count", () => {
  const box = s => s.split(" ").map(Number);
  // 1s 2s 2p(3) 3s 3p(3) 4s 3d(5) 4p(3)
  assert.deepEqual(m.check(box("2 2 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0"), 7), {ok: true});
  assert.deepEqual(m.check(box("2 2 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0"), 7), {ok: false, key: "hund", sub: "2p"});
  assert.deepEqual(m.check(box("2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0"), 6), {ok: false, key: "aufbau", sub: "2p", room: "2s"});
  assert.deepEqual(m.check(box("2 2 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0"), 7), {ok: false, key: "few", have: 6, need: 7});
  assert.deepEqual(m.check(box("2 2 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0"), 7), {ok: false, key: "aufbau", sub: "3s", room: "2p"});
  // 3d before 4s.
  const k = m.diagramOf(m.filling(18)); k[m.START[6]] = 1;
  assert.deepEqual(m.check(k, 19), {ok: false, key: "aufbau", sub: "3d", room: "4s"});
});

test("building elements: every run over 4,000 seeds draws one atom from each pool, and every pool member appears", () => {
  const seen = {first: new Set(), second: new Set(), third: new Set()};
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    for (const key of ["first", "second", "third"]) {
      const a = r[key];
      assert.ok(m.POOLS[key].includes(a.z), seed + " " + key);
      assert.equal(a.protons, a.z);
      assert.equal(a.protons + a.neutrons, a.mass);
      seen[key].add(a.z);
    }
    assert.ok(![24, 29].includes(r.third.z));
  }
  for (const key of ["first", "second", "third"]) assert.equal(seen[key].size, m.POOLS[key].length, key);
  assert.deepEqual(m.PREFILL, {first: 0, second: 10, third: 18});
});

test("building elements: each check's right answer and its three mistakes are four different labels, and each mistake is the one its feedback names", () => {
  for (let z of m.POOLS.second) {
    const s = m.secondConfig(z), all = [s.right].concat(Object.values(s.mistakes));
    assert.equal(new Set(all).size, 4, "second " + z);
    assert.equal(electrons(s.right), z);
    assert.notEqual(electrons(s.mistakes.count), z, "count " + z);
    assert.match(s.mistakes.overfill, /2p⁸/);
    if (z >= 19) assert.match(s.mistakes.order, /3d/); else assert.doesNotMatch(s.mistakes.order, /3s/);
    assert.equal(electrons(s.mistakes.order), z);
  }
  for (let z of m.POOLS.third) {
    const s = m.thirdConfig(z), all = [s.right].concat(Object.values(s.mistakes));
    assert.equal(new Set(all).size, 4, "third " + z);
    assert.notEqual(electrons(s.mistakes.count), z);
    assert.match(s.mistakes.label, /4d/);
    assert.doesNotMatch(s.mistakes.label, /3d/);
    // 4s left out for scandium to zinc (no sublevel overfilled), 3d left out for gallium to bromine.
    if (z <= 30) { assert.doesNotMatch(s.mistakes.order, /4s/); assert.equal(electrons(s.mistakes.order), z); assert.doesNotMatch(s.mistakes.order, /3d¹[1-9]/); }
    else assert.doesNotMatch(s.mistakes.order, /3d/);
    const n = m.thirdNoble(z), nall = [n.right].concat(Object.values(n.mistakes));
    assert.equal(new Set(nall).size, 4, "noble " + z);
    assert.match(n.right, /^\[Ar\] 4s²/);
    assert.equal(electrons(n.right) + 18, z);
    assert.match(n.mistakes.small, /^\[Ne\] /);
    assert.match(n.mistakes.after, /^\[Kr\] /);
    assert.match(n.mistakes.double, /^\[Ar\] 3s² 3p⁶ 4s²/);
  }
  assert.equal(m.thirdConfig(30).mistakes.order, "1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4p²");
  assert.equal(m.secondConfig(19).mistakes.order, "1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹");
});

test("building elements: the worksheet run (seed 1234) matches the answer key", () => {
  const notes = teacherKey("building-elements-lab");
  const r = m.generate(1234);
  assert.deepEqual([r.first.symbol, r.second.symbol, r.third.symbol], ["B", "Cl", "Se"]);
  assert.deepEqual([r.first.neutrons, r.second.neutrons, r.third.neutrons], [6, 18, 46]);
  keyMatch(notes, /\| 1 \| Build the nucleus \| Boron-11: 5 protons, 6 neutrons \|/);
  assert.ok(keyHas(notes, "| Unpaired electrons in boron | 1 |"));
  for (const s of [m.secondConfig(17).right, m.thirdConfig(34).right, m.thirdNoble(34).right]) assert.ok(keyHas(notes, s), s);
  for (const s of Object.values(m.thirdNoble(34).mistakes)) assert.ok(keyHas(notes, s), s);
  for (const [seed, a, b, c] of [[2026, "nitrogen-14", "phosphorus-31", "gallium-69"], [7, "boron-11", "aluminum-27", "bromine-79"],
    [42, "oxygen-16", "sulfur-32", "selenium-80"], [99, "carbon-12", "potassium-39", "zinc-64"]]) {
    const g = m.generate(seed), iso = x => x.name.toLowerCase() + "-" + x.mass;
    assert.deepEqual([iso(g.first), iso(g.second), iso(g.third)], [a, b, c], "seed " + seed);
    assert.ok(keyHas(notes, "| " + seed + " | " + a + " | " + b + " | " + c + " |"), "seed " + seed);
  }
});

test("building elements: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "scene.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("building-elements-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("building elements: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("building-elements-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  // The tray's labels go through t() by variable, from PARTS.
  for (const match of lab.matchAll(/\b(?:label|less|more): "([^"]+)"/g)) used.add(match[1]);
  // Element names go through t() by variable.
  m.ELEMENTS.forEach(e => used.add(e.name));
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("building-elements-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim().replace(/&#39;/g, "'")).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s)), []);
  for (const [en, sp] of Object.entries(es)) {
    // Spanish writes element names in lowercase mid-sentence, so {X} in English may be {x} in Spanish (the lab
    // passes both); otherwise the slots are the same.
    const slots = s => Array.from(new Set((s.match(/\{\w+\}/g) || []).map(x => x.toLowerCase()))).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
  // Spanish element names match the Periodic Table activity.
  const table = read("periodic-table/data.js");
  for (const e of m.ELEMENTS) assert.ok(table.includes('"' + es[e.name] + '"'), e.name + " " + es[e.name]);
});

test("building elements: Style Kit and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["diagrama de llenado de orbitales", "configuración electrónica", "notación de gas noble", "principio de aufbau",
    "estado fundamental", "número atómico", "número de masa", "isótopo", "subnivel", "regla de hund", "principio de exclusión de pauli",
    "desapareados", "espín", "casilla", "semilleno", "superíndice", "construcción libre", "número de ensayo"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /configuración de electrones|\bión\b|subcapa/, "glossary terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Building Elements Lab \(building-elements-lab 2\.0\.0\)/);
  for (const term of ["subnivel", "regla de Hund", "principio de exclusión de Pauli", "electrones desapareados", "espín", "casilla", "semilleno", "construcción libre"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("building elements: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "scene.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("building-elements-lab/" + f), /[—–]/, f);
  }
  let depth = 0;
  for (const c of read("building-elements-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  assert.match(read("building-elements-lab/lab.css"), /^\.zsa-be \.zsa-be-box \{/m, "the box style is not inside a media query");
  const html = read("building-elements-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "scene.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=2.0.0"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=2.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=2.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="2\.0\.0">/);
  assert.match(read("building-elements-lab/README.md"), /^Version: 2\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-be-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/building-elements-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/chemistry/unit-2-quantum/orbital-filling-diagrams/"));
  const lab = read("building-elements-lab/lab.js");
  assert.match(lab, /LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-2-quantum\/orbital-filling-diagrams\/"/);
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"/);
  assert.match(read("index.html"), /<a href="building-elements-lab\/">Building Elements Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "building-elements-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("building-elements-lab").prefix, "BELC");
});
