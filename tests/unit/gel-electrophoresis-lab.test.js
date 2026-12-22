"use strict";
// Gel Electrophoresis and Restriction Mapping Lab: the distance each fragment moves, the ruler readings, the standard
// curve, Plasmid X's digests and maps, the DNA fingerprints and the product rule, the worked answers and their common
// mistakes, the run generator, and the page's text and wiring. Expected values are worked out here with the formulas
// written out, not with the model's helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../gel-electrophoresis-lab/model.js");
const data = require("../../gel-electrophoresis-lab/data.js");
const lc = require("../../gel-electrophoresis-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 3000}, (_, i) => i * 7919 + 13);
const log10 = Math.log10;

test("gel-electrophoresis: shorter DNA moves farther, in proportion to the run time, and every band stays on the gel", () => {
  assert.deepEqual([m.LADDER, m.GEL_MM, m.RUN_MIN, m.TIMES, m.SLOPES, m.TOPS, m.READ_NOISE],
    [[10000, 8000, 6000, 4000, 3000, 2000, 1500, 1000, 500, 250], 60, 45, [15, 30, 45], [20, 21, 22, 23, 24], [4.45, 4.5, 4.55], 0.4]);
  // Worked by hand: s = 22, a = 4.5, 1000 bp for 45 minutes moves 22 × (4.5 − 3) = 33 mm; for 15 minutes, 11 mm.
  const run = {seed: 1, slope: 22, top: 4.5};
  assert.ok(Math.abs(m.distance(run, 1000) - 33) < 1e-9 && Math.abs(m.distance(run, 1000, 15) - 11) < 1e-9);
  for (const seed of SEEDS.slice(0, 1000)) {
    const r = m.generate(seed);
    for (const bp of m.LADDER.concat(m.SAMPLE_SIZES)) {
      for (const t of m.TIMES) {
        const d = m.measured(r, "x:" + bp, bp, t), exact = r.slope * (r.top - log10(bp)) * t / 45;
        assert.ok(Math.abs(d - exact) <= 0.4 + 0.25 + 1e-9 && d * 2 === Math.round(d * 2), seed + " " + bp + " " + t);
        assert.ok(d > 0 && d < 60, seed + " " + bp + " on the gel");
      }
      assert.equal(m.measured(r, "x:" + bp, bp), m.measured(r, "x:" + bp, bp), "the same band always reads the same");
    }
    const lad = m.ladderBands(r).map(b => b.d);
    assert.ok(lad.every((d, i) => i === 0 || d > lad[i - 1]), seed + " the ladder runs in order");
  }
});

test("gel-electrophoresis: the standard curve gives each sample's size within 8%, and the size choices differ", () => {
  for (const seed of SEEDS.slice(0, 1500)) {
    const r = m.generate(seed), line = m.fit(r);
    // Least squares by hand: slope = (nΣxy − ΣxΣy) ÷ (nΣx² − (Σx)²).
    const pts = m.ladderBands(r).map(b => [b.d, log10(b.bp)]), n = pts.length;
    const sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0);
    const sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    assert.ok(Math.abs(slope - line.m) < 1e-12 && line.r2 > 0.99, String(seed));
    for (const name of ["A", "B"]) {
      const s = m.sizeSteps(r, name), list = [s.right, s.near, s.flip, s.tenfold].map(Number);
      assert.ok(Math.abs(list[0] - r.samples[name]) / r.samples[name] < 0.08, seed + " " + name);
      assert.equal(list[0] % 50, 0);
      assert.ok(m.LADDER.includes(list[1]) && list[3] === list[0] * 10, seed + " " + name);
      assert.equal(new Set(list).size, 4, seed + " " + name);
    }
    const sizes = m.SAMPLES.map(k => r.samples[k]);
    assert.equal(new Set(sizes).size, 3);
    assert.ok(sizes.every(x => m.SAMPLE_SIZES.includes(x)));
    const t = m.timeSteps(r, m.fastest(r));
    assert.equal(r.samples[m.fastest(r)], Math.min(...sizes));
    assert.equal(new Set([t.right, t.same, t.twothirds, t.half]).size, 4, String(seed));
  }
});

