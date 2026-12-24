"use strict";
// Series Plating Lab: Faraday's law for every setting (expected values written out here from F, the molar masses and the
// electrons per ion, not from the model's own run()), the comparison table and its first differing row, the same-charge
// pairs, and the page's text and wiring.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../series-plating-lab/model.js");
const data = require("../../series-plating-lab/data.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const F = 96485, CU = 63.55, AG = 107.87;
const r = (x, n) => Number(x.toPrecision(n));
// Every setting, worked by hand: current, time, charge, mol e⁻ (4 s.f.), mol Cu (4 s.f.), g Cu (3 s.f.), g Ag (3 s.f.).
const TABLE = [
  ["0.500", "15.0", "4.50 × 10² C", "0.004664", "0.002332", "0.148", "0.503"],
  ["0.500", "30.0", "9.00 × 10² C", "0.009328", "0.004664", "0.296", "1.01"],
  ["0.500", "60.0", "1.80 × 10³ C", "0.01866", "0.009328", "0.593", "2.01"],
  ["1.00", "15.0", "9.00 × 10² C", "0.009328", "0.004664", "0.296", "1.01"],
  ["1.00", "30.0", "1.80 × 10³ C", "0.01866", "0.009328", "0.593", "2.01"],
  ["1.00", "60.0", "3.60 × 10³ C", "0.03731", "0.01866", "1.19", "4.02"],
  ["2.00", "15.0", "1.80 × 10³ C", "0.01866", "0.009328", "0.593", "2.01"],
  ["2.00", "30.0", "3.60 × 10³ C", "0.03731", "0.01866", "1.19", "4.02"],
  ["2.00", "60.0", "7.20 × 10³ C", "0.07462", "0.03731", "2.37", "8.05"]
];

test("series plating: the constants, settings and half-reactions", () => {
  assert.equal(m.F, F);
  assert.equal(m.METALS.cu.molarMass, CU); assert.equal(m.METALS.ag.molarMass, AG);
  assert.equal(m.METALS.cu.electrons, 2); assert.equal(m.METALS.ag.electrons, 1);
  assert.deepEqual(m.ORDER, ["cu", "ag"]);
  assert.deepEqual(m.CURRENTS.map(c => c.text), ["0.500", "1.00", "2.00"]);
  assert.deepEqual(m.TIMES.map(c => c.text), ["15.0", "30.0", "60.0"]);
  assert.deepEqual(m.START, {current: "1.00", time: "30.0"});
  // True minus, charges number first.
  assert.equal(m.METALS.cu.half, "Cu²⁺(aq) + 2e⁻ → Cu(s)");
  assert.equal(m.METALS.ag.half, "Ag⁺(aq) + e⁻ → Ag(s)");
  assert.equal(m.METALS.cu.ion, "Cu²⁺");
  assert.doesNotMatch(read("series-plating-lab/model.js") + read("series-plating-lab/data.js"), /[⁺⁻][²³]|\be-\b|2\+\)|\^/);
});

test("series plating: the hand check for 1.00 A and 30.0 min", () => {
  const q = 1.00 * 30.0 * 60;
  assert.equal(q, 1800);
  const e = q / F;
  assert.equal(r(e, 5), 0.018656);
  assert.equal(r(e / 2, 5), 0.0093279);
  assert.equal(r(e / 2 * CU, 5), 0.59279);
  assert.equal(r(e * AG, 5), 2.0124);
  assert.equal(r(AG / 1 / (CU / 2), 3), 3.39);
  const run = m.run("1.00", "30.0");
  assert.equal(run.seconds, 1800); assert.equal(run.charge, 1800);
  assert.ok(Math.abs(run.cells.cu.mass - 0.59279) < 1e-5);
  assert.ok(Math.abs(run.cells.ag.mass - 2.0124) < 1e-4);
  const notes = teacherKey("series-plating-lab");
  for (const s of ["1800 ÷ 96,485 = 0.018656", "0.018656 ÷ 2 = 0.0093279 mol", "= 0.59279 g → 0.593 g", "= 2.0124 g → 2.01 g"]) assert.ok(keyHas(notes, s), s);
  assert.ok(Math.abs(m.ratio(run) - m.RATIO) < 1e-12);
  assert.equal(r(m.RATIO, 3), 3.39);
});

