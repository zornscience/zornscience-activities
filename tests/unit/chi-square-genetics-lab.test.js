"use strict";
// Chi-Square Genetics Lab: the F2 ear of corn and its chi-square test, the fruit fly test crosses and their
// recombination frequencies, the gene map, the worked answers and their common mistakes, the run generator, and the
// page's text and wiring. Expected values are worked out here with the formulas written out, not with the model's
// helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../chi-square-genetics-lab/model.js");
const data = require("../../chi-square-genetics-lab/data.js");
const lc = require("../../chi-square-genetics-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 2000}, (_, i) => i * 7919 + 13);
const distinct = list => new Set(list).size === list.length;
// χ² written out: the sum of (O − E)² ÷ E.
const chi = (O, E) => O.reduce((s, o, i) => s + (o - E[i]) * (o - E[i]) / E[i], 0);

test("chi-square-genetics: chi-square by hand, the critical values and the curve", () => {
  assert.deepEqual([m.CRITICAL, m.FIT, m.F2_RATIO, m.TEST_RATIO], [{1: 3.84, 2: 5.99, 3: 7.81, 4: 9.49}, [0.4, 4.5], [9, 3, 3, 1], [1, 1, 1, 1]]);
  // 244, 75, 66, 31 against 234, 78, 78, 26: 100/234 + 9/78 + 144/78 + 25/26 = 0.427 + 0.115 + 1.846 + 0.962 = 3.35.
  const s = m.chiSquare([244, 75, 66, 31], [234, 78, 78, 26]);
  assert.equal(s.chi.toFixed(2), "3.35");
  assert.equal(s.df, 3);
  assert.deepEqual(s.rows.map(r => r.d), [10, -3, -12, 5]);
  assert.deepEqual(m.expectedFrom(416, [9, 3, 3, 1]), [234, 78, 78, 26]);
  // The density for 3 degrees of freedom at 2: √2 e^−1 ÷ (2^1.5 × √π ÷ 2) = 0.20755.
  assert.equal(m.chiDensity(2, 3).toFixed(5), "0.20755");
  // 5% of the curve lies above 7.81: integrate it numerically.
  let area = 0;
  for (let x = 7.81; x < 60; x += 0.001) area += m.chiDensity(x + 0.0005, 3) * 0.001;
  assert.ok(Math.abs(area - 0.05) < 0.001, "area above 7.81 is " + area.toFixed(4));
});

test("chi-square-genetics: the F2 ear has 9:3:3:1 expected counts, a χ² that fits, and four different choices", () => {
  assert.deepEqual([m.ROWS, m.VISIBLE, m.PER_ROW, m.CORN], [16, 8, [22, 28], ["PS", "PW", "YS", "YW"]]);
  for (const seed of SEEDS) {
    const e = m.generate(seed).ear;
    assert.ok(e.L >= 22 && e.L <= 28 && e.N === 16 * e.L, seed + " size");
    assert.deepEqual(e.expected, [9 * e.N / 16, 3 * e.N / 16, 3 * e.N / 16, e.N / 16]);
    assert.ok(e.expected.every(Number.isInteger), seed + " whole expected counts");
    assert.equal(e.counts.reduce((a, b) => a + b, 0), e.N);
    assert.equal(e.layout.length, e.N);
    assert.deepEqual([0, 1, 2, 3].map(c => e.layout.filter(x => x === c).length), e.counts, seed + " the drawn ear matches its counts");
    const x = chi(e.counts, e.expected);
    assert.ok(x >= 0.4 && x <= 4.5, seed + " fits 9:3:3:1, χ² " + x);
    const st = m.earSteps({ear: e});
    assert.equal(st.cRight, x.toFixed(2));
    assert.ok(distinct([st.cRight, st.cObs, st.cAbs, st.cSq]), seed + " χ² choices");
    assert.ok(distinct([st.eRight, st.eThree, st.eQuarter, st.eHalf]), seed + " expected count choices");
  }
});

test("chi-square-genetics: the fly test crosses show linkage, and the map reads one way", () => {
  assert.deepEqual([m.FLY_QUARTERS, m.MAP, m.CLASSES], [[225, 275], {b: 48.5, pr: 54.5, cn: 57.5, vg: 67.0}, ["ww", "mm", "wm", "mw"]]);
  // Crossovers fall 9% of the time between b and cn and 9.5% between cn and vg, as the map's distances say.
  assert.equal(m.R_B_CN, 0.09); assert.equal(m.R_CN_VG, 0.095); assert.equal(m.R_B_PR, 0.06); assert.equal(m.R_PR_CN, 0.03);
  assert.equal(Number((m.MAP.cn - m.MAP.b).toFixed(1)), 9); assert.equal(Number((m.MAP.vg - m.MAP.cn).toFixed(1)), 9.5);
  let sum = 0;
  for (const seed of SEEDS) {
    const run = m.generate(seed), f = run.flies;
    for (const k of ["bvg", "bcn", "cnvg"]) {
      const x = f[k];
      assert.ok(x.N % 4 === 0 && x.N >= 900 && x.N <= 1100, seed + " " + k + " size");
      assert.equal(x.counts.ww + x.counts.mm + x.counts.wm + x.counts.mw, x.N);
      assert.equal(x.rec, x.counts.wm + x.counts.mw);
      assert.equal(x.rf, x.rec / x.N * 100);
      assert.ok(Math.min(x.counts.ww, x.counts.mm) > 2 * Math.max(x.counts.wm, x.counts.mw), seed + " " + k + " parental types outnumber recombinants");
    }
    assert.ok(f.bvg.rf >= 15 && f.bvg.rf <= 18 && f.bcn.rf >= 8 && f.bcn.rf <= 10 && f.cnvg.rf >= 8.5 && f.cnvg.rf <= 10.5, seed + " ranges");
    sum += f.bvg.rf;
    const map = m.mapSteps(run);
    assert.ok(Number(map.bv) <= Number(map.bc) + Number(map.cv) - 0.8 + 1e-9, seed + " double crossovers show");
    assert.notEqual(map.bc, map.cv, seed + " one closest pair");
    assert.equal(map.closest, Number(map.bc) < Number(map.cv) ? "bcn" : "cnvg");
    assert.ok(Number(map.bv) > Number(map.bc) && Number(map.bv) > Number(map.cv), seed + " b and vg are the ends");
    // χ² against 1:1:1:1 is far past 7.81 for every b and vg cross.
    const O = m.CLASSES.map(c => f.bvg.counts[c]), E = f.bvg.N / 4;
    assert.ok(chi(O, [E, E, E, E]) > 100, seed + " rejects 1:1:1:1");
    const s = m.flySteps(run);
    assert.ok(distinct([s.rfRight, s.rfPar, s.rfRatio, s.rfOne]), seed + " rf choices");
  }
  // b to vg is expected at 9 + 9.5 − 2 × 0.09 × 0.095 × 100 = 16.8%, short of 18.5 (the runs kept lie between 15 and 18).
  assert.equal((9 + 9.5 - 2 * 0.09 * 0.095 * 100).toFixed(1), "16.8");
  assert.ok(Math.abs(sum / SEEDS.length - 16.6) < 0.6, "mean b to vg " + (sum / SEEDS.length).toFixed(2));
});

test("chi-square-genetics: the worksheet run (seed 1234) matches the answer key", () => {
  const run = m.generate(1234);
  assert.deepEqual([run.ear.L, run.ear.N, run.ear.counts, run.ear.expected], [26, 416, [244, 75, 66, 31], [234, 78, 78, 26]]);
  const e = m.earSteps(run);
  assert.deepEqual([e.cRight, e.cObs, e.cAbs, e.cSq, e.eRight, e.eThree, e.eQuarter, e.eHalf], ["3.35", "3.52", "0.43", "278", "234", "78", "104", "208"]);
  assert.deepEqual([run.flies.bvg.N, run.flies.bvg.counts], [1076, {ww: 438, mm: 470, wm: 84, mw: 84}]);
  const f = m.flySteps(run);
  assert.deepEqual([f.chiText, f.rfRight, f.rfPar, f.rfRatio, f.rfOne], ["510.8", "15.6", "84.4", "18.5", "7.8"]);
  assert.deepEqual([run.flies.bcn.counts, run.flies.cnvg.counts], [{ww: 420, mm: 421, wm: 36, mw: 43}, {ww: 466, mm: 497, wm: 51, mw: 50}]);
  assert.deepEqual(m.mapSteps(run), {bc: "8.6", cv: "9.5", bv: "15.6", sum: "18.1", gap: "2.5", middle: "cn", closest: "bcn"});
  const key = teacherKey("chi-square-genetics-lab");
  for (const s of ["| Part 1, step 3 | 3.35", "| Part 2, step 4 | 15.6% (15.6 map units)", "| Part 3, step 1 | b and cn (8.6 map units)"]) assert.ok(keyHas(key, s), s);
});

test("chi-square-genetics: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.normalizeSeed(""), null); assert.equal(m.normalizeSeed("abc"), null); assert.equal(m.normalizeSeed("12.7"), 12);
  assert.throws(() => m.generate("x"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("chi-square-genetics-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

test("chi-square-genetics: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("chi-square-genetics-lab/lab.js");
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  const page = read("chi-square-genetics-lab/index.html");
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

test("chi-square-genetics: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["chi cuadrada", "grados de libertad", "valor crítico", "no se rechaza la hipótesis nula", "cruza dihíbrida", "cruza de prueba",
    "ligados", "se distribuyen de forma independiente", "entrecruzamiento", "tipos parentales", "recombinantes", "frecuencia de recombinación",
    "unidades de mapa", "mapa de genes", "progenitor", "descendientes", "cuadro de punnett", "mazorca", "grano", "morado", "amarillo", "liso", "rugoso",
    "maíz dulce", "cuerpo gris", "cuerpo negro", "alas vestigiales", "alas normales", "ojos cinabrio", "ojos púrpura", "dos entrecruzamientos",
    "visor de entrecruzamientos", "frasco", "óvulo", "autopolinizó", "banco de palabras", "afirmación", "evidencia", "razonamiento"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /chi-cuadrado|ji cuadrada|cruce de prueba|elote|arrugado|cinabarino|centimorgan|vial de/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Chi-Square Genetics Lab \(chi-square-genetics-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de genética y chi cuadrada", "mazorca; grano", "morado; amarillo", "liso; rugoso", "maíz dulce", "cuerpo gris; cuerpo negro",
    "ojos cinabrio", "ojos púrpura", "doble entrecruzamiento", "visor de entrecruzamientos", "frasco"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("chi-square-genetics: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("chi-square-genetics-lab/" + f), /[—–]/, f);
    assert.doesNotMatch(read("chi-square-genetics-lab/" + f), /Object\.hasOwn\(/, f);
  }
  assert.doesNotMatch(read("chi-square-genetics-lab/TEACHER_NOTES.md"), /\| *Right *\||answer key table/i, "no key in the public notes");
  let depth = 0;
  for (const c of read("chi-square-genetics-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("chi-square-genetics-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("chi-square-genetics-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("chi-square-genetics-lab/README.md"), /## Build gate/);
  assert.match(read("chi-square-genetics-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-csq-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/chi-square-genetics-lab\/\?lang=es"/);
  const lesson = "https://zornscience.org/science/college-biology/unit-5-heredity/5-4-non-mendelian-genetics/";
  assert.ok(html.includes(lesson));
  const lab = read("chi-square-genetics-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + lesson + '";'));
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"/, "answers are chosen, never typed");
  assert.match(lab, /prefers-reduced-motion/);
  assert.doesNotMatch(html + lab + read("chi-square-genetics-lab/data.js"), /\bAP\b(?!®)/, "AP only as AP®");
  assert.match(read("index.html"), /<a href="chi-square-genetics-lab\/">Chi-Square Genetics Lab<\/a>/);
  assert.ok(Object.prototype.hasOwnProperty.call(require("../../tools/seo-pages.js"), "chi-square-genetics-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("chi-square-genetics-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("chi-square-genetics-lab").prefix, "CSLC");
});
