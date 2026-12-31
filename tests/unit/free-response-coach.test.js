// Free-Response Coach: the question data (built from tools/src/, same shape in both languages, every point with an
// earning answer, a near miss and a reason), the calculations worked out again from the numbers in each question, the
// figures, the pure model, the screen strings, and proof that the writing is never stored or sent.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {execFileSync} = require("node:child_process");
const model = require("../../free-response-coach/model.js");
const copy = require("../../free-response-coach/copy.js");

const DIR = path.join(__dirname, "..", "..", "free-response-coach");
const read = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
// Runs a browser file and returns what it hands over on its one-use event.
function load(file, extra) {
  let value;
  const root = {addEventListener(name, handler) { handler({detail: {receive(v) { value = v; }}}); }};
  vm.runInNewContext(read(file), {document: Object.assign({querySelector() { return root; }}, extra)});
  return value;
}
const DATA = {};
["chem", "bio", "phys"].forEach((c) => { DATA[c] = JSON.parse(JSON.stringify(load("data-" + c + ".js"))); });
const ALL = [].concat(DATA.chem, DATA.bio, DATA.phys);
const byId = (id) => ALL.find((q) => q.id === id);
const part = (id, name) => byId(id).en.parts.find((p) => p.id === name);
const isFig = (v) => typeof v === "object" && v !== null && !!v.fig;

test("frc: the data files are exactly what tools/build-data.js writes from tools/src/", () => {
  execFileSync(process.execPath, [path.join(DIR, "tools", "build-data.js"), "--check"], {stdio: "pipe"});
});

test("frc: one question for each unit: 9 AP Chemistry, 8 AP Biology, 8 AP Physics 1, with 176 points", () => {
  assert.deepEqual(DATA.chem.map((q) => q.id), [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => "chem" + n));
  assert.deepEqual(DATA.bio.map((q) => q.id), [1, 2, 3, 4, 5, 6, 7, 8].map((n) => "bio" + n));
  assert.deepEqual(DATA.phys.map((q) => q.id), [1, 2, 3, 4, 5, 6, 7, 8].map((n) => "phys" + n));
  const points = (list) => list.map((q) => model.points(q.en).length);
  assert.deepEqual(points(DATA.chem), [4, 4, 10, 4, 10, 4, 4, 10, 4]);
  assert.deepEqual(points(DATA.phys), [10, 12, 8, 10, 10, 8, 12, 10]);
  assert.equal(points(ALL).reduce((a, b) => a + b, 0), 176);
  ALL.forEach((q) => {
    assert.equal(q.unit, Number(q.id.replace(/\D/g, "")), q.id);
    assert.match(q.url, /^https:\/\/zornscience\.org\/science\/(ap-chemistry|college-biology|physics-1)\/unit-\d-[a-z-]+\/$/);
    assert.ok(q.minutes >= 9 && q.minutes <= 28, q.id);
    assert.ok(q.unitName.en && q.unitName.es, q.id);
  });
});

test("frc: every point has a skill, an earning answer, a near miss and a reason, and both languages have the same shape", () => {
  ALL.forEach((q) => {
    assert.equal(q.en.parts.length, q.es.parts.length, q.id);
    q.en.parts.forEach((p, i) => {
      const s = q.es.parts[i], where = q.id + " " + p.id;
      assert.equal(p.id, s.id, where);
      assert.equal(p.points.length, s.points.length, where);
      assert.ok(p.ask.length && s.ask.length && p.sample.length && s.sample.length, where);
      assert.equal(p.ask.length, s.ask.length, where);
      p.points.forEach((pt, k) => {
        const es = s.points[k], at = where + " point " + (k + 1);
        assert.ok(model.TAGS.includes(pt.tag), at);
        assert.equal(es.tag, pt.tag, at);
        [pt, es].forEach((x) => ["text", "yes", "no", "why"].forEach((f) => assert.ok(isFig(x[f]) ? x[f].alt.length > 20 : typeof x[f] === "string" && x[f].length > 1, at + " " + f)));
        ["yes", "no"].forEach((f) => { assert.equal(isFig(pt[f]), isFig(es[f]), at); if (isFig(pt[f])) assert.equal(pt[f].fig, es[f].fig, at); });
        assert.equal(isFig(pt.yes), isFig(pt.no), at + ": a drawing is compared with a drawing");
        assert.notDeepEqual(pt.yes, pt.no, at);
        assert.notDeepEqual(es.yes, es.no, at);
        // The text alternative of a near miss describes the drawing and leaves the judging to the student.
        if (isFig(pt.no)) assert.doesNotMatch(pt.no.alt, /\b(correct|wrong|instead of|should)\b/i, at);
      });
    });
  });
});