test("series plating: every setting matches the hand-worked table and TEACHER_NOTES.md", () => {
  const notes = teacherKey("series-plating-lab");
  for (const [I, t, q, e, cu, gCu, gAg] of TABLE) {
    const run = m.run(I, t), tag = I + " A, " + t + " min";
    const charge = Number(I) * Number(t) * 60, molE = charge / F;
    assert.equal(run.charge, charge, tag);
    assert.equal(m.cellText(run, "cu", "charge"), q, tag);
    assert.equal(m.cellText(run, "ag", "charge"), q, tag);
    assert.equal(r(molE, 4).toString(), String(Number(e)), tag);
    assert.equal(m.cellText(run, "cu", "electrons"), e + " mol e⁻", tag);
    assert.equal(m.cellText(run, "cu", "metal"), cu + " mol Cu", tag);
    assert.equal(m.cellText(run, "ag", "metal"), e + " mol Ag", tag);
    assert.equal(m.cellText(run, "cu", "mass"), gCu + " g Cu", tag);
    assert.equal(m.cellText(run, "ag", "mass"), gAg + " g Ag", tag);
    assert.equal((molE / 2 * CU).toPrecision(3), gCu, tag);
    assert.equal((molE * AG).toPrecision(3), gAg, tag);
    // Working each step from the shown 4-figure value gives the same 3-figure masses.
    assert.equal((r(r(molE, 4) / 2, 4) * CU).toPrecision(3), gCu, tag + " chained");
    assert.equal((r(molE, 4) * AG).toPrecision(3), gAg, tag + " chained");
    const qNotes = q.replace(" C", "");
    assert.ok(keyHas(notes, "| " + I + " A | " + t + " min | " + qNotes + " C | " + e + " | " + cu + " | " + gCu + " g | " + e + " | " + gAg + " g |"), tag);
  }
});

test("series plating: the comparison table first differs at electrons per metal ion", () => {
  assert.deepEqual(m.ROWS, ["current", "time", "charge", "electrons", "perIon", "metal", "molarMass", "mass"]);
  for (const I of m.CURRENTS) for (const T of m.TIMES) {
    const run = m.run(I.text, T.text), rows = m.rows(run);
    assert.equal(m.firstDifference(run), 4);
    assert.deepEqual(rows.map(x => x.same), [true, true, true, true, false, false, false, false]);
    assert.deepEqual([rows[4].cu, rows[4].ag], ["2", "1"]);
    assert.deepEqual([rows[6].cu, rows[6].ag], ["63.55 g/mol", "107.87 g/mol"]);
    assert.equal(rows[1].cu, T.text + " min = " + m.sci(T.minutes * 60) + " s");
    assert.equal(rows[0].cu, I.text + " A");
  }
  assert.equal(m.sci(1800), "1.80 × 10³"); assert.equal(m.sci(450), "4.50 × 10²"); assert.equal(m.sci(7200), "7.20 × 10³");
});

test("series plating: five pairs of settings pass the same charge, and the predictions", () => {
  const pairs = m.pairs().map(([a, b]) => a.current + "×" + a.time + "=" + b.current + "×" + b.time);
  assert.deepEqual(pairs, ["0.500×30.0=1.00×15.0", "0.500×60.0=1.00×30.0", "0.500×60.0=2.00×15.0", "1.00×30.0=2.00×15.0", "1.00×60.0=2.00×30.0"]);
  for (const [a, b] of m.pairs()) {
    assert.equal(m.cellText(a, "cu", "mass"), m.cellText(b, "cu", "mass"));
    assert.equal(m.cellText(a, "ag", "mass"), m.cellText(b, "ag", "mass"));
    assert.equal(m.sameSetting(a, b), false);
  }
  assert.equal(m.sameCharge(m.run("1.00", "30.0"), m.run("1.00", "60.0")), false);
  // Two settings have no partner, and part 3 tells the student so (lab.js, "No other current and time passes").
  const paired = new Set(m.pairs().flat().map(r => r.current + "×" + r.time));
  const alone = [];
  m.CURRENTS.forEach(c => m.TIMES.forEach(tm => { if (!paired.has(c.text + "×" + tm.text)) alone.push(c.text + "×" + tm.text); }));
  assert.deepEqual(alone, ["0.500×15.0", "2.00×60.0"]);
  assert.match(read("series-plating-lab/lab.js"), /No other current and time passes \{q\}/);
  assert.deepEqual(["same", "cu", "ag"].map(v => m.judge("charge", v)), [true, false, false]);
  assert.deepEqual(["ag", "cu", "same"].map(v => m.judge("mass", v)), [true, false, false]);
  assert.throws(() => m.run("3.00", "30.0"));
  assert.throws(() => m.run("1.00", "45.0"));
});

