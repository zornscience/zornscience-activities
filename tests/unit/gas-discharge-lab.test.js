"use strict";
// Gas Discharge Tube Lab: the run generator, the lines, identifying a tube, the light equations, and the page's text
// and wiring. Expected lines and energies are written out here from the lesson Emission Spectra, not taken from the
// model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../gas-discharge-lab/model.js");
const data = require("../../gas-discharge-lab/data.js");
const lc = require("../../gas-discharge-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const LINES = {h: [410, 434, 486, 656], he: [447, 471, 492, 502, 588, 668], ne: [540, 585, 594, 607, 614, 633, 640, 651, 693],
  hg: [405, 436, 546, 577, 579], na: [589]};

test("gas discharge: the lines match the lesson and sit on the 400 to 700 nm scale", () => {
  assert.deepEqual(m.ORDER, ["h", "he", "ne", "hg", "na"]);
  for (const [id, nm] of Object.entries(LINES)) {
    assert.deepEqual(m.GASES[id].lines.map(l => l[0]), nm, id);
    for (const l of m.GASES[id].lines) {
      assert.ok(l[0] >= m.MIN && l[0] <= m.MAX, id + " " + l[0]);
      assert.ok(l[1] > 0 && l[1] <= 1, id + " brightness");
    }
    assert.equal(m.GASES[id].lines.filter(l => l[1] === 1).length, 1, id + " has one brightest line");
  }
  // Neon keeps lines at least 5 nm apart; sodium's yellow pair is drawn as a pair and read as 589.
  const ne = LINES.ne;
  for (let i = 1; i < ne.length; i++) assert.ok(ne[i] - ne[i - 1] >= 5, "neon " + ne[i]);
  assert.equal(m.GASES.na.pair, 589);
  assert.deepEqual(Object.fromEntries(m.ORDER.map(id => [id, m.brightest(id)])), {h: 656, he: 588, ne: 640, hg: 546, na: 589});
  // Hydrogen's visible lines are the drops to n = 2: the shortest wavelength from the biggest drop.
  assert.deepEqual(m.DROPS, {410: 6, 434: 5, 486: 4, 656: 3});
  for (const [nm, n] of Object.entries(m.DROPS)) {
    const lambda = 1 / (1.0968e7 * (1 / 4 - 1 / (n * n))) * 1e9;
    assert.ok(Math.abs(lambda - Number(nm)) < 1, nm + " nm from n = " + n);
  }
});

test("gas discharge: every run over 4,000 seeds gives A one gas and B two other gases, and all 30 combinations occur", () => {
  const seen = new Set();
  for (const seed of SEEDS) {
    const r = m.generate(seed);
    assert.ok(m.ORDER.includes(r.a), String(seed));
    assert.equal(r.b.length, 2);
    assert.ok(r.b.every(id => m.ORDER.includes(id) && id !== r.a), seed + " B never holds A");
    assert.notEqual(r.b[0], r.b[1]);
    seen.add(r.a + "|" + r.b.slice().sort().join());
    // The tubes' lines, sorted, and the right answer always identifies them.
    assert.deepEqual(m.wavelengths(r, "a"), LINES[r.a]);
    assert.deepEqual(m.wavelengths(r, "b"), LINES[r.b[0]].concat(LINES[r.b[1]]).sort((x, y) => x - y));
    assert.deepEqual(m.identify(r, "a", [r.a]), {ok: true});
    assert.deepEqual(m.identify(r, "b", r.b.slice().reverse()), {ok: true});
  }
  assert.equal(seen.size, 30);
});