test("frc: the text has no dash the site does not use, balanced markup, and the same numbers in both languages", () => {
  const strings = (v, out) => { if (typeof v === "string") out.push(v); else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out)); return out; };
  ALL.forEach((q) => ["en", "es"].forEach((l) => strings(q[l], []).forEach((s) => {
    assert.doesNotMatch(s, /[–—]/, q.id + " " + s);
    assert.equal((s.match(/<b>/g) || []).length, (s.match(/<\/b>/g) || []).length, q.id + " " + s);
    assert.equal((s.replace(/ \* /g, "").match(/\*/g) || []).length % 2, 0, q.id + " " + s);
    assert.doesNotMatch(model.plain(s), /[{}<>]_|_\{|\^\{|<\/?b>/, q.id + " " + s);
  })));
  const nums = (s) => (model.plain(s).match(/\d[\d.,]*\d|\d/g) || []).sort().join(" ");
  ALL.forEach((q) => q.en.parts.forEach((p, i) => p.points.forEach((pt, k) => {
    const es = q.es.parts[i].points[k];
    ["text", "yes", "no"].forEach((f) => { if (typeof pt[f] === "string") assert.equal(nums(es[f]), nums(pt[f]), q.id + " " + p.id + " " + f); });
  })));
});

test("frc: the numbers in the rubrics, worked out again from the data in the questions", () => {
  const has = (id, name, k, re) => assert.match(model.plain(part(id, name).points[k].text), re, id + " " + name + " " + model.plain(part(id, name).points[k].text));
  const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, a + " is not " + b);
  // Chemistry
  near(1.35 / 26.98, 0.0500, 5e-5); near((6.67 - 1.35) / 35.45, 0.150, 5e-4); has("chem1", "D", 0, /0\.0500 mol Al and 0\.150 mol Cl/);
  near(0.130 / 1e-6, 1.30e5, 1); near(0.325 / 1.30e5, 2.50e-6, 1e-12);
  near(0.612 * 2.00 / (0.08206 * 298), 0.0501, 5e-5);
  near(0.01165 * 0.0200 * 5, 1.165e-3, 1e-9); near(1.165e-3 * 55.85 * 1000, 65.1, 0.05);
  near(0.108 / 0.0120, 9, 1e-9); near(0.0120 / (0.1 * 0.1 * 0.1), 12.0, 1e-9); near(2 * 0.0120, 0.0240, 1e-12);
  near(100.0 * 4.18 * 9.0 / 1000, 3.76, 0.005); near(-3.76 / (5.55 / 110.98), -75, 0.5);
  near(0.6 * 0.6 / 0.4, 0.90, 1e-9); near(0.5 * 0.5 / 0.5, 0.50, 1e-9);
  const Ka = 1.4e-4, exact = (c) => (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
  near(-Math.log10(Math.sqrt(Ka * 0.1)), 2.43, 0.005); near(-Math.log10(exact(0.1)), 2.44, 0.005); near(-Math.log10(Ka), 3.85, 0.005);
  near(14 + Math.log10(Math.sqrt(1e-14 / Ka * 0.05)), 8.28, 0.01);
  near(exact(0.1) / 0.1 * 100, 3.7, 0.06); near(exact(0.01) / 0.01 * 100, 11, 0.5);
  near(0.34 + 0.26, 0.60, 1e-9); near(-2 * 96485 * 0.60 / 1000, -116, 0.5);
  // Biology
  const p = (2 * 420 + 360) / 2000;
  near(p, 0.60, 1e-9); near(2 * p * (1 - p) * 1000, 480, 1e-6);
  near((420 - 360) ** 2 / 360 + (360 - 480) ** 2 / 480 + (220 - 160) ** 2 / 160, 62.5, 1e-6);
  // Physics
  const x1 = (t) => 6 * t - t * t, x2 = (t) => 2 * t;
  near(x1(4), 8, 1e-9); near(x2(4), 8, 1e-9); near(x1(2) - x2(2), 4, 1e-9); near(x1(3), 9, 1e-9); near(9 + (x1(3) - x1(4)), 10, 1e-9);
  const T = (80 * 1.5 + 120 * 2) / (3 * 0.60);
  near(T, 200, 1e-9); near(T * 0.80, 160, 1e-9); near(80 + 120 - T * 0.60, 80, 1e-9); near(80 * 1.5 / (8 * 9 / 3), 5.0, 1e-9); near(5.0 * 3, 15, 1e-9);
  has("phys5", "B", 2, /^T = 200 N/);
  const table = (id) => part(id, "C.i").ask.find((b) => b.table).table.slice(1);
  const inverse = table("phys4").map((r) => (1 / Number(r[1])).toFixed(2));
  assert.deepEqual(inverse, ["1.89", "2.44", "3.13", "3.70", "4.35"]);
  assert.equal(part("phys4", "C.i").points[0].yes, inverse.join(", "));
  const meters = table("phys8").map((r) => (Number(r[1]) / 100).toFixed(3));
  assert.deepEqual(meters, ["0.051", "0.074", "0.101", "0.124", "0.151"]);
  const fit = (rows) => { const n = rows.length, mx = rows.reduce((a, r) => a + r[0], 0) / n, my = rows.reduce((a, r) => a + r[1], 0) / n; const m = rows.reduce((a, r) => a + (r[0] - mx) * (r[1] - my), 0) / rows.reduce((a, r) => a + (r[0] - mx) ** 2, 0); return {m, b: my - m * mx}; };
  const carts = fit(table("phys4").map((r, i) => [Number(r[0]), Number(inverse[i])]));
  near(carts.b, 1.24, 0.05); near(1 / carts.b, 0.8, 0.05); near(carts.b / carts.m, 0.5, 0.03);
  const tube = fit(table("phys8").map((r, i) => [Number(r[0]), Number(meters[i])]));
  near(tube.m, 2.5, 0.05); near(1 / (5.0e-4 * tube.m), 800, 20); near(tube.b / tube.m, 0.020, 0.001);
});

