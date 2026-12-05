// The Chemical Bonding Lab check (chemical-bonding-lab/labcheck.js): the shared model (model.js) that lab.js and the
// check both read, every choice label resolved from it, the question data in English and Mexican Spanish, the CHLC
// registry entry and every first-try pattern, and the page wiring.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const model = require("../../chemical-bonding-lab/model.js");
const adapter = require("../../chemical-bonding-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const lab = read("chemical-bonding-lab/lab.js"), html = read("chemical-bonding-lab/index.html");

// data.js run as the page runs it, with a stand-in for zsa-i18n.js in English or Spanish. Returns what it hands to
// labcheck.js (the localized check and its text()) and the Spanish strings it configures.
function load(lang) {
  let strings = {}, sent;
  const i18n = {lang, configure: copy => { strings = copy.es; }, text: (s, values) => {
    const out = lang === "es" && Object.hasOwn(strings, s) ? strings[s] : s;
    return out.replace(/\{(\w+)\}/g, (m, k) => values && values[k] !== undefined ? values[k] : m);
  }};
  const root = {dispatchEvent: e => e.detail.receive(i18n), querySelector: () => null, querySelectorAll: () => [],
    addEventListener: (type, fn) => { if (type === "zsa:request-data") fn({detail: {receive: v => { sent = v; }}}); }};
  vm.runInNewContext(read("chemical-bonding-lab/data.js"), {document: {querySelector: () => root}, CustomEvent: function (t, o) { this.detail = o.detail; }});
  return {check: JSON.parse(JSON.stringify(sent.check)), text: sent.text, strings: JSON.parse(JSON.stringify(strings))};
}
const EN = load("en"), ES = load("es");
const resolveAll = d => d.check.questions.map(q => adapter.resolve(q, adapter.values(model, d.text, d.check.water)));
const R = {en: resolveAll(EN), es: resolveAll(ES)};
const q = (id, lang) => R[lang || "en"].find(x => x.id === id);
const labels = (id, lang) => Object.fromEntries(q(id, lang).choices.map(c => [c[0], c[1]]));
const right = (id, lang) => q(id, lang).choices.find(c => c[2] === null)[1];

test("model.js holds the samples and temperatures; at the 300 °C plate limit only Unknown 2 is still solid", () => {
  assert.deepEqual(Object.keys(model.samples), ["1", "2", "3", "4"]);
  assert.deepEqual(model.melt, {plate: 300, tinMelts: 232, lactoseBrowns: 203, iodineMelts: 114, iodineVaporizes: 184, iodineSublimes: 80});
  assert.deepEqual([1, 2, 3, 4].map(n => model.state(n, model.melt.plate)), ["melted", "solid", "decomposed", "vaporized"]);
  assert.deepEqual([1, 2, 3, 4].filter(n => model.state(n, 300) === "solid"), [2]);
  assert.deepEqual([1, 2, 3, 4].map(n => model.state(n, 25)), ["solid", "solid", "solid", "solid"]);
  assert.equal(model.state(4, 150), "melted"); assert.equal(model.state(4, 113), "solid");
  // The temperatures are the ones the lab's own observations name.
  [["tinMelts", "Unknown 1 melts near {t} °C"], ["lactoseBrowns", "Unknown 3 softens and browns near {t} °C"],
    ["iodineMelts", "Unknown 4 forms a dark liquid near {t} °C"], ["iodineVaporizes", "passes about {t} °C"], ["plate", "Unknown 2 remains solid up to {t} °C"]]
    .forEach(([k, s]) => assert.ok(lab.indexOf(s.replace("{t}", model.melt[k])) >= 0, k));
  assert.ok(Object.isFrozen(model.samples[1]) && Object.isFrozen(model.melt));
});

test("lab.js reads the one copy in model.js and hands the check the model and a setup that only picks the unknown and station", () => {
  assert.doesNotMatch(lab, /var samples = \{/, "the samples table moved to model.js");
  assert.match(lab, /root\.dispatchEvent\(new CustomEvent\("zsa-bd:request-model"/);
  assert.match(lab, /var samples = model\.samples, melt = model\.melt, target = melt\.plate;/);
  assert.doesNotMatch(lab, /(temp|peakTemp)\s*(<|>=|>)\s*(80|114|184|203|232|300)\b/, "no melting temperature literal in a comparison");
  assert.match(lab, /root\.addEventListener\("zsa-bd:request-lab", function \(e\) \{ e\.detail\.receive\(\{model: model, setup: function \(s\) \{ selected = s\.sample; station = s\.station; reset\(\); \}\}\); \}\);\n {2}reset\(\);\n\}\(\)\);\s*$/);
  assert.match(read("chemical-bonding-lab/model.js"), /root\.addEventListener\("zsa-bd:request-model"/);
  // Every station and unknown in a setup is one the lab's buttons offer.
  EN.check.questions.forEach(x => {
    assert.ok(html.indexOf('data-station="' + x.setup.station + '"') >= 0, x.id);
    assert.ok(html.indexOf('data-sample="' + x.setup.sample + '"') >= 0, x.id);
  });
  assert.deepEqual(EN.check.questions.map(x => [x.id, x.setup]), [["solid", {sample: 2, station: "solid"}], ["water", {sample: 3, station: "water"}],
    ["melt", {sample: 1, station: "melting"}], ["solvent", {sample: 4, station: "cyclohexane"}], ["press", {sample: 1, station: "malleability"}]]);
  const adapterSource = read("chemical-bonding-lab/labcheck.js");
  assert.match(adapterSource, /activity: "CHLC"/);
  assert.doesNotMatch(adapterSource, /NONE|VERY HIGH|Unknown \d|\b(300|232|203|114)\b|innerHTML|Math\.random/, "no answer or temperature written in the adapter");
});

test("CHLC choice labels match the brief and the right choices are the model's own results", () => {
  const s = model.samples;
  assert.deepEqual(labels("solid"), {right: "NONE", high: "HIGH", veryHigh: "VERY HIGH", open: "OPEN"});
  assert.deepEqual([right("solid"), labels("solid").high, labels("solid").veryHigh], [s[2].solid, s[2].conductivity, s[1].solid]);
  assert.deepEqual(labels("water"), {right: "It dissolves completely and the conductivity is NONE", ions: "It dissolves completely and the conductivity is HIGH",
    stays: "It stays at the bottom and the conductivity is NONE", part: "Only a small part dissolves and the conductivity is NONE"});
  assert.equal(s[3].dissolved, true); assert.equal(s[3].conductivity, "NONE"); assert.match(s[3].water, /dissolve completely/);
  assert.match(s[4].water, /^Only a small portion dissolves\./, "the part choice is the Unknown 4 water result");
  assert.match(s[1].water, /remains at the bottom/, "the stays choice is the Unknown 1 water result");
  assert.deepEqual(labels("melt"), {right: "Unknown 2", one: "Unknown 1", three: "Unknown 3", four: "Unknown 4"});
  assert.deepEqual(labels("solvent"), {right: "The crystals dissolve and the liquid turns violet", stays: "The crystals stay at the bottom and the liquid stays clear",
    clear: "The crystals dissolve and the liquid stays clear", water: "The crystals stay at the bottom and the liquid turns yellow-brown"});
  assert.match(s[4].cyclo, /crystals dissolve, producing a violet solution/);
  assert.match(s[2].cyclo, /remain at the bottom/); assert.match(s[4].water, /yellow-brown/);
  assert.deepEqual(labels("press"), {right: "It flattens into a thin piece", fracture: "It fractures into smaller angular pieces",
    crumble: "It crumbles into a finer powder", nothing: "Nothing happens, because metals are too hard"});
  assert.match(s[1].press, /^The solid flattens into a thin piece/); assert.match(s[2].press, /fracture into smaller angular pieces/); assert.match(s[3].press, /crumble into finer powder/);
  assert.equal(q("melt").question, "Press Load all four portions, then Switch on hot plate. Wait until the plate reaches 300 °C and read the At the bench line. Which unknown is still an unchanged solid?");
  assert.equal(q("melt").explanation, "Only Unknown 2 is unchanged at 300 °C. It is an ionic solid, so its strong ion-to-ion attractions take far more energy to break than the plate can supply. The others changed at 114, 203 and 232 °C.");
  assert.equal(q("melt").feedback.one, "Unknown 1 melts near 232 °C into a shiny liquid. That is below the 300 °C limit of the plate.");
  assert.equal(q("solid").feedback.open, "OPEN only means the test circuit is incomplete, because the probes are lifted. Press Touch probes to solid first.");
  assert.equal(q("solid").explanation, "The tester shows NONE. In an ionic solid the ions can only vibrate in place, so no charge moves. Unknown 1, a metal, shows VERY HIGH because its electrons move freely.");
  // The buttons the questions name are the lab's.
  ["Touch probes to solid", "Immerse conductivity probe", "Load all four portions", "Switch on hot plate", "Advance to 5:00", "Press with pestle"]
    .forEach(b => assert.ok(lab.indexOf('"' + b + '"') >= 0, b));
});

test("every question in English and Spanish: four different values and labels, one right, feedback for each wrong choice, no unfilled slot", () => {
  for (const lang of ["en", "es"]) {
    R[lang].forEach(x => {
      assert.equal(x.choices.length, 4, x.id);
      assert.equal(x.choices.filter(c => c[2] === null).length, 1, x.id);
      assert.equal(new Set(x.choices.map(c => c[0])).size, 4, x.id + " values");
      assert.equal(new Set(x.choices.map(c => c[1])).size, 4, x.id + " labels");
      x.choices.filter(c => c[2] !== null).forEach(c => assert.equal(typeof x.feedback[c[2]], "string", x.id + " " + c[2]));
      assert.deepEqual(Object.keys(x.feedback).sort(), x.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), x.id);
      const all = [x.title, x.question, x.explanation].concat(x.choices.map(c => c[1]), Object.values(x.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, lang + " " + x.id + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, x.id);
      if (lang === "es") assert.doesNotMatch(all, /\d,\d/, x.id + " Spanish keeps the decimal point");
      // No feedback names the right choice.
      const ok = x.choices.find(c => c[2] === null)[1];
      Object.values(x.feedback).forEach(f => assert.ok(f.indexOf(ok) < 0, lang + " " + x.id + " feedback gives the answer"));
    });
  }
  assert.deepEqual(EN.check.questions.map(x => x.title), ["Solid conductivity", "Dissolving and conducting", "Melting at 300 °C", "Like dissolves like", "Malleable or brittle"]);
});

test("every Lab check string has Mexican Spanish with the same placeholders, and the model's words are the lab's Spanish", () => {
  const raw = [];
  const en = EN.check;
  raw.push(...Object.values(en.labels), ...Object.values(en.water));
  en.questions.forEach(x => { raw.push(x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)); });
  raw.forEach(s => {
    if (!/[A-Za-z]{2}/.test(s.replace(/\{\w+\}/g, ""))) return; // "{solid2}" has nothing to translate
    assert.equal(typeof ES.strings[s], "string", s);
    assert.notEqual(ES.strings[s], s, s);
    assert.deepEqual((ES.strings[s].match(/\{\w+\}/g) || []).sort(), (s.match(/\{\w+\}/g) || []).sort(), s);
    assert.doesNotMatch(ES.strings[s], /[–—]|\d,\d|\busted\b|\bvosotros\b/i, s);
  });
  assert.deepEqual(labels("solid", "es"), {right: "NULA", high: "ALTA", veryHigh: "MUY ALTA", open: "ABIERTO"});
  assert.equal(right("water", "es"), "Se disuelve por completo y la conductividad es NULA");
  assert.equal(right("melt", "es"), "Muestra desconocida 2");
  // The shared labels, word for word as in the other lab checks.
  assert.deepEqual(ES.check.labels, {title: "Comprobación del laboratorio", progress: "Pregunta {current} de {total}", setupButton: "Preparar el laboratorio",
    setupDone: "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.", check: "Comprobar", show: "Muéstrame",
    previous: "Anterior", next: "Siguiente", restart: "Empezar de nuevo", restarted: "La comprobación del laboratorio empezó de nuevo. Se borraron todas las respuestas.",
    correctChoice: "Respuesta correcta", correct: "Correcto. {explanation}", retry: "{feedback} Inténtalo de nuevo.", shown: "Respuesta mostrada. {explanation}",
    score: "{score} de {total} correctas al primer intento.", completion: "Código de finalización", codeNote: "Pega este código en tu tarea de Google Classroom."});
  // The buttons the Spanish questions name are the lab's Spanish buttons.
  ["Toca el sólido con las puntas", "Sumerge la sonda de conductividad", "Coloca las cuatro porciones", "Enciende la parrilla", "Adelanta a 5:00", "Presiona con el pistilo"]
    .forEach(b => assert.ok(R.es.some(x => x.question.indexOf(b) >= 0), b));
  // Ids, setups, values and feedback keys do not change with the language.
  assert.deepEqual(ES.check.questions.map(x => [x.id, x.setup, x.choices.map(c => [c[0], c[2]])]), EN.check.questions.map(x => [x.id, x.setup, x.choices.map(c => [c[0], c[2]])]));
});

test("the CHLC entry is id 23 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("CHLC");
  assert.equal(spec.id, 23); assert.equal(spec.slug, "chemical-bonding-lab"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Chemical Bonding Lab"); assert.equal(spec.maxItems, 5);
  assert.deepEqual(spec.stats, EN.check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, EN.check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 13);
  assert.equal(codes.activity("chemical-bonding-lab").prefix, "CHLC");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    EN.check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "CHLC", version: "1.2.0", day: 332, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^CHLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "CHLC"); assert.equal(d.activity.id, 23);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-29");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for the docs: 4 of 5 (question 2 wrong first), no Show me, November 29, 2026.
  assert.equal(codes.encode({activity: "chemical-bonding-lab", version: "1.2.0", day: 332, items: 5, totals: {solid: 1, water: 1, melt: 1, solvent: 1, press: 1},
    results: {solid: 1, water: 0, melt: 1, solvent: 1, press: 1}, show: 0, hints: 0}), "CHLC-03EV-SG00-2K0H-QYJ");
});

test("CHLC is a new prefix: not used by another lab and not the start of another prefix or started by one", () => {
  const others = codes.ACTIVITIES.filter(a => a.prefix !== "CHLC").map(a => a.prefix).concat(["CLC", "CALC", "CILC"]);
  for (const p of others) assert.ok(p.indexOf("CHLC") !== 0 && "CHLC".indexOf(p) !== 0, p);
  assert.equal(codes.ACTIVITIES.filter(a => a.id === 23).length, 1);
  // Codes made before CHLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["SLC-0378-SG02-2F0H-ECX", 14]].forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the page loads the model and Lab check scripts in order, at version 1.3.1, with one mount after the workspace", () => {
  assert.match(html, /<meta name="zsa-version" content="1\.3\.1">/);
  assert.equal((html.match(/\?v=1\.3\.1/g) || []).length, (html.match(/\?v=/g) || []).length, "every ?v= is 1.3.1");
  const order = ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"].map(s => html.indexOf('<script src="' + s + '?v=1.3.1" defer></script>'));
  assert.ok(order.every(i => i > 0));
  assert.deepEqual(order.slice().sort((a, b) => a - b), order);
  assert.ok(html.indexOf('<link rel="stylesheet" href="../shared/zsa-labcheck.css?v=1.3.1">') > 0);
  assert.equal((html.match(/id="zsa-bd-check"/g) || []).length, 1);
  assert.match(html, /<\/section><\/div>\n<div class="labcheck-mount" id="zsa-bd-check"><\/div>\n<details class="model-note">/);
  const ids = html.match(/ id="[^"]+"/g);
  assert.equal(new Set(ids).size, ids.length, "every id is unique");
  ["README.md", "TESTING.md"].forEach(f => assert.match(read("chemical-bonding-lab/" + f), /^Version: 1\.3\.1$/m, f));
});
