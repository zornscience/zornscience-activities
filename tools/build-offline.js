// Offline use (a cache-first service worker). Three jobs:
//   1. Writes two tags at the end of every published page's head: the install manifest link and the script that
//      registers the service worker (shared/zsa-offline.js). Activity pages load the script with their own ?v=
//      version, like their other files; pages without a version (the landing page, redirects) use OFFLINE_VERSION.
//   2. Works out the offline bundles from the files tools/build-site.js publishes, for the worker's table:
//        shared   every published file in shared/ (except the install icons) and favicon.png; cached on any visit
//                 (no bundle holds the install manifests or icons)
//        home     the landing page and the root files it loads (home.js, home-lang.js, home-es.js, home.css), but not
//                 the card pictures (each is in its own activity's bundle)
//        <folder> each activity folder: every published file in it (this covers scripts it loads on demand, such
//                 as the ACT question banks), plus any file outside it that its pages or styles use, other than
//                 shared files (two activities borrow a style sheet from another folder)
//      Each file is listed with the start of its SHA-256 sum (the worker checks each download against it) and each
//      bundle gets a hash of its list, which names its cache. tools/build-site.js writes the table into the
//      published sw.js, so it always matches what is published and nothing has to be kept up to date by hand.
//   3. Reports each bundle's size: the bytes it adds, and with shared, what one lab needs on a first visit.
// Run from the repository root:   node tools/build-offline.js            (writes the page tags)
// Check only (used by the tests): node tools/build-offline.js --check
// Cache size per lab:             node tools/build-offline.js --report   (add --json for a table to read in code)
// Node only, no dependencies.
"use strict";
var fs = require("fs");
var path = require("path");
var crypto = require("crypto");
var site = require("./build-site.js");

var ROOT = path.join(__dirname, "..");
var OFFLINE_VERSION = "1.0.0";
var HOME_FILES = ["index.html", "home.js", "home-lang.js", "home-es.js", "home.css"];
var SHARED_EXTRA = ["favicon.png"];
// The install manifests and icons: the browser reads them when installing the app, never a page, so no bundle holds them.
var NOT_CACHED = /^(shared\/icons\/|manifest(-es)?\.json$)/;
// The landing page card pictures (tools/build-thumbs.js), one in each activity folder.
var THUMB = /^[^/]+\/thumb\.webp$/;
var HASH = 16; // hex digits kept from each SHA-256 sum

function sum(buffer) { return crypto.createHash("sha256").update(buffer).digest("hex").slice(0, HASH); }

// The two tags for a page at repository path file ("index.html" or "<folder>/index.html").
function tags(file, html) {
  var up = file.indexOf("/") < 0 ? "" : "../";
  var version = (html.match(/<meta name="zsa-version" content="([\d.]+)">/) || [])[1] || OFFLINE_VERSION;
  return ['<link rel="manifest" href="' + up + 'manifest.json">',
    '<script src="' + up + 'shared/zsa-offline.js?v=' + version + '" defer></script>',
    '<script src="' + up + 'shared/zsa-report.js?v=' + version + '" defer></script>'];
}

// Old tags come out wherever they are; the new ones go just before </head>, one per line when the head is written
// one tag per line (the landing page) and run together otherwise. Two things stay after them: on the landing page,
// home-lang.js (with the template holding its Spanish), which must close the head; and the "About this activity"
// style sheet, which tools/build-about.js writes just before </head>. So the two tools never undo each other.
var LAST = [/<template id="zsa-home-es">/, /<link rel="stylesheet" href="[^"]*zsa-about\.css[^"]*">/, /<\/head>/];
function build(file, html) {
  var out = html.replace(/<link rel="manifest"[^>]*>\n?/g, "").replace(/<script src="[^"]*zsa-(offline|report)\.js[^"]*"[^>]*><\/script>\n?/g, "");
  var end = -1;
  LAST.some(function (re) { var m = out.search(re); if (m >= 0 && out.indexOf("</head>") >= m) end = m; return end >= 0; });
  if (end < 0) throw new Error(file + " has no </head>");
  var lines = /\n<\/head>/.test(out) && out.charAt(end - 1) === "\n";
  return out.slice(0, end) + tags(file, html).join(lines ? "\n" : "") + (lines ? "\n" : "") + out.slice(end);
}

function pages(published) {
  return (published || site.siteFiles()).filter(function (f) { return f === "index.html" || /^[^/]+\/index\.html$/.test(f); });
}

