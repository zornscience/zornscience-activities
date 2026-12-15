// Recall Check: the pure model (the timer's seconds and milestones, word counts, the Big Idea summary, the copied text),
// proof that the writing is never stored or sent, the optional card's wording rules, and the English and Spanish strings.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const model = require("../../recall-check/model.js");

const DIR = path.join(__dirname, "..", "..", "recall-check");
const read = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
function loadCopy() {
  let value;
  const root = {addEventListener(name, handler) { handler({detail: {receive(v) { value = v; }}}); }};
  vm.runInNewContext(read("copy.js"), {document: {querySelector() { return root; }}});
  return value;
}

test("rc: the timer counts down 120 seconds in whole seconds and never goes below 0 or above 120", () => {
  assert.equal(model.TOTAL_SECONDS, 120);
  assert.equal(model.secondsLeft(0), 120);
  assert.equal(model.secondsLeft(999), 120);
  assert.equal(model.secondsLeft(1000), 119);
  assert.equal(model.secondsLeft(60000), 60);
  assert.equal(model.secondsLeft(119999), 1);
  assert.equal(model.secondsLeft(120000), 0);
  assert.equal(model.secondsLeft(10 * 60 * 1000), 0);
  [-5, NaN, undefined, "x"].forEach((bad) => assert.equal(model.secondsLeft(bad), 120, String(bad)));
  assert.equal(model.format(120), "2:00");
  assert.equal(model.format(119), "1:59");
  assert.equal(model.format(61), "1:01");
  assert.equal(model.format(60), "1:00");
  assert.equal(model.format(9), "0:09");
  assert.equal(model.format(0), "0:00");
  assert.equal(model.format(-3), "0:00");
  assert.equal(model.format(500), "2:00");
});

test("rc: the spoken milestones are one minute, 30 seconds and time up, each once", () => {
  assert.equal(model.milestone(120, 119), null);
  assert.equal(model.milestone(61, 60), 60);
  assert.equal(model.milestone(60, 59), null);
  assert.equal(model.milestone(31, 30), 30);
  assert.equal(model.milestone(1, 0), 0);
  assert.equal(model.milestone(0, 0), null);
  // A tab that slept past a mark still gets the first mark it crossed.
  assert.equal(model.milestone(100, 20), 60);
  // Counting the whole way down gives exactly three announcements.
  let heard = [];
  for (let left = 120; left > 0; left--) { const m = model.milestone(left, left - 1); if (m !== null) heard.push(m); }
  assert.deepEqual(heard, [60, 30, 0]);
});

test("rc: words are counted by what is between spaces, in any language", () => {
  assert.equal(model.wordCount(""), 0);
  assert.equal(model.wordCount("   \n\t "), 0);
  assert.equal(model.wordCount(undefined), 0);
  assert.equal(model.wordCount("atoms"), 1);
  assert.equal(model.wordCount("  Atoms   have\nprotons.  "), 3);
  assert.equal(model.wordCount("H2O and don't"), 3);
  assert.equal(model.wordCount("Los átomos tienen protones"), 4);
});

test("rc: Big Ideas to compare stay between 1 and 6, starting at 3", () => {
  assert.equal(model.START_IDEAS, 3);
  assert.equal(model.clampIdeas(0), 1);
  assert.equal(model.clampIdeas(3), 3);
  assert.equal(model.clampIdeas(9), 6);
  assert.equal(model.clampIdeas("4"), 4);
  assert.equal(model.clampIdeas("nope"), 3);
});

test("rc: the summary counts ratings and says what to do next", () => {
  const none = model.summarize(["", "", ""]);
  assert.deepEqual(none, {total: 3, full: 0, part: 0, missed: 0, rated: 0, done: false});
  assert.equal(model.advice(none), "none");
  const some = model.summarize(["full", "", "part"]);
  assert.deepEqual(some, {total: 3, full: 1, part: 1, missed: 0, rated: 2, done: false});
  assert.equal(model.advice(some), "some");
  const fix = model.summarize(["full", "missed", "part"]);
  assert.deepEqual(fix, {total: 3, full: 1, part: 1, missed: 1, rated: 3, done: true});
  assert.equal(model.advice(fix), "fix");
  const all = model.summarize(["full", "full"]);
  assert.equal(all.done, true);
  assert.equal(model.advice(all), "all");
  // Anything that is not a rating does not count.
  assert.equal(model.summarize(["full", "great", null]).rated, 1);
  assert.equal(model.summarize([]).done, false);
});

test("rc: the copied text has the recall, then the fixes, each under its heading, and nothing for empty boxes", () => {
  const h = {recall: "What I remember", fix: "What I missed"};
  assert.equal(model.copyText("", "", h), "");
  assert.equal(model.copyText("  ", "\n", h), "");
  assert.equal(model.copyText(" Atoms are small. ", "", h), "What I remember\nAtoms are small.");
  assert.equal(model.copyText("A", "B", h), "What I remember\nA\n\nWhat I missed\nB");
  assert.equal(model.copyText("", "B", h), "What I missed\nB");
});

