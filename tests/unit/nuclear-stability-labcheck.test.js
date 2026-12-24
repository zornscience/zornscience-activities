// The Nuclear Stability Model Lab check (nuclear-stability/labcheck.js): every choice, resolved from the lab's model
// (model.js) and checked against the stable nuclides and the decays worked here; the question data in English and
// Mexican Spanish; the NSLC registry entry (id 43, an extended id) and every first-try pattern through the teacher
// checker; and the lab's zsa-ns:request-lab hook.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs");
const M = require("../../nuclear-stability/model.js");
const data = require("../../nuclear-stability/data.js");
const lc = require("../../nuclear-stability/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");
const labjs = read("nuclear-stability/lab.js"), html = read("nuclear-stability/index.html"), adapter = read("nuclear-stability/labcheck.js");
const check = data.copy.check, ES = data.es;
const en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
// The lab's own formats (lab.js): the hyphen name, capitalized on screen; the label word; n / z to 2 decimals.
function format(text, lang) {
  const nm = z => lang === "es" ? M.element(z).es : M.element(z).en, lower = (z, n) => nm(z) + "-" + (z + n);
  const word = {stable: "Stable", radioactive: "Radioactive", none: "No element"};
  return {lower, element: nm, name: (z, n) => { const s = lower(z, n); return s.charAt(0).toUpperCase() + s.slice(1); },
    status: (z, n) => text(word[M.classify(z, n).status]), ratio: (z, n) => z > 0 ? (n / z).toFixed(2) : "-"};
}
const q = id => check.questions.find(x => x.id === id);
const resolved = (id, text, lang) => lc.resolve(q(id), M, format(text || en, lang || "en"), text || en);
const labels = (id, text, lang) => Object.fromEntries(resolved(id, text, lang).choices.map(c => [c[0], c[1]]));

test("NSLC choices match the brief and the live lab readouts, in English and Spanish", () => {
  assert.deepEqual(labels("ratio"), {right: "1.33", flipped: "0.75", before: "1.00", mass: "2.33"});
  assert.deepEqual(labels("band"), {right: "1.05", equal: "1.00", before: "0.89", mass: "2.05"});
  assert.deepEqual(labels("beta"), {right: "Aluminum-27 (Stable)", neutron: "Magnesium-26 (Stable)", proton: "Aluminum-28 (Radioactive)", reverse: "Sodium-27 (Radioactive)"});
  assert.deepEqual(labels("chain"), {right: "Sulfur-32 (Stable)", one: "Phosphorus-32 (Radioactive)", neutrons: "Silicon-30 (Stable)", protons: "Sulfur-34 (Stable)"});
  assert.deepEqual(labels("beta", es, "es"), {right: "Aluminio-27 (Estable)", neutron: "Magnesio-26 (Estable)", proton: "Aluminio-28 (Radiactivo)", reverse: "Sodio-27 (Radiactivo)"});
  assert.deepEqual(labels("chain", es, "es"), {right: "Azufre-32 (Estable)", one: "Fósforo-32 (Radiactivo)", neutrons: "Silicio-30 (Estable)", protons: "Azufre-34 (Estable)"});
  assert.equal(labels("positron").right, "A proton changes into a neutron (positron emission).");
  assert.equal(resolved("ratio").explanation, "With 3 protons and 4 neutrons, lithium-7 has 4 ÷ 3 = 1.33 neutrons per proton. Adding a neutron raised the ratio and made a different isotope, but the element is still lithium because the number of protons did not change.");
  assert.equal(resolved("band").question, "Add neutrons one at a time. Stop at the first potassium nucleus whose label says Stable. What does the Neutrons per proton readout show?");
  assert.equal(resolved("band").feedback.equal, "1.00 is the reading for potassium-38, which has equal numbers of protons and neutrons. Its label says Radioactive: equal numbers are not enough for a nucleus this big. Keep adding neutrons.");
  assert.equal(resolved("beta").question, "The message says magnesium-27 has too many neutrons. In beta decay, one neutron in the nucleus changes into a proton. Show that in the lab: remove one neutron and add one proton. What do the name and the label show?");
  assert.equal(resolved("beta").explanation, "One neutron became a proton, so the nucleus now has 13 protons and 14 neutrons. The new number of protons makes a new element, aluminum-27, and the mass number stays 27. The neutrons per proton drop from 1.25 to 1.08, onto the band of stability, and aluminum-27 is stable.");
  assert.equal(resolved("positron").feedback.beta, "That gives fluorine-15, and its label says Radioactive. The nucleus already has too few neutrons, and beta decay turns one more neutron into a proton.");
  assert.equal(resolved("positron").feedback.neutron, "That gives oxygen-14, and its label says Radioactive. Losing a neutron leaves even fewer neutrons.");
  assert.equal(resolved("positron").feedback.alpha, "That gives carbon-11, and its label says Radioactive. Alpha decay takes away as many neutrons as protons, so the nucleus still has too few neutrons.");
  assert.equal(resolved("positron").explanation.split(".")[0], "In positron emission a proton changes into a neutron: 7 protons and 8 neutrons make nitrogen-15, and its label says Stable");
  assert.equal(resolved("chain").explanation.split(". ")[1], "The nucleus goes from silicon-32 to phosphorus-32, whose label still says Radioactive, and then to sulfur-32, which is stable");
  assert.equal(resolved("chain", es, "es").explanation.split(". ")[1], "El núcleo pasa del silicio-32 al fósforo-32, cuya etiqueta todavía dice Radiactivo, y luego al azufre-32, que es estable");
});

