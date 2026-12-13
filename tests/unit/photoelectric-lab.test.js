"use strict";
// Photoelectric Effect Lab: the metals and their thresholds, what the phototube shows, the worked answers and their
// common mistakes, the run generator, and the page's text and wiring. Expected values are worked out here with the
// constants written out, not with the model's own light() or kinetic().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../photoelectric-lab/model.js");
const data = require("../../photoelectric-lab/data.js");
const lc = require("../../photoelectric-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const C = 2.998e8, H = 6.626e-34;
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const r3 = x => Number(x.toPrecision(3));

test("photoelectric: the thresholds come from the CRC work functions and the table values follow", () => {
  assert.equal(m.C, C); assert.equal(m.H, H);
  assert.deepEqual(m.ORDER, ["cs", "k", "na", "ba", "ca", "mg", "zn"]);
  assert.equal(m.KNOWN, "k");
  assert.deepEqual(m.UNKNOWNS, ["cs", "na", "ba", "ca"]);
  for (const id of m.ORDER) assert.equal(m.METALS[id].threshold, Math.round(1239.84 / m.METALS[id].ev), id);
  assert.deepEqual(m.ORDER.map(id => m.METALS[id].threshold), [579, 541, 525, 492, 432, 339, 286]);
  assert.deepEqual(m.ORDER.map(id => m.sci(m.nu0(id))), ["5.18 × 10¹⁴", "5.54 × 10¹⁴", "5.71 × 10¹⁴", "6.09 × 10¹⁴", "6.94 × 10¹⁴", "8.84 × 10¹⁴", "1.05 × 10¹⁵"]);
  for (const id of m.ORDER) assert.equal(m.nu0(id), r3(C / (m.METALS[id].threshold * 1e-9)), id);
  // Thresholds go down the table: each metal needs higher-frequency light than the one before.
  for (let i = 1; i < m.ORDER.length; i++) assert.ok(m.nu0(m.ORDER[i]) > m.nu0(m.ORDER[i - 1]));
});

test("photoelectric: the phototube frees electrons at and below the threshold, 200 per second per brightness level", () => {
  for (const id of m.ORDER) {
    const t = m.METALS[id].threshold;
    assert.equal(m.ejects(id, t), true, id); assert.equal(m.ejects(id, t + 1), false, id);
    assert.deepEqual(m.reading(id, t + 1, 5), {ejects: false, count: 0, ke: 0, speed: "none"});
    for (const level of m.LEVELS) assert.equal(m.reading(id, t, level).count, 200 * level);
  }
  // Brightness never changes the kinetic energy.
  for (const level of m.LEVELS) assert.equal(m.reading("k", 400, level).ke, m.reading("k", 400, 1).ke);
  const ke = H * (C / 400e-9 - C / 541e-9);
  assert.ok(Math.abs(m.reading("k", 400, 3).ke - ke) < 1e-30);
  assert.equal(m.reading("k", 400, 1).speed, "slow");
  assert.equal(m.reading("k", 650, 5).ejects, false);
  assert.deepEqual([0.4e-19, 1e-19, 2e-19, 4e-19].map(m.speed), ["very slow", "slow", "medium", "fast"]);
  assert.equal(m.barFraction(0), 0); assert.equal(m.barFraction(1e-18), 1);
  assert.ok(m.reading("k", 200, 1).ke < m.BAR_TOP);
  assert.deepEqual([250, 379, 380, 449, 450, 494, 495, 569, 570, 589, 590, 619, 620, 700].map(m.colorWord),
    ["ultraviolet", "ultraviolet", "violet", "violet", "blue", "blue", "green", "green", "yellow", "yellow", "orange", "orange", "red", "red"]);
  assert.match(m.lightColor(500), /^#[0-9a-f]{6}$/);
});

test("photoelectric: the worked answers for seed 1234 and the mistakes the feedback names", () => {
  assert.deepEqual(m.generate(1234), {seed: 1234, metal: "cs", test: 410, long: 690});
  const L = m.light(410);
  assert.deepEqual(L.meters, {right: "4.10 × 10⁻⁷ m", nine: "4.10 × 10⁻⁹ m", eleven: "4.10 × 10⁻¹¹ m", up: "4.10 × 10¹¹ m"});
  const nu = r3(C / 410e-9);
  assert.equal(L.frequency.right, m.sci(nu) + " s⁻¹");
  assert.equal(L.frequency.right, "7.31 × 10¹⁴ s⁻¹");
  assert.equal(L.frequency.flip, m.sci(410e-9 / C) + " s⁻¹");
  assert.equal(L.frequency.times, m.sci(C * 410e-9) + " s⁻¹");
  assert.equal(L.frequency.nm, m.sci(C / 410) + " s⁻¹");
  assert.equal(L.energy.right, m.sci(r3(H * nu)) + " J");
  assert.equal(L.energy.right, "4.84 × 10⁻¹⁹ J");
  assert.equal(L.energy.divide, m.sci(H / nu) + " J");
  assert.equal(L.energy.lambda, m.sci(H * 410e-9) + " J");
  const K = m.kinetic("cs", 410), nu0 = r3(C / 579e-9);
  assert.equal(K.text.diff, "2.13 × 10¹⁴ s⁻¹");
  assert.equal(K.text.right, m.sci(r3(H * (nu - nu0))) + " J");
  assert.deepEqual([K.text.right, K.text.forgot, K.text.added, K.text.swap], ["1.41 × 10⁻¹⁹ J", "4.84 × 10⁻¹⁹ J", "8.28 × 10⁻¹⁹ J", "−1.41 × 10⁻¹⁹ J"]);
  assert.equal(m.sci(r3(H * nu) - r3(H * nu0)), "1.41 × 10⁻¹⁹");
  assert.equal(m.light(690).frequency.right, "4.34 × 10¹⁴ s⁻¹");
  assert.equal(m.light(579).frequency.right, "5.18 × 10¹⁴ s⁻¹");
});

test("photoelectric: over 4,000 seeds every run is a fair one", () => {
  const seen = {};
  for (const seed of SEEDS) {
    const r = m.generate(seed), tag = "seed " + seed, t = m.METALS[r.metal].threshold;
    seen[r.metal] = (seen[r.metal] || 0) + 1;
    assert.ok(m.UNKNOWNS.includes(r.metal), tag);
    // Part 3: frees electrons, both methods give the same answer, and the four choices are different.
    assert.equal(r.test % 10, 0, tag);
    assert.ok(r.test >= 300 && r.test <= t, tag);
    const K = m.kinetic(r.metal, r.test), nu = r3(C / (r.test * 1e-9)), nu0 = m.nu0(r.metal);
    assert.ok(nu < 1e15 && nu - nu0 >= 1e14 - 1, tag);
    assert.equal(K.text.right, m.sci(r3(H * nu) - r3(H * nu0)) + " J", tag);
    assert.equal(new Set([K.text.right, K.text.forgot, K.text.added, K.text.swap]).size, 4, tag);
    const L = m.light(r.test);
    for (const g of ["meters", "frequency", "energy"]) assert.equal(new Set(Object.values(L[g])).size, 4, tag + " " + g);
    // The long wavelength: 30 to 120 nm past the threshold, no electrons.
    assert.equal(r.long % 10, 0, tag);
    assert.ok(r.long >= t + 30 && r.long <= t + 120 && r.long <= m.MAX, tag);
    assert.equal(m.ejects(r.metal, r.long), false, tag);
  }
  for (const id of m.UNKNOWNS) assert.ok(seen[id] > 900 && seen[id] < 1100, id + " " + seen[id]);
  // The threshold step: the edge, too long, and not the edge.
  assert.deepEqual(m.judgeThreshold("cs", 579), {ok: true});
  assert.deepEqual(m.judgeThreshold("cs", 580), {ok: false, why: "none"});
  assert.deepEqual(m.judgeThreshold("cs", 578), {ok: false, why: "longer"});
  assert.deepEqual(m.identify(m.generate(1234), "cs"), {ok: true});
  assert.deepEqual(m.identify(m.generate(1234), "na"), {ok: false, nu0: m.nu0("na")});
});

test("photoelectric: the worksheet run (seed 1234) matches the answer key", () => {
  const notes = teacherKey("photoelectric-lab");
  for (const s of ["Metal X is cesium, part 3 uses 410 nm and the long wavelength is 690 nm", "| Bright red, 650 nm, brightness 5 | 0 | no electrons |",
    "| Dim violet, 400 nm, brightness 1 | 200 | low |", "| Bright violet, 400 nm, brightness 5 | 1000 | low |",
    "| 579 nm in meters | 5.79 × 10⁻⁷ m | 5.79 × 10⁻⁹, 5.79 × 10⁻¹¹, 5.79 × 10¹¹ m |",
    "| ν₀ = c ÷ λ | 5.18 × 10¹⁴ s⁻¹ | 1.93 × 10⁻¹⁵ (λ ÷ c), 1.74 × 10² (c × λ), 5.18 × 10⁵ s⁻¹ (λ in nm) |",
    "| ν = c ÷ λ | 7.31 × 10¹⁴ s⁻¹ | 1.37 × 10⁻¹⁵, 1.23 × 10², 7.31 × 10⁵ s⁻¹ |",
    "| hν | 4.84 × 10⁻¹⁹ J | 9.06 × 10⁻⁴⁹ (h ÷ ν), 2.72 × 10⁻⁴⁰ (h × λ), 4.84 × 10⁻²⁸ J (from nm) |",
    "1.41 × 10⁻¹⁹ J (ν − ν₀ = 2.13 × 10¹⁴ s⁻¹)", "ν = 4.34 × 10¹⁴ s⁻¹ is below ν₀"]) assert.ok(keyHas(notes, s), s);
  for (const [seed, row] of [[4, "| 4 | Calcium | 432 nm | 310 nm | 1.81 × 10⁻¹⁹ J | 480 nm |"], [42, "| 42 | Barium | 492 nm | 350 nm | 1.64 × 10⁻¹⁹ J | 600 nm |"],
    [2026, "| 2026 | Sodium | 525 nm | 340 nm | 2.06 × 10⁻¹⁹ J | 610 nm |"]]) {
    const r = m.generate(seed);
    assert.ok(row.includes(" " + r.test + " nm") && row.includes(" " + r.long + " nm") && row.includes(m.kinetic(r.metal, r.test).text.right), String(seed));
    assert.ok(keyHas(notes, row), row);
  }
});

test("photoelectric: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("photoelectric-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("photoelectric: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("photoelectric-lab/lab.js");
  const used = new Set();
  // t("...") is translated on the spot; w("...") marks English kept in a table and translated later with t().
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  Object.values(lc.NAMES).forEach(([cap, low]) => { used.add(cap); used.add(low); });
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("photoelectric-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  // Static text in the page.
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s.replace(/&#39;/g, "'"))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
});

test("photoelectric: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["efecto fotoeléctrico", "fotón", "frecuencia umbral", "longitud de onda umbral", "energía cinética", "longitud de onda",
    "función de trabajo", "tubo fotoeléctrico", "al vacío", "contador de electrones", "placa", "brillo", "tenue", "rapidez", "ultravioleta",
    "banco de palabras", "afirmación", "evidencia", "razonamiento", "número de ensayo", "cesio", "potasio", "sodio", "bario", "calcio", "magnesio", "zinc"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /fototubo|función trabajo|frecuencia de corte|trabajo de extracción/, "the chosen terms, not the alternatives");
  // Rapidez is feminine, so the speed words agree with it.
  assert.deepEqual(["very low", "low", "medium", "high"].map(k => data.copy.es[k]), ["muy baja", "baja", "media", "alta"]);
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Photoelectric Effect Lab \(photoelectric-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio del efecto fotoeléctrico", "frecuencia umbral", "longitud de onda umbral", "función de trabajo", "tubo fotoeléctrico", "contador de electrones"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("photoelectric: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("photoelectric-lab/" + f), /[—–]/, f);
  }
  let depth = 0;
  for (const c of read("photoelectric-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("photoelectric-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("photoelectric-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("photoelectric-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-pe-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/photoelectric-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/chemistry/unit-2-quantum/photoelectric-effect/"));
  const lab = read("photoelectric-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-2-quantum\/photoelectric-effect\/";/);
  // No typed answer boxes: only buttons, radios and the wavelength slider.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"/);
  assert.equal((lab.match(/type: "range"/g) || []).length, 1);
  assert.match(read("index.html"), /<a href="photoelectric-lab\/">Photoelectric Effect Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "photoelectric-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("photoelectric-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("photoelectric-lab").prefix, "PELC");
});
