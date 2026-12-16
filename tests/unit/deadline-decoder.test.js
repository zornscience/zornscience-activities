// Deadline Decoder: the pure model (reading dates, day counts, what each kind of deadline means, the plan and its
// warnings, the example) and the English and Spanish strings. Expected dates are worked by hand in the comments.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const model = require("../../deadline-decoder/model.js");

const DIR = path.join(__dirname, "..", "..", "deadline-decoder");
function loadCopy() {
  let value;
  const root = {addEventListener(name, handler) { handler({detail: {receive(v) { value = v; }}}); }};
  vm.runInNewContext(fs.readFileSync(path.join(DIR, "copy.js"), "utf8"), {document: {querySelector() { return root; }}});
  return value;
}
function entry(type, dates, name) {
  const e = model.blank(name || "Test");
  e.type = type;
  Object.assign(e.dates, dates);
  return e;
}

test("dd: dates are read the way a date field and a student write them", () => {
  [["", null], ["  ", null], ["2026-11-01", "2026-11-01"], ["2026-1-5", "2026-01-05"], ["11/1/2026", "2026-11-01"],
    ["02/29/2028", "2028-02-29"], ["2000-01-01", "2000-01-01"], ["2100-12-31", "2100-12-31"]]
    .forEach(([text, value]) => assert.deepEqual(model.parseDate(text), {value, error: null}, JSON.stringify(text)));
  [["2026-02-30", "invalid"], ["2027-02-29", "invalid"], ["2026-13-01", "invalid"], ["2026-00-10", "invalid"], ["Nov 1", "invalid"],
    ["1999-12-31", "range"], ["2101-01-01", "range"], ["11/31/2026", "invalid"]]
    .forEach(([text, error]) => assert.deepEqual(model.parseDate(text), {value: null, error}, JSON.stringify(text)));
});

