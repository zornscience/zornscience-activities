// Test Study Planner: dates across daylight saving changes, month ends and time zones, the schedule's promises over
// thousands of plans, what happens after skipped days and changes, plan links, calendar files, the lesson list, the
// words in both languages, and the one storage exception.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("fs");
var path = require("path");
var childProcess = require("child_process");
var DIR = path.join(__dirname, "..", "..", "test-study-planner");
var M = require(path.join(DIR, "model.js")), DATA = require(path.join(DIR, "data.js"));
function read(f) { return fs.readFileSync(path.join(DIR, f), "utf8"); }

// ---------- Helpers ----------
function random(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function infoFor(plan) {
  var on = {};
  plan.topics.forEach(function (t) { on[t.id] = true; });
  var out = [];
  DATA.courses.forEach(function (c) {
    if (c.id !== plan.course) return;
    c.units.forEach(function (u) {
      var ids = u.lessons.map(function (l) { return l[0]; }).filter(function (id) { return on[id]; });
      if (ids.length) out.push({id: u.id, topics: ids, kinds: ids.length * 2 >= u.lessons.length ? [u.guide && "g", u.practice && "a", u.frq && "f"].filter(Boolean) : []});
    });
  });
  return out;
}
function make(course, units, start, days, week, more) {
  var topics = [];
  DATA.courses.find(function (c) { return c.id === course; }).units.forEach(function (u) {
    if (units.indexOf(u.n) >= 0) u.lessons.forEach(function (l) { topics.push({id: l[0], shaky: false}); });
  });
  var s = M.fromIso(start);
  return Object.assign({course: course, topics: topics, start: s, test: s + days, week: week, dates: {}, log: []}, more || {});
}
function everyDay(m) { return [m, m, m, m, m, m, m]; }
function randomPlan(r) {
  var c = DATA.courses[Math.floor(r() * DATA.courses.length)], units = c.units.map(function (u) { return u.n; }).filter(function () { return r() < 0.35; });
  if (!units.length) units = [1];
  var week = everyDay(0).map(function () { return r() < 0.2 ? 0 : 15 * (1 + Math.floor(r() * 6)); });
  var start = M.dayNumber(2027, 1, 1) + Math.floor(r() * 700), days = r() < 0.3 ? 1 + Math.floor(r() * 4) : 1 + Math.floor(r() * (r() < 0.2 ? 130 : 35));
  var plan = make(c.id, units, M.iso(start), days, week);
  plan.topics.forEach(function (t) { t.shaky = r() < 0.3; });
  for (var i = 0; i < 3; i++) if (r() < 0.5) plan.dates[start + Math.floor(r() * days)] = 15 * Math.floor(r() * 5);
  return plan;
}
function finish(plan, day, items, ok) { items.forEach(function (i) { plan.log.push({d: day, k: i.kind, id: i.id, ok: ok === undefined ? true : ok(i), m: i.minutes}); }); }
function outline(days) { return days.map(function (d) { return d.day + ":" + d.items.map(function (i) { return i.kind + i.id + "/" + i.minutes; }).join(","); }); }

// ---------- Dates ----------
test("day numbers match the calendar for 1999 to 2101, and bad dates are refused", function () {
  for (var n = M.dayNumber(1999, 1, 1); n < M.dayNumber(2101, 1, 1); n++) {
    var js = new Date(n * 86400000), c = M.civil(n);
    assert.deepEqual([c.y, c.m, c.d, M.weekday(n)], [js.getUTCFullYear(), js.getUTCMonth() + 1, js.getUTCDate(), js.getUTCDay()]);
    assert.equal(M.fromIso(M.iso(n)), n);
  }
  ["2027-02-29", "2027-13-01", "2027-1-5", "", null, "tomorrow", "2027-04-31"].forEach(function (s) { assert.equal(M.fromIso(s), null, String(s)); });
  assert.equal(M.iso(M.fromIso("2028-02-28") + 1), "2028-02-29");
  assert.equal(M.iso(M.fromIso("2027-01-31") + 1), "2027-02-01");
});

test("today is the student's own calendar day in every time zone, through daylight saving changes and midnight", function () {
  // Each zone runs in its own process, because Node reads TZ once. Every half hour around the 2027 clock changes and a year end.
  var script = "var M=require(" + JSON.stringify(path.join(DIR, "model.js")) + "),bad=0,seen={};" +
    "[[2027,2,13],[2027,10,6],[2027,2,27],[2027,9,30],[2026,11,31],[2028,1,28]].forEach(function(s){for(var i=0;i<144;i++){" +
    "var d=new Date(new Date(s[0],s[1],s[2],0,0).getTime()+i*1800000),n=M.today(d),c=M.civil(n);" +
    "if(c.y!==d.getFullYear()||c.m!==d.getMonth()+1||c.d!==d.getDate()||M.weekday(n)!==d.getDay())bad++;seen[n]=1;}});" +
    "console.log(bad+' '+Object.keys(seen).length);";
  ["America/Chicago", "America/New_York", "America/Phoenix", "America/Mexico_City", "Pacific/Honolulu", "Pacific/Kiritimati", "Europe/London", "Asia/Kolkata", "Australia/Lord_Howe", "UTC"].forEach(function (zone) {
    var out = childProcess.execFileSync(process.execPath, ["-e", script], {env: Object.assign({}, process.env, {TZ: zone}), encoding: "utf8"}).trim().split(" ");
    assert.equal(out[0], "0", zone);
    assert.ok(+out[1] >= 18, zone + " saw " + out[1] + " days");
  });
});

test("the gap before a review follows the tested optimum and never reaches the test", function () {
  // Cepeda et al. 2008: about 3, 8, 12 and 27 days for tests 7, 35, 70 and 350 days away.
  assert.deepEqual([7, 35, 70].map(M.gap), [3, 8, 12]);
  assert.ok(Math.abs(M.gap(350) - 27) <= 5);
  for (var left = 1; left <= 366; left++) {
    assert.ok(M.gap(left) >= 1 && (left < 2 || M.gap(left) < left), left);
    if (left > 1) assert.ok(M.gap(left) >= M.gap(left - 1));
  }
});

// ---------- The schedule ----------
test("3,000 random plans keep every promise", function () {
  var r = random(2027), tomorrow = 0, full = 0;
  for (var n = 0; n < 3000; n++) {
    var plan = randomPlan(r), info = infoFor(plan), out = M.build(plan, info, plan.start), first = {}, label = "plan " + n, last = M.lastStudyDay(plan);
    assert.equal(out.days.length, plan.test - plan.start, label);
    if (plan.test - plan.start === 1) tomorrow++;
    out.days.forEach(function (d) {
      var sum = d.items.reduce(function (s, i) { return s + i.minutes; }, 0), cap = M.capacity(plan, d.day), here = {};
      assert.equal(d.minutes, cap, label);
      assert.ok(sum <= cap, label + ": " + sum + " minutes on a day with " + cap);
      assert.ok(d.day < plan.test, label);
      d.items.forEach(function (i) {
        assert.ok(i.minutes >= 5 && i.minutes <= 25 && i.minutes % 5 === 0, label + " " + i.minutes);
        var key = i.kind + i.id;
        assert.ok(!here[key], label + ": the same thing twice in a day");
        here[key] = true;
        if (i.kind === "l") { assert.equal(first[i.id], undefined, label + ": a second first visit"); first[i.id] = d.day; }
        else if (!M.UNIT_KINDS[i.kind]) assert.ok(first[i.id] <= d.day, label + ": a review before the first visit");
      });
    });
    // Topics come back on a later day, and a unit's mixed practice waits until every topic of the unit has been seen.
    out.days.forEach(function (d) {
      d.items.forEach(function (i) {
        if (!M.UNIT_KINDS[i.kind]) return;
        info.find(function (u) { return u.id === i.id; }).topics.forEach(function (id) { assert.ok(first[id] < d.day, label + ": mixed practice too early"); });
        assert.notEqual(d.day, last, label + ": a long set on the last study day");
      });
    });
    // While a shaky topic waits, the first day of new topics starts with a shaky one.
    var opening = out.days.find(function (d) { return d.items.some(function (i) { return i.kind === "l"; }); });
    if (opening && plan.topics.some(function (t) { return t.shaky; })) {
      var lead = opening.items.find(function (i) { return i.kind === "l"; }).id;
      assert.ok(plan.topics.find(function (t) { return t.id === lead; }).shaky, label + ": a shaky topic waits");
    }
    assert.equal(out.covered + out.missing.length, plan.topics.length, label);
    if (!out.missing.length) full++;
    // No time at all means no plan, and any time at all means something to do today or later.
    assert.equal(out.covered > 0, last !== null, label);
  }
  assert.ok(tomorrow > 100 && full > 1500, tomorrow + " one-day plans, " + full + " that fit everything");
});

test("doing what the plan says never reshuffles it", function () {
  var r = random(77);
  for (var n = 0; n < 150; n++) {
    var plan = randomPlan(r), info = infoFor(plan), all = M.build(plan, info, plan.start), expected = outline(all.days);
    for (var day = plan.start; day < plan.test; day++) {
      var now = M.build(plan, info, day);
      assert.deepEqual(outline(now.days.filter(function (d) { return !d.past; })), expected.slice(day - plan.start), "plan " + n + " on day " + (day - plan.start));
      var items = now.days.find(function (d) { return d.day === day; }).items;
      // Marking things done one at a time changes neither today nor the days after it.
      items.forEach(function (item) {
        finish(plan, day, [item]);
        assert.deepEqual(outline(M.build(plan, info, day).days.filter(function (d) { return !d.past; })), expected.slice(day - plan.start), "plan " + n + " partway through a day");
      });
    }
  }
});

test("a skipped day, a week away, a changed test date and Not yet are absorbed from today on", function () {
  var r = random(5);
  for (var n = 0; n < 300; n++) {
    var plan = randomPlan(r), info = infoFor(plan);
    if (plan.test - plan.start < 4) continue;
    var skip = {}, day;
    for (day = plan.start; day < plan.test; day++) {
      if (r() < 0.4) { skip[day] = true; continue; }
      if (r() < 0.1) plan.dates[day + 1] = 15 * Math.floor(r() * 7);
      if (r() < 0.05) plan.test = Math.max(day + 1, plan.test + Math.floor(r() * 9) - 4);
      if (day >= plan.test) break;
      var out = M.build(plan, info, day), here = out.days.find(function (d) { return d.day === day; });
      assert.ok(here.items.reduce(function (s, i) { return s + i.minutes; }, 0) <= M.capacity(plan, day), "never more than the day has, however much was missed");
      finish(plan, day, here.items, function () { return r() < 0.7; });
    }
  }
  // Skipping counts sessions, and they go back in the plan instead of piling up on one day.
  var p = make("chem", [1], "2027-01-04", 14, everyDay(30)), i = infoFor(p);
  var missed = M.skipped(p, i, p.start, p.start + 2);
  assert.ok(missed >= 2);
  assert.equal(M.skipped(p, i, p.start, p.start), 0);
  assert.equal(M.skipped(p, i, null, p.start + 2), 0);
  assert.equal(M.build(p, i, p.start + 2).missing.length, 0);
  // Not yet brings the topic back the next day with a fix-it session, before anything new.
  var q = make("chem", [1], "2027-01-04", 7, everyDay(45));
  var one = M.build(q, i, q.start).days[0].items;
  finish(q, q.start, one, function (item) { return item !== one[0]; });
  var next = M.build(q, i, q.start + 1).days[1].items;
  assert.deepEqual([next[0].kind, next[0].id], ["x", one[0].id]);
  assert.equal(M.strength(q, one[0].id).missed, true);
  assert.equal(M.strength(q, one[1].id).good, 1);
});

test("a test tomorrow is a short list with the shaky topics first", function () {
  var plan = make("chem", [1], "2027-01-14", 1, everyDay(60));
  plan.topics[3].shaky = true;
  var items = M.build(plan, infoFor(plan), plan.start).days[0].items;
  assert.equal(items[0].id, plan.topics[3].id);
  assert.equal(M.build(plan, infoFor(plan), plan.start).missing.length, 0);
  // Very little time still gives something worth doing, and says what does not fit.
  var tight = make("chem", [3], "2027-01-14", 1, everyDay(15)), out = M.build(tight, infoFor(tight), tight.start);
  assert.equal(out.covered, 3);
  assert.equal(out.missing.length, 11);
});

test("with three weeks, topics come back about three times, further apart than two days", function () {
  var plan = make("chem", [1], "2027-01-04", 21, everyDay(30)), out = M.build(plan, infoFor(plan), plan.start);
  assert.equal(out.missing.length, 0);
  assert.ok(out.returns >= 3, "returns " + out.returns);
  Object.keys(out.visits).forEach(function (id) { assert.ok(out.visits[id][1] - out.visits[id][0] >= 4, "first gap for " + id); });
  // The day before the test is short recalls only.
  out.days[20].items.forEach(function (i) { assert.equal(i.kind, "r"); });
});

test("days with no time stay empty, and one more or one less minute setting only changes the plan it should", function () {
  var plan = make("bio", [6], "2027-03-08", 18, [0, 30, 30, 0, 30, 0, 45]);   // crosses the March 14 clock change
  plan.dates[plan.start + 1] = 0; plan.dates[plan.start + 2] = 60;
  var out = M.build(plan, infoFor(plan), plan.start);
  out.days.forEach(function (d) { if (!d.minutes) assert.equal(d.items.length, 0); });
  assert.equal(out.days[2].minutes, 60);
  assert.equal(M.lastStudyDay(make("chem", [1], "2027-01-04", 5, everyDay(0))), null);
  var more = M.moreTime(plan, plan.start);
  assert.deepEqual(more.week, [0, 45, 45, 0, 45, 0, 60]);
  assert.equal(more.dates[plan.start + 1], 0);
  assert.equal(more.dates[plan.start + 2], 75);
  assert.equal(plan.week[1], 30, "the plan itself is not changed");
});

test("Feeling behind: more time never covers fewer topics, and the focus plan keeps the ones that need work", function () {
  var r = random(31);
  for (var n = 0; n < 300; n++) {
    var plan = randomPlan(r), info = infoFor(plan);
    assert.ok(M.build(M.moreTime(plan, plan.start), info, plan.start).covered >= M.build(plan, info, plan.start).covered, "plan " + n);
    var focus = M.focus(plan);
    assert.deepEqual(focus.topics.map(function (t) { return t.id; }), plan.topics.filter(function (t) { return t.shaky; }).map(function (t) { return t.id; }));
  }
});

// ---------- Links and files ----------
test("a plan link gives back the same plan, and a damaged one gives nothing", function () {
  var r = random(9);
  for (var n = 0; n < 400; n++) {
    var plan = randomPlan(r), info = infoFor(plan);
    finish(plan, plan.start, M.build(plan, info, plan.start).days[0].items, function () { return r() < 0.7; });
    var text = M.encode(plan, true);
    assert.match(text, /^[A-Za-z0-9~._-]+$/);
    assert.deepEqual(M.decode(text), M.check(plan));
    assert.deepEqual(M.decode(M.encode(plan, false)), Object.assign(M.check(plan), {log: []}));
  }
  ["", "1", "2~chem~a~a~0000000~~~", "1~chem~zzzzz~a~0000000~~~", "1~chem~a~b~0000000~~~", "1~chem~b~a~9999999~~~", "1~<b>~b~a~0000000~~~", "1~chem~b~a~0000000~~!!~", null]
    .forEach(function (s) { assert.equal(M.decode(s), null, String(s)); });
});

test("stored plans are checked before use", function () {
  assert.equal(M.check(null), null);
  assert.equal(M.check({course: "chem", test: 5, start: 9, topics: [], week: everyDay(0)}), null);
  assert.equal(M.check({course: "chem", test: 9, start: 5, topics: [], week: [1, 2]}), null);
  var p = M.check({course: "chem", test: 30, start: 20, topics: [{id: 1, shaky: 1}, {id: 1}, {id: "x"}, null], week: [1000, -5, 20, "30", null, 0, 15], dates: {22: 44, no: 3},
    log: [{d: 21, k: "l", id: 1}, {d: 21, k: "zz", id: 1}, null]});
  assert.deepEqual(p, {course: "chem", test: 30, start: 20, topics: [{id: 1, shaky: true}], week: [120, 0, 15, 30, 0, 0, 15], dates: {22: 45}, log: [{d: 21, k: "l", id: 1, ok: true, m: 0}]});
});

test("calendar files are valid iCalendar with no time zone to go wrong", function () {
  var day = M.fromIso("2027-03-13"), events = [
    {day: day, uid: "a-1", title: "Study: Química, Unidad 3; repaso", text: "Línea uno, con comas\nLínea dos: " + "Reacciones de precipitación ".repeat(6), minutes: 45},
    {day: day + 1, uid: "a-2", title: "Test day", text: "Good luck.", minutes: 0}];
  var file = M.calendar("My plan", events, 23 * 60 + 30, "20270101T000000Z"), lines = file.split("\r\n");
  assert.ok(file.endsWith("END:VCALENDAR\r\n"));
  lines.forEach(function (l) { assert.ok(Buffer.byteLength(l) <= 75, l); });
  var flat = file.replace(/\r\n /g, "");
  assert.match(flat, /DTSTART:20270313T233000\r\nDTEND:20270314T001500/);   // past midnight, on the night the clocks change
  assert.match(flat, /DTSTART;VALUE=DATE:20270314\r\nDTEND;VALUE=DATE:20270315/);
  assert.match(flat, /SUMMARY:Study: Química\\, Unidad 3\\; repaso/);
  assert.match(flat, /DESCRIPTION:Línea uno\\, con comas\\nLínea dos/);
  assert.doesNotMatch(flat, /TZID|[^\\],[^ ]*TZ/);
  assert.equal((flat.match(/BEGIN:VEVENT/g) || []).length, (flat.match(/END:VEVENT/g) || []).length);
  assert.match(M.calendar("x", events, null, "20270101T000000Z"), /DTSTART;VALUE=DATE:20270313/);
});

// ---------- The lesson list ----------
test("the lesson list is whole: ids never repeat, both languages have titles, and paths are plain", function () {
  var ids = {}, lessons = 0;
  assert.deepEqual(DATA.courses.map(function (c) { return c.id; }), ["chem", "apchem", "phys", "phys1", "bio", "cbio", "qs"]);
  assert.match(DATA.read, /^\d{4}-\d{2}-\d{2}$/);
  DATA.courses.forEach(function (c) {
    assert.match(c.path, /^\/science\/[a-z0-9-]+\/$/);
    c.units.forEach(function (u, i) {
      assert.equal(u.n, i + 1);
      assert.ok(u.en && u.es && /^[a-z0-9-]+$/.test(u.path), u.path);
      if (c.id !== "qs") assert.equal(u.guide, 1, c.id + " unit " + u.n + " has a study guide");
      if (u.practice) assert.ok(fs.existsSync(path.join(DIR, "..", u.practice, "index.html")), u.practice);
      [u].concat(u.lessons).forEach(function (x) { var id = x.id || x[0]; assert.ok(!ids[id], "id " + id); ids[id] = true; });
      u.lessons.forEach(function (l) {
        lessons++;
        assert.match(l[1], /^[a-z0-9-]+$/);
        assert.ok(l[2] && l[3] && !/[<>&]\w*;|</.test(l[2] + l[3]), l[2]);
        assert.ok(l[4] === undefined || /^v?c?$/.test(l[4]), l[4]);
      });
    });
  });
  assert.ok(lessons >= 421, lessons + " lessons");
});

test("the list builder refuses a site that looks wrong and keeps what it reads", function () {
  var B = require(path.join(DIR, "tools", "build-data.js"));
  assert.equal(B.text("Metals, <em>Nonmetals</em> &amp; Newton&#8217;s&nbsp;Laws"), "Metals, Nonmetals & Newton’s Laws");
  function page(id, link, title, template, parent, html, order) { return {id: id, link: "https://zornscience.org" + link, title: {rendered: title}, template: template, parent: parent, menu_order: order || 0, content: {rendered: html}}; }
  var sections = '<div id="watch"><iframe class="youtube-player"></iframe></div><div id="practice"></div><div id="big-ideas"></div><div id="check"></div>';
  var good = [];
  B.COURSES.forEach(function (c, i) {
    var u = 10 * i + 1, l = u + 1;
    ["", "/es"].forEach(function (lang, k) {
      good.push(page(u + 5 * k, lang + c.path + "unit-1-one/", k ? "Unidad 1: Uno" : "Unit 1: One", c.template + "1-overview", 0, k ? "<h2>Guía de estudio de la Unidad 1</h2>" : "<h2>Unit 1 Study Guide</h2>"));
      good.push(page(l + 5 * k, lang + c.path + "unit-1-one/first/", k ? "Primera" : "First", c.template + "1", u + 5 * k, sections));
    });
  });
  var out = B.build(good);
  assert.deepEqual(out.problems, []);
  assert.deepEqual(out.courses[0].units[0], {id: 1, n: 1, path: "unit-1-one", en: "One", es: "Uno", guide: 1, lessons: [[2, "first", "First", "Primera"]]});
  var broken = good.filter(function (p) { return p.link.indexOf("/es/science/physics/unit-1-one/first/") < 0; });
  broken.find(function (p) { return p.link.indexOf("/science/biology/unit-1-one/first/") > 0; }).content.rendered = sections.replace("watch", "video");
  var problems = B.build(broken).problems.join("\n");
  assert.match(problems, /no Spanish lesson for \/science\/physics\/unit-1-one\/first\//);
  assert.match(problems, /no #watch on \/science\/biology\/unit-1-one\/first\//);
  // The page's own file is exactly what the builder writes.
  assert.equal(read("data.js"), B.write(DATA.courses, DATA.read));
});

// ---------- Words ----------
function loadCopy() {
  var got, root = {addEventListener: function (name, handler) { handler({detail: {receive: function (v) { got = v; }}}); }};
  require("vm").runInNewContext(read("copy.js"), {document: {querySelector: function () { return root; }}});
  return got;
}
test("every string has Mexican Spanish with the same placeholders, no dashes, and nothing unused", function () {
  var copy = loadCopy(), es = copy.es, js = read("test-study-planner.js"), used = new Set();
  assert.equal(copy.title, "Test Study Planner");
  for (var m of js.matchAll(/\b[tT]\("((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse('"' + m[1] + '"'));
  for (m of js.matchAll(/plural\([^"]*?"((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)"/g)) { used.add(m[1]); used.add(m[2]); }
  assert.ok(used.size > 120, "found only " + used.size + " strings");
  var html = read("index.html").replace(/<head>[\s\S]*<\/head>/, "").replace(/<!-- zsa-about -->[\s\S]*<!-- \/zsa-about -->/, "").replace(/<(noscript|script|style)[\s\S]*?<\/\1>/g, "");
  html.split(/<[^>]+>/).map(function (s) { return s.trim(); }).filter(function (s) { return /[A-Za-z]{2}/.test(s); }).forEach(function (s) { used.add(s); });
  for (m of html.matchAll(/aria-label="([^"]+)"/g)) used.add(m[1]);
  ["ZornScience", "CC BY-NC-SA 4.0"].forEach(function (s) { used.delete(s); });
  used.forEach(function (s) { assert.ok(Object.hasOwn(es, s), "missing Spanish: " + s); });
  var header = ["Link copied.", "Link selected. Copy it with Ctrl+C or Command+C."];   // said by shared/zsa-header.js
  Object.keys(es).forEach(function (k) {
    function holes(s) { return (s.match(/\{\w+\}/g) || []).sort().join(); }
    assert.equal(holes(es[k]), holes(k), "placeholders: " + k);
    assert.ok(es[k].trim(), "empty: " + k);
    assert.doesNotMatch(k + es[k], /[\u2013\u2014]/, k);
    assert.ok(used.has(k) || header.indexOf(k) >= 0, "unused Spanish: " + k);
  });
  // Style Kit terms (section 5), and the student is always tú.
  assert.equal(es["Got it"], "Lo entendí");
  assert.equal(es["Not yet"], "Todavía no");
  assert.equal(es["Study guide"], "Guía de estudio");
  assert.equal(es["Practice problems"], "Problemas de práctica");
  assert.equal(es["Video (in English)"], "Video (en inglés)");
  assert.doesNotMatch(Object.values(es).join(" "), /\b(usted|ustedes|vosotros|su plan|sus planes)\b/i);
});
test("the words never blame: no behind, late, failed or should have", function () {
  var english = Object.keys(loadCopy().es).filter(function (k) { return k !== "Feeling behind?"; }).join(" ");
  assert.doesNotMatch(english, /\b(behind|late|failed|failing|should have|lazy|must|overdue)\b/i);
});

// ---------- A plan that changes after work is done ----------
test("work already done today counts against today's time when the day gets shorter", function () {
  var plan = make("chem", [1], "2026-12-31", 2, everyDay(30)); plan.topics = plan.topics.slice(0, 2);
  var first = M.build(plan, infoFor(plan), plan.start).days[0].items;
  assert.equal(first.length, 2);
  plan.log = [{d: plan.start, k: first[1].kind, id: first[1].id, ok: true, m: first[1].minutes}];
  assert.deepEqual(M.build(plan, infoFor(plan), plan.start).days[0].items.map(function (i) { return i.done; }), [false, true], "nothing moves while the time stays the same");
  plan.dates[plan.start] = 15;
  var out = M.build(plan, infoFor(plan), plan.start);
  assert.deepEqual(out.days[0].items.map(function (i) { return [i.id, i.done]; }), [[first[1].id, true]]);
  assert.ok(out.days[1].items.some(function (i) { return i.id === first[0].id && !i.done; }), "the other topic moves to the next day");
  assert.deepEqual(out.missing, []);
});
test("a plan link cannot make the page walk through years of empty days", function () {
  var plan = M.decode("1~chem~g2k~g2a~2222222~~dw~ldw_-zzzz_1_f");
  assert.ok(plan); assert.deepEqual(plan.log, []);
  var real = make("chem", [1], "2026-12-31", 10, everyDay(30));
  real.log = [-2 * M.MAX_DAYS - 1, -2 * M.MAX_DAYS, -40, 0, 10, 11].map(function (n) { return {d: real.start + n, k: "l", id: real.topics[0].id, ok: true, m: 15}; });
  assert.deepEqual(M.check(real).log.map(function (e) { return e.d - real.start; }), [-2 * M.MAX_DAYS, -40, 0, 10]);
});

// ---------- Privacy ----------
test("only store.js touches storage, one key, and the rest never reads the clock twice or reaches the network", function () {
  ["model.js", "data.js", "copy.js", "test-study-planner.js"].forEach(function (f) {
    assert.doesNotMatch(read(f), /localStorage|sessionStorage|indexedDB|document\.cookie|\bfetch\s*\(|XMLHttpRequest|sendBeacon|innerHTML/, f);
  });
  assert.doesNotMatch(read("model.js"), /new Date\(\)|Date\.now|Math\.random/);
  assert.deepEqual(read("store.js").match(/localStorage/g).length, 1);
  assert.deepEqual(read("store.js").match(/KEY = "([^"]+)"/)[1], "zsa-test-study-planner");
});
test("the store survives a blocked, full or damaged browser store", function () {
  function load(localStorage) {
    var box = {module: {exports: {}}, window: {}};
    Object.defineProperty(box.window, "localStorage", {get: function () { if (localStorage === "blocked") throw new Error("blocked"); return localStorage; }});
    require("vm").runInNewContext(read("store.js"), box);
    return box.module.exports;
  }
  var blocked = load("blocked");
  assert.equal(blocked.load(), null); assert.equal(blocked.save({a: 1}), false); assert.equal(blocked.clear(), false);
  var full = load({getItem: function () { return "{broken"; }, setItem: function () { throw new Error("full"); }, removeItem: function () {}});
  assert.equal(full.load(), null); assert.equal(full.save({a: 1}), false); assert.equal(full.clear(), true);
  var kept = {}, fine = load({getItem: function (k) { return kept[k] || null; }, setItem: function (k, v) { kept[k] = v; }, removeItem: function (k) { delete kept[k]; }});
  assert.equal(fine.load(), null); assert.equal(fine.save({v: 1}), true); assert.equal(fine.load().v, 1); fine.clear(); assert.deepEqual(kept, {});
});

// ---------- AP Exam dates ----------
test("the AP Exam dates are real weekdays in May for the three AP courses", function () {
  var js = read("test-study-planner.js"), dates = JSON.parse(js.match(/AP_EXAM = (\{[^}]+\})/)[1].replace(/(\w+):/g, '"$1":'));
  assert.deepEqual(Object.keys(dates).sort(), ["apchem", "cbio", "phys1"]);
  Object.keys(dates).forEach(function (c) {
    var day = M.fromIso(dates[c]);
    assert.ok(DATA.courses.some(function (x) { return x.id === c; }), c);
    assert.ok(day !== null && M.civil(day).m === 5 && M.weekday(day) >= 1 && M.weekday(day) <= 5, c + " " + dates[c]);
  });
});
