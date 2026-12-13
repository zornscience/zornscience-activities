"use strict";
// Molar Volume of Hydrogen Lab: the run generator, the calculation and its common mistakes, and the page's text and
// wiring. Expected values are computed here from the readings with the constants written out, not with the model's
// own results().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../molar-volume-lab/model.js");
const data = require("../../molar-volume-lab/data.js");
const lc = require("../../molar-volume-lab/labcheck.js");
const {teacherKey, keyHas, keyMatch} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
// The molar volume a careful student gets from the readings with a calculator, carrying each step as the page shows
// it: moles to three significant figures, pressure and volume at STP to 0.1.
function molarFrom(run) {
  const mol = Number((run.mass / 10000 / 24.31).toPrecision(3));
  const pH2 = Number((run.bar - run.vapor).toFixed(1));
  const stpmL = Number((run.volume / 10 * (pH2 / 760) * (273 / (run.temp + 273))).toFixed(1));
  return stpmL / 1000 / mol;
}

test("molar volume: every run is valid over 4,000 seeds, with and without the air bubble", () => {
  for (const seed of SEEDS) {
    const r = m.generate(seed, {bubble: false}), b = m.generate(seed, {bubble: true}), tag = "seed " + seed;
    // The error never changes the mass, the temperature, the barometer or the hydrogen of a seed.
    for (const k of ["mass", "temp", "bar", "vapor", "gas"]) assert.equal(b[k], r[k], tag + " " + k);
    assert.ok(Number.isInteger(r.mass) && r.mass >= 300 && r.mass <= 420, tag);
    assert.ok(Number.isInteger(r.temp) && r.temp >= 19 && r.temp <= 25, tag);
    assert.ok(Number.isInteger(r.bar) && r.bar >= 735 && r.bar <= 758, tag);
    assert.equal(r.vapor, m.VAPOR[r.temp], tag);
    assert.equal(r.air, 0, tag);
    assert.equal(r.volume, r.gas, tag);
    assert.ok(b.air >= 20 && b.air <= 35, tag);
    assert.equal(b.volume, b.gas + b.air, tag);
    // Readings are whole tenths of a mL, and the gas always fits in the 50 mL tube with room to spare.
    assert.ok(Number.isInteger(b.volume) && b.volume <= 490 && r.volume >= 250, tag);
  }
});

test("molar volume: the results come out as the chemistry says, from the readings alone", () => {
  const range = {normal: [Infinity, -Infinity], bubble: [Infinity, -Infinity]};
  for (const seed of SEEDS) {
    for (const bubble of [false, true]) {
      const r = m.generate(seed, {bubble}), molar = molarFrom(r), key = bubble ? "bubble" : "normal";
      assert.ok(Math.abs(m.results(r).molar - molar) < 1e-9, "seed " + seed);
      range[key] = [Math.min(range[key][0], molar), Math.max(range[key][1], molar)];
    }
  }
  assert.ok(range.normal[0] > 21.9 && range.normal[1] < 22.95, "normal " + range.normal);
  assert.ok(range.bubble[0] > 22.9 && range.bubble[1] < 25.5, "bubble " + range.bubble);
  // The answer as shown is the one a student gets from the moles and the volume at STP as shown (no rounding drift).
  for (const seed of SEEDS) {
    const w = m.results(m.generate(seed));
    assert.equal(m.fmt.molar(Number(m.fmt.stp(w.stpmL)) / 1000 / Number(m.fmt.moles(w.molH2))), m.fmt.molar(w.molar), "seed " + seed);
  }
  // In every check the right value and the three mistakes look different as shown.
  const f = m.fmt;
  const format = {moles: f.moles, pressure: f.mmHg, stp: f.stp, molar: f.molar};
  for (const seed of SEEDS) {
    const w = m.results(m.generate(seed));
    const right = {moles: w.molH2, pressure: w.pH2, stp: w.stpmL, molar: w.molar};
    for (const id of Object.keys(format)) {
      const all = [right[id]].concat(Object.values(w.mistakes[id])).map(format[id]);
      assert.equal(new Set(all).size, 4, seed + " " + id + " " + all);
    }
  }
});