test("dd: day counts and date arithmetic across months, years and leap days", () => {
  assert.equal(model.daysBetween("2026-12-08", "2026-12-08"), 0);
  assert.equal(model.daysBetween("2026-12-08", "2026-12-15"), 7);
  assert.equal(model.daysBetween("2026-12-15", "2026-12-08"), -7);
  // Dec 8 to Dec 31 is 23 days, then 31 (Jan) + 28 (Feb) + 31 (Mar) + 30 (Apr) + 1 (May 1) = 121, so 144.
  assert.equal(model.daysBetween("2026-12-08", "2027-05-01"), 144);
  assert.equal(model.daysBetween("2027-02-28", "2027-03-01"), 1);
  assert.equal(model.daysBetween("2028-02-28", "2028-03-01"), 2);
  assert.equal(model.addDays("2026-11-01", -21), "2026-10-11");
  assert.equal(model.addDays("2026-11-01", -28), "2026-10-04");
  assert.equal(model.addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(model.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(model.addDays("2028-03-01", -1), "2028-02-29");
});

test("dd: dates are written Nov 1, 2026 in English and 1 de noviembre de 2026 in Spanish", () => {
  assert.equal(model.formatDate("2026-11-01", "en"), "Nov 1, 2026");
  assert.equal(model.formatDate("2027-05-01", "es"), "1 de mayo de 2027");
  assert.equal(model.formatDate("2026-12-15", "es"), "15 de diciembre de 2026");
  assert.equal(model.formatDate("2027-01-05", "en"), "Jan 5, 2027");
  assert.deepEqual(model.when(0), {key: "today"});
  assert.deepEqual(model.when(1), {key: "tomorrow"});
  assert.deepEqual(model.when(-1), {key: "yesterday"});
  assert.deepEqual(model.when(12), {key: "in", n: 12});
  assert.deepEqual(model.when(-12), {key: "ago", n: 12});
  assert.equal(model.when(null), null);
});

test("dd: only Early Decision and Early Decision II are binding; Restrictive Early Action is limited; the rest are not binding", () => {
  const kinds = {};
  model.TYPE_LIST.forEach((t) => { kinds[t] = model.TYPES[t].kind; });
  assert.deepEqual(kinds, {ea: "nonbinding", rea: "limited", ed: "binding", ed2: "binding", regular: "nonbinding", rolling: "nonbinding", priority: "nonbinding"});
  assert.equal(model.TYPE_LIST.length, 7);
});

test("dd: a plan lists the steps in date order, with our own advice marked suggested", () => {
  // Early Decision, apply Nov 1: check at Oct 4 (28 days before), counselor at Oct 11 (21 days before), apply Nov 1,
  // aid Nov 15, decision Dec 15, deposit Jan 5. Today is Oct 20, so: Oct 4 is 16 days ago, Nov 1 is 12 days away.
  const p = model.plan(entry("ed", {apply: "2026-11-01", aid: "2026-11-15", hear: "2026-12-15", reply: "2027-01-05"}), "2026-10-20");
  assert.deepEqual(p.steps.map((s) => [s.key, s.date, s.suggested, s.days]), [
    ["check", "2026-10-04", true, -16], ["prep", "2026-10-11", true, -9], ["apply", "2026-11-01", false, 12],
    ["aid", "2026-11-15", false, 26], ["hear", "2026-12-15", false, 56], ["afford", "2026-12-15", true, 56], ["reply", "2027-01-05", false, 77]]);
  assert.equal(p.kind, "binding");
  assert.deepEqual(p.warnings, []);
  // Without a decision date, the affordability step falls 7 days before the reply deadline; with neither date there is none.
  assert.deepEqual(model.plan(entry("ed2", {reply: "2027-01-05"}), "2026-10-20").steps.map((s) => [s.key, s.date]), [["afford", "2026-12-29"], ["reply", "2027-01-05"]]);
  assert.deepEqual(model.plan(entry("ed", {apply: "2026-11-01"}), "2026-10-20").steps.map((s) => s.key), ["check", "prep", "apply"]);
  // A not binding kind has no price check step and no affordability step.
  assert.deepEqual(model.plan(entry("ea", {apply: "2026-11-15", hear: "2027-01-31", reply: "2027-05-01"}), "2026-10-20").steps.map((s) => s.key), ["prep", "apply", "hear", "reply"]);
  const q = model.plan(entry("ea", {apply: "2026-11-15"}), "2026-10-20");
  assert.deepEqual(q.steps.map((s) => s.key), ["prep", "apply"]);
  // No application date: only the dates that were typed.
  const r = model.plan(entry("rolling", {reply: "2027-05-01"}), "2026-10-20");
  assert.deepEqual(r.steps.map((s) => s.key), ["reply"]);
  // Without today's date there are no day counts.
  assert.equal(model.plan(entry("ea", {apply: "2026-11-15"}), "").steps[0].days, null);
});

test("dd: dates in the wrong order and a passed deadline each get a warning", () => {
  const codes = (e, today) => model.plan(e, today).warnings.map((w) => w.code);
  assert.deepEqual(codes(entry("ea", {apply: "2026-11-15", hear: "2026-11-01"}), "2026-10-01"), ["hear-before-apply"]);
  assert.deepEqual(codes(entry("ea", {hear: "2027-01-31", reply: "2027-01-01"}), "2026-10-01"), ["reply-before-hear"]);
  assert.deepEqual(codes(entry("ea", {apply: "2026-11-15", reply: "2026-11-01"}), "2026-10-01"), ["reply-before-apply"]);
  // With a decision date, a reply before the application is reported once, as reply before decision plus hear before apply.
  assert.deepEqual(codes(entry("ea", {apply: "2026-11-15", hear: "2026-11-20", reply: "2026-11-01"}), "2026-10-01"), ["reply-before-hear"]);
  assert.deepEqual(codes(entry("ea", {apply: "2026-11-15"}), "2026-11-16"), ["apply-passed"]);
  assert.deepEqual(codes(entry("ea", {apply: "2026-11-15"}), "2026-11-15"), []);
  assert.deepEqual(codes(entry("ea", {apply: "2026-11-15"}), ""), []);
  assert.deepEqual(codes(entry("ea", {apply: "2026-11-15", hear: "2026-11-15"}), "2026-10-01"), []);
});

test("dd: a date that cannot be read is named and left out of the plan", () => {
  const p = model.plan(entry("ea", {apply: "2026-02-30", reply: "2027-05-01"}), "2026-10-01");
  assert.deepEqual(p.incomplete, [{field: "apply", error: "invalid"}]);
  assert.deepEqual(p.steps.map((s) => s.key), ["reply"]);
});

test("dd: the merged timeline sorts by date, then by step, then by college, and finds the next real deadline", () => {
  const list = [
    entry("ed", {apply: "2026-11-01", reply: "2027-01-05"}, "A"),
    entry("ea", {apply: "2026-11-01", reply: "2027-05-01"}, "B")];
  const s = model.summary(list, "2026-10-15");
  assert.deepEqual(s.timeline.map((x) => x.entry + x.key), ["0check", "0prep", "1prep", "0apply", "1apply", "0afford", "0reply", "1reply"]);
  // Today is Oct 15: the Oct 4 and Oct 11 suggestions are past, and the next real deadline is A's application on Nov 1.
  assert.equal(s.next.key, "apply");
  assert.equal(s.next.entry, 0);
  assert.equal(s.next.days, 17);
  assert.equal(s.hasDates, true);
  assert.equal(s.allPassed, false);
  // A suggested step is never the next deadline: on Oct 3 the first suggestion (Oct 4) is ahead, but the next real one is Nov 1.
  assert.equal(model.summary(list, "2026-10-03").next.key, "apply");
  // After every date, nothing is next and every date has passed. With no dates typed, there is no plan.
  const done = model.summary(list, "2027-06-01");
  assert.equal(done.next, null);
  assert.equal(done.allPassed, true);
  const none = model.summary([model.blank()], "2026-10-15");
  assert.equal(none.hasDates, false);
  assert.equal(none.allPassed, false);
  assert.equal(model.summary(list, "").next, null);
});

test("dd: warnings that involve several colleges", () => {
  const codes = (types) => model.summary(types.map((t) => entry(t, {})), "2026-10-01").cross.map((c) => c.code);
  assert.deepEqual(codes(["ed", "ed"]), ["two-ed"]);
  assert.deepEqual(codes(["ed2", "ed2"]), ["two-ed2"]);
  assert.deepEqual(codes(["ed", "ed2"]), ["ed-ed2"]);
  assert.deepEqual(codes(["rea", "ea"]), ["rea-conflict"]);
  assert.deepEqual(codes(["rea", "ed"]), ["rea-conflict"]);
  assert.deepEqual(codes(["rea", "regular"]), []);
  assert.deepEqual(codes(["rea"]), []);
  assert.deepEqual(codes(["ed", "ea", "regular", "rolling", "priority"]), []);
});

test("dd: the example teaches three kinds, with a cycle that follows today's date", () => {
  const ex = model.example("2026-12-08");
  assert.deepEqual(ex.map((e) => e.type), ["ed", "ea", "priority"]);
  assert.equal(ex[0].dates.apply, "2026-11-01");
  assert.equal(ex[0].dates.reply, "2027-01-05");
  assert.equal(ex[1].dates.reply, "2027-05-01");
  // Before July, the example uses the fall before; from July, the fall ahead.
  assert.equal(model.example("2027-03-10")[0].dates.apply, "2026-11-01");
  assert.equal(model.example("2027-07-01")[0].dates.apply, "2027-11-01");
  assert.equal(model.example("2027-06-30")[0].dates.apply, "2026-11-01");
  // On Dec 8, 2026: the Early Decision decision (Dec 15) is the next real deadline, 7 days away.
  const s = model.summary(ex, "2026-12-08");
  assert.equal(s.next.entry, 0);
  assert.equal(s.next.key, "hear");
  assert.equal(s.next.days, 7);
  assert.deepEqual(s.cross, []);
  // The example's names go through the translator it is given.
  assert.equal(model.example("2026-12-08", (x) => x.toUpperCase())[2].name, "EXAMPLE STATE UNIVERSITY");
});

test("dd: the model is pure (no clock, randomness, storage or network)", () => {
  const src = fs.readFileSync(path.join(DIR, "model.js"), "utf8");
  const sandbox = {module: {exports: {}}, Math: Object.create(Math), Date: class { constructor() { throw new Error("clock"); } static now() { throw new Error("clock"); } }};
  sandbox.Math.random = () => { throw new Error("Math.random"); };
  vm.runInNewContext(src, sandbox);
  const alt = sandbox.module.exports;
  assert.equal(JSON.stringify(alt.summary(alt.example("2026-12-08"), "2026-12-08")), JSON.stringify(model.summary(model.example("2026-12-08"), "2026-12-08")));
  ["deadline-decoder.js", "model.js", "copy.js"].forEach((f) => {
    const s = fs.readFileSync(path.join(DIR, f), "utf8");
    assert.doesNotMatch(s, /localStorage|sessionStorage|indexedDB|document\.cookie|fetch\s*\(|XMLHttpRequest|sendBeacon|history\.(push|replace)State/, f);
  });
  // Only the page script reads the clock, once, to fill in today's date.
  assert.doesNotMatch(fs.readFileSync(path.join(DIR, "model.js"), "utf8"), /new Date|Date\.now/);
  assert.equal((fs.readFileSync(path.join(DIR, "deadline-decoder.js"), "utf8").match(/new Date\(/g) || []).length, 1);
});

test("dd: every string the page uses has Mexican Spanish, with the same placeholders and no dashes", () => {
  const copy = loadCopy();
  assert.equal(copy.title, "Deadline Decoder");
  const es = copy.es;
  Object.keys(es).forEach((k) => {
    const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(ph(es[k]), ph(k), "placeholders: " + k);
    assert.doesNotMatch(es[k], /[–—]/, k);
    assert.ok(es[k].trim(), "empty Spanish for " + k);
  });
  const js = fs.readFileSync(path.join(DIR, "deadline-decoder.js"), "utf8");
  const used = new Set();
  for (const m of js.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + m[1] + '"'));
  for (const m of js.matchAll(/:\s*"([A-Z][^"]+)"/g)) used.add(m[1]);
  for (const m of js.matchAll(/^\s+"[a-z-]+":\s*"([^"]+)"/gm)) used.add(m[1]);
  for (const m of js.matchAll(/\n\s+(?:ea|rea|ed|ed2|regular|rolling|priority|check|prep|apply|aid|hear|afford|reply):\s*"([^"]+)"/g)) used.add(m[1]);
  for (const m of js.matchAll(/^\s+(?:ea|rea|ed|ed2|regular|rolling|priority): \["([^"]+)",\s*"([^"]+)"\]/gm)) { used.add(m[1]); used.add(m[2]); }
  for (const m of js.matchAll(/^\s+(?:ea|rea|ed|ed2|regular|rolling|priority): \["([^"]+)",$/gm)) used.add(m[1]);
  for (const m of js.matchAll(/^\s+"([^"]+)"\],?$/gm)) used.add(m[1]);
  for (const m of js.matchAll(/^\s+"([^"]+)"[,\]]/gm)) used.add(m[1]);
  ["Early Action", "Restrictive Early Action", "Early Decision", "Early Decision II", "Regular Decision", "Rolling admission", "Priority deadline",
    "Binding", "Not binding", "Not binding, with limits", "today", "tomorrow", "yesterday", "in {n} days", "{n} days ago", " and "].forEach((s) => used.add(s));
  model.example("2026-12-08").forEach((e) => used.add(e.name));
  used.forEach((s) => { if (/^[a-z-]+$/.test(s) && !["today", "tomorrow", "yesterday"].includes(s)) return; assert.ok(Object.hasOwn(es, s), "missing Spanish: " + s); });
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8").replace(/<!-- zsa-about -->[\s\S]*<!-- \/zsa-about -->/, "")
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, "").replace(/<head>[\s\S]*<\/head>/, "");
  const texts = html.split(/<[^>]+>/).map((s) => s.trim().replace(/&quot;/g, "\"")).filter((s) => /[A-Za-z]{2}/.test(s));
  const skip = new Set(["ZornScience", "CC BY-NC-SA 4.0"]);
  texts.forEach((s) => { if (!skip.has(s)) assert.ok(Object.hasOwn(es, s), "missing Spanish for page text: " + s); });
  for (const m of html.matchAll(/aria-label="([^"]+)"/g)) assert.ok(Object.hasOwn(es, m[1]), "missing Spanish for aria-label: " + m[1]);
  // The strings Spanish has but nothing uses would be dead weight.
  const all = js + fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  Object.keys(es).forEach((k) => { if (k !== "Deadline Decoder" && k !== " and ") assert.ok(all.includes(k.replace(/"/g, "&quot;")) || all.includes(JSON.stringify(k).slice(1, -1)) || model.example("2026-12-08").some((e) => e.name === k) || ["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C.", "Email", "Close", "Share", "Instructions", "today", "tomorrow", "yesterday", "in {n} days", "{n} days ago"].includes(k), "unused Spanish: " + k); });
});

test("dd: Spanish for the Early Decision family follows the Style Kit and keeps the English name", () => {
  const es = loadCopy().es;
  assert.match(es["Early Action"], /^Acción Temprana \(Early Action\)$/);
  assert.match(es["Early Decision"], /^Decisión Temprana \(Early Decision\)$/);
  assert.match(es["Regular Decision"], /^Decisión Regular/);
  assert.match(es["Rolling admission"], /^Admisión continua/);
  assert.equal(es["Binding"], "Vinculante");
  assert.equal(es["Not binding"], "No vinculante");
  // The Early Decision affordability step uses the Style Kit v1.143 wording from the Four-Year Colleges page.
  const afford = es["Compare the aid award with your net price before you reply. If it is not enough, ask how the college's release procedure works and read your own college agreement."];
  assert.match(afford, /procedimiento para liberarte del compromiso/);
  assert.match(afford, /acuerdo de tu universidad/);
});
