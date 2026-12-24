"use strict";
// Initial Rates Lab: both cases worked out by hand, the k choices and their mistakes, the number formats, the seeded
// generator, and the page's text and wiring. Expected values are written out here, then checked a second way with
// plain arithmetic in M and M/s, not with the model's own whole-number shortcuts.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../initial-rates-lab/model.js");
const data = require("../../initial-rates-lab/data.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
// "7.5 × 10^−3" as a number.
const value = text => { const [man, exp] = text.split(" × 10^"); return Number(man) * Math.pow(10, Number(exp.replace("−", "-"))); };
const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.abs(b);

// ---- Case 1 ------------------------------------------------------------------------------------------------------
test("initial rates: case 1 trials fit both laws, and each plan's predictions are worked out by hand", () => {
  const [t1, t2] = m.CASE1.trials;
  assert.deepEqual([m.conc(t1.a), m.conc(t1.b), m.rateText(t1.rate)], ["0.100", "0.100", "2.0 × 10^−3"]);
  assert.deepEqual([m.conc(t2.a), m.conc(t2.b), m.rateText(t2.rate)], ["0.200", "0.200", "4.0 × 10^−3"]);
  // k = rate ÷ [A] = 2.0 × 10^−3 ÷ 0.100 = 2.0 × 10^−2 s^−1 for trial 1 and for trial 2, so rate = k[A] fits; the
  // same numbers with [B] give the same k, so rate = k[B] fits too.
  for (const r of [t1, t2]) {
    assert.ok(close(value(m.rateText(r.rate)) / (r.a / 1000), 2.0e-2));
    assert.ok(close(value(m.rateText(r.rate)) / (r.b / 1000), 2.0e-2));
  }
  // Plan: [A] (M), [B] (M), rate if rate = k[A], rate if rate = k[B], tells them apart, held constant.
  const hand = {
    a2: ["0.200", "0.100", "4.0 × 10^−3", "2.0 × 10^−3", true, "B"],
    b2: ["0.100", "0.200", "2.0 × 10^−3", "4.0 × 10^−3", true, "A"],
    ab2: ["0.200", "0.200", "4.0 × 10^−3", "4.0 × 10^−3", false, null],
    a3: ["0.300", "0.100", "6.0 × 10^−3", "2.0 × 10^−3", true, "B"],
    bh: ["0.100", "0.050", "2.0 × 10^−3", "1.0 × 10^−3", true, "A"]
  };
  assert.deepEqual(m.PLANS1, Object.keys(hand));
  for (const [id, h] of Object.entries(hand)) {
    const p = m.CASE1.plans[id];
    assert.deepEqual([m.conc(p.a), m.conc(p.b), m.rateText(m.predict1("A", id)), m.rateText(m.predict1("B", id)), m.distinguishes(id), m.held(t1, p)], h, id);
    // Second way: k = 2.0 × 10^−2 s^−1 times the concentration in M.
    assert.ok(close(value(h[2]), 2.0e-2 * Number(h[0])), id);
    assert.ok(close(value(h[3]), 2.0e-2 * Number(h[1])), id);
    // Every prediction is one of the four choices.
    assert.ok(m.CASE1.predictions.includes(m.predict1("A", id)) && m.CASE1.predictions.includes(m.predict1("B", id)), id);
  }
  assert.deepEqual(m.CASE1.predictions.map(m.rateText), ["1.0 × 10^−3", "2.0 × 10^−3", "4.0 × 10^−3", "6.0 × 10^−3"]);
  assert.deepEqual(["double", "triple", "same", "half"], [m.change(100, 200), m.change(100, 300), m.change(100, 100), m.change(100, 50)]);
  // rate = k[A][B] would make trial 2 four times trial 1, not two times.
  assert.equal((0.200 * 0.200) / (0.100 * 0.100), 4);
});

// ---- Case 2 ------------------------------------------------------------------------------------------------------
// For each law: the rate (M/s) of double [A], triple [A], double [B], triple [B] and double both, then the k choices
// [right, right number with wrong units, order slip, multiplied], all worked out by hand from trial 1
// ([A] = 0.200 M, [B] = 0.100 M, rate = 3.0 × 10^−4 M/s).
const CASE2 = {
  "2,0": {rates: ["1.2 × 10^−3", "2.7 × 10^−3", "3.0 × 10^−4", "3.0 × 10^−4", "1.2 × 10^−3"], term: "[A]^2",
    k: ["7.5 × 10^−3 M^−1 s^−1", "7.5 × 10^−3 M^−2 s^−1", "1.5 × 10^−3 M^−1 s^−1", "1.2 × 10^−5 M^−1 s^−1"], setup: "3.0 × 10^−4 M/s ÷ (0.200 M)^2"},
  "0,2": {rates: ["3.0 × 10^−4", "3.0 × 10^−4", "1.2 × 10^−3", "2.7 × 10^−3", "1.2 × 10^−3"], term: "[B]^2",
    k: ["3.0 × 10^−2 M^−1 s^−1", "3.0 × 10^−2 M^−2 s^−1", "3.0 × 10^−3 M^−1 s^−1", "3.0 × 10^−6 M^−1 s^−1"], setup: "3.0 × 10^−4 M/s ÷ (0.100 M)^2"},
  "2,1": {rates: ["1.2 × 10^−3", "2.7 × 10^−3", "6.0 × 10^−4", "9.0 × 10^−4", "2.4 × 10^−3"], term: "[A]^2[B]",
    k: ["7.5 × 10^−2 M^−2 s^−1", "7.5 × 10^−2 M^−1 s^−1", "1.5 × 10^−2 M^−2 s^−1", "1.2 × 10^−6 M^−2 s^−1"], setup: "3.0 × 10^−4 M/s ÷ ((0.200 M)^2(0.100 M))"},
  "1,2": {rates: ["6.0 × 10^−4", "9.0 × 10^−4", "1.2 × 10^−3", "2.7 × 10^−3", "2.4 × 10^−3"], term: "[A][B]^2",
    k: ["1.5 × 10^−1 M^−2 s^−1", "1.5 × 10^−1 M^−1 s^−1", "1.5 × 10^−2 M^−2 s^−1", "6.0 × 10^−7 M^−2 s^−1"], setup: "3.0 × 10^−4 M/s ÷ ((0.200 M)(0.100 M)^2)"},
  "1,0": {rates: ["6.0 × 10^−4", "9.0 × 10^−4", "3.0 × 10^−4", "3.0 × 10^−4", "6.0 × 10^−4"], term: "[A]",
    k: ["1.5 × 10^−3 s^−1", "1.5 × 10^−3 M^−1 s^−1", "1.5 × 10^−2 s^−1", "6.0 × 10^−5 s^−1"], setup: "3.0 × 10^−4 M/s ÷ (0.200 M)"},
  "0,1": {rates: ["3.0 × 10^−4", "3.0 × 10^−4", "6.0 × 10^−4", "9.0 × 10^−4", "6.0 × 10^−4"], term: "[B]",
    k: ["3.0 × 10^−3 s^−1", "3.0 × 10^−3 M^−1 s^−1", "1.5 × 10^−2 s^−1", "3.0 × 10^−5 s^−1"], setup: "3.0 × 10^−4 M/s ÷ (0.100 M)"}
};

test("initial rates: case 2 rates, orders and k for all six laws, worked out by hand", () => {
  assert.deepEqual(m.LAWS2.map(l => l.join()), Object.keys(CASE2));
  assert.deepEqual(m.PLANS2, ["a2", "a3", "b2", "b3", "ab2"]);
  assert.deepEqual(m.PLANS2.map(id => [m.conc(m.PLAN2[id].a), m.conc(m.PLAN2[id].b)]),
    [["0.400", "0.100"], ["0.600", "0.100"], ["0.200", "0.200"], ["0.200", "0.300"], ["0.400", "0.200"]]);
  assert.equal(m.rateText(m.BASE2.rate), "3.0 × 10^−4");
  for (const law of m.LAWS2) {
    const h = CASE2[law.join()], [mo, no] = law;
    assert.ok(mo === 0 || no === 0 || mo === 2 || no === 2, "every case 2 law has a zero or a second order");
    assert.deepEqual(m.PLANS2.map(id => m.rateText(m.rate2(law, m.PLAN2[id].a, m.PLAN2[id].b))), h.rates, law.join());
    assert.equal(m.lawTerm(mo, no), h.term);
    assert.deepEqual(m.kChoices(law).map(c => c[1]), h.k, law.join());
    assert.deepEqual(m.kChoices(law).map(c => c[0]), ["right", "units", "slip", "multiply"]);
    assert.equal(new Set(h.k).size, 4, "the four k choices differ");
    assert.equal(m.kSetup(law), h.setup);
    // Second way: the rate of each trial from rate = k[A]^m[B]^n with the hand k, in M and M/s.
    const k = value(h.k[0].split(" ").slice(0, 3).join(" "));
    m.PLANS2.forEach((id, i) => {
      const a = m.PLAN2[id].a / 1000, b = m.PLAN2[id].b / 1000;
      assert.ok(close(k * Math.pow(a, mo) * Math.pow(b, no), value(h.rates[i])), law.join() + " " + id);
    });
    assert.ok(close(k * Math.pow(0.200, mo) * Math.pow(0.100, no), 3.0e-4));
    // The orders from the ratios: a trial that changes [A] by f gives f^m times the rate.
    assert.ok(close(value(h.rates[0]) / 3.0e-4, Math.pow(2, mo)));
    assert.ok(close(value(h.rates[1]) / 3.0e-4, Math.pow(3, mo)));
    assert.ok(close(value(h.rates[2]) / 3.0e-4, Math.pow(2, no)));
    assert.ok(close(value(h.rates[3]) / 3.0e-4, Math.pow(3, no)));
    // The units: (M/s) ÷ M^(m + n).
    assert.equal(h.k[0].replace(/^[\d.]+ × 10\^−?\d+ /, ""), m.UNITS[mo + no]);
  }
  assert.deepEqual(m.UNITS, {0: "M/s", 1: "s^−1", 2: "M^−1 s^−1", 3: "M^−2 s^−1"});
  assert.equal(m.held(m.BASE2, m.PLAN2.ab2), null);
  assert.deepEqual(["a2", "a3", "b2", "b3"].map(id => m.held(m.BASE2, m.PLAN2[id])), ["B", "B", "A", "A"]);
});

test("initial rates: numbers are written to 2 significant figures with a real minus sign", () => {
  assert.equal(m.sci(3, -4), "3.0 × 10^−4");
  assert.equal(m.sci(75, -4), "7.5 × 10^−3");
  assert.equal(m.sci(15, -2), "1.5 × 10^−1");
  assert.equal(m.sci(12, 0), "1.2 × 10^1");
  assert.equal(m.sci(5, 0), "5.0 × 10^0");
  assert.throws(() => m.sci(150, -4));
  assert.throws(() => m.sci(2.5, -4));
  assert.deepEqual([50, 100, 300, 600].map(m.conc), ["0.050", "0.100", "0.300", "0.600"]);
  assert.equal(m.MINUS, "\u2212");
});

// ---- Seeds -------------------------------------------------------------------------------------------------------
test("initial rates: seeds repeat, every law comes up, and the teacher notes' seeds match", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  const one = {A: 0, B: 0}, two = {};
  for (let s = 0; s < 6000; s++) { const g = m.generate(s * 7919 + 13); one[g.law1]++; two[g.law2.join()] = (two[g.law2.join()] || 0) + 1; }
  assert.ok(one.A > 2700 && one.B > 2700, JSON.stringify(one));
  assert.deepEqual(Object.keys(two).sort(), Object.keys(CASE2).sort());
  for (const n of Object.values(two)) assert.ok(n > 850 && n < 1150, JSON.stringify(two));
  const notes = teacherKey("initial-rates-lab");
  for (const [seed, law1, law2] of [[7, "A", "2,0"], [2, "B", "0,2"], [14, "A", "2,1"], [11, "B", "1,2"], [28, "A", "1,0"], [10, "B", "0,1"]]) {
    const g = m.generate(seed);
    assert.deepEqual([g.law1, g.law2.join()], [law1, law2], "seed " + seed);
    const sup = s => s.replace(/\^(−?\d)/g, (x, d) => d === "2" ? "²" : x);
    assert.ok(keyHas(notes, "| " + seed + " | rate = k[" + law1 + "] | rate = k" + sup(m.lawTerm(...g.law2)) + " |"), "seed " + seed);
  }
  for (const f of ["model.js", "lab.js", "data.js"]) {
    assert.doesNotMatch(read("initial-rates-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

// ---- Text and page -----------------------------------------------------------------------------------------------
test("initial rates: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("initial-rates-lab/lab.js");
  const used = new Set();
  // t("...") is translated on the spot; w("...") marks English kept in a table and translated later with t().
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  used.add(data.copy.title);
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and lab kit strings.
  const page = read("initial-rates-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k) && !shared.includes(k)), []);
  // Static text and labels in the page.
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.ok(texts.length > 15);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s)), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[\u2013\u2014]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    // A caret is only ever an exponent token that lab.js turns into a <sup>.
    for (const s of [en, sp]) assert.doesNotMatch(s.replace(/\^(−?\d+|[mn]|\{\w+\})/g, ""), /\^/, s);
    // Formulas and units are the same in both languages.
    const formulas = s => (s.match(/\[[AB]\](\^\S+)?|\bM\/s\b|\bM\^\S+|\bs\^\S+/g) || []).sort().join(" ");
    assert.equal(formulas(sp), formulas(en), en);
  }
  // Every value the model writes into the text is a number, a formula or a unit, never English.
  for (const law of m.LAWS2) for (const [, text] of m.kChoices(law)) assert.match(text, /^[\d.]+ × 10\^−?\d+ (M\^−\d )?s\^−1$/);
});

test("initial rates: Style Kit and lesson terms are used, and the new ones are in SPANISH_TERMS.md", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["velocidad inicial", "ley de velocidad", "orden de reacción", "constante de velocidad", "orden global", "orden cero",
    "primer orden", "segundo orden", "ensayo", "velocidad = k", "se duplica", "se triplica", "aumentó 4 veces", "despeja", "reactivo",
    "predicción", "evidencia", "constante", "temperatura constante"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /rapidez|\bprueba\b|\bcorrida\b|\busted\b/, "velocidad, not rapidez; ensayo, not prueba or corrida");
  assert.equal(es["Initial Rates Lab"], "Laboratorio de velocidades iniciales");
  assert.equal(es["Initial rate (M/s)"], "Velocidad inicial (M/s)");
  assert.equal(es["rate = k{term}"], "velocidad = k{term}");
  assert.equal(es["held constant"], "constante");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Initial Rates Lab \(initial-rates-lab 1\.1\.3\)/);
  for (const term of ["Laboratorio de velocidades iniciales", "velocidad = k[A]", "Velocidad inicial (M/s)", "constante", "se ajusta", "distinguir",
    "Duplicar solo [A]", "aumentó 4 veces", "elevado al orden", "desaparece de la ley de velocidad", "Despeja k de la ley de velocidad", "Reacciones nuevas"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("initial rates: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    const text = read("initial-rates-lab/" + f);
    assert.doesNotMatch(text, /[\u2013\u2014]/, f);
    assert.doesNotMatch(text, new RegExp("Zorn" + " Science"), f);
  }
  assert.doesNotMatch(read("tests/e2e/initial-rates-lab.spec.js") + read("tests/unit/initial-rates-lab.test.js"), /[\u2013\u2014]/);
  let depth = 0;
  for (const c of read("initial-rates-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  assert.doesNotMatch(read("initial-rates-lab/lab.css"), /(^|[\s,{])\.(?!zsa-ir|zsa-btn|zsa-sr-only|zsa)[a-z]/m);
  const html = read("initial-rates-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js", "../shared/zsa-offline.js", "../shared/zsa-report.js",
    "model.js", "data.js", "lab.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.1.3"'), asset);
  }
  assert.ok(html.indexOf('src="data.js') < html.indexOf('src="lab.js') && html.indexOf('src="model.js') < html.indexOf('src="lab.js'));
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.1.3"]);
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.1.3"'));
  assert.match(html, /<meta name="zsa-version" content="1\.1\.3">/);
  assert.match(read("initial-rates-lab/README.md"), /^Version: 1\.1\.3$/m);
  assert.match(read("initial-rates-lab/TESTING.md"), /^Version: 1\.1\.3$/m);
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html.replace(/<script src="[^"]+" defer><\/script>/g, ""), /<script|\sstyle=|\son[a-z]+="/);
  assert.equal((html.match(/id="zsa-ir-live"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/initial-rates-lab\/\?lang=es"/);
  assert.ok(html.includes('href="https://zornscience.org/science/ap-chemistry/unit-5-kinetics/5-2-introduction-to-rate-law/"'));
  const lab = read("initial-rates-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/ap-chemistry\/unit-5-kinetics\/5-2-introduction-to-rate-law\/";/);
  assert.match(lab, /^\(function \(\) \{\n {2}"use strict";/);
  // No typed answer boxes, no HTML from strings, no globals.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "range"|innerHTML|outerHTML|insertAdjacentHTML|document\.write|window\.\w+ =/);
  assert.match(read("index.html"), /<a href="initial-rates-lab\/">Initial Rates Lab<\/a>/);
  assert.match(read("home-es.js"), /"Initial Rates Lab": "Laboratorio de velocidades iniciales"/);
  const seo = require("../../tools/seo-pages.js")["initial-rates-lab"];
  for (const d of [seo.en, seo.es]) assert.ok(d.length >= 110 && d.length <= 160, d.length + ": " + d);
  const about = require("../../tools/about-data.js");
  assert.ok(about.activities.includes("initial-rates-lab"));
  assert.ok(html.includes('data-zsa-es-href="https://zornscience.org/es/science/ap-chemistry/unit-5-kinetics/5-3-concentration-changes-over-time/"'));
});