test("frc: every figure in the questions exists, none is unused, and each draws in both languages without a broken number", () => {
  const made = [];
  function El(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.textContent = ""; made.push(this); }
  El.prototype.setAttribute = function (k, v) { this.attrs[k] = String(v); };
  El.prototype.appendChild = function (c) { this.children.push(c); return c; };
  El.prototype.insertBefore = function (c) { this.children.unshift(c); return c; };
  const figs = load("figs.js", {createElementNS(ns, tag) { return new El(tag); }});
  const used = new Set();
  (function walk(v) { if (!v || typeof v !== "object") return; if (isFig(v)) used.add(v.fig); Object.values(v).forEach(walk); }(ALL));
  assert.deepEqual([...used].sort(), [...figs.names].sort());
  used.forEach((name) => ["en", "es"].forEach((l) => {
    made.length = 0;
    const svg = figs.draw(name, l, "words " + name);
    assert.equal(svg.attrs.role, "img", name);
    assert.ok(made.length > 1, name);
    made.forEach((n) => Object.entries(n.attrs).forEach(([k, v]) => assert.doesNotMatch(v, /NaN|undefined|Infinity|null/, name + " " + k)));
  }));
});

test("frc: the earning answer comes first about half of the time and never three times in a row", () => {
  let first = 0, total = 0;
  ALL.forEach((q) => {
    const order = model.points(q.en).map((x, i) => model.yesFirst(q.id, i));
    order.forEach((v, i) => { total++; if (v) first++; assert.ok(i < 2 || v !== order[i - 1] || v !== order[i - 2], q.id); });
  });
  assert.ok(first / total > 0.4 && first / total < 0.6, first + " of " + total);
  Object.values(copy.reader).forEach((list) => {
    list.forEach((r) => { assert.ok(model.points(byId(r.q).en)[r.i], r.q); assert.ok(r.en && r.es); assert.ok(!isFig(model.points(byId(r.q).en)[r.i].point.yes), r.q); });
    assert.ok(list.some((r) => r.first) && list.some((r) => !r.first));
  });
});

