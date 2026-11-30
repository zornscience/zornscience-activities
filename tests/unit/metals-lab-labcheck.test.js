// The Metals, Nonmetals & Metalloids Lab check (metals-lab/labcheck.js): every word and number resolved from the lab's
// model (model.js) and checked against the brief's verified readouts; the question data; the MLC registry entry (id 22)
// and every first-try pattern; the lab's wiring (one model, one zsa-mt:request-lab event, one mount); and Spanish.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const m = require("../../metals-lab/model.js");
const data = require("../../metals-lab/data.js");
const lc = require("../../metals-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("metals-lab/lab.js"), html = read("metals-lab/index.html"), adapter = read("metals-lab/labcheck.js");
const check = data.check, es = data.copy.es;
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (x, k) => v[k] === undefined ? x : v[k]);
const TEXT = {en: (s, v) => fill(s, v || {}), es: (s, v) => fill(Object.hasOwn(es, s) ? es[s] : s, v || {})};
const format = {temperature: m.formatTemperature};
const slots = lang => lc.values(m, check, TEXT[lang], format);
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, lang) => lc.resolve(q(id), slots(lang || "en"), TEXT[lang || "en"]);
const labels = (id, lang) => Object.fromEntries(resolved(id, lang).choices.map(c => [c[0], c[1]]));
const placeholders = s => (s.match(/\{\w+\}/g) || []).sort().join(" ");

test("the model holds the readouts the brief verified on the live lab", () => {
  assert.deepEqual(m.SAMPLES, {
    A: {color: "Silvery gray", luster: "shiny", press: "SOLID FLATTENS", current: "STRONG"},
    B: {color: "Yellow", luster: "dull", press: "SOLID FRACTURES", current: "NONE"},
    C: {color: "Dark gray", luster: "shiny", press: "SOLID FRACTURES", current: "WEAK"}
  });
  assert.deepEqual(m.STATES, {pressing: "TESTING MALLEABILITY", fresh: "FRESH SOLID IN MORTAR"});
  assert.equal(m.OPEN, "OPEN"); assert.equal(m.END, 300); assert.equal(m.SPEED, 20);
  // The old formula in lab.js, written out: 22 °C, plus 2.6 °C for Unknown A, ramped from 35 s to 255 s.
  for (const sample of ["A", "B", "C"]) {
    for (let t = 0; t <= 300; t += 0.5) {
      const warming = sample === "A" ? Math.max(0, Math.min(1, (t - 35) / 220)) * 2.6 : 0;
      assert.equal(m.formatTemperature(m.acidTemperature(sample, t)), (22 + warming).toFixed(1) + " °C", sample + " " + t);
    }
  }
  assert.equal(m.formatTemperature(m.acidTemperature("A", m.END)), "24.6 °C");
  assert.equal(m.formatTemperature(m.acidTemperature("B", m.END)), "22.0 °C");
  // Each sample's bench note starts with its color word, and names its luster.
  const notes = {A: "Silvery gray with a bright metallic reflection", B: "Yellow with a dull surface", C: "Dark gray with shiny, reflective crystal faces"};
  for (const k of ["A", "B", "C"]) {
    assert.ok(lab.includes("'" + notes[k]), k + " bench note in lab.js");
    assert.ok(notes[k].startsWith(m.SAMPLES[k].color), k);
  }
});

test("lab.js reads the readouts from the model, so the bench and the check share one copy", () => {
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\('zsa-mt:request-model'/);
  assert.match(lab, /t\(contact \? model\.SAMPLES\[sample\]\.current : model\.OPEN\)/);
  assert.match(lab, /el\('scene-state'\)\.textContent = t\(model\.SAMPLES\[sample\]\.press\)/);
  assert.match(lab, /el\('scene-state'\)\.textContent = t\(model\.STATES\.pressing\)/);
  assert.match(lab, /malleability:model\.STATES\.fresh/);
  assert.match(lab, /el\('temperature'\)\.textContent = model\.formatTemperature\(model\.acidTemperature\(sample, elapsed\)\)/);
  assert.match(lab, /\* model\.SPEED\)/);
  // No reading is typed into lab.js any more.
  assert.doesNotMatch(lab, /'(STRONG|WEAK|NONE|OPEN|SOLID FLATTENS|SOLID FRACTURES|TESTING MALLEABILITY|FRESH SOLID IN MORTAR)'/);
  assert.doesNotMatch(lab, /2\.6|toFixed\(1\)/);
});

