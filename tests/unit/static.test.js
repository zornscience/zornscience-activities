// Static checks on the published files: the house rules from the READMEs (no HTML injection, storage, network
// calls or globals; no inline scripts or styles; one CSP; no en or em dashes), version numbers that agree, and a
// generated data file that matches its build script.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("fs");
var path = require("path");
var vm = require("vm");
var crypto = require("node:crypto");

var ROOT = path.join(__dirname, "..", "..");
var SKIP = ["node_modules", ".git", "tests", ".github", "test-results", "playwright-report", "_site"];
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap(function (e) {
    if (SKIP.indexOf(e.name) >= 0) return [];
    var p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}
var files = walk(ROOT).map(function (f) { return path.relative(ROOT, f); });
// Files the pages load (tools/ scripts run in Node only).
// The WordPress plugins under wordpress/ run on the WordPress site, not on these pages, so the static-site rules do not apply to their scripts.
var siteJs = files.filter(function (f) { return f.endsWith(".js") && f.indexOf("tools" + path.sep) < 0 && f.indexOf("wordpress" + path.sep) !== 0 && !/^(playwright\.config)/.test(f); });
var pages = files.filter(function (f) { return f.endsWith(".html"); });
// Every page with a version (the activities and the starter template), by folder.
var activities = pages.filter(function (f) { return /<meta name="zsa-version"/.test(fs.readFileSync(path.join(ROOT, f), "utf8")); }).map(path.dirname);
function read(f) { return fs.readFileSync(path.join(ROOT, f), "utf8"); }

test("site JavaScript parses and follows the house rules", function () {
  assert.ok(siteJs.length >= 5, "found " + siteJs.join(", "));
  var forbidden = [/\.innerHTML\b/, /\.outerHTML\s*=/, /insertAdjacentHTML/, /document\.write/, /\beval\s*\(/, /new Function\b/,
    /localStorage|sessionStorage|indexedDB/, /document\.cookie/, /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/,
    /\bwindow\.\w+\s*=[^=]/, /\bglobalThis\b/, /\bsetAttribute\(\s*["']style["']/, /\.style\.\w+\s*=/,
    // Object.hasOwn is missing before Safari 15.4 and Chrome 93, which some school devices still run; it is the only newer
    // built-in the pages used, so Object.prototype.hasOwnProperty.call keeps them working there.
    /\bObject\.hasOwn\s*\(/];
  // The exceptions: ACT Practice's history client may call fetch, only to its WordPress plugin (see the CSP below), and
  // the offline service worker (sw.js) fetches this site's own files to store them (tests/unit/offline.test.js checks
  // that it never touches another origin).
  var fetchAllowed = ["act/history-api.js", "sw.js"];
  // The Test Study Planner keeps the student's plan in this browser, on this device, because a plan has to be there
  // tomorrow. One small file does it and nothing else in the activity may touch storage
  // (tests/unit/test-study-planner.test.js checks what it keeps and that it erases it).
  // The Lab Report Builder keeps an unfinished report in this browser, on this device, so a reload does not lose an
  // hour of writing. One small file does it and nothing else in the activity may touch storage
  // (tests/unit/lab-report-builder.test.js checks what it keeps, where, and that it erases it).
  var storageAllowed = [path.join("test-study-planner", "store.js"), path.join("lab-report-builder", "keep.js")];
  siteJs.forEach(function (f) {
    var src = read(f);
    new vm.Script(src, {filename: f}); // syntax check
    assert.match(src.replace(/^(\/\/[^\n]*\n)*/, ""), /^\(function \(\) \{\n {2}"use strict";/, f + " is a strict IIFE");
    forbidden.forEach(function (re) {
      if (fetchAllowed.indexOf(f) >= 0 && String(re) === String(/\bfetch\s*\(/)) return;
      if (storageAllowed.indexOf(f) >= 0 && String(re) === String(/localStorage|sessionStorage|indexedDB/)) return;
      assert.doesNotMatch(src, re, f + " uses " + re);
    });
  });
  fetchAllowed.forEach(function (f) { assert.match(read(f), /credentials: "omit"/, f + " sends no cookies"); });
});

test("pages have one CSP, no inline scripts or styles, and only the expected outside links", function () {
  var csp = null;
  // ACT Practice may connect to its practice history plugin on zornscience.org and nowhere else (approved by Nick).
  var CODES_CSP = "default-src 'self'; img-src 'self' data:; connect-src https://zornscience.org; object-src 'none'; base-uri 'none'; form-action 'none'";
  // The Video Analysis Lab plays a video the student opens from their own device. The browser gives the page a blob:
  // address for that file, so media-src allows blob: and nothing else (the practice clips are images). Nothing is fetched.
  var VIDEO_CSP = "default-src 'self'; img-src 'self' data:; media-src blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  var exceptions = {"act/index.html": CODES_CSP, "video-analysis-lab/index.html": VIDEO_CSP};
  pages.forEach(function (f) {
    var html = read(f);
    var m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(m, f + " CSP");
    var exception = exceptions[f.split(path.sep).join("/")];
    if (exception) assert.equal(m[1], exception, f + " CSP");
    else {
      if (csp === null) csp = m[1];
      assert.equal(m[1], csp, f + " CSP matches the others");
    }
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, f + " inline script");
    assert.doesNotMatch(html, /\sstyle=|<style/, f + " inline style");
    assert.doesNotMatch(html, /\son[a-z]+=/, f + " inline event handler");
  });
  assert.equal(csp, "default-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'");
  // The Spanish hreflang links add ?lang=es to an activity address; no other query is allowed.
  // The SVG namespace is an identifier for createElementNS, not a link; nothing is fetched from it.
  var allowed = /^(https:\/\/(activities\.zornscience\.org(\/[\w\-\/]*)?(\?lang=es|thumb\.webp|icon-512\.png)?|zornscience\.org(\/[\w\-\/]*)?|creativecommons\.org\/licenses\/by-nc-sa\/4\.0\/)|http:\/\/www\.w3\.org\/2000\/svg)$/;
  // User-initiated share links are plain outbound anchors, with no social SDK or page-load requests.
  var shareLinks = new Set(["https://www.facebook.com/sharer/sharer.php?u=", "https://x.com/intent/tweet?text="]);
  var shareFiles = new Set(["ionic-reactions/share.js", "redox-coach/share.js", "polyatomic-ion-trainer/share.js", "periodic-table/data.js"]);
  // The Test Policy Checker links each school to the official admissions page that was checked (a plain anchor the
  // student opens; nothing is fetched). Those links are https on the college's own .edu site, or a catalog host the
  // college uses, listed here.
  var schoolData = path.join("test-policy-checker", "data.js");
  var schoolLink = /^https:\/\/([a-z0-9-]+\.)+edu(\/[^\s"'<>]*)?$|^https:\/\/bsu\.smartcatalogiq\.com\//i;
  // Sticker Price vs Your Price sends students to two official U.S. Department of Education sites for real numbers
  // (plain anchors the student opens; nothing is fetched).
  var priceFile = path.join("sticker-price-vs-your-price", "index.html");
  var priceLinks = new Set(["https://collegescorecard.ed.gov/", "https://studentaid.gov/h/apply-for-aid/fafsa"]);
  // Its published costs cite each college's own cost of attendance page (https on the college's .edu site; the student
  // opens it from the source note, nothing is fetched).
  var priceData = path.join("sticker-price-vs-your-price", "model.js");
  // The Lab Report Builder writes a Word file in the page. Inside that file, the XML names its parts by these standard
  // identifiers; they are not links and nothing is fetched from them.
  var wordFile = path.join("lab-report-builder", "doc.js");
  var wordNames = /^http:\/\/(schemas\.openxmlformats\.org\/[\w\-\/]*|purl\.org\/dc\/elements\/1\.1\/)$/;
  pages.concat(siteJs).forEach(function (f) {
    (read(f).match(/https?:\/\/[^\s"'<>);]+/g) || []).forEach(function (url) {
      if (shareFiles.has(f) && shareLinks.has(url)) return;
      if (f === schoolData && schoolLink.test(url)) return;
      if (f === priceFile && priceLinks.has(url)) return;
      if (f === priceData && /^https:\/\/([a-z0-9-]+\.)+edu\/[^\s"'<>]*$/i.test(url)) return;
      if (f === wordFile && wordNames.test(url)) return;
      assert.match(url, allowed, f + " links to " + url);
    });
  });
});

test("no en or em dashes in published text", function () {
  files.filter(function (f) { return /\.(html|js|css|md)$/.test(f); }).forEach(function (f) {
    assert.doesNotMatch(read(f), /[–—]/, f);
  });
});

test("each activity's version agrees across its page, assets and docs", function () {
  assert.ok(activities.length >= 3, activities.join());
  activities.forEach(function (a) {
    var html = read(path.join(a, "index.html"));
    var version = html.match(/<meta name="zsa-version" content="([\d.]+)">/)[1];

    var queries = html.match(/\?v=[\d.]+/g);
    assert.ok(queries.length >= 4, a + " assets");
    queries.forEach(function (q) { assert.equal(q, "?v=" + version, a + " " + q); });
    [path.join(a, "README.md"), path.join(a, "TESTING.md")].forEach(function (doc) {
      if (fs.existsSync(path.join(ROOT, doc))) assert.match(read(doc), new RegExp("^Version: " + version.replace(/\./g, "\\.") + "$", "m"), doc);
    });
  });
});

test("the root README's layout lists each activity at the version its page carries", function () {
  // Each line of the Layout block that starts with a folder and gives a version ("gas-lab/  Gas Laws and KMT Lab, v1.2.3 (")
  // must match that folder's zsa-version, so the README never describes an older release.
  var checked = 0;
  read("README.md").split("\n").forEach(function (line) {
    var m = line.match(/^([a-z0-9-]+)\/\s.*?\bv(\d+\.\d+\.\d+)\b/);
    if (!m || !fs.existsSync(path.join(ROOT, m[1], "index.html"))) return;
    var meta = read(path.join(m[1], "index.html")).match(/<meta name="zsa-version" content="([\d.]+)">/);
    if (!meta) return;
    assert.equal(m[2], meta[1], "README.md lists " + m[1] + " at v" + m[2] + ", its page is " + meta[1]);
    checked++;
  });
  assert.ok(checked >= 30, "checked " + checked + " README lines");
});


test("the retired Ionic Formula Builder address redirects to the Ionic Reaction Builder", function () {
  var page = read("ionic-formula-builder/index.html");
  assert.match(page, /<noscript><meta http-equiv="refresh" content="0; url=\.\.\/ionic-reactions\/"><\/noscript>/);
  // With JavaScript, shared/zsa-redirect.js carries ?lang= and ?embed= to the new address (audit finding G-01).
  assert.match(page, /<meta name="zsa-redirect" content="\.\.\/ionic-reactions\/" data-keep="lang embed">\n<script src="\.\.\/shared\/zsa-redirect\.js\?v=1\.0\.0"><\/script>/);
  var act = read("act-science/index.html");
  assert.match(act, /<meta name="zsa-redirect" content="\.\.\/act\/#science" data-keep="embed codes">\n<script src="\.\.\/shared\/zsa-redirect\.js\?v=1\.0\.0"><\/script>/);
  assert.match(act, /<noscript><meta http-equiv="refresh" content="0; url=\.\.\/act\/#science"><\/noscript>/);
  assert.match(page, /<link rel="canonical" href="https:\/\/activities\.zornscience\.org\/ionic-reactions\/">/);
  assert.match(page, /<a href="\.\.\/ionic-reactions\/">Ionic Reaction Builder<\/a>/);
  assert.deepEqual(fs.readdirSync(path.join(ROOT, "ionic-formula-builder")), ["index.html"]);
});

test("the landing page lists the Ionic Reaction Builder, not the retired builder, and uses the ZornScience favicon", function () {
  var page = read("index.html");
  assert.match(page, /<a href="ionic-reactions\/">Ionic Reaction Builder<\/a>/);
  assert.doesNotMatch(page, /ionic-formula-builder/);
  assert.match(page, /<link rel="icon" href="favicon\.png" type="image\/png">/);
  assert.ok(fs.existsSync(path.join(ROOT, "favicon.png")));
});

test("the landing page links every published activity, and each subject count matches its cards", function () {
  var page = read("index.html");
  // Folders with a page that are deliberately not listed: redirects to a newer activity, and the chooser kept at an old address.
  var unlisted = ["act-science", "ionic-formula-builder", "equilibrium-thermo-lab"];
  var folders = fs.readdirSync(ROOT, {withFileTypes: true}).filter(function (e) {
    return e.isDirectory() && SKIP.indexOf(e.name) < 0 && fs.existsSync(path.join(ROOT, e.name, "index.html"));
  }).map(function (e) { return e.name; });
  folders.forEach(function (slug) {
    var linked = page.indexOf('href="' + slug + '/"') >= 0;
    var development = /<meta name="robots" content="noindex, nofollow">/.test(read(path.join(slug, "index.html")));
    if (development || unlisted.indexOf(slug) >= 0) assert.ok(!linked, slug + " should not be listed");
    else if (/^(templates|shared|wordpress)$/.test(slug)) return;
    else assert.ok(linked, slug + " is published but missing from the landing page");
  });
  (page.match(/href="([^"#:]+\/)"/g) || []).forEach(function (h) {
    var target = h.slice(6, -1);
    assert.ok(fs.existsSync(path.join(ROOT, target, "index.html")), "landing page links to missing " + target);
  });
  // Each subject in the jump navigation shows how many cards its section holds.
  var sections = page.split(/<section /).slice(1).filter(function (s) { return /^[^>]*\bid="/.test(s); });
  assert.ok(sections.length >= 5);
  sections.forEach(function (s) {
    var id = s.match(/^[^>]*\bid="([^"]+)"/)[1];
    var cards = (s.split("</section>")[0].match(/class="zsa-home-card"/g) || []).length;
    var count = page.match(new RegExp('href="#' + id + '">[^<]*<span class="zsa-home-count">(\\d+)</span>'));
    assert.ok(count, "no count for " + id);
    assert.equal(Number(count[1]), cards, id + " count");
  });
});