test("frc: the page asks once before an empty, very short or numberless answer earns a point", () => {
  assert.equal(model.doubt("why", "   ", "x"), "empty");
  assert.equal(model.doubt("why", "It is closer.", "The 1s electrons are closer, so the attraction is stronger."), "short");
  assert.equal(model.doubt("why", "It is closer so the attraction is stronger.", "x"), "");
  assert.equal(model.doubt("calc", "the same as before", "pH = 2.43"), "number");
  assert.equal(model.doubt("calc", "pH = 2.43", "pH = 2.43"), "");
  assert.equal(model.doubt("calc", "rate = k[NO]²[Br₂]", "rate = *k*[NO]^{2}[Br_{2}]"), "");
  assert.equal(model.doubt("know", "torque", "x"), "");
  // No earning sample answer would raise a doubt itself.
  ALL.forEach((q) => ["en", "es"].forEach((l) => model.points(q[l]).forEach((x) => {
    if (typeof x.point.yes === "string") assert.equal(model.doubt(x.tag, model.plain(x.point.yes), x.point.yes), "", q.id + " " + l + " " + x.point.yes);
  })));
});

test("frc: the score, the skills, the clock, plain text and the copied text", () => {
  const marks = [{pick: "right", self: "yes", fix: ""}, {pick: "wrong", self: "no", fixed: true, fix: "It is closer."}, {pick: "", self: "", fix: ""}, {pick: "right", self: "no", fixed: false, fix: ""}];
  assert.deepEqual(model.score(marks), {total: 4, earned: 1, fixed: 1, open: 1, reader: 2});
  const list = model.points(byId("chem1").en);
  const skills = model.skills(list, marks);
  assert.equal(skills.reduce((a, s) => a + s.total, 0), 4);
  assert.equal(skills.reduce((a, s) => a + s.earned, 0), 1);
  assert.equal(skills.reduce((a, s) => a + s.fixed, 0), 1);
  assert.deepEqual([540, 61, 60, 0.4, 0, -3].map(model.clock), ["9:00", "1:01", "1:00", "0:01", "0:00", "0:00"]);
  assert.equal(model.milestone(301, 299.9), 300); assert.equal(model.milestone(60.1, 60), 60); assert.equal(model.milestone(0.2, 0), "end"); assert.equal(model.milestone(50, 49), 0);
  assert.equal(model.plain("<b>Find</b> *K*_{a} at 10^{−3} M for NO_{2}^{−}"), "Find K_a at 10⁻³ M for NO₂⁻".replace("K_a", "Ka"));
  const text = model.copyText({title: "T", score: "S", question: byId("chem1").en, list, marks, answers: ["Aluminum"], drawn: [], paper: false, labels: {part: "Part", mine: "My answer", drawing: "(d)", paper: "(p)", blank: "(empty)", fix: "My fix", note: "N"}});
  assert.match(text, /^T\nS\n\nPart A\. Identify element X\./);
  assert.match(text, /My answer: Aluminum\n\[\+1\] Aluminum, with evidence/);
  assert.match(text, /My answer: \(empty\)\n\[ {2}\] .*\n {5}My fix: It is closer\./);
  assert.doesNotMatch(text, /[*{}]|<b>/);
});

test("frc: nothing a student writes is stored or sent", () => {
  ["coach.js", "model.js", "figs.js", "copy.js", "data-chem.js", "data-bio.js", "data-phys.js"].forEach((f) => {
    const code = read(f).replace(/^\s*\/\/.*$/gm, "");
    assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|caches\b/, f);
  });
  // The address only ever gets the question's name.
  const sets = read("coach.js").match(/searchParams\.set\([^)]*\)/g);
  assert.deepEqual(sets, ['searchParams.set("q", id)']);
});

test("frc: every screen string has Spanish with the same placeholders, and none is unused", () => {
  const code = read("coach.js"), html = read("index.html"), header = read("../shared/zsa-header.js");
  const holders = (s) => (s.match(/\{[a-z]+\}/g) || []).sort().join();
  Object.entries(copy.es).forEach(([en, es]) => {
    assert.ok(es, en);
    assert.equal(holders(es), holders(en), en);
    assert.doesNotMatch(en + es, /[–—]/, en);
    const quoted = JSON.stringify(en);
    assert.ok(code.includes(quoted) || header.includes(quoted) || html.includes(en.replace(/&/g, "&amp;")), "unused: " + en);
  });
  const calls = [...code.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse('"' + m[1] + '"'));
  assert.ok(calls.length > 80);
  calls.forEach((s) => assert.ok(copy.es[s] !== undefined, "no Spanish: " + s));
});
