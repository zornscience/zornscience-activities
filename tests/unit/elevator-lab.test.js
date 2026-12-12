"use strict";
// Elevator Scale Lab: the six rides and their numbers, the text the page shows, the prediction, comparison and
// transfer checks, and the page's text and wiring. Expected values are worked out here from m = 50.0 kg,
// g = 9.8 m/s² and a = 2.0 m/s², not with the model's own ride().
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../elevator-lab/model.js");
const data = require("../../elevator-lab/data.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

const MASS = 50.0, G = 9.8, A = 2.0, V = 3.0;
// By hand: mg = 50.0 × 9.8 = 490 N; m(g + 2.0) = 50.0 × 11.8 = 590 N; m(g − 2.0) = 50.0 × 7.8 = 390 N; ma = ±100 N.
const HAND = {
  "up-faster": {v: +V, a: +A, normal: 590, net: 100, compare: "above"},
  "up-steady": {v: +V, a: 0, normal: 490, net: 0, compare: "at"},
  "up-slower": {v: +V, a: -A, normal: 390, net: -100, compare: "below"},
  "down-faster": {v: -V, a: -A, normal: 390, net: -100, compare: "below"},
  "down-steady": {v: -V, a: 0, normal: 490, net: 0, compare: "at"},
  "down-slower": {v: -V, a: +A, normal: 590, net: 100, compare: "above"}
};

test("elevator: the constants match the on-level Physics lessons and the weight never changes", () => {
  assert.equal(m.G, G); assert.equal(m.MASS, MASS); assert.equal(m.ACCEL, A); assert.equal(m.SPEED, V);
  assert.equal(m.WEIGHT, 490); assert.equal(m.REST, 490);
  assert.equal(Math.round(MASS * G), 490);
  assert.deepEqual([...m.SEGMENTS].sort(), Object.keys(HAND).sort());
  for (const id of m.SEGMENTS) assert.equal(m.byId(id).weight, 490, id);
});

test("elevator: every ride's velocity, acceleration, normal force, net force and reading, worked out by hand", () => {
  for (const [id, h] of Object.entries(HAND)) {
    const [dir, change] = id.split("-"), r = m.ride(dir, change);
    assert.equal(r.id, id);
    assert.equal(r.v, h.v, id + " v"); assert.equal(r.a, h.a, id + " a");
    assert.equal(r.normal, h.normal, id + " F_N");
    assert.equal(r.normal, Math.round(MASS * (G + h.a)), id + " F_N = m(g + a)");
    assert.equal(r.reading, r.normal, id + " the scale reads F_N");
    assert.equal(r.net, h.net, id + " F_net");
    assert.equal(r.normal - r.weight, r.net, id + " F_net = F_N − F_g");
    assert.equal(r.net, Math.round(MASS * h.a), id + " F_net = ma");
    assert.equal(r.compare, h.compare, id);
    assert.deepEqual(m.byId(id), r);
  }
  // The sign of a: + when speeding up going up or slowing down going down.
  assert.equal(m.acceleration("up", "faster"), 2); assert.equal(m.acceleration("down", "slower"), 2);
  assert.equal(m.acceleration("up", "slower"), -2); assert.equal(m.acceleration("down", "faster"), -2);
  assert.equal(m.acceleration("up", "steady"), 0); assert.equal(m.acceleration("down", "steady"), 0);
  assert.throws(() => m.ride("sideways", "faster")); assert.throws(() => m.ride("up", "stop"));
  // The rider stays on the floor: a is much smaller than g, and the normal force is always positive.
  for (const id of m.SEGMENTS) assert.ok(m.byId(id).normal > 0 && Math.abs(m.byId(id).a) < G / 4, id);
});

test("elevator: the numbers as the page writes them, with the Unicode minus", () => {
  const up = m.ride("up", "faster"), slow = m.ride("up", "slower"), steady = m.ride("down", "steady");
  assert.equal(m.velocityText(up), "+3.0 m/s"); assert.equal(m.velocityText(steady), "−3.0 m/s");
  assert.equal(m.accelText(up), "+2.0 m/s²"); assert.equal(m.accelText(slow), "−2.0 m/s²"); assert.equal(m.accelText(steady), "0 m/s²");
  assert.equal(m.netText(up), "+100 N"); assert.equal(m.netText(slow), "−100 N"); assert.equal(m.netText(steady), "0 N");
  assert.equal(m.force(490), "490 N");
  assert.equal(m.equation(up), "F_N = m(g + a) = (50.0 kg)(9.8 m/s² + 2.0 m/s²) = 590 N");
  assert.equal(m.equation(slow), "F_N = m(g + a) = (50.0 kg)(9.8 m/s² + (−2.0 m/s²)) = 390 N");
  assert.equal(m.equation(steady), "F_N = m(g + a) = (50.0 kg)(9.8 m/s² + 0 m/s²) = 490 N");
  for (const id of m.SEGMENTS) assert.doesNotMatch(m.equation(m.byId(id)) + m.velocityText(m.byId(id)) + m.accelText(m.byId(id)), /-/, id);
  // Force arrows are drawn to scale: 590 N is 59 units, 490 N is 49 and 390 N is 39.
  assert.deepEqual([590, 490, 390].map(m.forceLength), [59, 49, 39]);
});

test("elevator: the prediction, the two comparisons and the transfer case", () => {
  assert.deepEqual([...m.PREDICTIONS], ["above", "at", "below"]);
  for (const id of m.SEGMENTS) {
    const r = m.byId(id);
    for (const p of m.PREDICTIONS) assert.equal(m.judgePrediction(p, r), p === HAND[id].compare, id + " " + p);
    assert.equal(m.judgePrediction("bigger", r), false);
  }
  const ride = id => m.byId(id);
  // Comparison 1: same direction, different acceleration.
  assert.equal(m.pairKind(ride("up-faster"), ride("up-steady")), "accel");
  assert.equal(m.pairKind(ride("down-slower"), ride("down-faster")), "accel");
  // Comparison 2: opposite directions, same acceleration (and so the same reading).
  for (const [a, b] of [["up-slower", "down-faster"], ["up-faster", "down-slower"], ["up-steady", "down-steady"]]) {
    assert.equal(m.pairKind(ride(a), ride(b)), "velocity", a + " " + b);
    assert.equal(ride(a).reading, ride(b).reading);
  }
  // Neither: opposite directions and different accelerations, the same ride twice, or one ride.
  assert.equal(m.pairKind(ride("up-faster"), ride("down-faster")), "neither");
  assert.equal(m.pairKind(ride("up-faster"), ride("up-faster")), "neither");
  assert.equal(m.pairKind(ride("up-faster"), undefined), "neither");
  // Counting every pair: 6 fit comparison 1 (3 for each direction) and 3 fit comparison 2.
  const kinds = {accel: 0, velocity: 0, neither: 0};
  m.SEGMENTS.forEach((a, i) => m.SEGMENTS.slice(i + 1).forEach(b => kinds[m.pairKind(ride(a), ride(b))]++));
  assert.deepEqual(kinds, {accel: 6, velocity: 3, neither: 6});
  // Only the acceleration explains the reading.
  assert.deepEqual([...m.QUANTITIES], ["velocity", "acceleration", "mass"]);
  assert.deepEqual(m.QUANTITIES.map(m.judgeQuantity), [false, true, false]);
  // Transfer: going down while slowing down, a = +2.0 m/s², so 590 N; 490 N and 390 N are the wrong ideas.
  assert.deepEqual({...m.TRANSFER}, {dir: "down", change: "slower"});
  assert.deepEqual(m.transferChoices(), [{value: "above", reading: 590, right: true}, {value: "at", reading: 490, right: false}, {value: "below", reading: 390, right: false}]);
  assert.deepEqual(m.PREDICTIONS.map(m.judgeTransfer), [true, false, false]);
  assert.equal(m.ride("down", "slower").reading, m.ride("up", "faster").reading);
});

test("elevator: no randomness, clock, storage or network", () => {
  for (const f of ["model.js", "lab.js", "data.js"]) {
    assert.doesNotMatch(read("elevator-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|innerHTML|outerHTML|insertAdjacentHTML|window\.\w+\s*=|Object\.hasOwn/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("elevator: every English string in lab.js and index.html has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("elevator-lab/lab.js");
  const used = new Set();
  // t("...") is translated on the spot; w("...") marks English kept in a table and translated later with t().
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  assert.deepEqual([...used].filter(s => !has(es, s)), []);
  // Every Spanish entry is used (no leftovers), except the shared header and Copy my data strings.
  const page = read("elevator-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  shared.forEach(k => assert.ok(has(es, k), k));
  // Static text in the page.
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !has(es, s.replace(/&#39;/g, "'"))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[\u2013\u2014]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
  }
  // Units and numbers are unchanged in Spanish.
  for (const [en, sp] of Object.entries(es)) {
    const nums = s => (s.match(/\d+(\.\d+)?\s?(kg|N|m\/s²|m\/s)?/g) || []).join("|");
    assert.equal(nums(sp), nums(en), en);
  }
});

test("elevator: Style Kit and lesson terms are used, velocity and speed stay apart, and the new terms are in SPANISH_TERMS.md", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["báscula", "lectura de la báscula", "peso aparente", "fuerza normal", "peso", "fuerza neta", "velocidad", "aceleración",
    "rapidez", "elevador", "aumenta su rapidez", "disminuye su rapidez", "rapidez constante", "hacia arriba", "hacia abajo", "en reposo"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /ascensor|balanza|dinamómetro|resultante|velocidad constante|aumenta su velocidad|disminuye su velocidad/, "the chosen terms, not the alternatives");
  assert.equal(es["Speeds up"], "Aumenta su rapidez");
  assert.equal(es["Velocity"], "Velocidad");
  assert.equal(es["Scale reading"], "Lectura de la báscula");
  assert.equal(es["Elevator Scale Lab"], "Laboratorio del elevador y la báscula");
  // Apparent weight comes only in the summary, after the reading.
  assert.deepEqual(Object.keys(es).filter(k => /apparent weight/i.test(k)), ["The scale reading is also called the apparent weight. It is more than the weight when the acceleration points up, and less when it points down."]);
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Elevator Scale Lab \(elevator-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio del elevador y la báscula", "báscula de baño", "lectura de la báscula", "peso aparente", "elevador", "recorrido"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("elevator: no dashes in the lab's files and the page is wired like the other labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("elevator-lab/" + f), /[\u2013\u2014]|Zorn Science/, f);
  }
  let depth = 0;
  for (const c of read("elevator-lab/lab.css").replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (c === "{") depth++;
    if (c === "}") { depth--; assert.ok(depth >= 0, "lab.css closes a block it never opened"); }
  }
  assert.equal(depth, 0, "lab.css leaves a block open");
  const html = read("elevator-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js", "model.js", "data.js", "lab.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  for (const f of ["README.md", "TESTING.md", "TEACHER_NOTES.md"]) assert.match(read("elevator-lab/" + f), /^Version: 1\.0\.0$/m, f);
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /labcheck|zsa-codes/);
  assert.ok(html.indexOf('src="model.js') < html.indexOf('src="lab.js'));
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/elevator-lab\/\?lang=es"/);
  const LESSON = "https://zornscience.org/science/physics/unit-2-forces-and-newtons-laws/newtons-second-law/";
  assert.ok(html.includes(LESSON));
  const lab = read("elevator-lab/lab.js");
  assert.ok(lab.includes('const LESSON = "' + LESSON + '";'));
  // No typed answer boxes: only buttons and radios.
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"|contenteditable/);
  // Velocity and acceleration arrows differ by more than color: the acceleration arrow is dashed.
  assert.match(lab, /stroke-dasharray/);
  assert.match(read("index.html"), /<a href="elevator-lab\/">Elevator Scale Lab<\/a>/);
  assert.ok(has(require("../../tools/seo-pages.js"), "elevator-lab"));
  const about = require("../../tools/about-data.js");
  assert.ok(about.activities.includes("elevator-lab"));
  assert.deepEqual(about.about("elevator-lab", "en").lessons.map(l => l.href), [
    "https://zornscience.org/science/physics/unit-2-forces-and-newtons-laws/newtons-second-law/",
    "https://zornscience.org/science/physics/unit-2-forces-and-newtons-laws/net-force/",
    "https://zornscience.org/science/physics/unit-2-forces-and-newtons-laws/free-body-diagrams/",
    "https://zornscience.org/science/physics/unit-2-forces-and-newtons-laws/mass-and-weight/",
    "https://zornscience.org/science/physics-1/unit-2-force-and-translational-dynamics/2-6-gravitational-force/"]);
  assert.equal(require("../../shared/zsa-codes.js").activity("elevator-lab"), null);
});
