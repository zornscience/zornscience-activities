// Builds test-study-planner/data.js, the list of courses, units and lessons that the Test Study Planner links to, from
// zornscience.org itself (its public WordPress REST API, read only). Run it after lessons are added, renamed or moved,
// or when a missing video goes up. It stops without writing if anything looks wrong, so a bad read never reaches students.
//
// Run from the repository root:   node test-study-planner/tools/build-data.js            (reads the site, writes data.js)
//                                 node test-study-planner/tools/build-data.js --check    (reads the site, says what changed, writes nothing)
//                                 node test-study-planner/tools/build-data.js --links    (also opens every page it links to, in both languages)
// Behind a proxy, set NODE_USE_ENV_PROXY=1. Node 22 or later, no dependencies.
//
// What it relies on: a lesson page's template says its course and unit (chem-unit-3, ap-chem-unit-3, phys-unit-3,
// phys1-unit-3, bio-unit-3, cbio-unit-3, qs-section-3), a unit page's template ends in -overview (qs-section-page for
// Quantitative Skills), every lesson has the sections #watch, #practice and #big-ideas, the quick check is #check, and
// the Spanish page has the same path under /es/. A lesson counts as having a video only when a YouTube player is on it.
"use strict";
var fs = require("fs");
var path = require("path");

var SITE = "https://zornscience.org", API = SITE + "/wp-json/wp/v2/pages";
var OUT = path.join(__dirname, "..", "data.js");
// id: the short code saved in a student's plan and in plan links. Never change or reuse one.
var COURSES = [
  {id: "chem", template: "chem-unit-", path: "/science/chemistry/", en: "Chemistry", es: "Química"},
  {id: "apchem", template: "ap-chem-unit-", path: "/science/ap-chemistry/", en: "AP® Chemistry", es: "Química AP®", ap: true},
  {id: "phys", template: "phys-unit-", path: "/science/physics/", en: "Physics", es: "Física"},
  {id: "phys1", template: "phys1-unit-", path: "/science/physics-1/", en: "AP® Physics 1", es: "Física 1 AP®", ap: true},
  {id: "bio", template: "bio-unit-", path: "/science/biology/", en: "Biology", es: "Biología"},
  {id: "cbio", template: "cbio-unit-", path: "/science/college-biology/", en: "AP® Biology", es: "Biología AP®", ap: true},
  {id: "qs", template: "qs-section-", path: "/science/quantitative-skills/", en: "Quantitative Skills", es: "Habilidades cuantitativas"}
];

