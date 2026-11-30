"use strict";
// Isotope Sorting Lab: the sample generator, the math and the checks. Expected values are computed here from the atoms
// themselves (adding each atom's mass), not with the model's own averaging functions.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../isotope-lab/model.js");
const data = require("../../isotope-lab/data.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 3000}, (_, i) => i * 7919 + 13);
const samples = SEEDS.map(seed => m.generate(seed));
// Independent reference: the true average is the total mass of the atoms ÷ the number of atoms.
const truthOf = s => s.atoms.reduce((sum, iso) => sum + s.isotopes[iso].mass, 0) / s.atoms.length;
const round = (v, p) => Number(v.toFixed(p));
// What a careful student types: percents to 2 decimal places, decimals, products to 4 decimal places, sum to 2.
function studentPath(s) {
  const counts = [0, 0, 0];
  s.atoms.forEach(i => { counts[i] += 1; });
  const percents = counts.map(c => round(c / s.atoms.length * 100, 2));
  const decimals = percents.map(p => round(p / 100, 4));
  const products = s.isotopes.map((iso, i) => round(iso.mass * decimals[i], 4));
  return {counts, percents, decimals, products, answer: round(products.reduce((a, b) => a + b, 0), 2)};
}

test("isotope: every sample is valid over 3,000 seeds", () => {
  for (const s of samples) {
    const tag = "seed " + s.seed;
    assert.equal(s.isotopes.length, 3, tag);
    assert.ok(s.size >= m.MIN_ATOMS && s.size <= m.MAX_ATOMS && s.size !== 100, tag);
    assert.equal(s.atoms.length, s.size, tag);
    // Three distinct isotopes: mass numbers rise by 1 or 2, exact masses have 3 decimals and sit just below the mass number.
    for (let i = 0; i < 3; i++) {
      const iso = s.isotopes[i];
      assert.equal(Number(iso.mass.toFixed(3)), iso.mass, tag);
      assert.ok(iso.mass < iso.massNumber && iso.mass > iso.massNumber - 0.2, tag);
      if (i) assert.ok([1, 2].includes(iso.massNumber - s.isotopes[i - 1].massNumber) && iso.mass > s.isotopes[i - 1].mass, tag);
    }
    // Natural abundances in hundredths of a percent add up to exactly 100.00%, each at least 7%.
    assert.equal(s.isotopes.reduce((a, iso) => a + iso.natural, 0), 10000, tag);
    s.isotopes.forEach(iso => assert.ok(Number.isInteger(iso.natural) && iso.natural >= 700, tag));
    // Counts add up to the sample size and every isotope shows up at least MIN_COUNT times.
    const counts = [0, 0, 0];
    s.atoms.forEach(i => { counts[i] += 1; });
    assert.deepEqual([...s.counts], counts, tag);
    assert.equal(counts.reduce((a, b) => a + b, 0), s.size, tag);
    counts.forEach(c => assert.ok(c >= m.MIN_COUNT, tag));
    // Percent abundances add up to 100%.
    assert.ok(Math.abs(s.percents.reduce((a, b) => a + b, 0) - 100) < 1e-9, tag);
    // The model's sample average equals the independent total-mass average.
    assert.ok(Math.abs(s.sampleAverage - truthOf(s)) < 1e-9, tag);
    // The periodic table value is the natural weighted average, rounded to 2 decimal places.
    const natural = s.isotopes.reduce((a, iso) => a + iso.mass * iso.natural / 10000, 0);
    assert.equal(s.periodicValue, round(natural, 2), tag);
    // Averages sit between the lightest and heaviest isotope, closest to the most abundant one (as the lesson teaches).
    const masses = s.isotopes.map(iso => iso.mass);
    for (const avg of [s.sampleAverage, natural]) {
      assert.ok(avg > Math.min(...masses) && avg < Math.max(...masses), tag);
      const near = masses.map(x => Math.abs(x - avg));
      assert.equal(near.indexOf(Math.min(...near)), s.major, tag);
    }
    assert.equal(counts.indexOf(Math.max(...counts)), s.major, tag);
    const naturals = s.isotopes.map(iso => iso.natural);
    assert.equal(naturals.indexOf(Math.max(...naturals)), s.major, tag);
  }
});

test("isotope: a careful student's rounded work matches the true value within the 0.03 amu tolerance", () => {
  let worst = 0;
  for (const s of samples) {
    const w = studentPath(s);
    // Rounded percents add up to 100% give or take rounding.
    assert.ok(Math.abs(w.percents.reduce((a, b) => a + b, 0) - 100) <= 0.015 + 1e-9, "seed " + s.seed);
    const diff = Math.abs(w.answer - truthOf(s));
    worst = Math.max(worst, diff);
    assert.ok(m.judgeFinal(s, w.answer).ok, "seed " + s.seed + " diff " + diff);
    // Every step of that path is accepted by the checks.
    w.percents.forEach((p, i) => assert.ok(m.judgePercent(s, i, p.toFixed(2)).ok, "percent seed " + s.seed));
    w.decimals.forEach((d, i) => assert.ok(m.judgeDecimal(w.percents[i], String(d)).ok, "decimal seed " + s.seed));
    w.products.forEach((p, i) => assert.ok(m.judgeProduct(s.isotopes[i], w.decimals[i], w.percents[i], w.counts[i], p.toFixed(4)).ok, "product seed " + s.seed));
    const sum = m.judgeSum(s.isotopes, w.products, w.answer.toFixed(2));
    assert.ok(sum.ok && sum.key === "sum-ok", "sum seed " + s.seed);
    // The largest product is at least 10, so the answer keeps 2 decimal places.
    assert.ok(Math.max(...w.products) >= 10, "seed " + s.seed);
  }
  assert.ok(worst < 0.02, "worst rounding difference " + worst);
});

test("isotope: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  const source = read("isotope-lab/model.js");
  assert.doesNotMatch(source, /Math\.random|Date\.|new Date|crypto|localStorage|fetch\(/);
  const elements = new Set(samples.map(s => s.element.key));
  assert.equal(elements.size, m.ELEMENTS.length);
  const sizes = new Set(samples.map(s => s.size));
  assert.ok(sizes.size > 20);
});

test("isotope: the made-up elements do not use a real element symbol", () => {
  const REAL = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
  assert.equal(REAL.length, 118);
  for (const e of m.ELEMENTS) {
    assert.ok(!REAL.includes(e.symbol), e.symbol);
    assert.ok(Object.hasOwn(data.copy.es, e.key), e.key);
  }
});

test("isotope: bigger samples come out closer to the periodic table value", () => {
  let small = 0, big = 0;
  const some = samples.slice(0, 300);
  for (const s of some) {
    const b = m.bigSample(s, 10000);
    assert.equal(b.counts.reduce((a, c) => a + c, 0), 10000);
    assert.deepEqual(m.bigSample(s, 10000), b, "repeatable");
    small += Math.abs(s.sampleAverage - s.periodicValue);
    big += Math.abs(b.average - s.periodicValue);
  }
  assert.ok(big / some.length < small / some.length / 4, "10,000 atoms " + big / some.length + " vs sample " + small / some.length);
});

test("isotope: reading typed numbers", () => {
  assert.deepEqual(m.parse("35.58"), {value: 35.58, decimals: 2});
  assert.deepEqual(m.parse(" 35.58 % "), {value: 35.58, decimals: 2});
  assert.deepEqual(m.parse("35,58"), {value: 35.58, decimals: 2});
  assert.deepEqual(m.parse("41.83 amu"), {value: 41.83, decimals: 2});
  assert.deepEqual(m.parse(".5"), {value: 0.5, decimals: 1});
  assert.deepEqual(m.parse("12"), {value: 12, decimals: 0});
  for (const bad of ["", "abc", "1.2.3", "-4", "1e3", null]) assert.equal(m.parse(bad), null, String(bad));
});

test("isotope: each mistake gets its own hint", () => {
  const s = samples.find(x => x.size !== 100 && x.counts.every(c => c !== x.counts[0] || c === x.counts[0]));
  const i = 0, c = s.counts[i], n = s.size, exact = c / n * 100;
  const key = text => m.judgePercent(s, i, text).key;
  assert.equal(key(exact.toFixed(2)), "percent-ok");
  assert.equal(key(""), "percent-empty");
  assert.equal(key((c / n).toFixed(4)), "percent-decimal");
  assert.equal(key(String(c)), "percent-count");
  assert.equal(key((n / c * 100).toFixed(2)), "percent-flipped");
  assert.equal(key((s.counts[1] / n * 100).toFixed(2)), s.counts[1] === c ? "percent-ok" : "percent-row");
  assert.equal(key(exact.toFixed(1)) === "percent-ok" || key(exact.toFixed(1)) === "percent-round", true);
  assert.equal(key((exact + 0.3).toFixed(2)), "percent-close");
  assert.equal(key("99.99"), "percent-wrong");
  // Truncating instead of rounding: find a percent whose third decimal rounds up.
  const t = samples.find(x => { const e = x.counts[0] / x.size * 100; return Math.round(e * 100) !== Math.floor(e * 100); });
  const te = t.counts[0] / t.size * 100;
  assert.equal(m.judgePercent(t, 0, (Math.floor(te * 100) / 100).toFixed(2)).key, "percent-truncated");

  const dk = text => m.judgeDecimal(35.58, text).key;
  assert.equal(dk("0.3558"), "decimal-ok");
  assert.equal(dk("35.58"), "decimal-percent");
  assert.equal(dk("0.03558"), "decimal-places");
  assert.equal(dk("3.558"), "decimal-places");
  assert.equal(dk("0.356"), "decimal-round");
  assert.equal(dk("0.5"), "decimal-wrong");
  assert.equal(dk(""), "decimal-empty");

  const iso = {massNumber: 41, mass: 40.962};
  const pk = text => m.judgeProduct(iso, 0.3558, 35.58, 37, text).key;
  assert.equal(pk("14.5743"), "product-ok");
  assert.equal(pk("14.57"), "product-ok");
  assert.equal(pk("1457.43"), "product-percent");
  assert.equal(pk("14.5878"), "product-mass-number");
  assert.equal(pk("1515.594"), "product-count");
  assert.equal(pk("14.6"), "product-round");
  assert.equal(pk("20"), "product-wrong");

  const isos = [{massNumber: 41, mass: 40.962}, {massNumber: 42, mass: 41.958}, {massNumber: 44, mass: 43.959}];
  const products = [14.5743, 22.1874, 5.0729];
  const total = products.reduce((a, b) => a + b, 0);
  const sk = text => m.judgeSum(isos, products, text);
  assert.equal(sk(total.toFixed(2)).key, "sum-ok");
  assert.equal(sk(total.toFixed(4)).key, "sum-many-places");
  assert.ok(sk(total.toFixed(4)).ok);
  assert.equal(sk(total.toFixed(1)).key, "sum-few-places");
  assert.equal(sk(total.toFixed(1)).ok, false);
  assert.equal(sk("41.79").key, "sum-round");
  assert.equal(sk(((40.962 + 41.958 + 43.959) / 3).toFixed(2)).key, "sum-simple");
  assert.equal(sk((total * 100).toFixed(1)).key, "sum-percent");
  assert.equal(sk("45.10").key, "sum-range");
  assert.equal(sk("42.50").key, "sum-add");

  const counts = s.counts.slice(), bins = counts.slice();
  const ck = (typed, wrong) => m.judgeCounts(s, typed, bins, wrong);
  assert.ok(ck({counts, total: n}, 0).ok);
  assert.equal(ck({counts: [counts[0] + 1, counts[1], counts[2]], total: n}, 0).rows[0].key, "count-recount-close");
  assert.equal(ck({counts: [counts[0] + 9, counts[1], counts[2]], total: n}, 0).rows[0].key, "count-recount");
  assert.equal(ck({counts: [null, counts[1], counts[2]], total: n}, 0).rows[0].key, "count-empty");
  const binsWrong = [counts[0] + 1, counts[1] - 1, counts[2]];
  assert.equal(m.judgeCounts(s, {counts: binsWrong, total: n}, binsWrong, 1).rows[0].key, "count-bins-wrong");
  assert.equal(ck({counts, total: n + 1}, 0).total.key, "total-add");
  assert.equal(ck({counts: [counts[0] + 1, counts[1], counts[2]], total: n + 1}, 0).total.key, "total-wrong");
  assert.equal(ck({counts, total: null}, 0).total.key, "total-empty");
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("isotope: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("isotope-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  for (const match of lab.matchAll(/rich\([^,]+,\s*"((?:[^"\\]|\\.)*)"/g)) used.add(match[1]);
  // Strings that reach t() through a variable: the steps, step titles, questions and the Next buttons.
  for (const [name, end] of [["STEPS", "];"], ["QUESTIONS", "];"]]) {
    const start = lab.indexOf("const " + name + " =");
    const block = lab.slice(start, lab.indexOf(end, start) + 2);
    for (const match of block.matchAll(/"((?:[^"\\]|\\.){2,})"/g)) used.add(match[1]);
  }
  for (const match of lab.matchAll(/nextButton\([^,]+,\s*\d,\s*"([^"]+)"\)/g)) used.add(match[1]);
  for (const match of lab.matchAll(/t\(\["([^\]]+)"\]\[/g)) match[1].split('", "').forEach(x => used.add(x));
  // The Lab check (labcheck.js) looks up its labels and every question string with words in it.
  const lc = require("../../isotope-lab/labcheck.js");
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  const missing = [...used].filter(s => !Object.hasOwn(es, s));
  assert.deepEqual(missing, []);
  // Every Spanish entry is used (no leftovers), except the shared header strings the header script asks for.
  const page = read("isotope-lab/index.html");
  const unused = Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/"/g, "&quot;")) && !m.ELEMENTS.some(e => e.key === k));
  assert.deepEqual(unused.filter(k => !["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C.", "Copied. Paste it into your worksheet or document.", "The data is selected. Press Ctrl+C, or Command+C on a Mac, to copy it.", "Copy this summary and paste it into your worksheet or document.", "Copy my data"].includes(k)), []);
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
test("isotope: Style Kit glossary terms are used in the Spanish", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["isótopo", "masa atómica promedio", "abundancia porcentual", "promedio ponderado", "promedio simple", "número de masa", "muestra", "balanza", "tabla periódica", "cifras significativas", "espectrómetro de masas", "elemento ficticio", "clasifica", "recipiente", "abundancia en forma decimal"]) {
    assert.ok(all.includes(term), term);
  }
  // The unit stays amu, as on the live Spanish lesson; never uma.
  assert.doesNotMatch(all, /\buma\b/);
});
test("isotope: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("isotope-lab/" + f), /[—–]/, f);
  }
  const html = read("isotope-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + "?v=1.1.0\""), asset);
  }
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.1.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.1.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.1\.0">/);
  // The Lab check loads after the lab, which answers its zsa-iso:request-lab event.
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-iso-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/isotope-lab\/\?lang=es"/);
  assert.match(html, /unit-1-atomic-structure\/average-atomic-mass\//);
  assert.match(read("index.html"), /<a href="isotope-lab\/">Isotope Sorting Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "isotope-lab"));
  // The completion code is the Lab check's (ISLC), not the lab's own steps.
  assert.equal(require("../../shared/zsa-codes.js").activity("isotope-lab").prefix, "ISLC");
});