test("gas discharge: every wrong answer is ruled out by a line, and only the right gases fit each tube", () => {
  for (const a of m.ORDER) {
    const rest = m.ORDER.filter(id => id !== a);
    for (const b of m.pairs(rest)) {
      const r = {seed: 0, a, b};
      for (const id of rest) {
        const res = m.identify(r, "a", [id]);
        assert.equal(res.ok, false); assert.equal(res.why, "missing"); assert.equal(res.gas, id);
        assert.ok(LINES[id].includes(res.nm) && !LINES[a].includes(res.nm), a + " " + id);
        assert.equal(m.missingLine(r, "a", id), res.nm);
      }
      // No gas outside B has every one of its lines in B, so one missing line always rules it out.
      for (const id of m.ORDER.filter(x => !b.includes(x))) assert.notEqual(m.missingLine(r, "b", id), null, b + " " + id);
      for (const pick of m.pairs(m.ORDER)) {
        const res = m.identify(r, "b", pick);
        if (pick.slice().sort().join() === b.slice().sort().join()) { assert.equal(res.ok, true); continue; }
        assert.equal(res.ok, false);
        assert.ok(res.why === "missing" || res.why === "extra", pick.join());
      }
      assert.deepEqual(m.identify(r, "b", [b[0]]), {ok: false, why: "count"});
    }
  }
  // A pick that explains some lines but leaves one out names that line.
  const r = {seed: 0, a: "h", b: ["ne", "na"]};
  assert.deepEqual(m.identify({seed: 0, a: "h", b: ["he", "na"]}, "b", ["he", "he"]), {ok: false, why: "extra", nm: 589});
  assert.equal(m.missingLine(r, "b", "ne"), null);
});

