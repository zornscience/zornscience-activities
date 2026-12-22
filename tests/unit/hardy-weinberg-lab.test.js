"use strict";
// Hardy-Weinberg Lab: Meadow X's patches (p counted from alleles, 2pq predicted), the garden (one generation of random
// pollination sets p², 2pq and q²), the simulator (drift, selection, gene flow, self-pollination), the chi-square test
// on three fields, the worked answers and their common mistakes, the run generator, and the page's text and wiring.
// Expected values are worked out here with the allele counts and formulas written out, not with the model's helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../hardy-weinberg-lab/model.js");
const data = require("../../hardy-weinberg-lab/data.js");
const lc = require("../../hardy-weinberg-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 3000}, (_, i) => i * 7919 + 13);
const pOf = c => (2 * c[0] + c[1]) / (2 * (c[0] + c[1] + c[2]));
const chi = (o, e) => o.reduce((s, x, i) => s + (x - e[i]) * (x - e[i]) / e[i], 0);
const hw = (p, n) => [p * p * n, 2 * p * (1 - p) * n, (1 - p) * (1 - p) * n];

test("hardy-weinberg: each patch is 400 plants drawn from Meadow X's p, and p is counted from alleles", () => {
  assert.deepEqual([m.PATCH_N, m.PATCHES, m.MEADOW_P], [400, ["north", "south", "east"], [0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70, 0.75]]);
  let far = 0;
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed);
    for (const name of m.PATCHES) {
      const s = m.patch(run, name);
      assert.equal(s.counts[0] + s.counts[1] + s.counts[2], 400);
      assert.equal(s.p, (2 * s.counts[0] + s.counts[1]) / 800);
      // 800 alleles: p's standard error is about 0.018, so a patch more than 0.06 off is very rare.
      if (Math.abs(s.p - run.meadowP) > 0.06) far++;
    }
    const st = m.patchSteps(m.patch(run, "north"));
    for (const k of ["p", "pink"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + k);
  }
  assert.ok(far < 10, "patches far from Meadow X's p: " + far);
});

test("hardy-weinberg: the garden starts with no pink plants and reaches p², 2pq and q² after one generation", () => {
  assert.deepEqual([m.FOUNDERS, m.FOUNDER_N, m.SEEDLINGS, m.GARDEN_GENS], [[10, 20, 30, 40, 50, 60, 70, 80, 90], 100, 1000, 5]);
  for (const seed of SEEDS.slice(0, 200)) {
    const run = m.generate(seed);
    for (const red of m.FOUNDERS) {
      const gens = m.garden(run, red);
      assert.deepEqual(gens[0].counts, [red, 0, 100 - red]);
      assert.equal(gens.length, 6);
      for (let g = 1; g <= 5; g++) {
        const c = gens[g].counts, pp = pOf(gens[g - 1].counts);
        assert.equal(c[0] + c[1] + c[2], 1000);
        assert.ok(chi(c, hw(pp, 1000)) <= m.FIT_MAX + 1e-9, seed + " " + red + " gen " + g);
      }
    }
  }
  // Worked by hand: 30 red founders have 60 R alleles out of 200, and 2pq = 2(0.3)(0.7) = 0.42.
  assert.deepEqual(m.gardenSteps(30), {p0: {right: "0.300", half: "0.150", q: "0.700", one: "1.000"}, pink: {right: "0.42", zero: "0.00", pq: "0.21", half: "0.50"}});
  for (const red of m.FOUNDERS) {
    const st = m.gardenSteps(red);
    assert.equal(st.pink.right, (2 * red / 100 * (1 - red / 100)).toFixed(2));
  }
});