// The science worked here, from the stable list in tests/unit/nuclear-stability.test.js, not from the model's
// classify: each setup's status and reason, each right answer stable and each wrong move's result as the lab shows it.
test("the right answers agree with the stable nuclides and the decays worked here", () => {
  const STABLE = new Set(("H-1 H-2 He-3 He-4 Li-6 Li-7 Be-9 B-10 B-11 C-12 C-13 N-14 N-15 O-16 O-17 O-18 F-19 Ne-20 Ne-21 Ne-22 Na-23 " +
    "Mg-24 Mg-25 Mg-26 Al-27 Si-28 Si-29 Si-30 P-31 S-32 S-33 S-34 S-36 Cl-35 Cl-37 Ar-36 Ar-38 Ar-40 K-39 K-41 Ca-40 Ca-42 Ca-43 Ca-44 Ca-46").split(" "));
  const SYM = [null, "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca"];
  const stable = (z, n) => STABLE.has(SYM[z] + "-" + (z + n));
  const s = id => q(id).setup;
  // Setups: lithium-6 stable; potassium-36, magnesium-27, oxygen-15 and silicon-32 radioactive, with the reasons the questions quote.
  assert.ok(stable(3, 3));
  assert.deepEqual([s("band"), s("beta"), s("positron"), s("chain")].map(x => [stable(x.z, x.n), M.classify(x.z, x.n).reason]),
    [[false, "few"], [false, "many"], [false, "few"], [false, "many"]]);
  // 1: 4 / 3 after one neutron; lithium-7 is stable and still lithium.
  assert.equal(labels("ratio").right, (4 / 3).toFixed(2)); assert.ok(stable(3, 4));
  // 2: potassium-37 and -38 are radioactive, potassium-39 is the first stable one, 20 / 19.
  assert.deepEqual([17, 18, 19, 20].map(n => stable(19, n)), [false, false, false, true]);
  assert.equal(labels("band").right, (20 / 19).toFixed(2));
  // 3: beta decay (n -> p) from magnesium-27 gives aluminum-27, stable; the wrong moves as described.
  assert.ok(stable(13, 14)); assert.ok(stable(12, 14)); assert.ok(!stable(13, 15)); assert.ok(!stable(11, 16));
  // 4: only p -> n gives a stable nucleus from oxygen-15.
  assert.deepEqual([[7, 8], [9, 6], [8, 6], [6, 5]].map(([z, n]) => stable(z, n)), [true, false, false, false]);
  // 5: silicon-32 -> phosphorus-32 (radioactive) -> sulfur-32 (stable), mass number 32 throughout.
  assert.deepEqual(lc.betaChain(M, 14, 18), [[15, 17], [16, 16]]);
  assert.ok(!stable(15, 17)); assert.ok(stable(16, 16)); assert.ok(stable(14, 16)); assert.ok(stable(16, 18));
  assert.equal(lc.firstStable(M, 19, 17), 20);
  // Every setup and every wrong move is inside the lab's range (0 to 20 protons, 0 to 30 neutrons, at least 1 proton).
  const MOVES = {ratio: [[0, 1]], band: [[0, 1], [0, 2], [0, 3]], beta: [[1, -1], [0, -1], [1, 0], [-1, 1]],
    positron: [[-1, 1], [1, -1], [0, -1], [-2, -2]], chain: [[1, -1], [2, -2], [0, -2], [2, 0]]};
  for (const x of check.questions) {
    const {z, n} = x.setup;
    for (const [dz, dn] of [[0, 0]].concat(MOVES[x.id]))
      assert.ok(z + dz >= 1 && z + dz <= M.MAX_Z && n + dn >= 0 && n + dn <= M.MAX_N, x.id);
  }
});

