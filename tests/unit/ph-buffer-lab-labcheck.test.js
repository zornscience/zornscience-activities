// The pH & Buffer Lab check (ph-buffer-lab/labcheck.js): every number, resolved from the lab's model and checked
// against pH worked here; the question data in English and Mexican Spanish; the PBLC registry entry (id 29) and every
// first-try pattern through the teacher checker; and the lab's zsa-pb:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../ph-buffer-lab/chem.js");
const data = require("../../ph-buffer-lab/data.js");
const lc = require("../../ph-buffer-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("ph-buffer-lab/lab.js"), html = read("ph-buffer-lab/index.html"), adapter = read("ph-buffer-lab/labcheck.js");
const css = read("ph-buffer-lab/lab.css");
const check = data.check, ES = data.copy.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own pH format (lab.js f()): every pH readout prints two decimals.
const FORMAT = {ph: v => v.toFixed(2)};
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text) => lc.resolve(q(id), M, FORMAT, text || en);
const labels = (id, text) => Object.fromEntries(resolved(id, text).choices.map(c => [c[0], c[1]]));

test("PBLC values match the brief and the live lab readouts", () => {
  assert.deepEqual(labels("weak"), {right: "2.88", strong: "1.00", poh: "11.12", noRoot: "5.74"});
  assert.deepEqual(labels("base"), {right: "12.30", noFactor: "12.00", poh: "1.70", acid: "2.00"});
  assert.deepEqual(labels("hh"), {right: "8.25", noLog: "9.25", flip: "10.25", addRatio: "9.35"});
  assert.deepEqual(labels("stress"), {right: "4.27", water: "2.32", before: "4.74", base: "5.22"});
  assert.deepEqual(labels("indicator"), {right: "Phenolphthalein", acidic: "Bromocresol green", neutral: "Phenol red", high: "Alizarin yellow R"});
  assert.deepEqual(labels("indicator", es), {right: "Fenolftaleína", acidic: "Verde de bromocresol", neutral: "Rojo de fenol", high: "Amarillo de alizarina R"});
  assert.equal(resolved("weak").question, "In the pH Explorer, what does the pH readout show for 0.10 M acetic acid?");
  assert.equal(resolved("weak").explanation, "Acetic acid is a weak acid with Ka = 1.8 × 10⁻⁵. [H₃O⁺] is about √(Ka × C) = √(1.8 × 10⁻⁵ × 0.10) = 1.3 × 10⁻³ M, and the lab's exact pH is 2.88. Only 1.33% of the molecules ionize, so the pH is much higher than the strong acid value of 1.00.");
  assert.equal(resolved("base").question, "In the pH Explorer, what does the pH readout show for 0.010 M barium hydroxide, Ba(OH)₂?");
  assert.equal(resolved("base").explanation, "Ba(OH)₂ is a strong base with two OH⁻ per formula unit, so [OH⁻] = 2 × 0.010 = 2.0 × 10⁻² M and pOH = 1.70. Then pH = 14.00 - 1.70 = 12.30.");
  assert.equal(resolved("hh").question, "In the Buffer Builder, what does pH from method show for this NH₄⁺ / NH₃ buffer (acid 0.10 M, conjugate base 0.010 M)?");
  assert.equal(resolved("hh").explanation, "The ratio [A⁻]/[HA] = 0.010 / 0.10 = 0.10, and log(0.10) = -1.00. So pH = 9.25 + (-1.00) = 8.25. The buffer has 10 times as much acid as base, so its pH sits 1.00 below the pKa.");
  assert.equal(resolved("hh").feedback.addRatio, "Add the log of the ratio, not the ratio itself. log(0.10) is -1.00, not 0.10.");
  assert.equal(resolved("stress").explanation, "The HCl reacts with the conjugate base: A⁻ + H₃O⁺ → HA + H₂O. The buffer now has 1.5 × 10⁻³ mol HA and 5.1 × 10⁻⁴ mol A⁻, so its pH falls only from 4.74 to 4.27. The same acid drops the pH of pure water to 2.32.");
  assert.equal(resolved("indicator").question, "In Challenges, with Equivalence point pH 9.20, choose each indicator. Which one does the lab call Correct?");
  assert.deepEqual(resolved("indicator").feedback, {
    acidic: "Its pKa is 4.70, far below pH 9.20. Pick the indicator whose pKa is closest to the equivalence point.",
    neutral: "Its pKa is 7.90, still more than one unit below pH 9.20. Compare the distance from each pKa to 9.20.",
    high: "Its pKa is 11.20, 2.00 units above pH 9.20. Compare the distance from each pKa to 9.20."
  });
  assert.equal(resolved("indicator").explanation, "The best indicator has the pKa closest to the equivalence point. Phenolphthalein has pKa 9.40, only 0.20 from pH 9.20. It changes from colorless to pink near that pH.");
  assert.equal(resolved("indicator", es).explanation, "El mejor indicador tiene el pKa más cercano al punto de equivalencia. Fenolftaleína tiene pKa de 9.40, a solo 0.20 del pH 9.20. Cambia de incoloro a rosa cerca de ese pH.");
});