test("MLC values match the brief", () => {
  assert.deepEqual(labels("luster"), {right: "Dark gray and shiny", silver: "Silvery gray and shiny", yellow: "Yellow and dull", dull: "Dark gray and dull"});
  assert.deepEqual(labels("conduct"), {right: "WEAK", strong: "STRONG", none: "NONE", open: "OPEN"});
  assert.deepEqual(labels("press"), {right: "SOLID FRACTURES", flat: "SOLID FLATTENS", mid: "TESTING MALLEABILITY", fresh: "FRESH SOLID IN MORTAR"});
  assert.deepEqual(labels("acid"), {right: "24.6 °C", same: "22.0 °C", change: "2.6 °C", cool: "19.4 °C"});
  assert.deepEqual(labels("open"), {right: "OPEN", strong: "STRONG", none: "NONE", weak: "WEAK"});
  assert.deepEqual(check.questions.map(x => x.setup), [{sample: "C", station: "appearance"}, {sample: "C", station: "conductivity"},
    {sample: "C", station: "malleability"}, {sample: "A", station: "acid"}, {sample: "A", station: "conductivity"}]);
  assert.equal(resolved("conduct").question, "Press Touch probes to solid. What does the tester show?");
  assert.equal(resolved("press").question, "Press with pestle once and wait for the press to finish. What does the status line under the picture show?");
  assert.equal(resolved("acid").question, "Press 1. Pipette 3 mL HCl, then 2. Add solid. Wait until the clock reads 05:00 / 05:00 (about 15 seconds). What does the temperature readout show?");
  assert.equal(resolved("open").question, "Press Touch probes to solid, then press Lift probes. What does the tester show now?");
  assert.equal(resolved("luster").explanation, "Unknown C is dark gray and shiny. Luster alone does not make it a metal. Use malleability, conductivity and the acid test too.");
  assert.equal(resolved("acid").explanation, "Unknown A reacts with the acid, bubbles gas and warms the tube by 2.6 °C, from 22.0 °C to 24.6 °C. Gas and warming are evidence of a chemical reaction.");
  assert.equal(resolved("luster").feedback.silver, "That describes Unknown A. Check that Unknown C is selected (the badge says UNKNOWN C) and read the color word in the bench note.");
  // The right choices come from the model, the way the bench shows them.
  const S = m.SAMPLES;
  assert.equal(labels("luster").right, S.C.color + " and " + S.C.luster);
  assert.equal(labels("conduct").right, S.C.current);
  assert.equal(labels("press").right, S.C.press);
  assert.equal(labels("acid").right, m.formatTemperature(m.acidTemperature("A", m.END)));
  assert.equal(labels("open").right, m.OPEN);
});

test("the buttons and badge the questions quote are the lab's own", () => {
  for (const name of Object.values(check.buttons)) assert.ok(lab.includes("'" + name + "'") || html.includes(">" + name + "<"), name);
  assert.ok(lab.includes("t('" + check.badge + "', {sample:sample})"), "badge");
  assert.match(lab, /' \/ 05:00 · 20×'/, "the clock the acid question quotes");
});

