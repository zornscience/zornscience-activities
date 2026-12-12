"use strict";
// Osmosis at Equilibrium Lab: the window generator, the checks and the strings. The expected numbers for seed 2222 are
// added up by hand here (see TEACHER_NOTES.md), not with the model's own helpers.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../osmosis-equilibrium-lab/model.js");
const data = require("../../osmosis-equilibrium-lab/data.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

const SEEDS = Array.from({length: 5000}, (_, i) => i * 7919 + 13);
const runs = SEEDS.map(seed => m.generate(seed));
const sum = list => list.reduce((a, b) => a + b, 0);

test("osmosis equilibrium: every run follows the rules over 5,000 seeds", () => {
  for (const run of runs) {
    const tag = "seed " + run.seed;
    assert.deepEqual(Object.keys(run.runs), ["lower", "equal", "higher"], tag);
    for (const id of m.IDS) {
      const rows = run.runs[id];
      assert.equal(rows.length, 6, tag);
      let volume = 100;
      rows.forEach((r, k) => {
        assert.equal(r.window, k + 1, tag);
        // Water always crosses both ways: at least 17 each way, at most 23 + 4.
        assert.ok(r.in >= 17 && r.in <= 27 && r.out >= 17 && r.out <= 27, tag);
        assert.equal(r.net, r.in - r.out, tag);
        volume += r.net;
        assert.equal(r.volume, volume, tag);
        // The smaller of the two counts is the random base, 17 to 23.
        assert.ok(Math.min(r.in, r.out) >= 17 && Math.min(r.in, r.out) <= 23, tag);
        if (id === "lower") assert.ok([2, 3, 4].includes(r.net), tag);
        if (id === "higher") assert.ok([-2, -3, -4].includes(r.net), tag);
        if (id === "equal") assert.ok(Math.abs(r.net) <= 2, tag);
      });
      const total = m.totals(rows);
      assert.equal(total.in, sum(rows.map(r => r.in)), tag);
      assert.equal(total.out, sum(rows.map(r => r.out)), tag);
      assert.equal(total.volume, 100 + total.in - total.out, tag);
    }
    const low = m.totals(run.runs.lower), eq = m.totals(run.runs.equal), high = m.totals(run.runs.higher);
    assert.ok(low.net >= 12 && low.net <= 24 && low.volume > 100, tag);
    assert.ok(high.net <= -12 && high.net >= -24 && high.volume < 100, tag);
    // Equal concentrations: the total net is exactly 0 and the cell ends at its starting size.
    assert.equal(eq.net, 0, tag);
    assert.equal(eq.volume, 100, tag);
    assert.equal(m.outcome(low.volume), "swell", tag);
    assert.equal(m.outcome(eq.volume), "same", tag);
    assert.equal(m.outcome(high.volume), "shrink", tag);
    // The compared pair: two windows, in time order, both net 0, with more crossings in the earlier one.
    assert.equal(run.pair.length, 2, tag);
    const [a, b] = run.pair.map(n => run.runs.equal[n - 1]);
    assert.ok(a.window < b.window, tag);
    assert.equal(a.net, 0, tag); assert.equal(b.net, 0, tag);
    assert.ok(a.in > b.in, tag);
    // The three totals students could pick as evidence never collide (the right one is always 0 net).
    assert.notEqual(low.in + "/" + low.out, eq.in + "/" + eq.out, tag);
  }
});

test("osmosis equilibrium: every net step and wobble turns up", () => {
  const seen = {lower: new Set(), equal: new Set(), higher: new Set()};
  for (const run of runs) for (const id of m.IDS) run.runs[id].forEach(r => seen[id].add(r.net));
  assert.deepEqual([...seen.lower].sort(), [2, 3, 4]);
  assert.deepEqual([...seen.higher].sort(), [-2, -3, -4]);
  assert.deepEqual([...seen.equal].sort((x, y) => x - y), [-2, -1, 0, 1, 2]);
});

test("osmosis equilibrium: seed 2222 matches the teacher notes (added by hand)", () => {
  const run = m.generate(2222);
  const rows = id => run.runs[id].map(r => [r.in, r.out, r.net, r.volume]);
  assert.deepEqual(rows("lower"), [[24, 21, 3, 103], [25, 23, 2, 105], [25, 21, 4, 109], [25, 22, 3, 112], [25, 21, 4, 116], [21, 17, 4, 120]]);
  assert.deepEqual(rows("equal"), [[20, 19, 1, 101], [23, 23, 0, 101], [23, 24, -1, 100], [18, 17, 1, 101], [19, 19, 0, 101], [19, 20, -1, 100]]);
  assert.deepEqual(rows("higher"), [[23, 26, -3, 97], [20, 22, -2, 95], [19, 22, -3, 92], [18, 22, -4, 88], [17, 20, -3, 85], [21, 25, -4, 81]]);
  // 24 + 25 + 25 + 25 + 25 + 21 = 145 in; 21 + 23 + 21 + 22 + 21 + 17 = 125 out; 100 + 20 = 120 units.
  assert.deepEqual(m.totals(run.runs.lower), {in: 145, out: 125, net: 20, volume: 120});
  // 20 + 23 + 23 + 18 + 19 + 19 = 122 in; 19 + 23 + 24 + 17 + 19 + 20 = 122 out.
  assert.deepEqual(m.totals(run.runs.equal), {in: 122, out: 122, net: 0, volume: 100});
  // 23 + 20 + 19 + 18 + 17 + 21 = 118 in; 26 + 22 + 22 + 22 + 20 + 25 = 137 out; 100 − 19 = 81 units.
  assert.deepEqual(m.totals(run.runs.higher), {in: 118, out: 137, net: -19, volume: 81});
  assert.deepEqual([...run.pair], [2, 5]);
  // The other runs in the teacher notes.
  const short = seed => { const r = m.generate(seed); return [m.totals(r.runs.lower), m.totals(r.runs.equal), m.totals(r.runs.higher), [...r.pair]]; };
  assert.deepEqual(short(1234), [{in: 131, out: 119, net: 12, volume: 112}, {in: 122, out: 122, net: 0, volume: 100}, {in: 118, out: 139, net: -21, volume: 79}, [3, 6]]);
  assert.deepEqual(short(4321), [{in: 141, out: 121, net: 20, volume: 120}, {in: 116, out: 116, net: 0, volume: 100}, {in: 117, out: 133, net: -16, volume: 84}, [2, 3]]);
  assert.deepEqual(short(5000), [{in: 141, out: 123, net: 18, volume: 118}, {in: 120, out: 120, net: 0, volume: 100}, {in: 119, out: 135, net: -16, volume: 84}, [1, 3]]);
});

test("osmosis equilibrium: the same seed gives the same run, and seeds normalize", () => {
  assert.deepEqual(m.generate(1234), m.generate(1234));
  assert.notDeepEqual(m.generate(1234).runs, m.generate(1235).runs);
  assert.equal(m.normalizeSeed("-1"), 4294967295);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed(null), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.equal(m.normalizeSeed(4294967296 + 5), 5);
  assert.throws(() => m.generate("x"));
  assert.equal(m.signed(3), "+3");
  assert.equal(m.signed(-3), "−3");
  assert.equal(m.signed(0), "0");
  assert.equal(m.INSIDE, 0.3);
  assert.deepEqual(m.SOLUTIONS.map(s => [s.id, s.outside, s.tonicity, s.expected]),
    [["lower", 0.1, "hypotonic", "swell"], ["equal", 0.3, "isotonic", "same"], ["higher", 0.5, "hypertonic", "shrink"]]);
});

test("osmosis equilibrium: prediction, explanation and CER checks", () => {
  const run = m.generate(2222);
  assert.deepEqual(m.judgePrediction(run, "lower", "swell"), {ok: true, key: "match-lower"});
  assert.deepEqual(m.judgePrediction(run, "equal", "same"), {ok: true, key: "match-equal"});
  assert.deepEqual(m.judgePrediction(run, "higher", "shrink"), {ok: true, key: "match-higher"});
  assert.deepEqual(m.judgePrediction(run, "equal", "swell"), {ok: false, key: "miss-equal"});
  assert.deepEqual(m.judgePrediction(run, "lower", "same"), {ok: false, key: "miss-lower"});
  assert.deepEqual(m.judgePrediction(run, "lower", null), {ok: false, key: "predict-pick"});
  assert.deepEqual(m.judgeExplanation("both"), {ok: true, key: "explain-both"});
  for (const x of ["stopped", "sugar", "slowing"]) assert.deepEqual(m.judgeExplanation(x), {ok: false, key: "explain-" + x});
  assert.deepEqual(m.judgeExplanation(null), {ok: false, key: "explain-pick"});
  const right = {crossing: "both", net: "none", totals: "equal", volume: "start", rate: "same", cancel: "cancel"};
  assert.equal(m.judgeCer(right).all, true);
  assert.equal(m.judgeCer({}).claim.key, "cer-blank-claim");
  assert.equal(m.judgeCer(Object.assign({}, right, {crossing: "stops"})).claim.key, "cer-crossing-stops");
  assert.equal(m.judgeCer(Object.assign({}, right, {totals: "lower"})).evidence.key, "cer-totals-lower");
  assert.equal(m.judgeCer(Object.assign({}, right, {cancel: "stop"})).reasoning.key, "cer-cancel-stop");
  assert.equal(m.judgeCer(Object.assign({}, right, {cancel: "stop"})).claim.ok, true);
  assert.equal(m.judgeCer(Object.assign({}, right, {volume: undefined})).evidence.key, "cer-blank-evidence");
});

test("osmosis equilibrium: every feedback key the model can return has a message", () => {
  const keys = ["predict-pick", "explain-pick", "cer-blank-claim", "cer-blank-evidence", "cer-blank-reasoning"];
  m.IDS.forEach(id => keys.push("match-" + id, "miss-" + id));
  m.EXPLANATIONS.forEach(x => keys.push("explain-" + x));
  for (const section of Object.keys(m.CER)) for (const [name, options] of Object.entries(m.CER[section])) {
    assert.equal(options[0], m.RIGHT[name], name);
    options.slice(1).forEach(o => keys.push("cer-" + name + "-" + o));
  }
  for (const k of keys) assert.ok(Object.hasOwn(data.messages, k), k);
  assert.deepEqual(Object.keys(data.messages).filter(k => !keys.includes(k)), []);
});

test("osmosis equilibrium: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("osmosis-equilibrium-lab/lab.js");
  const used = new Set();
  // lab.js passes every string to t() directly or marks it with w() where it is kept for later.
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  Object.values(data.messages).forEach(x => used.add(x));
  for (const s of [...used]) if (!/[A-Za-z]{2}/.test(s)) used.delete(s);
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  // No t() call with a bare string variable that the scan above would miss, apart from the known lookups.
  for (const match of lab.matchAll(/\bt\(([a-z]\w*)[,)]/g)) assert.ok(["label", "text", "h", "x"].includes(match[1]), match[0]);
  // Static text in the page.
  const page = read("osmosis-equilibrium-lab/index.html");
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and lab kit strings.
  const kit = require("../../shared/zsa-labkit.js").STRINGS;
  const unused = Object.keys(es).filter(k => !used.has(k) && !texts.includes(k) && !labels.includes(k) && !kit.includes(k));
  assert.deepEqual(unused.filter(k => !["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."].includes(k)), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[\u2013\u2014]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
});

test("osmosis equilibrium: Style Kit glossary terms are used in the Spanish", () => {
  const all = Object.values(data.copy.es).join(" ").toLowerCase();
  for (const term of ["ósmosis", "movimiento neto de agua", "equilibrio dinámico", "membrana celular", "hipotónica", "isotónica", "hipertónica",
    "intervalo de tiempo", "volumen de la célula", "afirmación", "evidencia", "razonamiento", "banco de palabras", "cilindros de papa", "sacarosa", "ensayo"]) {
    assert.ok(all.includes(term), term);
  }
  // Style Kit: a solution is solución (not disolución).
  assert.doesNotMatch(all, /\bdisolución\b/);
});

test("osmosis equilibrium: water is never said to stop, except in the answers marked wrong", () => {
  // The misconception may appear only as a wrong choice or word bank option, or in feedback that says it did not stop.
  const lab = read("osmosis-equilibrium-lab/lab.js");
  const allowed = ["Water stopped crossing the membrane, so the cell stayed the same size.", "stops crossing the membrane", "stop",
    "Fewer molecules crossed in window {b} than in window {a}, so osmosis was slowing down and about to stop."];
  const english = new Set([...lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)].map(x => x[1]).concat(Object.values(data.messages)));
  for (const s of english) if (/\bstop/i.test(s) && !allowed.includes(s)) assert.match(s, /never stop|not stop|did not slow down or stop|do not stop/i, s);
});

test("osmosis equilibrium: house rules", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    const text = read("osmosis-equilibrium-lab/" + f);
    assert.doesNotMatch(text, /[\u2013\u2014]/, f + " has an en or em dash");
    assert.doesNotMatch(text, /Zorn\sScience/, f);
    if (/\.js$/.test(f)) {
      assert.doesNotMatch(text, /innerHTML|outerHTML|insertAdjacentHTML|Math\.random|localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|eval\(/, f);
      assert.match(text, /^\(function \(\) \{\n  "use strict";/, f);
    }
  }
  const html = read("osmosis-equilibrium-lab/index.html");
  assert.doesNotMatch(html, /\sstyle="|<script>|\son[a-z]+="/);
  const version = html.match(/name="zsa-version" content="([\d.]+)"/)[1];
  assert.equal(version, "1.0.0");
  for (const v of html.matchAll(/\?v=([\d.]+)/g)) assert.equal(v[1], version);
  assert.match(read("osmosis-equilibrium-lab/README.md"), new RegExp("Version: " + version.replace(/\./g, "\\.")));
  assert.match(read("index.html"), /<a href="osmosis-equilibrium-lab\/">Osmosis at Equilibrium Lab<\/a>/);
});