test("hardy-weinberg: drift spreads small populations most, selection and gene flow push p one way, self-pollination keeps p", () => {
  assert.deepEqual([m.SIZES, m.REPS, m.SIM_GENS, m.SIM_P0, m.W_FIT, m.FLOW_M, m.FLOW_P, m.SELF_S], [[10, 50, 500], 5, 30, 0.5, 0.5, 0.1, 1, 0.5]);
  for (const seed of SEEDS.slice(0, 1000)) {
    const run = m.generate(seed), d = m.SIZES.map(n => m.simulate(run, "drift", n));
    assert.ok(d[0].spread > d[1].spread && d[1].spread > d[2].spread, String(seed));
    assert.ok(d[0].lost >= 1, seed + " at least one population of 10 loses an allele");
    for (const s of d) {
      assert.equal(s.lines.length, 5);
      for (const line of s.lines) {
        assert.equal(line.length, 31); assert.equal(line[0], 0.5);
        // Each generation is 2N alleles, so p is a whole number of alleles over 2N.
        line.forEach(p => assert.ok(Math.abs(p * 2 * s.size - Math.round(p * 2 * s.size)) < 1e-9));
        // Once an allele is lost it stays lost.
        const end = line.findIndex(p => p === 0 || p === 1);
        if (end >= 0) assert.ok(line.slice(end).every(p => p === line[end]));
      }
    }
  }
  const run = m.generate(1234);
  const none = m.simulate(run, "none");
  assert.ok(none.lines[0].every(p => Math.abs(p - 0.5) < 1e-12) && none.pink.every(h => Math.abs(h - 0.5) < 1e-12));
  // Selection: white plants have fitness 0.5. Worked by hand for the first generation.
  const sel = m.simulate(run, "selection").lines[0];
  assert.ok(Math.abs(sel[1] - (0.25 + 0.25) / (1 - 0.125)) < 1e-12, "p' = (p² + pq) ÷ (1 − 0.5q²)");
  for (let g = 1; g <= 30; g++) assert.ok(sel[g] > sel[g - 1]);
  // Gene flow: p' = 0.9p + 0.1(1).
  const flow = m.simulate(run, "flow").lines[0];
  for (let g = 1; g <= 30; g++) assert.ok(Math.abs(flow[g] - (0.9 * flow[g - 1] + 0.1)) < 1e-12);
  assert.ok(Math.abs(flow[30] - (1 - 0.5 * Math.pow(0.9, 30))) < 1e-12);
  // Self-pollination: p stays 0.5; H' = 0.5(2pq) + 0.5(H ÷ 2), which settles at 2pq(1 − S) ÷ (1 − S ÷ 2) = 1/3.
  const self = m.simulate(run, "selfing");
  assert.ok(self.lines[0].every(p => Math.abs(p - 0.5) < 1e-12));
  for (let g = 1; g <= 30; g++) assert.ok(Math.abs(self.pink[g] - (0.25 + self.pink[g - 1] / 4)) < 1e-12);
  assert.ok(Math.abs(self.pink[30] - 1 / 3) < 1e-6);
});

test("hardy-weinberg: Field A fits, Field B is short of pink plants, and every chi-square answer has four different choices", () => {
  assert.deepEqual([m.PACKETS, m.FIELD_N, m.FIELDS, m.INBRED_F, m.FIT_MIN, m.FIT_MAX, m.MISFIT_MIN], [[0.5, 0.6, 0.7], 200, ["A", "B", "C"], [0.3, 0.4, 0.5], 1, 4, 9]);
  assert.deepEqual(m.CRITICAL.slice(0, 3), [3.84, 5.99, 7.81]);
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    for (const name of m.FIELDS) {
      const s = m.field(run, name), e = hw(run.packet, 200);
      assert.equal(s.counts[0] + s.counts[1] + s.counts[2], 200);
      assert.ok(Math.abs(s.chi2 - chi(s.counts, e)) < 1e-9);
      const type = name === "A" ? "fits" : name === "B" ? "inbred" : run.cType;
      assert.equal(s.type, type);
      if (type === "fits") assert.ok(s.chi2 >= 1 && s.chi2 <= 4, seed + " " + name);
      else assert.ok(s.chi2 >= 9 && s.counts[1] < e[1] && s.counts[0] > e[0] && s.counts[2] > e[2], seed + " " + name + " (too few pink, too many red and white)");
      const st = m.fieldSteps(s);
      for (const k of ["exp", "chi", "df"]) assert.equal(new Set(Object.values(st[k])).size, 4, seed + " " + name + " " + k);
    }
  }
});

test("hardy-weinberg: over 3,000 seeds every run is a fair one", () => {
  const meadow = new Map(), packets = new Map(), cTypes = new Map();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.MEADOW_P.includes(r.meadowP) && m.PACKETS.includes(r.packet) && m.INBRED_F.includes(r.bF) && m.INBRED_F.includes(r.cF));
    assert.ok(m.CHECK_PATCH.includes(r.cpatch) && r.cpatch !== "north" && m.CHECK_FOUNDERS.includes(r.cfounders) && r.cfounders !== 30);
    meadow.set(r.meadowP, (meadow.get(r.meadowP) || 0) + 1); packets.set(r.packet, (packets.get(r.packet) || 0) + 1); cTypes.set(r.cType, (cTypes.get(r.cType) || 0) + 1);
  }
  for (const p of m.MEADOW_P) assert.ok(meadow.get(p) > 250 && meadow.get(p) < 420, p + ": " + meadow.get(p));
  for (const p of m.PACKETS) assert.ok(packets.get(p) > 850 && packets.get(p) < 1150, p + ": " + packets.get(p));
  assert.ok(cTypes.get("fits") > 1300 && cTypes.get("inbred") > 1300);
});