test("NSLC questions: one right choice, four different values and labels, feedback for each wrong choice, every slot filled, in English and Spanish", () => {
  assert.deepEqual(check.questions.map(x => x.id), ["ratio", "band", "beta", "positron", "chain"]);
  for (const [text, lang] of [[en, "en"], [es, "es"]]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text, lang), name = x.id + " " + lang;
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name + " values");
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + " labels");
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      r.choices.filter(c => c[2] !== null).forEach(c => assert.ok(r.feedback[c[2]], name + " " + c[2]));
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[\u2013\u2014]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " uses decimal points");
    }
  }
  // Every choice value across the whole check, as id/value, is different.
  assert.equal(new Set(check.questions.flatMap(x => x.choices.map(c => x.id + "/" + c[0]))).size, 20);
});

test("the Lab check does not give the challenges away: no question uses a challenge's nucleus or names one", () => {
  const targets = data.copy.challenges.flatMap(c => c.n.map(n => [c.z, n]));
  assert.equal(targets.length, 7);
  const names = targets.map(([z, n]) => [M.element(z).en + "-" + (z + n), M.element(z).es + "-" + (z + n)]).flat();
  for (const [text, lang] of [[en, "en"], [es, "es"]]) {
    for (const x of check.questions) {
      const r = resolved(x.id, text, lang);
      const all = [r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ").toLowerCase();
      for (const name of names) assert.ok(!all.includes(name + " ") && !all.includes(name + ",") && !all.includes(name + ".") && !all.includes(name + ":") && !all.includes(name + ")"), x.id + " " + name);
      assert.ok(!targets.some(([z, n]) => z === x.setup.z && n === x.setup.n), x.id + " setup");
    }
  }
});

test("Spanish has every Lab check string, with the same {slots}, the lab's own words and no usted", () => {
  const strings = [].concat(Object.values(check.labels), ...check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)]));
  const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(lc.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.notEqual(ES[s], s, s);
    assert.equal(slots(ES[s]), slots(s), s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
    assert.doesNotMatch(ES[s], /\d,\d|[\u2013\u2014]/, s);
  }
  // The shared Lab check labels, word for word as in the other lab checks.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // The lab's own words: the readout, the label words, the + button, the Set up the lab button and the decay terms.
  assert.equal(ES["Neutrons per proton"], "Neutrones por protón");
  assert.match(es(q("ratio").question), /el botón \+ de los neutrones/);
  assert.match(ES["Set 6 protons and 6 neutrons, then press the + button for protons once. Read the element name."], /el botón \+ de los protones/);
  assert.match(es(q("ratio").question), /la lectura Neutrones por protón/);
  assert.match(es(q("band").question), /diga Estable/);
  assert.match(es(q("positron").question), /Preparar el laboratorio/);
  assert.match(es(q("beta").title), /decaimiento beta/);
  assert.equal(es(q("positron").choices[0][1]), "Un protón se convierte en un neutrón (emisión de positrones).");
  assert.match(es(q("positron").choices[3][1]), /decaimiento alfa/);
  assert.doesNotMatch(Object.values(ES).join(" "), /radioactiv/i, "radiactivo, not radioactivo");
});