test("molar volume: the mistakes are the ones the feedback names", () => {
  const r = m.generate(1234), w = m.results(r), k = w.mistakes, g = r.mass / 10000, tK = r.temp + 273, mL = r.volume / 10;
  assert.ok(Math.abs(k.moles.h2 - g / 2.02) < 1e-12);
  assert.ok(Math.abs(k.moles.times - g * 24.31) < 1e-12);
  assert.ok(Math.abs(k.moles.double - 2 * w.molH2) < 1e-12);
  assert.deepEqual([k.pressure.barometer, k.pressure.added, k.pressure.standard], [r.bar, r.bar + r.vapor, 760 - r.vapor]);
  assert.ok(Math.abs(k.stp.noVapor - mL * r.bar / 760 * 273 / tK) < 1e-9);
  assert.ok(Math.abs(k.stp.celsius - mL * w.pH2 / 760 * 273 / r.temp) < 1e-9);
  assert.ok(Math.abs(k.stp.flipped - mL * w.pH2 / 760 * tK / 273) < 1e-9);
  assert.ok(Math.abs(k.molar.room - mL / 1000 / w.molH2) < 1e-9);
  assert.ok(Math.abs(k.molar.milliliters - w.molar * 1000) < 1e-6);
  assert.ok(Math.abs(k.molar.flipped - 1 / w.molar) < 1e-12);
  assert.equal(m.fmt.percent(m.percentError(22.68)), "1.3");
  assert.equal(m.fmt.molar(22736.2), "22736");
  assert.equal(m.fmt.molar(0.04403), "0.0440");
});

test("molar volume: the worksheet run (seed 1234) matches the answer key", () => {
  const notes = teacherKey("molar-volume-lab");
  const r = m.generate(1234), w = m.results(r), f = m.fmt;
  const row = ["Normal", f.grams(r.mass), f.mL(r.volume), r.temp, r.bar, f.mmHg(r.vapor), f.moles(w.molH2), f.mmHg(w.pH2), w.tK,
    f.stp(w.stpmL), f.molar(w.molar), f.percent(m.percentError(w.molar)) + "%"].join(" | ");
  assert.equal(row, "Normal | 0.0308 | 32.3 | 23 | 756 | 21.1 | 0.00127 | 734.9 | 296 | 28.8 | 22.7 | 1.3%");
  assert.ok(keyHas(notes, "| " + row + " |"), row);
  const b = m.generate(1234, {bubble: true}), wb = m.results(b);
  assert.deepEqual([f.mL(b.volume), f.stp(wb.stpmL), f.molar(wb.molar), f.percent(m.percentError(wb.molar))], ["34.3", "30.6", "24.1", "7.6"]);
  keyMatch(notes, /\| Air bubble error \| 0\.0308 \| 34\.3 \|.*\| 30\.6 \| 24\.1 \| 7\.6% \|/);
});

test("molar volume: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed, {bubble: true}), m.generate(seed, {bubble: true}));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("molar-volume-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("molar volume: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("molar-volume-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("molar-volume-lab/index.html");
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
  }
});

test("molar volume: Style Kit and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["volumen molar", "tpe", "presión de vapor", "porcentaje de error", "cinta de magnesio", "soporte universal", "menisco",
    "vaso de precipitados", "balanza", "tubo graduado", "espiral de alambre de cobre", "tapón tiene un orificio", "recolectado sobre agua",
    "presión barométrica", "barómetro", "hidrógeno seco", "iguala los niveles del agua", "burbuja de aire", "número de ensayo", "kelvin"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all.replace(/\{\w+\}/g, ""), /\bstp\b/, "STP is TPE in Spanish");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Molar Volume of Hydrogen Lab \(molar-volume-lab 1\.0\.0\)/);
  for (const term of ["tubo graduado", "espiral de alambre de cobre", "tapón con un orificio", "recolectado sobre agua", "presión barométrica",
    "hidrógeno seco", "igualar los niveles del agua", "burbuja de aire"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("molar volume: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("molar-volume-lab/" + f), /[—–]/, f);
  }
  const html = read("molar-volume-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.1"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.1"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.1"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.1">/);
  assert.match(read("molar-volume-lab/README.md"), /^Version: 1\.0\.1$/m);
  assert.match(html, /connect-src 'none'/);
  // The Lab check loads after the lab, which answers its zsa-mv:request-lab event.
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-mv-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/molar-volume-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/chemistry/unit-6-stoichiometry/1-step-conversions/"));
  const lab = read("molar-volume-lab/lab.js");
  assert.match(lab, /LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-6-stoichiometry\/1-step-conversions\/"/);
  // No typed answer boxes: the lab has no text inputs or text areas, only buttons, radios and one checkbox.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode/);
  assert.match(read("index.html"), /<a href="molar-volume-lab\/">Molar Volume of Hydrogen Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "molar-volume-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("molar-volume-lab").prefix, "MVLC");
});