// The bundle table: {name: {hash, files: {path: sum}}}, names in a fixed order (shared, home, then folders).
function bundles(published) {
  published = published || site.siteFiles();
  var set = {}, sums = {}, out = {};
  published.forEach(function (f) { set[f] = true; });
  function fileSum(f) { return sums[f] || (sums[f] = sum(fs.readFileSync(path.join(ROOT, f)))); }
  // The ?v= values this release's pages ask each file with. A page of a newer release asks with another value, which
  // tells the worker that its cached copy is not the file that page needs (see "vers" in sw.js).
  var asked = {};
  published.filter(function (f) { return /\.html$/.test(f); }).forEach(function (page) {
    var html = fs.readFileSync(path.join(ROOT, page), "utf8"), re = /\b(?:src|href)="([^"#?:]+)\?v=([^"&#]+)"/g, m;
    while ((m = re.exec(html))) {
      var target = path.posix.normalize(path.posix.join(path.posix.dirname(page), m[1]));
      if (!set[target]) continue;
      var list = asked[target] = asked[target] || [];
      if (list.indexOf(m[2]) < 0) list.push(m[2]);
    }
  });
  var shared = published.filter(function (f) { return (/^shared\//.test(f) && !NOT_CACHED.test(f)) || SHARED_EXTRA.indexOf(f) >= 0; });
  var inShared = {};
  shared.forEach(function (f) { inShared[f] = true; });
  // A bundle's own files, plus what its pages and styles use (and what those styles use), minus shared files and
  // other pages (a link to another page is a way out, not a part of this one).
  function close(own, skip) {
    var list = own.slice(), seen = {};
    list.forEach(function (f) { seen[f] = true; });
    for (var i = 0; i < list.length; i++) {
      if (!/\.(html|css)$/.test(list[i])) continue;
      site.references(list[i], fs.readFileSync(path.join(ROOT, list[i]), "utf8")).forEach(function (r) {
        var t = r.target;
        if (seen[t] || inShared[t] || !set[t] || /\.html$/.test(t) || NOT_CACHED.test(t) || (skip && skip.test(t))) return;
        seen[t] = true; list.push(t);
      });
    }
    return list.sort();
  }
  function add(name, files) {
    var table = {};
    files.forEach(function (f) { table[f] = fileSum(f); });
    var hash = sum(Object.keys(table).map(function (f) { return f + " " + table[f]; }).join("\n")), vers = {};
    files.forEach(function (f) { if (asked[f]) vers[f] = asked[f].slice().sort(); });
    out[name] = {hash: hash, files: table};
    if (Object.keys(vers).length) out[name].vers = vers;
  }
  add("shared", shared.sort());
  // The card pictures stay out of the home bundle: it is stored on every first visit, and 119 pictures would add about
  // 1 MB to each one. Each picture is in its own activity's bundle; offline, a card whose activity is not stored
  // shows its title without the picture.
  add("home", close(HOME_FILES.filter(function (f) { return set[f]; }), THUMB));
  pages(published).forEach(function (p) {
    if (p === "index.html") return;
    var folder = p.split("/")[0];
    if (folder === "shared" || folder === "home") throw new Error("An activity folder cannot be named " + folder + ": the offline bundles use that name.");
    add(folder, close(published.filter(function (f) { return f.indexOf(folder + "/") === 0 && !inShared[f]; })));
  });
  return out;
}

// The bundle a page belongs to, from its repository path.
function bundleOf(file) { return file.indexOf("/") < 0 ? "home" : file.split("/")[0]; }

function sizes(table) {
  table = table || bundles();
  function bytes(name) {
    return Object.keys(table[name].files).reduce(function (a, f) { return a + fs.statSync(path.join(ROOT, f)).size; }, 0);
  }
  var shared = bytes("shared");
  return Object.keys(table).map(function (name) {
    var own = bytes(name);
    return {bundle: name, files: Object.keys(table[name].files).length, bytes: own, withShared: name === "shared" ? own : own + shared};
  });
}

function kb(n) { return (n / 1024).toFixed(1) + " KB"; }

module.exports = {tags: tags, build: build, bundles: bundles, bundleOf: bundleOf, sizes: sizes, pages: pages, sum: sum, HASH: HASH, OFFLINE_VERSION: OFFLINE_VERSION};

if (require.main === module) {
  var mode = process.argv[2];
  if (mode === "--report") {
    var rows = sizes();
    if (process.argv[3] === "--json") { process.stdout.write(JSON.stringify(rows, null, 1) + "\n"); process.exit(0); }
    var width = Math.max.apply(null, rows.map(function (r) { return r.bundle.length; }));
    console.log("Bundle".padEnd(width) + "  Files  This bundle   With shared (first visit)");
    rows.forEach(function (r) {
      console.log(r.bundle.padEnd(width) + "  " + String(r.files).padStart(5) + "  " + kb(r.bytes).padStart(11) + "   " + kb(r.withShared).padStart(11));
    });
    var all = rows.reduce(function (a, r) { return a + r.bytes; }, 0);
    console.log("Every bundle, each file counted once per bundle: " + kb(all));
  } else {
    var stale = [];
    pages().forEach(function (f) {
      var html = fs.readFileSync(path.join(ROOT, f), "utf8"), next = build(f, html);
      if (next === html) return;
      stale.push(f);
      if (mode !== "--check") fs.writeFileSync(path.join(ROOT, f), next);
    });
    if (mode === "--check") {
      if (stale.length) { console.error("Offline tags out of date (run node tools/build-offline.js):\n" + stale.join("\n")); process.exit(1); }
      console.log("Offline tags up to date on " + pages().length + " pages.");
    } else console.log("Wrote the offline tags on " + stale.length + " of " + pages().length + " pages.");
  }
}
