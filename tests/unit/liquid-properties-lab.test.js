"use strict";
// Properties of Liquids Lab: the run generator, the real order of every test, the cooling curve, the molecule facts,
// the penny, and the page's text and wiring. Expected molecule facts are written out here from the formulas, not
// taken from the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../liquid-properties-lab/model.js");
const data = require("../../liquid-properties-lab/data.js");
const lc = require("../../liquid-properties-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const tenths = v => Math.round(v * 10) === v * 10 || Math.abs(Math.round(v * 10) - v * 10) < 1e-9;

test("liquid properties: every run keeps the real order over 4,000 seeds", () => {
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(r.room >= 21 && r.room <= 23 && tenths(r.room), seed + " room");
    for (const id of m.FOUR) {
      assert.ok(Number.isInteger(r.drops[id]) && r.drops[id] >= m.DROPS[id][0] && r.drops[id] <= m.DROPS[id][1], seed + " " + id);
    }
    for (const id of m.EVAP_ORDER) {
      assert.ok(r.dt[id] >= m.EVAP[id].drop[0] / 10 && r.dt[id] <= m.EVAP[id].drop[1] / 10 && tenths(r.dt[id]), seed + " " + id);
    }
    // Penny: water holds the most, then isopropyl alcohol, then acetone, then mineral oil.
    assert.deepEqual(m.rankDrops(r, m.FOUR), ["water", "ipa", "acetone", "oil"], String(seed));
    // Evaporation: acetone cools the probe the most, then isopropyl alcohol, then water; mineral oil barely changes.
    assert.deepEqual(m.rankEvap(r, m.FOUR), ["acetone", "ipa", "water", "oil"], String(seed));
    assert.ok(r.dt.oil <= 0.3);
    // The alcohol series: the bigger the molecule, the slower the evaporation.
    assert.deepEqual(m.rankEvap(r, m.ALCOHOLS), ["methanol", "ethanol", "propanol", "butanol"], String(seed));
  }
});

test("liquid properties: the probe cools to its lowest point at the model's time, then warms back up", () => {
  const r = m.generate(1234);
  for (const id of m.EVAP_ORDER) {
    const low = m.lowest(r, id);
    assert.equal(m.temp(r, id, 0), r.room, id + " starts at room temperature");
    assert.equal(m.temp(r, id, low.time), low.temp, id + " reaches its lowest point");
    assert.equal(low.temp, Math.round((r.room - r.dt[id]) * 10) / 10, id);
    for (let t = 0; t <= m.WINDOW; t += 5) {
      const now = m.temp(r, id, t);
      assert.ok(now >= low.temp && now <= r.room, id + " " + t);
      if (t > 0 && t <= low.time) assert.ok(now <= m.temp(r, id, t - 5), id + " falls until " + low.time + " s");
      if (t > low.time) assert.ok(now >= m.temp(r, id, t - 5), id + " warms back up");
    }
  }
  // Fast liquids dry and warm back up inside the 4 minutes; water and 1-butanol are still at their lowest at the end.
  assert.ok(m.temp(r, "acetone", 240) > m.lowest(r, "acetone").temp + 5);
  assert.equal(m.EVAP.water.low, 240);
  assert.equal(m.EVAP.butanol.low, 240);
  assert.ok(m.EVAP.methanol.low < m.EVAP.ethanol.low && m.EVAP.ethanol.low < m.EVAP.propanol.low && m.EVAP.propanol.low < m.EVAP.butanol.low);
});