test("MLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled (en and es)", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["luster", "conduct", "press", "acid", "open"]);
  for (const lang of ["en", "es"]) {
    for (const x of check.questions) {
      const r = resolved(x.id, lang);
      assert.ok(m.SAMPLES[x.setup.sample] && ["appearance", "malleability", "conductivity", "acid"].includes(x.setup.station), x.id);
      assert.equal(r.choices.length, 4, x.id);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, x.id);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", x.id);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, x.id);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, x.id + " labels");
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], x.id + " " + c[2]));
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), x.id);
      // A wrong choice's feedback never gives away the right label.
      const right = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(f => assert.ok(!f.includes(right), x.id + ": " + f));
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, x.id + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, x.id);
      if (lang === "es") assert.doesNotMatch(all, /\d,\d/, x.id + " uses a decimal point");
    }
  }
  // In Spanish the words are the ones the bench shows in Spanish, and the numbers keep the decimal point.
  assert.deepEqual(labels("luster", "es"), {right: "Gris oscuro y brillante", silver: "Gris plateado y brillante", yellow: "Amarillo y opaco", dull: "Gris oscuro y opaco"});
  assert.deepEqual(labels("conduct", "es"), {right: "DÉBIL", strong: "FUERTE", none: "NULA", open: "ABIERTO"});
  assert.deepEqual(labels("press", "es"), {right: "EL SÓLIDO SE FRACTURA", flat: "EL SÓLIDO SE APLANA", mid: "PRUEBA DE MALEABILIDAD EN CURSO", fresh: "SÓLIDO NUEVO EN EL MORTERO"});
  assert.deepEqual(labels("acid", "es"), labels("acid"));
  assert.deepEqual(labels("open", "es"), {right: "ABIERTO", strong: "FUERTE", none: "NULA", weak: "DÉBIL"});
  assert.equal(resolved("conduct", "es").question, "Presiona el botón “Toca el sólido con las puntas”. ¿Qué indica el conductímetro?");
  // The Spanish bench note for Unknown C starts with the Spanish color word too.
  assert.ok(es["Dark gray with shiny, reflective crystal faces. Look for the flash on individual faces as the light moves."].startsWith(es["Dark gray"]));
  assert.ok(es["Silvery gray with a bright metallic reflection as the light moves across the surface."].startsWith(es["Silvery gray"]));
  assert.ok(es["Yellow with a dull surface. Moving the light produces little metallic reflection."].startsWith(es["Yellow"]));
});

test("every string the Lab check shows has Mexican Spanish with the same placeholders, and the shared labels are word for word", () => {
  const strings = Object.values(check.labels).concat(Object.values(check.buttons), [check.badge, check.describe]);
  Object.values(m.SAMPLES).forEach(s => strings.push(s.color, s.luster, s.press, s.current));
  strings.push(m.OPEN, m.STATES.pressing, m.STATES.fresh);
  for (const x of check.questions) {
    strings.push(x.title, x.question, x.explanation);
    x.choices.forEach(c => { if (lc.words(c[1])) strings.push(c[1]); });
    Object.values(x.feedback).forEach(f => strings.push(f));
  }
  for (const s of strings) {
    assert.ok(Object.hasOwn(es, s), "no Spanish for " + s);
    assert.equal(placeholders(es[s]), placeholders(s), s);
    assert.doesNotMatch(es[s], /[–—]|\d,\d|\busted\b|vosotros|\bos\b/i, s);
  }
  const shared = {"Lab check": "Comprobación del laboratorio", "Set up the lab": "Preparar el laboratorio", "Check": "Comprobar",
    "Show me": "Muéstrame", "Start over": "Empezar de nuevo", "Completion code": "Código de finalización",
    "Question {current} of {total}": "Pregunta {current} de {total}", "Previous": "Anterior", "Next": "Siguiente",
    "{score} of {total} right on the first try.": "{score} de {total} correctas al primer intento.",
    "Paste this code into your Google Classroom assignment.": "Pega este código en tu tarea de Google Classroom."};
  const isotope = require("../../isotope-lab/data.js").copy.es;
  for (const [en, sp] of Object.entries(shared)) { assert.equal(es[en], sp, en); assert.equal(isotope[en], sp, en); }
  for (const key of Object.keys(check.labels)) assert.equal(es[check.labels[key]], isotope[check.labels[key]], key);
});