// pH worked here, not with chem.js: a charge balance solved by bisection for each solution, at 25 °C with Kw = 1e-14.
test("the right answers agree with pH worked here", () => {
  const KW = 1e-14;
  const solve = residual => { let lo = -2, hi = 16; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (residual(Math.pow(10, -mid)) > 0) lo = mid; else hi = mid; } return (lo + hi) / 2; };
  // 0.10 M acetic acid, Ka 1.8e-5: [H+] = [OH-] + [A-].
  const ka = 1.8e-5;
  assert.equal(labels("weak").right, solve(h => h - KW / h - 0.1 * ka / (ka + h)).toFixed(2));
  assert.equal(labels("weak").noRoot, (-Math.log10(ka * 0.1)).toFixed(2));
  // 0.010 M Ba(OH)2 gives 0.020 M OH-.
  assert.equal(labels("base").right, (14 + Math.log10(0.02)).toFixed(2));
  assert.equal(labels("base").poh, (-Math.log10(0.02)).toFixed(2));
  // Henderson-Hasselbalch with pKa 9.25 and a 1:10 ratio.
  assert.equal(labels("hh").right, (9.25 + Math.log10(0.01 / 0.1)).toFixed(2));
  // 100.0 mL of 0.010 M acetic acid and 0.010 M sodium acetate (pKa 4.74), then 5.0 mL of 0.10 M HCl: 105.0 mL in all.
  const kb = Math.pow(10, -4.74), v = 0.105, ct = 0.002 / v, na = 0.001 / v, cl = 0.0005 / v;
  assert.equal(labels("stress").right, solve(h => h + na - KW / h - cl - ct * kb / (kb + h)).toFixed(2));
  assert.equal(labels("stress").before, solve(h => h + 0.01 - KW / h - 0.02 * kb / (kb + h)).toFixed(2));
  assert.equal(labels("stress").water, solve(h => h - KW / h - cl).toFixed(2));
  // The indicator with the pKa closest to 9.20, from the list on the page.
  const pka = {"Bromocresol green": 4.7, "Phenol red": 7.9, "Phenolphthalein": 9.4, "Alizarin yellow R": 11.2};
  const closest = Object.keys(pka).sort((a, b) => Math.abs(pka[a] - 9.2) - Math.abs(pka[b] - 9.2))[0];
  assert.equal(labels("indicator").right, closest);
  // The feedback words hold for this setup: the neutral choice is more than one unit below, the high one above.
  assert.ok(9.2 - pka[labels("indicator").neutral] > 1 && pka[labels("indicator").acidic] < pka[labels("indicator").neutral]);
  assert.ok(pka[labels("indicator").high] > 9.2);
  // Every setup is one the lab can show: slider limits (log10 of M, step 0.01), list values and options.
  const limits = {concentration: [-7, 0], ha: [-3, 0], a: [-3, 0], capacity: [-2, 0]};
  for (const [id, [lo, hi]] of Object.entries(limits)) assert.match(html, new RegExp('id="' + id + '" type="range" min="' + lo + '" max="' + hi + '" step="0\\.01"'), id);
  const inRange = (id, m) => { const x = Math.log10(m); assert.ok(x >= limits[id][0] && x <= limits[id][1], id); assert.equal(Number(Math.pow(10, x).toPrecision(2)), m, id + " round trip"); };
  inRange("concentration", q("weak").setup.conc); inRange("concentration", q("base").setup.conc);
  inRange("ha", q("hh").setup.ha); inRange("a", q("hh").setup.a); inRange("capacity", q("stress").setup.capacity);
  assert.ok(Object.hasOwn(M.SOLUTES, q("weak").setup.solute) && Object.hasOwn(M.SOLUTES, q("base").setup.solute));
  assert.ok(Object.hasOwn(M.PAIRS, q("hh").setup.pair) && Object.hasOwn(M.PAIRS, q("stress").setup.pair));
  assert.match(html, new RegExp("<option selected>" + q("indicator").setup.equivalence.replace(".", "\\.") + "</option>"));
  assert.match(html, /id="acid-bulk" type="button">Add 5\.0 mL HCl</);
  assert.match(lab, /\['acid-bulk',true,5\]/);
  assert.equal(q("stress").added, 5);
});

