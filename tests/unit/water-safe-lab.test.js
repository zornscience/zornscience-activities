"use strict";
// Is This Water Safe? Copper Dilution Lab: the run generator, the chemistry of the limit, the standards and the
// dilution factor, the common mistakes, and the page's text and wiring. Expected values are worked out here with the
// constants written out, not with the model's own results().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../water-safe-lab/model.js");
const data = require("../../water-safe-lab/data.js");
const lc = require("../../water-safe-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const LIMIT = 1.3 / 1000 / 63.55; // mol/L, 2.05 × 10⁻⁵

test("water safe: the chemistry of the limit, the standards and the colorimeter", () => {
  assert.equal(m.fmt.molar(LIMIT, 2), "2.0 × 10⁻⁵ M");
  assert.ok(Math.abs(LIMIT - 2.0457e-5) < 1e-8);
  // 10.00 mL of 0.0100 M to 100.0 mL, then 1.00 to 4.00 mL of that to 100.0 mL.
  const step1 = 0.0100 * 10.00 / 100.0;
  assert.equal(m.fmt.molar(step1), "1.00 × 10⁻³ M");
  assert.deepEqual(m.STANDARDS.map(v => m.fmt.molar(step1 * v / 100.0)), ["1.00 × 10⁻⁵ M", "2.00 × 10⁻⁵ M", "3.00 × 10⁻⁵ M", "4.00 × 10⁻⁵ M"]);
  // Straight from the stock, the 2.00 × 10⁻⁵ M standard would take 0.200 mL: the reason for two steps.
  assert.equal(m.fmt.mL(2.00e-5 * 100.0 / 0.0100), "0.200");
  // The top standard is the colorimeter's top reading; the standards' absorbances follow Beer's law.
  assert.equal(m.fmt.units(m.TOP), "4.00 × 10⁻⁵ M");
  assert.deepEqual(m.STANDARDS.map((v, i) => m.fmt.absorbance((i + 1) * 100 * m.UNIT * m.SLOPE)), ["0.077", "0.154", "0.231", "0.308"]);
  assert.equal(m.DILUTE.flask / m.DILUTE.pipet, m.DILUTE.factor);
  assert.equal(m.fmt.mgL(m.mgPerL(LIMIT)), "1.3");
});

test("water safe: every run over 4,000 seeds has one tap of each kind, and each kind behaves as the README says", () => {
  const seen = {};
  for (const seed of SEEDS) {
    const r = m.generate(seed), tag = "seed " + seed;
    assert.deepEqual(r.taps.map(x => x.tap), ["A", "B", "C", "D"], tag);
    assert.deepEqual(r.taps.map(x => x.role).sort(), ["high", "over", "safe", "trap"], tag);
    for (const x of r.taps) {
      seen[x.role + x.tap] = true;
      assert.ok(Number.isInteger(x.conc), tag);
      if (x.role === "safe" || x.role === "over") {
        // On scale: read directly, no dilution.
        assert.equal(x.diluted, null, tag); assert.equal(x.conc, x.reading, tag);
        assert.ok(x.reading > 0 && x.reading <= m.TOP, tag);
      } else {
        // Over range: more than the top standard; the diluted sample reads on scale and × 5.00 gives the tap.
        assert.equal(x.reading, null, tag);
        assert.ok(x.conc > m.TOP, tag);
        assert.equal(x.diluted * 5, x.conc, tag);
        assert.ok(x.diluted > 0 && x.diluted <= m.TOP, tag);
        // Five times the diluted reading is exact at three significant figures (three digits, or four ending in 0).
        assert.ok(x.conc < 1000 || x.conc % 10 === 0, tag);
      }
      const molar = x.conc * 1e-7, safe = molar < LIMIT;
      if (x.role === "safe") assert.ok(safe && molar <= 1.6e-5, tag);
      else assert.ok(!safe && molar >= 2.4e-5, tag + " " + x.role);
      // The trap: the diluted reading alone looks safe. The high tap is above the limit even without the factor.
      if (x.role === "trap") assert.ok(x.diluted * 1e-7 < LIMIT && x.diluted * 1e-7 <= 1.6e-5, tag);
      if (x.role === "high") assert.ok(x.diluted * 1e-7 >= 2.4e-5, tag);
    }
  }
  // Every kind of tap lands on every letter.
  assert.equal(Object.keys(seen).length, 16);
});

test("water safe: each check's right value and its three mistakes are four different labels, and the mistakes are the ones the feedback names", () => {
  const f = m.fmt;
  for (const seed of SEEDS.slice(0, 1000)) {
    const r = m.generate(seed), w = m.results(r);
    const format = {limit: x => f.molar(x, 2), step1: x => f.molar(x), volume: f.mL, factor: f.factor, high: x => f.molar(x), trap: x => f.molar(x)};
    for (const id of Object.keys(format)) {
      const all = [w[id].right].concat(Object.values(w[id].mistakes)).map(format[id]);
      assert.equal(new Set(all).size, 4, seed + " " + id + " " + all);
    }
    for (const role of ["high", "trap"]) {
      const x = m.byRole(r, role), d = x.diluted * 1e-7;
      assert.ok(Math.abs(w[role].right - d * 5) < 1e-15);
      assert.ok(Math.abs(w[role].mistakes.forgot - d) < 1e-15);
      assert.ok(Math.abs(w[role].mistakes.divided - d / 5) < 1e-15);
      assert.ok(Math.abs(w[role].mistakes.four - d * 4) < 1e-15);
      assert.equal(f.molar(w[role].right), f.units(x.conc));
    }
    assert.deepEqual(w.verdict, Object.fromEntries(r.taps.map(x => [x.tap, x.role === "safe" ? "safe" : "above"])));
  }
  const w = m.results(m.generate(1));
  assert.deepEqual([w.limit.right, w.limit.mistakes.mg, w.limit.mistakes.times, w.limit.mistakes.grams].map(x => f.molar(x, 2)),
    ["2.0 × 10⁻⁵ M", "2.0 × 10⁻² M", "8.3 × 10⁻² M", "1.3 × 10⁻³ M"]);
  assert.deepEqual([w.step1.right, w.step1.mistakes.flipped, w.step1.mistakes.added, w.step1.mistakes.water].map(x => f.molar(x)),
    ["1.00 × 10⁻³ M", "1.00 × 10⁻¹ M", "9.09 × 10⁻⁴ M", "1.11 × 10⁻³ M"]);
  assert.deepEqual([w.volume.right, w.volume.mistakes.stock, w.volume.mistakes.flipped, w.volume.mistakes.water].map(f.mL), ["2.00", "0.200", "5000", "98.0"]);
  assert.deepEqual([w.factor.right, w.factor.mistakes.water, w.factor.mistakes.added, w.factor.mistakes.flipped].map(f.factor), ["5.00", "4.00", "6.00", "0.200"]);
  assert.equal(f.units(241), "2.41 × 10⁻⁵ M");
  assert.equal(f.units(96), "9.60 × 10⁻⁶ M");
  assert.equal(f.units(1280), "1.28 × 10⁻⁴ M");
});

test("water safe: the worksheet run (seed 1234) matches the answer key", () => {
  const notes = teacherKey("water-safe-lab");
  const r = m.generate(1234), f = m.fmt;
  for (const x of r.taps) {
    const row = [x.tap, x.reading === null ? "Over range" : f.units(x.reading), x.diluted === null ? "" : f.units(x.diluted), f.units(x.conc),
      f.mgL(m.mgPerL(x.conc * m.UNIT)), x.role === "safe" ? "Safe" : "Above the limit"].join(" | ");
    assert.ok(keyHas(notes, "| " + row + " |"), row);
  }
  assert.deepEqual(r.taps.map(x => x.role), ["trap", "over", "high", "safe"]);
});

test("water safe: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("water-safe-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("water safe: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("water-safe-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("water-safe-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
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

test("water safe: Style Kit and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["solución concentrada", "matraz aforado", "línea de aforo", "pipeta volumétrica", "estándar", "colorímetro", "absorbancia",
    "sulfato de cobre(ii)", "agua destilada", "menisco", "vaso de precipitados", "número de ensayo", "nivel de acción", "llave", "factor de dilución",
    "fuera de rango", "reactivo de color", "técnico de calidad del agua", "agua de la llave", "por encima del límite"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /solución madre|grifo|solución patrón/, "glossary terms, not the alternatives");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Is This Water Safe\? Copper Dilution Lab \(water-safe-lab 1\.0\.0\)/);
  for (const term of ["nivel de acción", "llave", "factor de dilución", "fuera de rango", "reactivo de color", "técnico de calidad del agua"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("water safe: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("water-safe-lab/" + f), /[—–]/, f);
  }
  // Every block in lab.css closes, so no rule is caught inside a media query by mistake.
  let depth = 0;
  for (const c of read("water-safe-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  assert.match(read("water-safe-lab/lab.css"), /^\.zsa-ws-meter \{/m, "the reading display style is not inside a media query");
  const html = read("water-safe-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.1"'), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.1"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.1"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.1">/);
  assert.match(read("water-safe-lab/README.md"), /^Version: 1\.0\.1$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-ws-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/water-safe-lab\/\?lang=es"/);
  assert.ok(html.includes("https://zornscience.org/science/chemistry/unit-7-solutions/dilutions/"));
  const lab = read("water-safe-lab/lab.js");
  assert.match(lab, /LESSON = "https:\/\/zornscience\.org\/science\/chemistry\/unit-7-solutions\/dilutions\/"/);
  // No typed answer boxes: the lab has no text inputs or text areas, only buttons and radios.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"/);
  assert.match(read("index.html"), /<a href="water-safe-lab\/">Is This Water Safe\? Copper Dilution Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "water-safe-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("water-safe-lab").prefix, "WSLC");
});