function text(html) {
  var names = {amp: "&", lt: "<", gt: ">", quot: "\"", nbsp: " ", hellip: "…", rsquo: "’", lsquo: "‘", ndash: "-", mdash: "-"};
  return html.replace(/<[^>]*>/g, "").replace(/&#(\d+);/g, function (m, n) { return String.fromCodePoint(+n); })
    .replace(/&#x([0-9a-f]+);/gi, function (m, n) { return String.fromCodePoint(parseInt(n, 16)); })
    .replace(/&(\w+);/g, function (m, n) { return names[n] === undefined ? m : names[n]; }).replace(/[\s\u00a0]+/g, " ").trim();
}
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function get(url, parse) {
  for (var attempt = 1; ; attempt++) {
    try {
      var res = await fetch(url, {headers: {"User-Agent": "zornscience-activities build-data"}});
      if (!res.ok) throw new Error("HTTP " + res.status);
      return parse ? {json: JSON.parse(await res.text()), headers: res.headers} : res;
    } catch (err) {
      if (attempt === 6) throw new Error(url + ": " + err.message);
      await wait(/429/.test(err.message) ? attempt * 8000 : attempt * 1500);   // 429: the site asks us to slow down
    }
  }
}
// Runs fn over the list a few at a time, so the site is never asked for much at once.
async function each(list, size, fn) {
  var out = new Array(list.length), next = 0;
  await Promise.all(Array.from({length: size}, async function () {
    while (next < list.length) { var i = next++; out[i] = await fn(list[i], i); }
  }));
  return out;
}

async function readSite() {
  var first = await get(API + "?per_page=100&page=1&_fields=id,link,template", true);
  var total = +first.headers.get("x-wp-totalpages"), rest = [];
  for (var p = 2; p <= total; p++) rest.push(p);
  var more = await each(rest, 2, async function (n) { return (await get(API + "?per_page=100&page=" + n + "&_fields=id,link,template", true)).json; });
  var wanted = first.json.concat.apply(first.json, more).filter(function (page) {
    return COURSES.some(function (c) { return page.template.indexOf(c.template) === 0; });
  }).map(function (page) { return page.id; });
  var groups = [];
  while (wanted.length) groups.push(wanted.splice(0, 20));
  var pages = await each(groups, 2, async function (ids) {
    return (await get(API + "?per_page=50&include=" + ids.join(",") + "&_fields=id,link,title,parent,menu_order,template,content", true)).json;
  });
  return [].concat.apply([], pages);
}

// Turns the site's pages into the catalog, collecting every problem instead of stopping at the first.
function build(pages) {
  var problems = [], byPath = {};
  pages.forEach(function (p) { p.path = p.link.replace(SITE, ""); p.html = p.content.rendered; byPath[p.path] = p; });
  function has(html, id) { return html.indexOf('id="' + id + '"') >= 0; }
  function video(html) { return /youtube(-nocookie)?\.com\/embed|class="youtube-player"/.test(html); }
  var courses = COURSES.map(function (course) {
    var mine = pages.filter(function (p) { return p.path.indexOf(course.path) === 0; });
    var units = mine.filter(function (p) { return p.path.split("/").length === course.path.split("/").length + 1; }).map(function (u) {
      var es = byPath["/es" + u.path];
      if (!es) { problems.push("no Spanish unit page for " + u.path); return null; }
      var lessons = mine.filter(function (p) { return p.parent === u.id; });
      if (!lessons.length) { problems.push("no lessons under " + u.path); return null; }
      // The unit number comes from its lessons' template (chem-unit-3). Quantitative Skills calls them sections.
      var n = +lessons[0].template.slice(course.template.length), out = {id: u.id, n: n, path: u.path.slice(course.path.length, -1)};
      out.en = text(u.title.rendered).replace(/^Unit \d+: /, ""); out.es = text(es.title.rendered).replace(/^Unidad \d+: /, "");
      // Marked only when both languages have it, because the planner links to it in both.
      function both(enHeading, esHeading) {
        function heading(page, words) {
          return (page.html.match(/<h[23][^>]*>[\s\S]*?<\/h[23]>/g) || []).some(function (h) { return text(h) === words; });
        }
        return heading(u, enHeading) && heading(es, esHeading);
      }
      if (both("Unit " + n + " Study Guide", "Guía de estudio de la Unidad " + n)) out.guide = 1;
      if (both("Unit " + n + " FRQ Practice", "Práctica de respuesta libre de la Unidad " + n)) out.frq = 1;
      if (video(u.html) && video(es.html)) out.review = 1;
      if (fs.existsSync(path.join(__dirname, "..", "..", course.id + "-unit" + n + "-practice", "index.html"))) out.practice = course.id + "-unit" + n + "-practice";
      out.lessons = lessons.sort(function (a, b) { return a.menu_order - b.menu_order || a.id - b.id; }).map(function (p) {
        var twin = byPath["/es" + p.path], row = [p.id, p.path.slice(u.path.length, -1), text(p.title.rendered)];
        if (!twin) { problems.push("no Spanish lesson for " + p.path); return row; }
        ["watch", "practice", "big-ideas"].forEach(function (id) {
          if (!has(p.html, id)) problems.push("no #" + id + " on " + p.path);
          if (!has(twin.html, id)) problems.push("no #" + id + " on " + twin.path);
        });
        row.push(text(twin.title.rendered));
        var flags = (video(p.html) && video(twin.html) ? "" : "v") + (has(p.html, "check") && has(twin.html, "check") ? "" : "c");
        if (flags) row.push(flags);
        return row;
      });
      return out;
    }).filter(Boolean).sort(function (a, b) { return a.n - b.n; });
    units.forEach(function (u, i) { if (u.n !== i + 1) problems.push(course.en + ": unit numbers jump at " + u.path); });
    if (!units.length) problems.push(course.en + ": no units");
    var out = {id: course.id, path: course.path, en: course.en, es: course.es};
    if (course.ap) out.ap = 1;
    out.units = units;
    return out;
  });
  return {courses: courses, problems: problems};
}

function count(courses) { return courses.reduce(function (n, c) { return n + c.units.reduce(function (m, u) { return m + u.lessons.length; }, 0); }, 0); }
function flat(courses) {
  var out = {};
  courses.forEach(function (c) {
    c.units.forEach(function (u) {
      out[u.id] = JSON.stringify([c.path + u.path, u.en, u.es, u.guide, u.frq, u.review, u.practice]);
      u.lessons.forEach(function (l) { out[l[0]] = JSON.stringify([c.path + u.path + "/" + l[1]].concat(l.slice(2))); });
    });
  });
  return out;
}
function write(courses, date) {
  var lines = ["// Test Study Planner: every course, unit and lesson it can link to. Written by tools/build-data.js from zornscience.org.",
    "// Do not edit by hand: run  node test-study-planner/tools/build-data.js  after lessons are added, renamed or moved.",
    "// A lesson is [page id, path, English title, Spanish title, what is missing: \"v\" no video yet, \"c\" no quick check].",
    "// A unit is marked guide (study guide), frq (free-response practice), review (review video) or practice (its activity",
    "// folder here) only when both languages have it. Page ids are what a saved plan stores, so a renamed lesson still works.",
    "(function () {", "  \"use strict\";", "  var data = {read: " + JSON.stringify(date) + ", courses: ["];
  courses.forEach(function (c, i) {
    var head = Object.assign({}, c); delete head.units;
    lines.push("    " + JSON.stringify(head).slice(0, -1) + ",\"units\":[");
    c.units.forEach(function (u, j) {
      var unit = Object.assign({}, u); delete unit.lessons;
      lines.push("      " + JSON.stringify(unit).slice(0, -1) + ",\"lessons\":[");
      u.lessons.forEach(function (l, k) { lines.push("        " + JSON.stringify(l) + (k < u.lessons.length - 1 ? "," : "")); });
      lines.push("      ]}" + (j < c.units.length - 1 ? "," : ""));
    });
    lines.push("    ]}" + (i < courses.length - 1 ? "," : ""));
  });
  lines.push("  ]};", "  if (typeof module === \"object\" && module.exports) module.exports = data;", "  if (typeof document === \"undefined\") return;",
    "  var root = document.querySelector('[data-zsa-activity=\"test-study-planner\"]');",
    "  if (root) root.addEventListener(\"zsa:request-data\", function (event) { event.detail.receive(data); });", "}());", "");
  return lines.join("\n");
}

async function checkLinks(courses) {
  var urls = [];
  courses.forEach(function (c) {
    c.units.forEach(function (u) {
      [""].concat(u.lessons.map(function (l) { return l[1] + "/"; })).forEach(function (tail) {
        ["", "/es"].forEach(function (lang) { urls.push(SITE + lang + c.path + u.path + "/" + tail); });
      });
    });
  });
  var bad = [];
  await each(urls, 3, async function (url) {
    try { var res = await get(url); if (res.url !== url) bad.push(url + " goes to " + res.url); await res.text(); } catch (err) { bad.push(err.message); }
  });
  console.log(urls.length + " pages opened, " + bad.length + " with a problem.");
  bad.forEach(function (b) { console.error("  " + b); });
  return !bad.length;
}

async function main() {
  var args = process.argv.slice(2), old = fs.existsSync(OUT) ? require(OUT) : {courses: []};
  var built = build(await readSite()), n = count(built.courses), before = count(old.courses);
  if (before && n < before * 0.95) built.problems.push("only " + n + " lessons were read, and the current list has " + before);
  if (built.problems.length) { console.error("Nothing written:\n  " + built.problems.join("\n  ")); process.exit(1); }
  var a = flat(old.courses), b = flat(built.courses);
  Object.keys(b).forEach(function (id) { if (!a[id]) console.log("new      " + b[id]); else if (a[id] !== b[id]) console.log("changed  " + a[id] + "\n      to " + b[id]); });
  Object.keys(a).forEach(function (id) { if (!b[id]) console.log("gone     " + a[id]); });
  var same = JSON.stringify(old.courses) === JSON.stringify(built.courses);
  console.log(n + " lessons in " + built.courses.length + " courses. " + (same ? "Nothing changed." : "The list changed."));
  if (args.indexOf("--links") >= 0 && !await checkLinks(built.courses)) process.exit(1);
  if (args.indexOf("--check") >= 0) process.exit(same ? 0 : 1);
  if (!same) { fs.writeFileSync(OUT, write(built.courses, new Date().toISOString().slice(0, 10))); console.log("Wrote test-study-planner/data.js"); }
}

module.exports = {build: build, write: write, text: text, COURSES: COURSES};
if (require.main === module) main().catch(function (err) { console.error(err.message); process.exit(1); });