test("liquid properties: the molecule facts follow from the formulas", () => {
  // [formula, polar, strongest IMF, electrons, boiling point °C]
  const facts = {water: ["H2O", true, "hbond", "10", "100"], acetone: ["CH3COCH3", true, "dipole", "32", "56"],
    ipa: ["CH3CHOHCH3", true, "hbond", "34", "82"], oil: ["C15H32 to C40H82", false, "ldf", "122 to 322", "300+"],
    methanol: ["CH3OH", true, "hbond", "18", "65"], ethanol: ["C2H5OH", true, "hbond", "26", "78"],
    propanol: ["C3H7OH", true, "hbond", "34", "97"], butanol: ["C4H9OH", true, "hbond", "42", "118"]};
  const electrons = formula => {
    let n = 0;
    for (const [, el, count] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) n += {H: 1, C: 6, O: 8}[el] * (count ? Number(count) : 1);
    return n;
  };
  for (const [id, f] of Object.entries(facts)) {
    const x = m.LIQUIDS[id];
    assert.deepEqual([x.formula, x.polar, x.imf, x.electrons, x.bp], f, id);
    if (id !== "oil") assert.equal(String(electrons(x.formula)), x.electrons, id + " electrons from the formula");
  }
  assert.deepEqual(["C15H32", "C40H82"].map(electrons), [122, 322]);
  // Each alcohol is one CH2 (8 electrons) more than the one before, and each boils higher.
  const alc = m.ALCOHOLS.map(id => m.LIQUIDS[id]);
  for (let i = 1; i < alc.length; i++) {
    assert.equal(Number(alc[i].electrons) - Number(alc[i - 1].electrons), 8);
    assert.ok(Number(alc[i].bp) > Number(alc[i - 1].bp));
    assert.equal(alc[i].carbons, i + 1);
  }
  assert.deepEqual(m.MIX, {acetone: "one", ipa: "one", oil: "two"});
  assert.deepEqual(m.MIXERS, ["acetone", "ipa", "oil"]);
});

test("liquid properties: the penny's dome grows with each drop and spills only after the last one", () => {
  const r = m.generate(1234);
  for (const id of m.FOUR) {
    const n = r.drops[id];
    let last = 0;
    for (let k = 1; k <= n; k++) {
      const p = m.penny(r, id, k);
      assert.equal(p.spilled, false); assert.equal(p.count, k);
      assert.ok(p.height > last && p.height <= 1, id + " " + k);
      last = p.height;
    }
    assert.equal(m.penny(r, id, n).height, 1);
    assert.deepEqual(m.penny(r, id, n + 1), {count: n, spilled: true, height: 1});
  }
});

test("liquid properties: the worksheet run (seed 1234) and run 2026 match the answer key", () => {
  const notes = teacherKey("liquid-properties-lab");
  assert.deepEqual(m.generate(1234), {seed: 1234, room: 21.1, drops: {water: 36, acetone: 16, ipa: 22, oil: 8},
    dt: {water: 3.2, acetone: 15.6, ipa: 8.1, oil: 0.1, methanol: 11.3, ethanol: 9.1, propanol: 4.7, butanol: 2.8}});
  assert.deepEqual(m.generate(2026), {seed: 2026, room: 21.9, drops: {water: 32, acetone: 15, ipa: 20, oil: 8},
    dt: {water: 3.4, acetone: 17.7, ipa: 8.1, oil: 0.1, methanol: 11.1, ethanol: 8.1, propanol: 5.2, butanol: 2.1}});
  for (const s of ["| Water | 36 |", "| Acetone | 16 |", "| Isopropyl alcohol | 22 |", "| Mineral oil | 8 |",
    "| Water | 21.1 | 17.9 | 3.2 |", "| Acetone | 21.1 | 5.5 | 15.6 |", "| Isopropyl alcohol | 21.1 | 13.0 | 8.1 |", "| Mineral oil | 21.1 | 21.0 | 0.1 |",
    "| Methanol | 21.1 | 9.8 | 11.3 |", "| Ethanol | 21.1 | 12.0 | 9.1 |", "| 1-Propanol | 21.1 | 16.4 | 4.7 |", "| 1-Butanol | 21.1 | 18.3 | 2.8 |",
    "| 2026 | 21.9 | 32, 15, 20, 8 | 3.4, 17.7, 8.1, 0.1 | 11.1, 8.1, 5.2, 2.1 |", "| 1234 | 21.1 | 36, 16, 22, 8 | 3.2, 15.6, 8.1, 0.1 | 11.3, 9.1, 4.7, 2.8 |"]) {
    assert.ok(keyHas(notes, s), s);
  }
  const r = m.generate(1234);
  for (const [id, low] of Object.entries({water: 17.9, acetone: 5.5, ipa: 13, oil: 21, methanol: 9.8, ethanol: 12, propanol: 16.4, butanol: 18.3})) {
    assert.equal(m.lowest(r, id).temp, low, id);
  }
});

