// Virtual Titration Simulator, Redox mode (titration-lab 1.3.0): the model in chem.js (5 Fe²⁺ : 1 MnO₄⁻, the colors and the
// fade), the redox Lab check (TRLC, registry id 45) with every number worked here, English and Mexican Spanish text, the
// rule that no feedback gives away the answer, the registry entry and the codes of all 32 first-try patterns.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../titration-lab/chem.js");
const data = require("../../titration-lab/data.js");
const lc = require("../../titration-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const R = M.REDOX, ES = data.copy.es;
const near = (a, b, tol, label) => assert.ok(Math.abs(a - b) <= tol, (label || "") + " " + a + " vs " + b);
const T = (ca, va, ct) => ({analyte: "fe2", ca, va, titrant: "mno4", ct});
function all() {
  const out = [];
  R.CONCENTRATIONS.forEach(ca => R.VOLUMES.forEach(va => R.TITRANT_CONCENTRATIONS.forEach(ct => out.push(T(ca, va, ct)))));
  return out;
}

test("the equivalence volume uses the 5 to 1 ratio, worked here from moles", () => {
  assert.equal(R.RATIO, 5);
  // 25.00 mL of 0.100 M Fe²⁺ is 2.50 mmol; that needs 2.50 / 5 = 0.500 mmol of MnO₄⁻; 0.500 mmol / 0.0200 M = 25.0 mL.
  near(M.redoxEquivalence(T(0.1, 25, 0.02)), 25, 1e-9);
  near(M.redoxEquivalence(T(0.05, 20, 0.02)), 10, 1e-9);
  near(M.redoxEquivalence(T(0.072, 25, 0.02)), 18, 1e-9);
  all().forEach(t => near(M.redoxEquivalence(t), (t.ca * t.va / 5) / t.ct, 1e-9));
  const kp = M.redoxKeyPoints(T(0.072, 25, 0.02));
  near(kp.nMn, 0.36, 1e-9); near(kp.nFe, 1.8, 1e-9); near(kp.nFe / kp.nMn, 5, 1e-9);
  assert.equal(M.redoxReaction(), "MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O");
});

test("every redox titration the setup allows fits the burette, and so does every unknown", () => {
  all().forEach(t => assert.ok(M.redoxEquivalence(t) <= M.BURETTE + 1e-9, JSON.stringify(t)));
  R.VOLUMES.forEach(va => R.TITRANT_CONCENTRATIONS.forEach(ct => {
    [R.UNKNOWN.min, R.UNKNOWN.max].forEach(ca => {
      const veq = M.redoxEquivalence(T(ca, va, ct));
      assert.ok(veq <= M.BURETTE + 1e-9 && veq >= 3, "unknown " + ca + " " + va + " " + ct + " takes " + veq);
    });
  }));
});

test("no excess MnO₄⁻ until the Fe²⁺ is gone, then what has gone in since; the endpoint is a fraction of a drop past equivalence", () => {
  all().forEach(t => {
    const veq = M.redoxEquivalence(t);
    assert.equal(M.redoxExcess(t, veq * 0.5), 0);
    assert.equal(M.redoxExcess(t, veq), 0);
    near(M.redoxExcess(t, veq + 1), t.ct * 1 / (t.va + veq + 1), 1e-12);
    const end = M.redoxEndpoint(t);
    assert.ok(end > veq && end - veq < 2 * M.DROP, "endpoint within two drops: " + (end - veq));
    near(M.redoxExcess(t, end), R.PINK_AT, 1e-9, "excess at the endpoint");
  });
  // A 0.0200 M drop of 0.05 mL in about 50 mL: 2 × 10⁻⁵ M, a pale pink.
  const t = T(0.1, 25, 0.02);
  near(M.redoxExcess(t, 25.05), 0.02 * 0.05 / 50.05, 1e-9);
});

test("colors: colorless, pale yellow, then pale pink at the first drop of excess, pink, purple; a drop's purple shows as a flash", () => {
  const t = T(0.1, 25, 0.02);
  assert.equal(M.redoxColor(t, 0, 0).name, "colorless");
  assert.equal(M.redoxColor(t, 1, 0).name, "colorless");
  assert.equal(M.redoxColor(t, 12, 0).name, "pale yellow");
  assert.equal(M.redoxColor(t, 25, 0).name, "pale yellow");
  assert.equal(M.redoxColor(t, 25.05, 0).name, "pale pink");
  assert.equal(M.redoxColor(t, 25.05, 0).pink, true);
  assert.equal(M.redoxColor(t, 25.5, 0).name, "pink");
  assert.equal(M.redoxColor(t, 27, 0).name, "purple");
  // A fresh drop is purple, fading, then the settled color again; the settled name never mentions the flash.
  assert.equal(M.redoxColor(t, 10, 1).name, "purple");
  assert.equal(M.redoxColor(t, 10, 0.3).name, "fading purple");
  assert.equal(M.redoxColor(t, 10, 0.05).name, "pale yellow");
  assert.equal(M.redoxColor(t, 10, 1).baseName, "pale yellow");
  assert.notEqual(M.redoxColor(t, 10, 1).color, M.redoxColor(t, 10, 0).color);
  // Fe²⁺ remaining means no pink: the flask is never pink before equivalence.
  for (let v = 0; v <= 25; v += 0.05) assert.equal(M.redoxColor(t, v, 0).pink, false, "v=" + v);
});

test("the purple fades while Fe²⁺ remains: sooner when swirled, slower near the endpoint, and never to zero too early", () => {
  const t = T(0.1, 25, 0.02);
  assert.ok(M.redoxFadeTime(t, 5, true) < M.redoxFadeTime(t, 5, false));
  assert.ok(M.redoxFadeTime(t, 24.9, true) > 2 * M.redoxFadeTime(t, 2, true), "each drop takes longer near the endpoint");
  near(M.redoxFadeTime(t, 24.9, true) / M.redoxFadeTime(t, 0, true), 5, 0.2, "up to 5 times as long");
  assert.equal(M.redoxFadeTime(t, 26, true), M.redoxFadeTime(t, 0, true), "past equivalence the flash only mixes in");
  // Exponential: one time constant leaves 1/e; it is gone in a few.
  const tau = M.redoxFadeTime(t, 5, true);
  near(M.redoxFade(t, 5, true, 1, tau), Math.exp(-1), 1e-9);
  assert.equal(M.redoxFade(t, 5, true, 1, 10 * tau), 0);
  assert.ok(M.redoxFade(t, 5, true, 1, 0.01) > 0.9);
});

test("the analysis checks: volume within 2% or 0.20 mL, moles within 3%, a hint about the method and not the answer", () => {
  const t = T(0.072, 25, 0.02), kp = M.redoxKeyPoints(t);
  assert.deepEqual(M.redoxQuestions(t, false).map(q => q.id), ["veq", "nmn", "nfe"]);
  assert.deepEqual(M.redoxQuestions(t, true).map(q => q.id), ["veq", "nmn", "nfe", "conc"]);
  const good = M.redoxCheck(t, true, {veq: 18.05, nmn: 0.361, nfe: 1.805, conc: 0.0722});
  assert.ok(good.every(r => r.ok), JSON.stringify(good));
  const bad = M.redoxCheck(t, true, {veq: 21, nmn: 0.36 * 5, nfe: 0.36, conc: 0.0144});
  assert.ok(bad.every(r => !r.ok && !r.blank));
  bad.forEach(r => assert.doesNotMatch(r.text, /18\.00|1\.80|0\.0720|0\.072 /, "no answer in the hint: " + r.text));
  assert.match(bad[2].text, /5 Fe²⁺ for every 1 MnO₄⁻/);
  assert.ok(M.redoxCheck(t, false, {veq: null, nmn: undefined, nfe: NaN})[0].blank);
  near(kp.nFe, 1.8, 1e-9);
  assert.equal(M.redoxCheck(t, false, {veq: 18.2, nmn: 0.36, nfe: 1.8}).length, 3);
});

test("the model says nothing about indicators or pH, and the key point text names the 5 to 1 ratio", () => {
  const text = M.redoxInsight(T(0.1, 25, 0.02));
  assert.match(text, /Permanganate is its own indicator/);
  assert.match(text, /25\.00 mL/);
  assert.match(text, /5 mol of Fe²⁺ for each 1 mol of MnO₄⁻/);
  assert.doesNotMatch(text, /[—–]/);
});

// ---------- The redox Lab check ----------
const rq = data.redoxCheck.questions, byId = id => rq.find(x => x.id === id);
function labIn() { return {model: M, format: {fmt: M.fmt}, indicatorLabel: id => id}; }
const resolved = (id, text) => lc.resolve(byId(id), labIn(), text || (s => s));
const labels = id => Object.fromEntries(resolved(id).choices.map(c => [c[0], c[1]]));

test("TRLC values: every number printed from the model, checked against moles worked here", () => {
  // 1. 20.00 mL of 0.0500 M Fe²⁺ with 0.0200 M KMnO₄: 1.000 mmol Fe²⁺, 0.200 mmol MnO₄⁻, 10.00 mL.
  assert.deepEqual(labels("volume"), {right: "10.00 mL", noratio: "50.00 mL", same: "20.00 mL", times: "250.00 mL"});
  assert.match(resolved("volume").explanation, /^Moles of Fe²⁺ = 0\.050 M × 20\.00 mL = 1\.000 mmol\./);
  assert.match(resolved("volume").explanation, /moles of MnO₄⁻ = 1\.000 mmol ÷ 5 = 0\.200 mmol\. Volume = 0\.200 mmol ÷ 0\.0200 M = 10\.00 mL\./);
  // 2 and 3 have no numbers in their choices.
  assert.equal(Object.keys(labels("fade")).length, 4);
  assert.equal(Object.keys(labels("endpoint")).length, 4);
  assert.match(resolved("endpoint").explanation, /about 18\.\d\d mL|about 25\.0\d mL/);
  assert.match(resolved("endpoint").explanation, /equivalence point is 25\.00 mL/);
  // 4. Unknown 0.0720 M, 25.00 mL, 0.0200 M: 18.00 mL, 0.360 mmol MnO₄⁻, 1.800 mmol Fe²⁺.
  assert.deepEqual(labels("moles"), {right: "1.800 mmol", same: "0.360 mmol", volume: "18.00 mmol", divided: "0.0720 mmol"});
  // 5. 1.800 mmol / 25.00 mL = 0.0720 M.
  assert.deepEqual(labels("unknown"), {right: "0.072 M", noratio: "0.0144 M", flipped: "0.100 M", titrant: "0.0200 M"});
  assert.match(resolved("unknown").explanation, /Moles of Fe²⁺ = 5 × 0\.0200 M × 18\.00 mL = 1\.800 mmol\. Concentration = 1\.800 mmol ÷ 25\.00 mL = 0\.072 M\./);
  const q4 = byId("moles").setup, mn = q4.ct * q4.ca * q4.va / (5 * q4.ct);
  assert.equal(labels("moles").right, (5 * mn).toFixed(3) + " mmol");
});

test("TRLC: no unresolved slots, no em dashes, the right choice is first and has no feedback, the unknown is fixed", () => {
  rq.forEach(q => {
    const r = resolved(q.id), all = JSON.stringify(r);
    assert.doesNotMatch(all, /\{\w+\}/, q.id + " has an unfilled slot");
    assert.doesNotMatch(JSON.stringify(q), /[—–]/, q.id + " has a dash");
    assert.equal(q.choices[0][0], "right"); assert.equal(q.choices[0][2], null);
    assert.equal(q.choices.length, 4);
    assert.deepEqual(Object.keys(q.feedback).sort(), q.choices.slice(1).map(c => c[2]).sort());
    assert.equal(q.setup.mode, "redox"); assert.equal(q.setup.indicator, "none");
    assert.equal(q.setup.analyte, "fe2"); assert.equal(q.setup.titrant, "mno4");
    // The setup is something the lab's menus can show.
    assert.ok(R.VOLUMES.includes(q.setup.va) && R.TITRANT_CONCENTRATIONS.includes(q.setup.ct));
    assert.ok(q.setup.unknown || R.CONCENTRATIONS.includes(q.setup.ca));
  });
  assert.equal(byId("moles").setup.unknown, true); assert.equal(byId("unknown").setup.unknown, true);
  // A wrong choice's feedback never contains the right answer's number.
  ["volume", "moles", "unknown"].forEach(id => {
    const r = resolved(id), right = labels(id).right.split(" ")[0];
    Object.values(r.feedback).forEach(f => assert.ok(!f.includes(right), id + " feedback gives away " + right + ": " + f));
  });
});

test("TRLC in Mexican Spanish: every question, choice, feedback and explanation has a translation and keeps its numbers", () => {
  const es = s => Object.hasOwn(ES, s) ? ES[s] : (() => { throw new Error("no Spanish for: " + s); })();
  rq.forEach(q => {
    const r = lc.resolve(q, labIn(), s => lc.words(s) ? es(s) : s);
    assert.doesNotMatch(JSON.stringify(r), /\{\w+\}/);
    assert.doesNotMatch(JSON.stringify(r), /[—–]/);
    assert.ok(r.title !== q.title);
  });
  assert.equal(es("Volume at the redox endpoint"), "Volumen en el punto final redox");
  assert.match(lc.resolve(byId("endpoint"), labIn(), es).choices[0][1], /primer rosa pálido/);
  assert.match(lc.resolve(byId("volume"), labIn(), es).question, /sulfato de hierro\(II\) 0\.050 M/);
  // Every new string on the page is translated, and no Spanish has a dash or a decimal comma.
  Object.entries(ES).forEach(([k, v]) => { assert.doesNotMatch(v, /[—–]/, k); assert.doesNotMatch(v, /\d,\d/, k); });
});

test("the TRLC entry is id 45 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("TRLC");
  assert.equal(spec.id, 45); assert.equal(spec.slug, "titration-lab"); assert.equal(spec.setting, "Redox Lab check");
  assert.equal(spec.name, "Virtual Titration Simulator"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("titration-lab").prefix, "TLC", "found by slug, the original check stays the default");
  assert.deepEqual(spec.stats, rq.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, rq.map(x => [x.id]));
  assert.equal(codes.payloadLength(spec), 15);
  assert.equal(codes.activity("TLC").id, 38, "the acid-base check is unchanged");
  assert.deepEqual(codes.activity("TLC").stats.map(s => s[0]), ["volume", "weak", "eqph", "indicator", "unknown"]);
  const version = read("titration-lab/index.html").match(/zsa-version" content="([\d.]+)"/)[1];
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    rq.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "TRLC", version, day: 340, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^TRLC-/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "TRLC"); assert.equal(d.activity.id, 45); assert.equal(d.items, 5); assert.equal(d.show, show);
      assert.equal(d.activity.name, "Virtual Titration Simulator"); assert.equal(d.activity.setting, "Redox Lab check");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // An old TLC code still reads as before.
  assert.equal(codes.decode("TLC-0378-SG02-2F0H-060K-B", 8191).status, "valid");
});