test("gas discharge: the marker reads the nearest line within 1 nm, and Next line and Previous line step through them", () => {
  const r = {seed: 0, a: "h", b: ["he", "na"]};
  assert.equal(m.lineAt(r, "a", 656).nm, 656);
  assert.equal(m.lineAt(r, "a", 655).nm, 656);
  assert.equal(m.lineAt(r, "a", 654), null);
  // Helium 588 and sodium 589 are both kept, 1 nm apart; the marker reads the nearer one.
  assert.deepEqual(m.wavelengths(r, "b").filter(nm => nm > 580 && nm < 600), [588, 589]);
  assert.equal(m.lineAt(r, "b", 588).gas, "he");
  assert.equal(m.lineAt(r, "b", 589).gas, "na");
  assert.equal(m.lineAt(r, "b", 590).nm, 589);
  assert.equal(m.nextLine(r, "a", 400, 1), 410);
  assert.equal(m.nextLine(r, "a", 410, 1), 434);
  assert.equal(m.nextLine(r, "a", 656, 1), null);
  assert.equal(m.nextLine(r, "a", 656, -1), 486);
  assert.equal(m.nextLine(r, "a", 410, -1), null);
  // Mercury's 577 and 579 are separate lines, each reachable.
  const hg = {seed: 0, a: "hg", b: ["h", "he"]};
  assert.equal(m.nextLine(hg, "a", 577, 1), 579);
  assert.equal(m.lineAt(hg, "a", 578).nm, 577, "a tie goes to the shorter wavelength");
  assert.equal(m.glow(r, "a"), m.GASES.h.glow);
  assert.match(m.glow(r, "b"), /^#[0-9a-f]{6}$/);
  for (let nm = 380; nm <= 720; nm += 5) assert.match(m.lineColor(nm), /^#[0-9a-f]{6}$/);
});

test("gas discharge: the light equations give the lesson's answers to 3 significant figures, and the mistakes differ", () => {
  // Written out from the lesson: 656 nm and 486 nm (hydrogen), with c = 2.998 × 10⁸ m/s and h = 6.626 × 10⁻³⁴ J·s.
  assert.equal(m.C, 2.998e8); assert.equal(m.H, 6.626e-34);
  const red = m.light(656);
  assert.equal(red.meters.right, "6.56 × 10⁻⁷ m");
  assert.equal(red.frequency.right, "4.57 × 10¹⁴ s⁻¹");
  assert.equal(red.energy.right, "3.03 × 10⁻¹⁹ J");
  assert.equal(m.light(486).energy.right, "4.09 × 10⁻¹⁹ J");
  assert.equal(m.light(410).energy.right, "4.84 × 10⁻¹⁹ J");
  const want = {640: ["4.68 × 10¹⁴ s⁻¹", "3.10 × 10⁻¹⁹ J"], 546: ["5.49 × 10¹⁴ s⁻¹", "3.64 × 10⁻¹⁹ J"],
    588: ["5.10 × 10¹⁴ s⁻¹", "3.38 × 10⁻¹⁹ J"], 589: ["5.09 × 10¹⁴ s⁻¹", "3.37 × 10⁻¹⁹ J"]};
  for (const [nm, [nu, e]] of Object.entries(want)) {
    const L = m.light(Number(nm));
    assert.equal(L.frequency.right, nu, nm); assert.equal(L.energy.right, e, nm);
  }
  for (const id of m.ORDER) {
    const L = m.light(m.brightest(id));
    // E = hν from the rounded ν and E = hc ÷ λ in one go agree to 3 significant figures.
    assert.equal(m.sci(L.e), m.sci(L.direct), id);
    for (const step of ["meters", "frequency", "energy"]) assert.equal(new Set(Object.values(L[step])).size, 4, id + " " + step);
  }
  assert.equal(m.sci(4.565e14), "4.57 × 10¹⁴");
  assert.equal(m.sci(9.996e-7), "1.00 × 10⁻⁶");
  assert.equal(m.round3(4.5701e14), 4.57e14);
});

test("gas discharge: the worksheet run (seed 1234) and run 2026 match the answer key", () => {
  const notes = teacherKey("gas-discharge-lab");
  const ws = m.generate(1234);
  assert.equal(ws.a, "h"); assert.deepEqual(ws.b.slice().sort(), ["na", "ne"]);
  assert.ok(keyHas(notes, "| Unknown A | 410, 434, 486, 656 | Hydrogen |"));
  assert.ok(keyHas(notes, "| Unknown B | " + m.wavelengths(ws, "b").join(", ") + " | Neon and sodium |"));
  assert.ok(keyHas(notes, "λ = 6.56 × 10⁻⁷ m, ν = c ÷ λ = 4.57 × 10¹⁴ s⁻¹ and E = hν = 3.03 × 10⁻¹⁹ J"));
  assert.ok(keyHas(notes, "Unknown B has " + m.wavelengths(ws, "b").length + " bright lines."));
  const lc2026 = m.generate(2026);
  assert.equal(lc2026.a, "ne"); assert.deepEqual(lc2026.b.slice().sort(), ["h", "hg"]);
  assert.ok(keyHas(notes, "Unknown B is hydrogen and mercury (" + m.wavelengths(lc2026, "b").join(", ") + " nm)"));
  // Every row of Other runs to try.
  const NAME = {h: "Hydrogen", he: "Helium", ne: "Neon", hg: "Mercury", na: "Sodium"};
  for (const seed of [1234, 2026, 1, 4, 12]) {
    const r = m.generate(seed), b = r.b.slice().sort((x, y) => m.ORDER.indexOf(x) - m.ORDER.indexOf(y));
    const nm = m.brightest(r.a);
    const row = "| " + seed + " | " + NAME[r.a] + " | " + NAME[b[0]] + " and " + NAME[b[1]].toLowerCase() + " | " + nm + " nm | " + m.light(nm).energy.right + " |";
    assert.ok(keyHas(notes, row), row);
  }
  for (const [id, nm] of Object.entries(LINES)) assert.ok(keyHas(notes, " | " + nm.join(", ")), id);
});

test("gas discharge: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("gas-discharge-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("gas discharge: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("gas-discharge-lab/lab.js");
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
  const page = read("gas-discharge-lab/index.html");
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

test("gas discharge: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["tubo de descarga", "espectroscopio", "espectro de líneas", "línea brillante", "longitud de onda", "frecuencia", "fotón",
    "niveles de energía", "banco de palabras", "afirmación", "evidencia", "razonamiento", "número de ensayo", "fuente de alimentación",
    "marcador", "soporte", "desconocido a", "desconocido b", "hidrógeno", "helio", "neón", "mercurio", "sodio"]) {
    assert.ok(all.includes(term), term);
  }
  // A línea is feminine, so the color words that describe a line agree with it.
  assert.equal(data.copy.es.red, "roja");
  assert.equal(data.copy.es.yellow, "amarilla");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Gas Discharge Tube Lab \(gas-discharge-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de tubos de descarga", "fuente de alimentación", "marcador", "soporte", "registrar una línea"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("gas discharge: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("gas-discharge-lab/" + f), /[—–]/, f);
  }
  const html = read("gas-discharge-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("gas-discharge-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("gas-discharge-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-gd-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/gas-discharge-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/chemistry/unit-2-quantum/emissions-spectra/"));
  const lab = read("gas-discharge-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-2-quantum\/emissions-spectra\/";/);
  // No typed answer boxes: only buttons, radios and the marker slider.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"/);
  assert.equal((lab.match(/type: "range"/g) || []).length, 1);
  assert.match(read("index.html"), /<a href="gas-discharge-lab\/">Gas Discharge Tube Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "gas-discharge-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("gas-discharge-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("gas-discharge-lab").prefix, "GDLC");
});