test("the NSLC entry is id 43 and all 32 first-try patterns with Show me counts round-trip through the teacher checker", () => {
  const spec = codes.activity("NSLC");
  assert.equal(spec.id, 43); assert.equal(spec.slug, "nuclear-stability"); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, "Nuclear Stability Model"); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity("nuclear-stability").prefix, "NSLC");
  assert.deepEqual(spec.stats, check.questions.map(x => [x.id, x.title]));
  assert.deepEqual(spec.totals, check.questions.map(x => [x.id]));
  assert.deepEqual(spec.items, [0, 1, 2, 3, 4]);
  assert.equal(codes.payloadLength(spec), 15, "an extended id: two characters longer than a five-question code under id 32");
  const version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, "1.2.2");
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((x, i) => { totals[x.id] = 1; results[x.id] = (mask >> i) & 1; score += results[x.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: "NSLC", version, day: 333, items: 5, totals, results, show, hints: 0});
      assert.match(code, /^NSLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]$/);
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, "NSLC"); assert.equal(d.activity.name, "Nuclear Stability Model");
      assert.equal(d.activity.id, 43);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, "1.2"); assert.equal(d.date, "2026-11-30");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  // The example for teachers: 4 of 5 right on the first try (question 2 wrong first, then Show me), November 30, 2026.
  const all = {ratio: 1, band: 1, beta: 1, positron: 1, chain: 1};
  assert.equal(codes.encode({activity: "nuclear-stability", version, day: 333, items: 5, totals: all,
    results: Object.assign({}, all, {band: 0}), show: 1, hints: 0}), "NSLC-03EV-SG02-2K8H-0B0D-J");
  assert.match(read("nuclear-stability/README.md"), /`NSLC-03EV-SG02-2K8H-0B0D-J`/);
});

test("NSLC is a new prefix: not in use, not reserved by a brief, and not the start of another or started by one", () => {
  const reserved = fs.readdirSync("claude").filter(f => f.endsWith("brief.md"))
    .flatMap(f => [...read("claude/" + f).matchAll(/prefix:"([A-Z]{2,4})"|[Pp]refix:? `([A-Z]{2,4})`/g)].map(x => x[1] || x[2]))
    .filter(p => p !== "NSLC");
  const others = new Set(codes.ACTIVITIES.filter(a => a.prefix !== "NSLC").map(a => a.prefix).concat(reserved));
  assert.ok(others.size > 30);
  for (const p of others) assert.ok(p.indexOf("NSLC") !== 0 && "NSLC".indexOf(p) !== 0, p);
  assert.ok(others.has("NLC"), "Net Ionic keeps NLC");
  // Codes made before NSLC was registered read the same.
  [["ALC-03EV-SG02-2F0H-8A9", 8], ["SLC-0378-SG02-2F0H-ECX", 14], ["CLC-02R2-SG02-2F0H-CRZ", 12], ["ISLC-0378-SG02-2F0H-090C-A", 41], ["GALC-03EV-SG02-2K8H-020S-Z", 34]]
    .forEach(([code, id]) => assert.equal(codes.decode(code, 8191).activity.id, id));
});

