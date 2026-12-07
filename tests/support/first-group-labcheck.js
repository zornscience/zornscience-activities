// Shared checks for the four first-group Lab checks built on Dec 6, 2026 (Physics Graphing, Circuit Builder,
// Equipotential, Faraday): the question shape in English and Spanish, Spanish for every Lab check string, the registry
// entry and every first-try pattern, the example code in the docs, and the page wiring. Each lab's own test file adds
// the values its model gives.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const codes = require("../../shared/zsa-codes.js");
const read = f => fs.readFileSync(f, "utf8");

const LABELS = {title: "Lab check", progress: "Question {current} of {total}", setupButton: "Set up the lab",
  setupDone: "The lab is set up. Follow the question and use the lab controls.", check: "Check", show: "Show me",
  previous: "Previous", next: "Next", restart: "Start over", restarted: "Lab check started over. All answers are cleared.",
  correctChoice: "Correct answer", correct: "Correct. {explanation}", retry: "{feedback} Try again.",
  shown: "Answer shown. {explanation}", score: "{score} of {total} right on the first try.", completion: "Completion code",
  codeNote: "Paste this code into your Google Classroom assignment."};

// o: {slug, prefix, id, name, version, example, data, resolve(q, text), words, ids}
function shape(o) {
  const check = o.data.check, ES = o.data.copy.es, en = s => s, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
  assert.deepEqual(check.labels, LABELS);
  assert.deepEqual(check.questions.map(q => q.id), o.ids);
  for (const text of [en, es]) {
    for (const q of check.questions) {
      const r = o.resolve(q, text), name = q.id + (text === es ? " es" : "");
      assert.equal(r.choices.length, 4, name);
      assert.equal(r.choices.filter(c => c[2] === null).length, 1, name);
      assert.equal(r.choices.find(c => c[2] === null)[0], "right", name);
      assert.equal(new Set(r.choices.map(c => c[0])).size, 4, name);
      assert.equal(new Set(r.choices.map(c => c[1])).size, 4, name + ": four different values");
      assert.deepEqual(Object.keys(r.feedback).sort(), r.choices.filter(c => c[2] !== null).map(c => c[2]).sort(), name);
      const all = [r.title, r.question, r.explanation].concat(r.choices.map(c => c[1]), Object.values(r.feedback)).join(" ");
      assert.doesNotMatch(all, /\{\w+\}/, name + " has no unfilled slot");
      assert.doesNotMatch(all, /[–—]/, name);
      assert.doesNotMatch(all, /\d,\d/, name + " keeps the decimal point");
      assert.doesNotMatch(all, /NaN|undefined/, name);
      const right = r.choices.find(c => c[2] === null)[1];
      Object.values(r.feedback).forEach(fb => assert.ok(!fb.includes(right), name + " feedback gives away the answer: " + fb));
    }
  }
}

function spanish(o) {
  const check = o.data.check, ES = o.data.copy.es;
  const strings = [].concat(Object.values(check.labels),
    ...check.questions.map(q => [q.title, q.question, q.explanation, ...q.choices.map(c => c[1]), ...Object.values(q.feedback)]));
  const slotsOf = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const s of strings.filter(o.words)) {
    assert.ok(Object.hasOwn(ES, s), "Spanish for: " + s);
    assert.equal(slotsOf(ES[s]), slotsOf(s), s);
    assert.notEqual(ES[s], s, s);
    assert.doesNotMatch(ES[s], /\busted(es)?\b|vosotros|\bvuestr/i, s);
  }
  // The shared labels say exactly what the other Lab checks say.
  const calorimetry = require("../../calorimetry-lab/data.js");
  for (const s of Object.values(check.labels)) assert.equal(ES[s], calorimetry.copy.es[s], s);
  // No key appears twice in data.js (a second copy would silently win).
  const keys = [...read(o.slug + "/data.js").matchAll(/^\s*("(?:[^"\\]|\\.)*")\s*:/gm)].map(m => JSON.parse(m[1]));
  const seen = new Set(), twice = keys.filter(k => seen.has(k) || !seen.add(k));
  assert.deepEqual(twice, []);
}

function registry(o) {
  const check = o.data.check, spec = codes.activity(o.prefix);
  assert.equal(spec.id, o.id); assert.equal(spec.slug, o.slug); assert.equal(spec.setting, "Lab check");
  assert.equal(spec.name, o.name); assert.equal(spec.maxItems, 5);
  assert.equal(codes.activity(o.slug).prefix, o.prefix);
  assert.equal(codes.activity(o.id).prefix, o.prefix);
  assert.deepEqual(spec.stats, check.questions.map(q => [q.id, q.title]));
  assert.deepEqual(spec.totals, check.questions.map(q => [q.id]));
  assert.equal(codes.payloadLength(spec), 13);
  const version = read(o.slug + "/index.html").match(/<meta name="zsa-version" content="([\d.]+)">/)[1];
  assert.equal(version, o.version);
  for (let mask = 0; mask < 32; mask++) {
    const totals = {}, results = {};
    let score = 0;
    check.questions.forEach((q, i) => { totals[q.id] = 1; results[q.id] = (mask >> i) & 1; score += results[q.id]; });
    for (let show = 0; show <= 5 - score; show++) {
      const code = codes.encode({activity: o.prefix, version, day: 339, items: 5, totals, results, show, hints: 0});
      const d = codes.checkText("Student\t" + code, 8191)[0].result;
      assert.equal(d.status, "valid"); assert.equal(d.activity.prefix, o.prefix); assert.equal(d.activity.id, o.id);
      assert.equal(d.show, show); assert.equal(d.items, 5); assert.equal(d.version, version.split(".").slice(0, 2).join("."));
      assert.equal(d.date, "2026-12-06");
      assert.deepEqual(Object.fromEntries(d.stats.map(st => [st.key, st.correct])), results);
    }
  }
  for (const f of ["TEACHERS.md", "shared/README.md"]) assert.ok(read(f).includes("`" + o.example + "`"), f);
  assert.equal(codes.decode(o.example, 8191).status, "valid");
  // The prefix is not the start of another prefix, and no other prefix starts it.
  for (const a of codes.ACTIVITIES) if (a.prefix !== o.prefix) assert.ok(a.prefix.indexOf(o.prefix) !== 0 && o.prefix.indexOf(a.prefix) !== 0, a.prefix);
}

// The page loads the shared Lab check files after the lab, every asset at the page version, and has one mount.
function wiring(o) {
  const html = read(o.slug + "/index.html"), adapter = read(o.slug + "/labcheck.js");
  for (const f of ["../shared/zsa-codes.js", "../shared/zsa-labcheck.js", "labcheck.js", "../shared/zsa-labcheck.css"]) assert.ok(html.includes('"' + f + "?v=" + o.version), f);
  assert.ok(html.indexOf("lab.js?v") < html.indexOf("labcheck.js?v"));
  assert.equal(html.split('id="' + o.mount + '"').length, 2, "one mount");
  assert.equal([...html.matchAll(/\?v=([\d.]+)/g)].map(x => x[1]).filter((v, i, a) => a.indexOf(v) === i).join(), o.version);
  assert.match(adapter, new RegExp('activity: "' + o.prefix + '"'));
  assert.match(adapter, /!== "1"\) return;/, "no Lab check without ?check=1");
  assert.doesNotMatch(adapter, /innerHTML|Math\.random/);
  assert.match(read(o.slug + "/README.md"), new RegExp("^Version: " + o.version.replace(/\./g, "\\.") + "$", "m"));
}

module.exports = {LABELS, shape, spanish, registry, wiring};