test("rc: the model is pure (no clock, randomness, storage or network)", () => {
  const src = read("model.js");
  const sandbox = {module: {exports: {}}, Math: Object.create(Math), Date: class { constructor() { throw new Error("clock"); } static now() { throw new Error("clock"); } }};
  sandbox.Math.random = () => { throw new Error("Math.random"); };
  vm.runInNewContext(src, sandbox);
  assert.equal(sandbox.module.exports.secondsLeft(30000), 90);
  assert.doesNotMatch(src, /new Date|Date\.now|Math\.random/);
});

test("rc: the writing is never stored, sent or put in the address (and the page cannot connect anywhere)", () => {
  // Every script of the activity, and the page, are checked for storage, network, address and cookie APIs.
  const banned = /localStorage|sessionStorage|indexedDB|caches\.|document\.cookie|\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\.share|history\.(push|replace)State|location\.(hash|search|href|assign|replace)\s*=|\.submit\s*\(|new Image\b|postMessage|\.cookie\b/;
  ["model.js", "copy.js", "recall-check.js", "index.html"].forEach((f) => assert.doesNotMatch(read(f), banned, f));
  // The only clock reads are the timer's: Date.now, twice, and no Date object.
  const js = read("recall-check.js");
  assert.equal((js.match(/Date\.now\(\)/g) || []).length, 2);
  assert.doesNotMatch(js, /new Date/);
  // The text boxes never leave the page: no form, no name that a form could send, spellcheck off so a browser's cloud
  // spelling service is not handed the text, and the page's policy blocks every connection.
  const html = read("index.html");
  assert.doesNotMatch(html, /<form\b/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /form-action 'none'/);
  const boxes = html.match(/<textarea\b[^>]*>/g);
  assert.equal(boxes.length, 2);
  boxes.forEach((b) => { assert.match(b, /spellcheck="false"/); assert.match(b, /autocomplete="off"/); assert.doesNotMatch(b, /\bname=/); });
  // The only thing read from the address is ?from=, and only a zornscience.org page is ever linked.
  assert.deepEqual([...js.matchAll(/\.get\("(\w+)"\)/g)].map((m) => m[1]), ["from"]);
  assert.match(js, /hostname !== "zornscience\.org"/);
});

test("rc: the card is optional and its words never say tracking", () => {
  ["index.html", "copy.js", "recall-check.js", "model.js", "recall-check.css", "README.md", "TESTING.md"].forEach((f) => {
    assert.doesNotMatch(read(f), /\btrack(ing|er|ed|s)?\b|seguimiento|rastre/i, f);
    assert.doesNotMatch(read(f), /[–—]/, f + " has no dashes");
  });
  assert.match(read("index.html"), /<strong>This is optional\.<\/strong>/);
  assert.equal(loadCopy().es["This is optional."], "Esto es opcional.");
  assert.doesNotMatch(read("index.html"), /localStorage|score|grade|points/i);
});

test("rc: every string in the page and its script has Mexican Spanish, with the same placeholders and no dashes", () => {
  const copy = loadCopy();
  assert.equal(copy.title, "Recall Check");
  const es = copy.es;
  Object.keys(es).forEach((k) => {
    const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(ph(es[k]), ph(k), "placeholders: " + k);
    assert.ok(es[k].trim(), "empty Spanish for " + k);
  });
  const js = read("recall-check.js");
  const used = new Set();
  for (const m of js.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + m[1] + '"'));
  for (const m of js.matchAll(/\["(?:full|part|missed)", "([^"]+)"\]/g)) used.add(m[1]);
  used.add("0 words"); used.add("1 word"); used.add("{n} words");
  used.forEach((s) => assert.ok(Object.hasOwn(es, s), "missing Spanish: " + s));
  const html = read("index.html").replace(/<!-- zsa-about -->[\s\S]*<!-- \/zsa-about -->/, "").replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, "").replace(/<head>[\s\S]*<\/head>/, "");
  const texts = html.split(/<[^>]+>/).map((s) => s.trim().replace(/&quot;/g, "\"")).filter((s) => /[A-Za-z]{2}/.test(s));
  const skip = new Set(["ZornScience", "CC BY-NC-SA 4.0"]);
  texts.forEach((s) => { if (!skip.has(s)) assert.ok(Object.hasOwn(es, s), "missing Spanish for page text: " + s); });
  for (const m of html.matchAll(/aria-label="([^"]+)"/g)) assert.ok(Object.hasOwn(es, m[1]), "missing Spanish for aria-label: " + m[1]);
  // The Spanish that nothing uses would be dead weight.
  const all = js + read("index.html");
  const always = ["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C.", "Email", "Close", "Share", "Instructions", "Pause", "Resume"];
  Object.keys(es).forEach((k) => assert.ok(always.includes(k) || all.includes(k.replace(/"/g, "&quot;")) || all.includes(JSON.stringify(k).slice(1, -1)), "unused Spanish: " + k));
});

test("rc: Spanish follows the Style Kit: ideas clave, cronómetro and tú", () => {
  const es = loadCopy().es;
  assert.equal(es["Big Idea {n}"], "Idea clave {n}");
  assert.match(es["Reset timer"], /cronómetro/);
  assert.match(es["2. Compare with the Big Ideas"], /ideas clave/);
  Object.values(es).forEach((v) => { assert.doesNotMatch(v, /\busted\b|\bvosotros\b|\btu\b.*\bvuestr/i); assert.doesNotMatch(v, /\d,\d/); });
  assert.equal(es["Recall Check"], "Recuerda lo aprendido");
});