test("liquid properties: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("liquid-properties-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("liquid properties: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("liquid-properties-lab/lab.js");
  const used = new Set();
  // t("...") is translated on the spot; w("...") marks English kept in a table and translated later with t().
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("liquid-properties-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k) && !shared.includes(k)), []);
  // Static text in the page.
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s)), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    // A liquid with its article never follows "de" or "a" uncontracted in the Spanish itself.
    assert.doesNotMatch(sp, /\b(de|a) el\b/, sp);
  }
});

test("liquid properties: Spanish contracts de el and a el when a liquid fills a slot", () => {
  const lab = read("liquid-properties-lab/lab.js");
  assert.match(lab, /const t = \(text, values\) => i18n\.text\(text, values \|\| \{\}\)\.replace\(\/\\b\(de\|a\) el\\b\/g, "\$1l"\);/);
  const contract = s => s.replace(/\b(de|a) el\b/g, "$1l");
  const es = data.copy.es;
  assert.equal(contract(es["Add drops of {liquid} to the penny"].replace("{liquid}", es["water"])), "Agrega gotas del agua a la moneda");
  assert.equal(contract(es["Add drops of {liquid} to the penny"].replace("{liquid}", es["acetone"])), "Agrega gotas de la acetona a la moneda");
  assert.equal(contract("A penny on the bench"), "A penny on the bench", "English is untouched");
  // Lowercase names carry the article; capitalized names (buttons and tables) do not.
  for (const id of ["water", "acetone", "isopropyl alcohol", "mineral oil", "methanol", "ethanol", "1-propanol", "1-butanol"]) assert.match(es[id], /^(el|la) /, id);
  for (const id of ["Water", "Acetone", "Isopropyl alcohol", "Mineral oil", "Methanol", "Ethanol", "1-Propanol", "1-Butanol"]) assert.doesNotMatch(es[id], /^(El|La) /, id);
});

test("liquid properties: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["fim", "puentes de hidrógeno", "fuerzas de dispersión de london", "dipolo-dipolo", "cohesión", "no polar",
    "lo semejante disuelve a lo semejante", "acetona", "alcohol isopropílico", "aceite mineral", "moneda", "gotero", "papel filtro",
    "sensor", "tubo de ensayo", "inflamables", "lentes de seguridad", "banco de palabras", "afirmación", "evidencia", "razonamiento",
    "número de ensayo", "cúpula", "se derrama", "colorante vegetal", "agita", "descenso de temperatura", "capas"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /enlaces? de hidrógeno|colorante alimentario|montículo/, "the lesson's puentes de hidrógeno; colorante vegetal; cúpula");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Properties of Liquids Lab \(liquid-properties-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de propiedades de los líquidos", "cúpula", "se derrama", "colorante vegetal", "tapa el tubo",
    "agita", "descenso de temperatura", "sensor", "La serie de los alcoholes"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("liquid properties: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("liquid-properties-lab/" + f), /[—–]/, f);
  }
  const html = read("liquid-properties-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("liquid-properties-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("liquid-properties-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-lq-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/liquid-properties-lab\/\?lang=es"/);
  for (const lesson of ["unit-4-covalent-bonding/properties-due-to-imf/", "unit-4-covalent-bonding/types-of-imf/"]) {
    assert.ok(html.includes("https://zornscience.org/science/chemistry/" + lesson), lesson);
  }
  const lab = read("liquid-properties-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-4-covalent-bonding\/properties-due-to-imf\/";/);
  // No typed answer boxes: only buttons and radios.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"/);
  assert.match(read("index.html"), /<a href="liquid-properties-lab\/">Properties of Liquids Lab<\/a>/);
  assert.match(read("index.html"), /Chemistry labs <span class="zsa-home-count">33<\/span>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "liquid-properties-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("liquid-properties-lab").prefix, "LPLC");
});
