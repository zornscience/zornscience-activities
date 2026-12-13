"use strict";
// Homeostasis Feedback Loop Lab: the rows of each part, the volunteer generator, the values and directions, the curves
// for the graph, and the page's text and wiring. Expected directions, responses and normal-range results are written
// out here from the physiology (insulin and glucagon after meals and exercise, shivering and sweating), not taken from
// the model.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const m = require("../../homeostasis-lab/model.js");
const data = require("../../homeostasis-lab/data.js");
const lc = require("../../homeostasis-lab/labcheck.js");
const {teacherKey, keyHas} = require("../support/teacher-key.js");
const ROOT = path.join(__dirname, "..", "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const SEEDS = Array.from({length: 4000}, (_, i) => i * 7919 + 13);
const DIRS = {1: ["up", "up", "down"], 2: ["down", "up", "down"], 3: ["same", "same", "same"], 4: ["up", "down", "down"], 5: ["down", "up", "up"]};

// ---- The science --------------------------------------------------------------------------------------------------
test("homeostasis: each part has four rows, and each row changes one thing from the row above", () => {
  const short = tr => tr.kind === "meal" ? tr.meal : tr.kind === "exercise" ? tr.minutes : tr.room;
  assert.deepEqual([1, 2, 3, 4, 5].map(n => m.PARTS[n].map(short)), [
    ["none", "small", "large", "medium"], [0, 60, 30, 90], [22, 10, 40, 30], ["large", "large", "medium", "none"], [10, 10, 22, 40]]);
  assert.deepEqual([1, 2, 3].map(n => m.PARTS[n].every(tr => tr.sensor)), [true, true, true]);
  assert.deepEqual([4, 5].map(n => m.PARTS[n].map(tr => tr.sensor)), [[true, false, false, false], [true, false, false, false]]);
  for (const n of [1, 2, 3, 4, 5]) {
    for (let i = 1; i < 4; i++) {
      const a = m.PARTS[n][i - 1], b = m.PARTS[n][i];
      const changed = ["meal", "minutes", "room", "sensor"].filter(k => a[k] !== b[k]);
      assert.equal(changed.length, 1, n + " row " + (i + 1) + ": " + changed);
    }
  }
});

test("homeostasis: the directions, responses and normal-range results match the physiology for 4,000 volunteers", () => {
  for (const seed of SEEDS) {
    const run = m.generate(seed);
    assert.ok(run.sugar >= 85 && run.sugar <= 95, String(seed));
    assert.ok(run.temp >= 366 && run.temp <= 371, String(seed));
    for (const n of [1, 2, 3, 4, 5]) {
      assert.equal(m.rowDirection(run, n, 0), null);
      assert.deepEqual([1, 2, 3].map(i => m.rowDirection(run, n, i)), DIRS[n], seed + " part " + n);
    }
    // Sensor on: every value stays in the normal range; a healthy peak stays at or under 140 and the 3-hour value is
    // back within 10 mg/dL of resting. Exercise never takes blood sugar under 70. Body temperature does not change.
    for (const n of [1, 2, 3]) for (const tr of m.PARTS[n]) assert.equal(m.result(run, tr).inRange, true, seed + " " + n);
    for (const tr of m.PARTS[1]) { const r = m.result(run, tr); assert.ok(r.peak <= 140 && r.after - run.sugar <= 10 && r.after >= run.sugar, seed); }
    for (const tr of m.PARTS[3]) assert.equal(m.result(run, tr).temp, run.temp);
    // Sensor off: a meal leaves blood sugar high and every room moves body temperature out of the range; no meal stays at rest.
    assert.deepEqual(m.PARTS[4].map(tr => m.result(run, tr).inRange), [true, false, false, true], String(seed));
    assert.deepEqual(m.PARTS[5].map(tr => m.result(run, tr).inRange), [true, false, false, false], String(seed));
    assert.equal(m.result(run, m.PARTS[4][3]).after, run.sugar);
    assert.equal(m.result(run, m.PARTS[4][1]).insulin, "no change");
  }
  // Bigger meals release more insulin, longer exercise more glucagon; cold means shivering and heat sweating.
  assert.deepEqual(m.PARTS[1].map(tr => m.result(m.generate(1), tr).insulin), ["none", "a little", "a lot", "some"]);
  assert.deepEqual(m.PARTS[2].map(tr => m.result(m.generate(1), tr).glucagon), ["none", "some", "a little", "a lot"]);
  assert.deepEqual(m.PARTS[3].map(tr => { const r = m.result(m.generate(1), tr); return r.response + (r.amount ? " " + r.amount : ""); }),
    ["none", "shivering a lot", "sweating a lot", "sweating a little"]);
  assert.deepEqual(m.PARTS[5].map(tr => m.result(m.generate(1), tr).response), ["shivering", "none", "none", "none"]);
});

test("homeostasis: the graph curves pass through the values in the table", () => {
  for (const seed of SEEDS.slice(0, 200)) {
    const run = m.generate(seed);
    for (const tr of m.PARTS[1].concat(m.PARTS[4])) {
      const r = m.result(run, tr), curve = [];
      for (let t = 0; t <= 180; t += 5) curve.push(m.sugarAt(run, tr, t));
      assert.ok(Math.abs(Math.max(...curve) - r.peak) < 1, seed + " peak");
      assert.ok(Math.abs(m.sugarAt(run, tr, 180) - r.after) < 1, seed + " after");
      assert.equal(m.sugarAt(run, tr, 0), run.sugar);
    }
    for (const tr of m.PARTS[2]) {
      const curve = [];
      for (let t = 0; t <= 180; t += 5) curve.push(m.sugarAt(run, tr, t));
      assert.ok(Math.abs(Math.min(...curve) - m.result(run, tr).low) < 0.5, seed + " low");
    }
    for (const tr of m.PARTS[3].concat(m.PARTS[5])) {
      assert.ok(Math.abs(m.tempAt(run, tr, 60) * 10 - m.result(run, tr).temp) < 0.01, seed + " temp");
      assert.equal(m.tempAt(run, tr, 0), run.temp / 10);
    }
  }
});

test("homeostasis: the worksheet run, run 2026 and the other runs match the answer key", () => {
  const notes = teacherKey("homeostasis-lab");
  const ws = m.generate(1234), at = (run, n, key) => m.PARTS[n].map(tr => m.result(run, tr)[key]);
  assert.deepEqual([ws.sugar, ws.temp], [85, 370]);
  assert.ok(keyHas(notes, "Volunteer at rest: blood sugar 85 mg/dL, body temperature 37.0 °C."));
  const rows = [["1. Highest blood sugar (mg/dL)", at(ws, 1, "peak")], ["1. After 3 hours (mg/dL)", at(ws, 1, "after")],
    ["2. Lowest blood sugar (mg/dL)", at(ws, 2, "low")], ["3. Body temperature after 1 hour (°C)", at(ws, 3, "temp").map(m.degrees)],
    ["4. Highest blood sugar (mg/dL)", at(ws, 4, "peak")], ["4. After 3 hours (mg/dL)", at(ws, 4, "after")],
    ["4. In the normal range?", at(ws, 4, "inRange").map(x => x ? "Yes" : "No")],
    ["5. Body temperature after 1 hour (°C)", at(ws, 5, "temp").map(m.degrees)], ["5. In the normal range?", at(ws, 5, "inRange").map(x => x ? "Yes" : "No")]];
  for (const [label, values] of rows) { const row = "| " + label + " | " + values.join(" | ") + " |"; assert.ok(keyHas(notes, row), row); }
  assert.deepEqual(at(ws, 1, "peak"), [85, 100, 130, 115]);
  for (const seed of [1234, 2026, 1, 4, 5]) {
    const r = m.generate(seed);
    const row = "| " + seed + " | " + r.sugar + " | " + m.degrees(r.temp) + " | " + at(r, 4, "after").join(", ") + " | " + at(r, 5, "temp").map(m.degrees).join(", ") + " |";
    assert.ok(keyHas(notes, row), row);
  }
  const word = {up: ["↑ Higher", "↑ Warmer"], same: ["→ Same", "→ Same"], down: ["↓ Lower", "↓ Cooler"]};
  for (const n of [1, 2, 3, 4, 5]) {
    const text = "part " + n + " " + DIRS[n].map(d => word[d][n === 3 || n === 5 ? 1 : 0]).join(", ");
    assert.ok(keyHas(notes, text), text);
  }
});

test("homeostasis: seeds repeat exactly and the model uses no randomness of its own", () => {
  for (const seed of [0, 1, 42, 4294967295]) assert.deepEqual(m.generate(seed), m.generate(seed));
  assert.equal(m.generate(-1).seed, 4294967295);
  assert.equal(m.generate("17").seed, 17);
  assert.equal(m.normalizeSeed(""), null);
  assert.equal(m.normalizeSeed("abc"), null);
  assert.throws(() => m.generate("abc"));
  assert.throws(() => m.result(m.generate(1), {kind: "meal", meal: "feast", sensor: true}));
  for (const f of ["model.js", "lab.js", "labcheck.js", "data.js"]) {
    assert.doesNotMatch(read("homeostasis-lab/" + f), /Math\.random|Date\.|new Date|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  }
});

// ---- Text and page ------------------------------------------------------------------------------------------------
test("homeostasis: every English string in lab.js, index.html and the Lab check has Mexican Spanish with the same placeholders", () => {
  const es = data.copy.es, lab = read("homeostasis-lab/lab.js");
  const used = new Set();
  for (const match of lab.matchAll(/\b[tw]\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + match[1] + '"'));
  for (const match of lab.matchAll(/\bt\([^()"]*\?\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) { used.add(match[1]); used.add(match[2]); }
  Object.values(data.check.labels).forEach(x => used.add(x));
  data.check.questions.forEach(q => [q.title, q.question, q.explanation].concat(q.choices.map(c => c[1]), Object.values(q.feedback))
    .filter(lc.words).forEach(x => used.add(x)));
  assert.deepEqual([...used].filter(s => !Object.hasOwn(es, s)), []);
  const page = read("homeostasis-lab/index.html");
  const shared = require("../../shared/zsa-labkit.js").STRINGS.concat(["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."]);
  assert.deepEqual(Object.keys(es).filter(k => !used.has(k) && !page.includes(k.replace(/'/g, "&#39;")) && !page.includes(k) && !shared.includes(k)), []);
  const html = page.replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>|<!-- zsa-about -->[\s\S]*?<!-- \/zsa-about -->/g, "");
  const body = html.slice(html.indexOf("<body>"));
  const texts = [...body.matchAll(/>([^<>]+)</g)].map(x => x[1].trim()).filter(x => /[A-Za-z]{2}/.test(x) && x !== "ZornScience · CC BY-NC-SA 4.0");
  const labels = [...body.matchAll(/aria-label="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(texts.concat(labels).filter(s => !Object.hasOwn(es, s.replace(/&#39;/g, "'"))), []);
  for (const [en, sp] of Object.entries(es)) {
    const slots = s => Array.from(new Set(s.match(/\{\w+\}/g) || [])).sort().join();
    assert.equal(slots(sp), slots(en), en);
    assert.doesNotMatch(en + sp, /[–—]/, en);
    assert.doesNotMatch(sp, /\busted\b|\bvosotros\b|\d,\d/i, sp);
    assert.notEqual(sp.trim(), "", en);
  }
});

test("homeostasis: Style Kit, lesson and new Spanish terms are used, and are in SPANISH_TERMS.md", () => {
  const es = data.copy.es, all = Object.values(es).join(" ").toLowerCase();
  for (const term of ["homeostasis", "retroalimentación negativa", "glucosa", "número de ensayo", "ejemplo resuelto", "predicción", "receptor",
    "azúcar en la sangre", "rango normal", "insulina", "glucagón", "páncreas", "hígado", "escalofríos", "sudoración", "temperatura corporal",
    "ciclo de retroalimentación", "voluntario", "cuarto a"]) {
    assert.ok(all.includes(term), term);
  }
  assert.doesNotMatch(all, /\bsensor\b|tiritar|habitación/, "receptor, temblar and cuarto, not sensor, tiritar or habitación");
  assert.equal(es["Homeostasis Feedback Loop Lab"], "Laboratorio de homeostasis y retroalimentación");
  assert.equal(es["Lab check"], "Comprobación del laboratorio");
  const terms = read("SPANISH_TERMS.md");
  assert.match(terms, /## Homeostasis Feedback Loop Lab \(homeostasis-lab 1\.0\.0\)/);
  for (const term of ["Laboratorio de homeostasis y retroalimentación", "receptor", "azúcar en la sangre", "rango normal", "insulina / glucagón",
    "escalofríos (fuertes)", "sudoración (leve, abundante)", "temperatura corporal", "ciclo de retroalimentación"]) {
    assert.ok(terms.includes("| " + term), term);
  }
});

test("homeostasis: the design for low-reading freshmen and English learners is in place", () => {
  const lab = read("homeostasis-lab/lab.js");
  assert.match(lab, /\["up", "same", "down"\]\.forEach/);
  assert.match(lab, /disabled: !o\.value/);
  assert.equal((lab.match(/t\("Run the example trial \(Row 1\)"\)/g) || []).length, 1);
  const terms = lab.slice(lab.indexOf("const TERMS = ["), lab.indexOf("];", lab.indexOf("const TERMS = [")));
  const count = (terms.match(/^\s*\["/gm) || []).length;
  assert.ok(count >= 4 && count <= 6, String(count));
  for (const match of terms.matchAll(/w\("([^"]+)"\), w\("([^"]+)"\)/g)) {
    assert.ok(match[2].split(" ").length <= 16, "a short gloss: " + match[2]);
    assert.ok(Object.hasOwn(data.copy.es, match[1]), match[1]);
  }
  for (const n of [1, 2, 3, 4, 5]) assert.ok(m.PARTS[n].length - 1 >= 3 && m.PARTS[n].length <= 5, String(n));
  assert.ok(lab.includes('w("Only the meal changes. Everything else stays the same.")'));
});

test("homeostasis: no dashes in the lab's files and the page is wired like the other seeded labs", () => {
  for (const f of ["index.html", "lab.js", "data.js", "model.js", "labcheck.js", "lab.css", "README.md", "TESTING.md", "TEACHER_NOTES.md"]) {
    assert.doesNotMatch(read("homeostasis-lab/" + f), /[—–]/, f);
  }
  const html = read("homeostasis-lab/index.html");
  for (const asset of ["../shared/zsa-i18n.js", "../shared/zsa-labkit.js", "../shared/zsa-embed.js", "../shared/zsa-header.js",
    "../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "model.js", "data.js", "lab.js", "labcheck.js"]) {
    assert.ok(html.includes('src="' + asset + '?v=1.0.0"'), asset);
  }
  assert.deepEqual([...new Set([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]))], ["1.0.0"]);
  assert.ok(html.includes('href="../shared/zsa-labcheck.css?v=1.0.0"'));
  assert.ok(html.includes('href="../shared/zsa-about.css?v=1.0.0"'));
  assert.match(html, /<meta name="zsa-version" content="1\.0\.0">/);
  assert.match(read("homeostasis-lab/README.md"), /^Version: 1\.0\.0$/m);
  assert.match(read("homeostasis-lab/TESTING.md"), /^Version: 1\.0\.0$/m);
  assert.match(html, /connect-src 'none'/);
  assert.ok(html.indexOf('src="lab.js') < html.indexOf('src="labcheck.js'));
  assert.equal((html.match(/id="zsa-hm-check"/g) || []).length, 1);
  assert.match(html, /hreflang="es" href="https:\/\/activities\.zornscience\.org\/homeostasis-lab\/\?lang=es"/);
  const lab = read("homeostasis-lab/lab.js");
  assert.match(lab, /const LESSON = "https:\/\/zornscience\.org\/science\/biology\/unit-6-cells-and-homeostasis\/organ-systems\/";/);
  assert.doesNotMatch(lab, /type: "text"|"textarea"|inputmode|type: "checkbox"|type: "range"|type: "number"|"input"/);
  assert.match(read("index.html"), /<a href="homeostasis-lab\/">Homeostasis Feedback Loop Lab<\/a>/);
  assert.ok(Object.hasOwn(require("../../tools/seo-pages.js"), "homeostasis-lab"));
  assert.ok(require("../../tools/about-data.js").activities.includes("homeostasis-lab"));
  assert.equal(require("../../shared/zsa-codes.js").activity("homeostasis-lab").prefix, "HFLC");
});