test("series plating: no randomness, clock, storage or network", () => {
  for (const f of ["model.js", "lab.js", "data.js"]) {
    assert.doesNotMatch(read("series-plating-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML|insertAdjacentHTML|document\.write|\beval\(/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("series plating: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("series-plating-lab/lab.js");
  const used = new Set();
  // t("...") is translated on the spot; w("...") marks English kept in a table and translated later with t().
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("series-plating-lab/index.html");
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
    assert.doesNotMatch(en + sp, /[\u2013\u2014]/, en);
    // F = 96,485 keeps its thousands comma, as in the lesson; any other comma between digits would be a decimal comma.
    assert.doesNotMatch(sp.replace(/96,485/g, ""), /\busted\b|\bvosotros\b|\d,\d/i, sp);
    // Numbers and units are the same in both languages.
    assert.deepEqual(sp.match(/\d+(?:\.\d+)?/g) || [], en.match(/\d+(?:\.\d+)?/g) || [], en);
  }
});

test("series plating: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["corriente", "carga eléctrica", "masa molar", "g/mol", "celdas electrolíticas", "galvanoplastia", "en serie", "semirreacciones de reducción",
    "cátodo", "ánodo", "constante de faraday", "ley de faraday", "moles de electrones", "electrones por ion metálico", "fuente de poder de cd",
    "eficiencia de corriente", "corrida", "cobre", "plata", "predicción"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /\(ac\)|amperio|culombio|electrodeposición/, "the chosen terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Series Plating Lab \(series-plating-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de galvanoplastia en serie", "carga eléctrica", "moles de electrones", "electrones por ion metálico", "semirreacción de reducción", "fuente de poder de CD"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("series plating: no dashes in the lab's files and the page is wired like the other labs", () => {
  const files = ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"];
  for (const f of files) {
    const text = read("series-plating-lab/" + f);
    assert.doesNotMatch(text, /[\u2013\u2014]/, f);
    assert.doesNotMatch(text, /Zorn\s+Science/, f);
  }
  for (const f of ["tests/unit/series-plating-lab.test.js", "tests/e2e/series-plating-lab.spec.js"]) assert.doesNotMatch(read(f), /[\u2013\u2014]/, f);
  let depth = 0;
  for (const c of read("series-plating-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  // Every class is the lab's own (zsa-sp-) or the shared button class, styled under .zsa-sp.
  const css = read("series-plating-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.deepEqual([...new Set([...css.matchAll(/\.[a-z][\w-]*/g)].map(x => x[0]))].filter(c => !/^\.zsa-sp(-|$)/.test(c)), [".zsa-btn", ".zsa-btn--primary"]);
  const html = read("series-plating-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js", "model.js", "data.js", "lab.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.3"'), asset);
  }
  assert.ok(html.indexOf('src="data.js') < html.indexOf('src="lab.js') && html.indexOf('src="model.js') < html.indexOf('src="lab.js'));
  assert.doesNotMatch(html, /labcheck|zsa-codes/);
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.3"]);
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.3"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.3">/);
  assert.match(read("series-plating-lab/README.md"), /^Version: 1\.0\.3$/m);
  assert.match(read("series-plating-lab/TESTING.md"), /^Version: 1\.0\.3$/m);
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /<script>|\sstyle="|\son[a-z]+="/);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/series-plating-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/ap-chemistry/unit-9-thermodynamics-and-electrochemistry/9-11-electrolysis-and-faradays-law/"));
  assert.ok(html.includes('data-zsa-lesson="ap-9.11"'));
  const lab = read("series-plating-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/ap-chemistry\/unit-9-thermodynamics-and-electrochemistry\/9-11-electrolysis-and-faradays-law\/";/);
  assert.match(lab, /^\(function \(\) \{\n  "use strict";/);
  // No typed answer boxes: only buttons and radios.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"|type: "number"/);
  assert.match(read("index.html"), /<a href="series-plating-lab\/">Series Plating Lab<\/a>/);
  assert.match(read("index.html"), /Chemistry labs <span class="zsa-home-count">35<\/span>/);
  assert.ok(read("home-es.js").includes('"Series Plating Lab": "Laboratorio de galvanoplastia en serie"'));
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "series-plating-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("series-plating-lab"));
  assert.match(read("README.md"), /^series-plating-lab\/ +Series Plating Lab, v1\.0\.3 /m);
});