test("PBLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["weak", "base", "hh", "stress", "indicator"]);
  for (const text of [en, es]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text), name = x.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name + " values");
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      assert.equal(new Set(Object.values(r.feedback)).size, 3, name + " feedback differs per wrong choice");
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
    }
  }
  // The four pH values differ too, so no wrong choice is the right answer printed another way.
  for (const id of ["weak", "base", "hh", "stress"]) assert.equal(new Set(resolved(id).choices.map(c => Number(c[1]))).size, 4, id + " numbers");
});

test("Spanish has every Lab check string, with the same {slots}, the lab's own words and no usted", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s], /\d,\d|[–—]/, s);
  }
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The questions use the lab's own Spanish tab, button, readout and heading names.
  const said = check.questions.map(x => es(x.question) + " " + Object.values(x.feedback).map(es).join(" ")).join(" ");
  for (const english of ["pH Explorer", "Buffer Builder", "Stress Test", "Challenges", "pH from method", "Add 5.0 mL HCl", "Equivalence point pH", "Pure water", "Buffer", "Show student method"]) {
    assert.ok(said.includes(ES[english]), english);
  }
  assert.ok(said.includes(ES["Ionized: {percent}%"].replace(": {percent}%", "")));
  assert.ok(es(q("indicator").question).includes(ES["Correct. {name} has pKa {pKa}, closest to pH {target}. Its transition is {acid} to {base}."].split(".")[0]));
  // Two titles are the lab's own card headings.
  assert.equal(es(q("hh").title), ES["Build a buffer"]); assert.equal(es(q("indicator").title), ES["Pick the indicator"]);
  assert.match(html, /<h2 id="builder-title">Build a buffer<\/h2>/); assert.match(html, /<h2 id="indicator-title">Pick the indicator<\/h2>/);
});

test("the PBLC entry is id 29 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("PBLC");
  assert.equal(spec.id, 29); assert.equal(spec.slug, "ph-buffer-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "pH & Buffer Lab"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("ph-buffer-lab").prefix, "PBLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.4");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "PBLC", version, day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^PBLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "PBLC"); assert.equal(d.activity.name, "pH & Buffer Lab");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
});