test("the MLC entry is id 22 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("MLC");
  assert.equal(spec.id, 22); assert.equal(spec.slug, "metals-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Metals, Nonmetals & Metalloids"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("metals-lab"), spec); assert.equal(codes.activity(22), spec);
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "MLC", version: "1.2.0", day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^MLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student " + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "MLC");
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example code for the docs: 4 of 5 (question 3 wrong first), one Show me, November 13, 2026.
  assert.equal(codes.encode({activity: "metals-lab", version: "1.2.0", day: 316, items: 5, totals: {luster: 1, conduct: 1, press: 1, acid: 1, open: 1},
    results: {luster: 1, conduct: 1, press: 0, acid: 1, open: 1}, show: 1, hints: 0}), "MLC-0378-SG02-2F0H-P11");
});

test("MLC is a new prefix: not the start of another prefix and not started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md") && f !== "metals-check-questions-brief.md")
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"/g)].map(x => x[1]));
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "MLC").map(a => a.prefix).concat(reserved));
  for (const p of others) assert.ok(p !== "MLC" && p.indexOf("MLC") !== 0 && "MLC".indexOf(p) !== 0, p);
  assert.deepEqual(codes.ACTIVITIES.filter(a => a.id === 22).map(a => a.prefix), ["MLC"]);
});

test("the lab hands the check its model, a setup that only picks the unknown and station, and the temperature format", () => {
  assert.match(lab, /root\.addEventListener\('zsa-mt:request-lab',function \(e\) \{ e\.detail\.receive\(\{model:model, setup:labSetup, format:\{temperature:model\.formatTemperature\}\}\); \}\);/);
  const setup = lab.slice(lab.indexOf("function labSetup(s) {"), lab.indexOf("root.addEventListener('zsa-mt:request-lab'"));
  assert.match(setup, /sample = s\.sample; station = s\.station; restore\(\);/);
  assert.doesNotMatch(setup, /contact|strikes|elapsed|acid =|say\(|textContent/, "setup fills in no reading");
  assert.equal((lab.match(/zsa-mt:request-lab/g) || []).length, 1, "one event");
  assert.match(adapter, /activity: "MLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1"/);
  assert.doesNotMatch(adapter, /24\.6|22\.0|19\.4|"(STRONG|WEAK|NONE|OPEN)"|SOLID F|Dark gray|Silvery|Yellow|innerHTML|Math\.random|window\.\w+\s*=/,
    "no answer, reading or global written in the adapter");
  assert.doesNotMatch(read("metals-lab/model.js"), /window\.|globalThis|root\.\w+\s*=/, "the model is not a global");
});

test("the page loads the model, the lab, the shared runner and the check in order, with one mount and unique ids", () => {
  const order = ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]
    .map(f => html.indexOf('<script src="' + f + "?v=1.2.0"));
  order.forEach(i => assert.ok(i > 0));
  assert.deepEqual(order.slice().sort((a, b) => a - b), order);
  assert.ok(html.includes('<link rel="stylesheet" href="../shared/zsa-labcheck.css?v=1.2.0">'));
  assert.match(html, /<meta name="zsa-version" content="1\.2\.0">/);
  assert.equal((html.match(/id="zsa-mt-check"/g) || []).length, 1);
  assert.match(html, /<\/div><div class="labcheck-mount" id="zsa-mt-check"><\/div><details class="model-note">/);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(x => x[1]);
  assert.equal(new Set(ids).size, ids.length, "unique ids");
  assert.ok(!ids.some(id => id !== "zsa-mt-check" && (/check/.test(id) || id.indexOf("zsa-mt") === 0)));
  assert.match(read("metals-lab/README.md"), /^Version: 1\.2\.0$/m);
  assert.match(read("metals-lab/README.md"), /only the Lab check issues a completion code/i);
});