test("gel-electrophoresis: Plasmid X's pieces add up, the double digest places BamHI, and the wrong maps give other gels", () => {
  assert.deepEqual(m.pieces(5000, [0]), [5000]);
  assert.deepEqual(m.pieces(5000, [1000, 2500]), [3500, 1500]);
  assert.deepEqual(m.pieces(5000, [0, 1000, 2500]), [2500, 1500, 1000]);
  for (const seed of SEEDS) {
    const r = m.generate(seed), {L, bam} = r.plasmid, [p1, p2] = bam;
    assert.ok(m.PLASMID_SIZES.includes(L) && p1 > 0 && p2 > p1 && p2 < L, String(seed));
    const eco = m.digest(r.plasmid, "eco"), b = m.digest(r.plasmid, "bam"), both = m.digest(r.plasmid, "both");
    assert.deepEqual(eco, [L]);
    assert.deepEqual(b.slice().sort((x, y) => x - y), [p2 - p1, L - (p2 - p1)].sort((x, y) => x - y));
    assert.deepEqual(both.slice().sort((x, y) => x - y), [p1, p2 - p1, L - p2].sort((x, y) => x - y));
    for (const lane of [b, both]) assert.equal(lane.reduce((s, x) => s + x, 0), L);
    assert.ok(both.every(x => x >= 500), seed + " every piece is big enough to see");
    const ch = m.mapChoices(r.plasmid), keys = Object.keys(ch);
    assert.deepEqual(keys, ["right", "mid", "one", "lengths"]);
    for (const i of keys) for (const j of keys) if (i !== j) assert.ok(!m.sameGel({L, bam: ch[i]}, {L, bam: ch[j]}), seed + " " + i + " " + j);
    const st = m.plasmidSteps(r);
    assert.equal(new Set(Object.values(st.length)).size, 4, String(seed));
    assert.equal(new Set(Object.values(st.holds)).size, 4, String(seed));
    // The BamHI piece that holds EcoRI (from p2 around through 0 to p1) is L − (p2 − p1), and the double digest cuts it in two.
    assert.equal(Number(st.holds.right), L - (p2 - p1));
    assert.ok(!both.includes(L - (p2 - p1)) || p2 - p1 === L - (p2 - p1));
  }
});

test("gel-electrophoresis: one suspect matches, the relative matches two regions, and the chance multiplies", () => {
  assert.deepEqual(m.REGIONS, [[3000, 2300, 1800], [1400, 1100, 850], [650, 500, 380]]);
  assert.deepEqual(m.RARITY, [8, 10, 12, 15, 20, 25]);
  for (const seed of SEEDS) {
    const r = m.generate(seed), p = r.prints;
    const matched = p.people.map(x => x.filter((g, k) => g[0] === p.evidence[k][0] && g[1] === p.evidence[k][1]).length);
    assert.equal(matched[p.match - 1], 3, String(seed));
    assert.equal(matched[p.relative - 1], 2, String(seed));
    assert.equal(matched.filter(x => x === 3).length, 1);
    assert.ok(matched.filter((x, i) => i !== p.match - 1 && i !== p.relative - 1).every(x => x <= 1), seed + " " + matched);
    assert.equal(p.evidence.filter(g => g[0] === g[1]).length, 1, seed + " one bright band");
    const bands = m.bands(p.evidence);
    assert.equal(bands.filter(x => x.double).length, 1);
    assert.equal(bands.length, 5);
    const [a, b, c] = r.rarity, st = m.printSteps(r);
    assert.deepEqual([st.right, st.sum, st.max, st.two], [String(a * b * c), String(a + b + c), String(Math.max(a, b, c)), String(a * b)]);
    assert.equal(new Set(Object.values(st).slice(1)).size, 4, String(seed));
  }
});