test("hardy-weinberg: the worksheet run (seed 1234) matches the answer key", () => {
  const r = m.generate(1234);
  assert.deepEqual([r.meadowP, r.packet, r.bF, r.cType], [0.35, 0.7, 0.5, "inbred"]);
  const N = m.patch(r, "north");
  assert.deepEqual(N.counts, [45, 181, 174]);
  assert.equal((2 * 45 + 181) / 800, 0.33875);
  assert.deepEqual(m.patchSteps(N), {p: {right: "0.339", dom: "0.113", double: "0.678", plants: "0.565"}, q: {right: "0.661"},
    pink: {right: "179", pq: "90", freq: "0.448", dom: "225"}});
  assert.equal(Math.round(2 * 0.33875 * 0.66125 * 400), 179);
  assert.deepEqual(["south", "east"].map(n => m.patch(r, n).counts), [[54, 175, 171], [56, 191, 153]]);
  const g = m.garden(r, 30);
  assert.deepEqual(g.map(x => x.counts), [[30, 0, 70], [80, 418, 502], [90, 387, 523], [92, 416, 492], [96, 421, 483], [88, 407, 505]]);
  const A = m.field(r, "A"), B = m.field(r, "B");
  assert.deepEqual([A.counts, B.counts], [[86, 94, 20], [115, 40, 45]]);
  assert.deepEqual(m.fieldSteps(A), {exp: {right: "98, 84, 18", even: "67, 67, 67", nohet: "140, 0, 60", pq: "98, 42, 18"},
    chi: {right: "2.88", nosq: "0.35", pct: "1.44", nodiv: "248.00"}, df: {right: "2", one: "1", three: "3", n: "199"}});
  assert.equal(chi([86, 94, 20], [98, 84, 18]).toFixed(2), "2.88");
  assert.equal(chi([115, 40, 45], [98, 84, 18]).toFixed(2), "66.50");
  assert.equal(pOf([115, 40, 45]), 0.675);
  assert.deepEqual(m.SIZES.map(n => m.simulate(r, "drift", n).lost), [5, 1, 0]);
  const notes = teacherKey("hardy-weinberg-lab");
  for (const line of ["| North patch | 45 | 181 | 174 | 400 | 0.339 |", "| p = (2RR + RW) ÷ 800 | 0.339 | 0.113 (p², red share), 0.678 (÷ 400), 0.565 (plants with an R) |",
    "| 1 | 80 | 418 | 502 | 0.42 | 0.289 |", "| Field A | 86 | 94 | 20 | 2.88 |", "| Field B | 115 | 40 | 45 | 66.50 |",
    "| Expected counts | 98, 84, 18 |"]) assert.ok(keyHas(notes, line), line);
  for (const seed of [4, 42, 2026]) {
    const x = m.generate(seed);
    const line = "| " + seed + " | " + x.meadowP.toFixed(2) + " | " + x.packet.toFixed(2) + " | " + x.cType + " |";
    assert.ok(keyHas(notes, line), line);
  }
});

test("hardy-weinberg: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("hardy-weinberg-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("hardy-weinberg: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("hardy-weinberg-lab/lab.js");
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  Object.values(lc.PATCH_NAMES).forEach(x => used.add(x));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const page = read("hardy-weinberg-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !has(es, s.replace(/&#39;/g, "'"))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
});

test("hardy-weinberg: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["equilibrio de hardy-weinberg", "frecuencia del alelo", "frecuencias alélicas", "frecuencias genotípicas", "acervo génico",
    "homocigotos", "heterocigotos", "dominancia incompleta", "apareamiento aleatorio", "apareamiento no aleatorio", "deriva génica",
    "flujo génico", "selección natural", "chi cuadrada", "grados de libertad", "valor crítico", "hipótesis nula", "cuadrante",
    "escarabajos", "charola", "pradera x", "parcela", "autopolinización", "plántulas", "sobre de semillas", "bolsas de malla",
    "plantas fundadoras", "barra de conteo", "banco de palabras", "afirmación", "evidencia", "razonamiento"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /reservorio génico|pool génico|chi-cuadrado|ji cuadrada|autofecundación|plantones|semilleros|deriva genética/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Hardy-Weinberg Lab \(hardy-weinberg-lab 1\.0\.2\)/);
  for (const term of ["Laboratorio de Hardy-Weinberg", "autopolinización", "plántula", "sobre de semillas", "bolsa de malla", "plantas fundadoras", "parcela"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("hardy-weinberg: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("hardy-weinberg-lab/" + f), /[—–]/, f);
    assert.doesNotMatch(read("hardy-weinberg-lab/" + f), /Object\.hasOwn\(/, f);
  }
  assert.doesNotMatch(read("hardy-weinberg-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("hardy-weinberg-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("hardy-weinberg-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.2"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.2"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.2"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.2"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.2">/);
  assert.match(read("hardy-weinberg-lab/README.md"), /^Version: 1\.0\.2$/m);
  assert.match(read("hardy-weinberg-lab/README.md"), /## Build gate/);
  assert.match(read("hardy-weinberg-lab/TESTING.md"), /^Version: 1\.0\.2$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-hw-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/hardy-weinberg-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/college-biology/unit-7-natural-selection/7-5-hardy-weinberg-equilibrium/";
  assert.ok(html.includes(lesson));
  const lab = read("hardy-weinberg-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("hardy-weinberg-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="hardy-weinberg-lab\/">Hardy-Weinberg Lab<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "hardy-weinberg-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("hardy-weinberg-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("hardy-weinberg-lab").prefix, "HWLC");
});
