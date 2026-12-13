"use strict";
// Stoichiometry Yield Lab: the run generator, the limiting reactant and yields and their mistakes, constant mass, the
// stop check, and the page's text and wiring. Expected yields are computed here from the masses with the molar masses
// and coefficients written out, not with the model's own stoich().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../stoichiometry-yield-lab/model.js");
const data = require("../../stoichiometry-yield-lab/data.js");
const lc = require("../../stoichiometry-yield-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const MOLAR = {CuCl2: 134.45, Cu: 63.55, al: 26.98, fe: 55.85};
const CU_PER_METAL = {al: 3 / 2, fe: 1};
// What a careful student gets from the readings (milligrams) with a calculator.
function byHand(run, final) {
  const fromCucl2 = run.cucl2 / 1000 / MOLAR.CuCl2, fromMetal = run.metalMass / 1000 / MOLAR[run.metal] * CU_PER_METAL[run.metal];
  const theoretical = Math.min(fromCucl2, fromMetal) * MOLAR.Cu, actual = (final - run.paper) / 1000;
  return {limiting: fromMetal < fromCucl2 ? "metal" : "cucl2", theoretical, actual, percent: actual / theoretical * 100};
}
const OPTIONS = [{metal: "al"}, {metal: "fe"}, {metal: "al", wet: true}, {metal: "fe", wet: true}];

test("stoichiometry yield: every run is valid over 4,000 seeds for both metals and the error", () => {
  for (const seed of SEEDS) {
    const runs = OPTIONS.map(o => m.generate(seed, o));
    // One metal is limiting and the other is in excess, in every run.
    const al = runs[0], fe = runs[1];
    assert.notEqual(al.limiting, fe.limiting, String(seed));
    assert.equal(al.metalLeft, al.limiting === "cucl2");
    for (const run of runs) {
      assert.ok(Number.isInteger(run.cucl2) && run.cucl2 >= 2000 && run.cucl2 <= 3000);
      assert.ok(Number.isInteger(run.paper) && run.paper >= 800 && run.paper <= 1000);
      assert.ok(Number.isInteger(run.metalMass) && run.metalMass > 0 && run.metalMass < run.cucl2);
      run.dryings.forEach(d => assert.ok(Number.isInteger(d) && d > run.paper + run.copper - 2));
      // The error never changes the masses of a seed.
      const dry = runs[OPTIONS.findIndex(o => o.metal === run.metal && !o.wet)];
      assert.deepEqual([run.cucl2, run.metalMass, run.paper, run.copper], [dry.cucl2, dry.metalMass, dry.paper, dry.copper]);
    }
    for (const run of [al, fe]) {
      // Before the copper is dry each reading falls by at least 0.004 g, so constant mass is never seen early; it is
      // the drying after the copper is dry, and later readings stay within 0.001 g of the dry copper.
      for (let k = 1; k < run.complete; k++) assert.ok(run.dryings[k - 1] - run.dryings[k] >= 4, seed + " " + k);
      assert.equal(m.constantAt(run), run.complete + 1, String(seed));
      for (let k = run.complete - 1; k < run.dryings.length; k++) assert.ok(Math.abs(run.dryings[k] - run.paper - run.copper) <= 1);
    }
    for (const run of runs.slice(2)) { assert.equal(run.dryings.length, 1); assert.equal(run.complete, null); }
  }
});

test("stoichiometry yield: the yields come out as the chemistry says, from the readings alone", () => {
  let low = 100, high = 0, wetLow = 1000, wetHigh = 0;
  for (const seed of SEEDS) {
    for (const o of OPTIONS) {
      const run = m.generate(seed, o), final = o.wet ? run.dryings[0] : run.dryings[m.constantAt(run) - 1];
      const hand = byHand(run, final), w = m.results(run, final);
      assert.equal(w.limiting, hand.limiting);
      assert.equal(run.limiting, hand.limiting);
      assert.ok(Math.abs(w.theoretical - hand.theoretical) < 1e-9);
      assert.ok(Math.abs(w.percent - hand.percent) < 1e-9);
      if (o.wet) { wetLow = Math.min(wetLow, hand.percent); wetHigh = Math.max(wetHigh, hand.percent); }
      else { low = Math.min(low, hand.percent); high = Math.max(high, hand.percent); }
      // The theoretical yield choices are four different numbers, at least 10% apart.
      const theory = [w.theoretical, w.fromExcess, w.wrongMolar, w.limiting === "metal" ? w.sameMass : w.wrongMetal];
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.abs(theory[i] - theory[j]) / Math.max(theory[i], theory[j]) > 0.1, seed + " theory");
      // The leftover excess reactant is start minus used, and positive.
      assert.ok(w.left > 0);
    }
  }
  // Some copper is always lost, so the percent yield at constant mass is a little under 100%; the error run is over.
  assert.ok(low > 89 && high < 98, low + " " + high);
  assert.ok(wetLow > 102 && wetHigh < 130, wetLow + " " + wetHigh);
});

test("stoichiometry yield: stopping is judged on the last two readings", () => {
  const run = m.generate(1234, {metal: "fe"});
  assert.equal(m.judgeStop(run, 1).key, "stop-one");
  const early = m.judgeStop(run, 2);
  assert.equal(early.key, "stop-early");
  assert.equal(early.diff, 140);
  assert.equal(m.judgeStop(run, 3).key, "stop-early");
  assert.equal(m.judgeStop(run, 4).key, "stop-ok");
  assert.equal(m.judgeStop(run, 5).ok, true);
  assert.equal(m.constantAt(run), 4);
});