test("the page wiring: both mounts, the mode menu, the redox check opens only with ?mode=redox&check=1, acid-base files untouched in behavior", () => {
  const html = read("titration-lab/index.html"), lab = read("titration-lab/lab.js"), adapter = read("titration-lab/labcheck.js");
  assert.equal((html.match(/id="zsa-trlc-check"/g) || []).length, 1);
  assert.match(html, /<meta name="zsa-version" content="1\.3\.12">/);
  assert.match(html, /<select id="zsa-ti-mode"><\/select>/);
  assert.match(adapter, /activity: "TRLC"/);
  assert.match(adapter, /open: wanted && redoxPage/);
  assert.match(adapter, /open: wanted && !redoxPage/);
  assert.match(lab, /params\.get\("mode"\) === "redox"/);
  assert.doesNotMatch(lab + read("titration-lab/chem.js"), /[—–]/);
  assert.doesNotMatch(html, /[—–]/);
  // The acid-base code still draws nothing at random for the Lab check, and the redox hook only sets the lab up.
  const setup = /setup: function \(s\) \{([\s\S]*?)\n      \},/.exec(lab)[1];
  assert.doesNotMatch(setup, /deliver|setFlow|endpoint|shown = true|click|focus|drawUnknown|Math\.random/);
  assert.match(read("titration-lab/README.md"), /Redox mode/);
});