test("PBLC is a new prefix: not in use by another entry and not the start of another or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "PBLC").map(a => a.prefix);
  assert.ok(others.length > 10);
  for (const p of others) assert.ok(p.indexOf("PBLC") !== 0 && "PBLC".indexOf(p) !== 0, p);
  assert.equal(codes.ACTIVITIES.filter(a => a.id === 29).length, 1);
  // Codes made before PBLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, pH format and a setup that only sets the controls", () => {
  assert.equal((lab.match(/addEventListener\('zsa-pb:request-lab'/g) || []).length, 1);
  assert.match(lab, /root\.addEventListener\('zsa-pb:request-lab',function\(e\)\{e\.detail\.receive\(\{\n    model:M,/);
  assert.match(lab, /format:\{ph:f\}/);
  assert.match(lab, /function f\(n\)\{var s=n\.toFixed\(2\);return s==='-0\.00'\?'0\.00':s;\}/);
  // The readouts the questions name print with f().
  assert.match(lab, /\$\('explore-ph'\)\.textContent=f\(r\.pH\)/);
  assert.match(lab, /\$\('builder-hh'\)\.textContent=f\(pred\)/);
  assert.match(lab, /put\('buffer-ph','pH \{pH\}',\{pH:f\(p\.buffer\.pH\)\}\)/);
  const setup = lab.slice(lab.indexOf("    setup:function(s){"), lab.indexOf("    format:{"));
  assert.match(setup, /\$\('tab-'\+s\.mode\)\.click\(\)/);
  assert.doesNotMatch(setup, /acid-|base-|add\(|focus|check-|indicator\(\)|design\(\)/, "setup does not add titrant, check or move focus");
  assert.match(setup, /\$\('indicator'\)\.selectedIndex=0;\$\('indicator-feedback'\)\.textContent='';/);
  // The hook comes after the lab's first render, and the adapter asks for nothing else from the lab.
  assert.ok(lab.indexOf("reset();showMode(mode,false);blood();") < lab.indexOf("zsa-pb:request-lab"));
  assert.match(adapter, /activity: "PBLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /2\.88|12\.30|8\.25|4\.27|9\.40|Phenolphthalein|1\.8e-5|innerHTML|Math\.random|window\./, "no answer or setup written in the adapter");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.4" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "chem.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("chem.js") && at("chem.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") && at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="lab\.css\?v=1\.2\.4"><link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.4">/);
  assert.equal((html.match(/id="zsa-pb-check"/g) || []).length, 1);
  // After the four tab panels, before the live region and About this activity; the mount does not take the checkbox class.
  assert.match(html, /<\/div><\/section>\n<div class="labcheck-mount" id="zsa-pb-check"><\/div>\n<p class="zsa-sr-only" id="zsa-pb-live"/);
  assert.ok(html.indexOf('id="panel-challenge"') < html.indexOf('id="zsa-pb-check"') && html.indexOf('id="zsa-pb-check"') < html.indexOf("<!-- zsa-about -->"));
  assert.doesNotMatch(html, /class="[^"]*\bzsa-pb-check\b[^"]*"[^>]*id="zsa-pb-check"/);
  for (const id of ["check-design", "check-indicator", "zsa-pb-live", "zsa-pb-back"]) assert.equal((html.match(new RegExp('id="' + id + '"', "g")) || []).length, 1, id);
  assert.match(lab, /\$\('check-design'\)\.addEventListener\('click',design\)/);
  assert.match(lab, /\$\('check-indicator'\)\.addEventListener\('click',indicator\)/);
  // The lab's label rule is for its own controls: the check's choices get their flex row back.
  assert.match(css, /\.zsa-pb label\.zsa-labcheck-choice \{display:flex;/);
  assert.doesNotMatch(read("shared/zsa-labcheck.css") + read("shared/zsa-labcheck.js"), /zsa-pb-check/);
  const readme = read("ph-buffer-lab/README.md");
  assert.match(readme, /Only the Lab check issues a completion code/);
  assert.doesNotMatch(readme, /tracking, completion code, or external request/);
  assert.match(readme, /^Version 1\.2\.0 adds a Lab check/m);
});