test("stoichiometry yield: the worksheet run (seed 1234) matches the answer key", () => {
  const notes = teacherKey("stoichiometry-yield-lab");
  const row = (o, label) => {
    const run = m.generate(1234, o), final = o.wet ? run.dryings[0] : run.dryings[m.constantAt(run) - 1], hand = byHand(run, final);
    const readings = run.dryings.slice(0, o.wet ? 1 : m.constantAt(run)).map(m.g3).join(", ");
    const cells = [label, m.g3(run.cucl2), m.g3(run.metalMass), m.g3(run.paper), readings];
    assert.ok(keyHas(notes, "| " + cells.join(" | ") + " |"), label);
    assert.ok(keyHas(notes, " | " + hand.theoretical.toFixed(3) + " | " + hand.actual.toFixed(3) + " | " + hand.percent.toFixed(1) + "% |"), label);
  };
  row({metal: "al"}, "Aluminum foil");
  row({metal: "fe"}, "Iron filings");
  row({metal: "al", wet: true}, "Aluminum foil, drying error");
  row({metal: "fe", wet: true}, "Iron filings, drying error");
  assert.equal(m.generate(1234, {metal: "al"}).limiting, "metal");
  assert.equal(m.generate(1234, {metal: "fe"}).limiting, "cucl2");
  // The "other runs" table.
  for (const seed of [2026, 517]) for (const metal of ["al", "fe"]) {
    const run = m.generate(seed, {metal}), w = m.results(run, run.dryings[m.constantAt(run) - 1]);
    const wet = m.generate(seed, {metal, wet: true}), ww = m.results(wet, wet.dryings[0]);
    assert.ok(keyHas(notes, "| " + seed + " | " + (metal === "fe" ? "iron filings" : "aluminum foil") + " | " + m.g3(run.cucl2) + " | " + m.g3(run.metalMass) + " | " +
      (w.limiting === "cucl2" ? "copper(II) chloride" : metal === "fe" ? "iron" : "aluminum") + " | " + w.theoretical.toFixed(3) + " | " + w.percent.toFixed(1) + "% | " + ww.percent.toFixed(1) + "% |"), seed + metal);
  }
});

test("stoichiometry yield: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed, {metal: "fe"}), m.generate(seed, {metal: "fe"}));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  // Options outside the list fall back safely to aluminum, dried to constant mass.
  assert.equal(m.generate(5, {metal: "zn"}).metal, "al");
  assert.equal(m.generate(5).wet, false);
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("stoichiometry-yield-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
  // The share of the reaction done, for the drawing: at the end the limiting reactant is used up and the other is not.
  const al = m.generate(1234, {metal: "al"}), end = m.progress(al, 1);
  assert.ok(Math.abs(end.metal) < 1e-9 && end.cucl2 > 0.2 && end.copper === 1);
  const fe = m.generate(1234, {metal: "fe"}), endFe = m.progress(fe, 1);
  assert.ok(Math.abs(endFe.cucl2) < 1e-9 && endFe.metal > 0.2);
  assert.deepEqual(m.progress(fe, 0), {cucl2: 1, metal: 1, copper: 0});
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("stoichiometry yield: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("stoichiometry-yield-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("stoichiometry-yield-lab/index.html");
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
  // Every reactant or metal that fills {metal}, {lim}, {exc} or {Metal} is masculine in Spanish, so "el {metal}" reads right.
  for (const word of ["hierro", "aluminio", "cloruro de cobre(II)"]) assert.ok(Object.values(es).includes(word) || Object.values(es).includes(word.charAt(0).toUpperCase() + word.slice(1)), word);
});

test("stoichiometry yield: Style Kit and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["reactivo limitante", "reactivo en exceso", "rendimiento teórico", "rendimiento real", "rendimiento porcentual",
    "masa constante", "balanza", "tára", "navecilla de pesaje", "piseta", "papel filtro", "vaso de precipitados", "relación molar",
    "masa molar", "verde azulad", "café rojiz", "incolora", "número de ensayo", "sobrante", "lentes de seguridad", "ácido clorhídrico",
    "cloruro de cobre(ii)", "limadura de hierro", "papel aluminio", "embudo", "horno de secado", "varilla de agitación", "verde pálido", "secado"]) {
    assert.ok(all.includes(term), term);
  }
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Stoichiometry Yield Lab \(stoichiometry-yield-lab 1\.0\.0\)/);
  for (const term of ["cloruro de cobre(II)", "limadura de hierro", "papel aluminio", "embudo", "horno de secado", "varilla de agitación", "verde pálido"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("stoichiometry yield: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("stoichiometry-yield-lab/" + f), /[—–]/, f);
  }
  const html = read("stoichiometry-yield-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("stoichiometry-yield-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  // The Lab check loads after the lab, which answers its zsa-sy:request-lab event.
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-sy-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/stoichiometry-yield-lab\/\?lang=es"/);
  // About this activity links the two lessons, and the back link goes to Limiting & Excess Reactants.
  assert.ok(html.includes("https://zornscience.org/science/chemistry/unit-6-stoichiometry/limiting-and-excess-reactants/"));
  assert.ok(html.includes("https://zornscience.org/science/ap-chemistry/unit-4-chemical-reactions/4-5-stoichiometry/"));
  assert.match(html, /id="zsa-sy-back"[^>]*href="https:\/\/zornscience\.org\/science\/chemistry\/unit-6-stoichiometry\/limiting-and-excess-reactants\/"/);
  const lab = read("stoichiometry-yield-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-6-stoichiometry\/limiting-and-excess-reactants\/"/);
  // No typed answer boxes: the lab has no text inputs or text areas, only buttons, radios and one checkbox.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode/);
  assert.match(read("index.html"), /<a href="stoichiometry-yield-lab\/">Stoichiometry Yield Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "stoichiometry-yield-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("stoichiometry-yield-lab").prefix, "SYLC");
});