test("gel-electrophoresis: the worksheet run (seed 1234) matches the answer key", () => {
  const r = m.generate(1234);
  assert.deepEqual([r.slope, r.top, r.samples, r.plasmid, r.rarity], [20, 4.55, {A: 400, B: 2600, C: 7000}, {L: 7000, bam: [2300, 3300]}, [20, 8, 10]]);
  assert.deepEqual(m.ladderBands(r).map(b => b.d), [11.5, 13, 15.5, 19, 21, 25, 27.5, 31, 37, 42.5]);
  assert.deepEqual(m.SAMPLES.map(n => m.TIMES.map(t => m.sampleDistance(r, n, t))), [[13, 25.5, 39], [8, 15, 22.5], [4.5, 9.5, 14]]);
  // 20 × (4.55 − log10 2600) = 20 × 1.135 = 22.7 mm, read as 22.5 mm.
  assert.equal((20 * (4.55 - log10(2600))).toFixed(1), "22.7");
  const sb = m.sizeSteps(r, "B");
  assert.deepEqual([sb.right, sb.near, sb.flip, sb.tenfold], ["2650", "3000", "450", "26500"]);
  assert.equal(m.fastest(r), "A");
  assert.deepEqual(m.DIGESTS.map(k => m.lane(r, "plasmid", m.digest(r.plasmid, k)).map(b => b.est)), [[6800], [6400, 1000], [3800, 2350, 1000]]);
  const ps = m.plasmidSteps(r);
  assert.deepEqual(ps.length, {right: "7000", all: "21000", bam: "6000", half: "3500"});
  assert.deepEqual(ps.map, {right: [2300, 3300], mid: [3000, 4000], one: [2300], lengths: [2300, 3700]});
  assert.deepEqual([r.prints.match, r.prints.relative], [4, 2]);
  assert.deepEqual(m.printSteps(r), {abc: [20, 8, 10], right: "1600", sum: "38", max: "20", two: "160"});
  const notes = teacherKey("gel-electrophoresis-lab");
  for (const line of ["| 2 | Sample A | 13.0 | 25.5 | 39.0 |", "| Distance (mm) | 11.5 | 13.0 | 15.5 | 19.0 | 21.0 | 25.0 | 27.5 | 31.0 | 37.0 | 42.5 |",
    "| Sample B (22.5 mm) | about 2650 bp (true size 2600 bp) | 3000 (nearest ladder band), 450 (measured from the far end), 26500 (ten times) |",
    "| 4 | EcoRI + BamHI | 19.5, 23.5, 31.0 | 3800, 2350, 1000 | 3700, 2300, 1000 |", "| Length of Plasmid X | 7000 bp |",
    "| 6 | Suspect 4 | 2800, 1750, 1400 (bright), 500, 350 |", "| Chance of a match by chance (1 in 20, 1 in 8, 1 in 10) | 1 in 1600 (20 × 8 × 10) |"]) {
    assert.ok(keyHas(notes, line), line);
  }
  for (const seed of [4, 42, 2026]) {
    const x = m.generate(seed);
    const line = "| " + seed + " | " + m.SAMPLES.map(n => x.samples[n]).join(", ") + " | " + m.sizeSteps(x, "B").right + " | " + x.plasmid.L + " | " +
      x.plasmid.bam.join(", ") + " | Suspect " + x.prints.match + " | Suspect " + x.prints.relative + " | 1 in " + m.printSteps(x).right + " |";
    assert.ok(keyHas(notes, line), line);
  }
});

test("gel-electrophoresis: over 3,000 seeds every run generates and the gel settings are spread evenly", () => {
  const slopes = new Map();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.SLOPES.includes(r.slope) && m.TOPS.includes(r.top) && r.rarity.every(x => m.RARITY.includes(x)));
    slopes.set(r.slope, (slopes.get(r.slope) || 0) + 1);
  }
  for (const s of m.SLOPES) assert.ok(slopes.get(s) > 500 && slopes.get(s) < 700, s + ": " + slopes.get(s));
});

test("gel-electrophoresis: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("gel-electrophoresis-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("gel-electrophoresis: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("gel-electrophoresis-lab/lab.js");
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const page = read("gel-electrophoresis-lab/index.html");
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

test("gel-electrophoresis: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["electroforesis en gel", "escalera de adn", "solución amortiguadora", "repeticiones en tándem", "enzimas de restricción",
    "plásmido x", "agarosa", "pozo", "colorante de carga", "fuente de poder", "cámara de electroforesis", "curva estándar", "mapa de restricción",
    "digestión doble", "huella genética", "sospechoso", "escena del crimen", " pb", "escala logarítmica", "carril", "grupos fosfato",
    "banco de palabras", "afirmación", "evidencia", "razonamiento"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /pocillo|buffer|tampón|fuente de corriente|curva de calibración|huella de adn/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Gel Electrophoresis and Restriction Mapping Lab \(gel-electrophoresis-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de electroforesis en gel y mapas de restricción", "pozo", "colorante de carga", "fuente de poder",
    "cámara de electroforesis", "curva estándar", "mapa de restricción; digestión doble", "huella genética", "sospechoso; escena del crimen", "pb (pares de bases)"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("gel-electrophoresis: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("gel-electrophoresis-lab/" + f), /[—–]/, f);
    assert.doesNotMatch(read("gel-electrophoresis-lab/" + f), /Object\.hasOwn\(/, f);
  }
  assert.doesNotMatch(read("gel-electrophoresis-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("gel-electrophoresis-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("gel-electrophoresis-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("gel-electrophoresis-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("gel-electrophoresis-lab/README.md"), /## Build gate/);
  assert.match(read("gel-electrophoresis-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-ge-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/gel-electrophoresis-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/college-biology/unit-6-gene-expression-and-regulation/6-8-biotechnology/";
  assert.ok(html.includes(lesson));
  const lab = read("gel-electrophoresis-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("gel-electrophoresis-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="gel-electrophoresis-lab\/">Gel Electrophoresis and Restriction Mapping Lab<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "gel-electrophoresis-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("gel-electrophoresis-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("gel-electrophoresis-lab").prefix, "GELC");
});