test("the lab hands the check its model, its own formats and a setup that only sets the counts", () => {
  assert.equal((labjs.match(/addEventListener\("zsa-ns:request-lab"/g) || []).length, 1);
  const hook = labjs.slice(labjs.indexOf('root.addEventListener("zsa-ns:request-lab"'), labjs.indexOf("function init()"));
  assert.match(hook, /model,\n/);
  assert.match(hook, /state\.z = Math\.max\(0, Math\.min\(model\.MAX_Z, s\.z\)\);\n\s+state\.n = Math\.max\(0, Math\.min\(model\.MAX_N, s\.n\)\);\n\s+render\(false, false\);/);
  assert.match(hook, /name: \(z, n\) => cap\(hyphenName\(z, n\)\),\n\s+lower: hyphenName,\n\s+element: elementName,\n\s+status: \(z, n\) => t\(statusWord\(model\.classify\(z, n\)\.status\)\),\n\s+ratio: fmtRatio/);
  const setup = hook.slice(hook.indexOf("setup(s)"), hook.indexOf("format:"));
  assert.doesNotMatch(setup, /challenge|tries|done|focus|live|click|setCounts/, "setup does not touch the challenges, focus or the live region");
  // The screen uses the same formats.
  assert.match(labjs, /\$\("name"\)\.textContent = e \? cap\(hyphenName\(state\.z, state\.n\)\)/);
  assert.match(labjs, /\$\("ratio-out"\)\.textContent = fmtRatio\(state\.z, state\.n\);/);
  assert.match(labjs, /badge\.textContent = t\(statusWord\(result\.status\)\);/);
  assert.match(labjs, /function fmtRatio\(z, n\) \{ return z > 0 \? \(n \/ z\)\.toFixed\(2\) : "-"; \}/);
  assert.match(adapter, /activity: "NSLC"/);
  assert.match(adapter, /open: new URLSearchParams\(location\.search\)\.get\("check"\) === "1",/);
  assert.doesNotMatch(adapter, /1\.33|1\.05|Aluminum|Sulfur|aluminum|sulfur|nitrogen|innerHTML|Math\.random/, "no answer written in the adapter");
  assert.doesNotMatch(read("nuclear-stability/data.js"), /1\.33|1\.05|Aluminum-27|Sulfur-32|nitrogen-15/, "no answer written in the question data");
});

test("the page loads the Lab check after the lab, with one new mount and the lab's own ids untouched", () => {
  const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=1\.2\.2" defer><\/script>/g)].map(x => x[1]);
  const at = s => scripts.indexOf(s);
  for (const s of ["data.js", "model.js", "lab.js", "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js"]) assert.ok(at(s) >= 0, s);
  assert.ok(at("data.js") < at("model.js") && at("model.js") < at("lab.js") && at("lab.js") < at("../shared/zsa-codes.js") &&
    at("../shared/zsa-codes.js") < at("../shared/zsa-labcheck.js") && at("../shared/zsa-labcheck.js") < at("labcheck.js"));
  assert.match(html, /<link rel="stylesheet" href="\.\.\/shared\/zsa-labcheck\.css\?v=1\.2\.2">/);
  assert.equal((html.match(/id="zsa-nslc-check"/g) || []).length, 1);
  assert.match(html, /<\/section>\n<\/div>\n<\/div>\n<div class="zsa-ns-checkmount" id="zsa-nslc-check"><\/div>\n<p class="zsa-ns-sr" id="zsa-ns-live"/);
  // The lab's own Check my nucleus button keeps #zsa-ns-check; nothing else in the repo uses zsa-nslc or the event.
  assert.match(labjs, /id: "zsa-ns-check"/);
  assert.doesNotMatch(labjs + read("nuclear-stability/lab.css"), /zsa-nslc/);
  assert.match(read("nuclear-stability/README.md"), /Only the Lab check issues a completion code\./);
  assert.match(read("nuclear-stability/README.md"), /^Version: 1\.2\.2$/m);
});
