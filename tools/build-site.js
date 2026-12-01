// Builds the folder GitHub Pages publishes (.github/workflows/deploy.yml). Only the site goes out: the landing
// page, each activity folder (a top-level folder with an index.html), shared/, and the files the pages need.
// Everything else in the repository stays in the repository: lab check answer keys and briefs (claude/), tests,
// docs, tools, templates, the WordPress plugins, screenshots, notes (*.md) and build inputs such as CSV files.
//   Published file types: .html .css .js .png .jpg .jpeg .gif .svg .webp .ico .woff2, plus robots.txt,
//   sitemap.xml, CNAME, the font licenses (*-OFL.txt), the install manifests (manifest.json, manifest-es.json) and the
//   service worker (sw.js). Folders named tools/ or screenshots/ are never published.
//   The published sw.js gets the offline bundle table (tools/build-offline.js) in place of its "var BUNDLES = null"
//   line, made from the files being published, so the worker always matches the site it serves.
//   After copying, every src and href in the published pages and every url() in the published styles must point to
//   a published file, every page in sitemap.xml and every icon in the manifests must be published, or the build fails.
// Run from the repository root:   node tools/build-site.js [output folder, default _site]
// List what would be published:   node tools/build-site.js --list
// Node only, no dependencies. It publishes files git tracks, so local leftovers (test results) never go out.
"use strict";
var fs = require("fs");
var path = require("path");
var childProcess = require("child_process");

var ROOT = path.join(__dirname, "..");
var ROOT_FILES = ["index.html", "home.js", "home-lang.js", "home-es.js", "home.css", "favicon.png", "robots.txt", "sitemap.xml", "CNAME",
  "manifest.json", "manifest-es.json", "sw.js"];
var MANIFESTS = ["manifest.json", "manifest-es.json"];
var BUNDLES_LINE = /^ {2}var BUNDLES = null;.*$/m;
// Top-level folders that are never published, even if they hold an index.html.
var NOT_SITE = ["claude", "docs", "node_modules", "templates", "test-results", "tests", "tools", "wordpress"];
var TYPES = /\.(html|css|js|png|jpe?g|gif|svg|webp|ico|woff2)$/i;
var SKIP_FOLDERS = /(^|\/)(tools|screenshots)\//;

function tracked() {
  return childProcess.execFileSync("git", ["ls-files", "-z"], {cwd: ROOT, encoding: "utf8"}).split("\0").filter(Boolean);
}

// The repository paths to publish, sorted.
function siteFiles(files) {
  files = files || tracked();
  var folders = {};
  files.forEach(function (f) {
    var parts = f.split("/");
    if (parts.length === 2 && parts[1] === "index.html" && NOT_SITE.indexOf(parts[0]) < 0) folders[parts[0]] = true;
  });
  folders.shared = true;
  return files.filter(function (f) {
    if (f.indexOf("/") < 0) return ROOT_FILES.indexOf(f) >= 0;
    if (!folders[f.split("/")[0]] || SKIP_FOLDERS.test(f)) return false;
    return TYPES.test(f) || /-OFL\.txt$/.test(f);
  }).sort();
}

// Local addresses in a page or style sheet, resolved to repository paths (a folder address means its index.html).
function references(file, text) {
  var out = [], found, pattern = /\.css$/.test(file) ? /url\(\s*["']?([^"')]+)["']?\s*\)/g : /\s(?:src|href)="([^"]*)"/g;
  while ((found = pattern.exec(text))) {
    var raw = found[1].replace(/[?#].*$/, "");
    if (!raw || /^[a-z][a-z0-9+.-]*:/i.test(found[1]) || found[1].indexOf("//") === 0) continue;
    var target = raw.charAt(0) === "/" ? raw.slice(1) : path.posix.join(path.posix.dirname(file), raw);
    if (target === "" || target === "." || /\/$/.test(raw)) target = path.posix.join(target, "index.html");
    out.push({from: file, address: found[1], target: path.posix.normalize(target)});
  }
  return out;
}

// Problems with a list of published files: broken references and sitemap pages that would not be published.
function problems(published) {
  var set = {}, out = [];
  published.forEach(function (f) { set[f] = true; });
  published.forEach(function (f) {
    if (!/\.(html|css)$/.test(f)) return;
    references(f, fs.readFileSync(path.join(ROOT, f), "utf8")).forEach(function (r) {
      if (!set[r.target]) out.push(r.from + " refers to " + r.address + ", which is not published (" + r.target + ")");
    });
  });
  var sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8"), found, loc = /<loc>https:\/\/[^/]+\/([^<?]*)/g;
  while ((found = loc.exec(sitemap))) {
    var page = found[1] + (found[1] && !/\/$/.test(found[1]) ? "/" : "") + "index.html";
    if (!set[page]) out.push("sitemap.xml lists " + found[1] + ", which is not published");
  }
  MANIFESTS.filter(function (m) { return set[m]; }).forEach(function (m) {
    (JSON.parse(fs.readFileSync(path.join(ROOT, m), "utf8")).icons || []).forEach(function (icon) {
      if (!set[icon.src]) out.push(m + " lists the icon " + icon.src + ", which is not published");
    });
  });
  return out.filter(function (p, i) { return out.indexOf(p) === i; });
}

// The published service worker: sw.js with its table of offline bundles written in.
function serviceWorker(published) {
  var source = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  if (!BUNDLES_LINE.test(source)) throw new Error("sw.js has no \"var BUNDLES = null;\" line for the offline bundle table.");
  var table = require("./build-offline.js").bundles(published);
  var lines = Object.keys(table).map(function (name) { return "    " + JSON.stringify(name) + ": " + JSON.stringify(table[name]); });
  return source.replace(BUNDLES_LINE, function () { return "  var BUNDLES = {\n" + lines.join(",\n") + "\n  };"; });
}

// The output folder is replaced, so it must be one this tool made: never the repository, a folder that contains it,
// or a folder inside it other than _site, and never a non-empty folder without the marker a build leaves. The new site
// is written to a sibling folder first and swapped in only when it is complete.
var MARKER = ".zsa-site-build";
function checkOutput(dir) {
  var root = path.resolve(ROOT), out = path.resolve(dir), inside = path.relative(root, out);
  if (out === root || !path.relative(out, root).startsWith("..")) throw new Error("Refusing to build into " + out + ": it is the repository or contains it.");
  if (!inside.startsWith("..") && !path.isAbsolute(inside) && inside !== "_site") throw new Error("Refusing to build into " + out + ": inside the repository, only _site is allowed.");
  if (fs.existsSync(out) && (!fs.statSync(out).isDirectory() || (fs.readdirSync(out).length && !fs.existsSync(path.join(out, MARKER))))) {
    throw new Error("Refusing to replace " + out + ": it is not empty and was not made by tools/build-site.js.");
  }
  return out;
}

function build(dir) {
  var out = checkOutput(dir), published = siteFiles(), errors = problems(published);
  if (errors.length) throw new Error("The site build failed:\n" + errors.join("\n"));
  var staging = out + ".building-" + process.pid;
  fs.rmSync(staging, {recursive: true, force: true});
  published.forEach(function (f) {
    fs.mkdirSync(path.join(staging, path.dirname(f)), {recursive: true});
    fs.copyFileSync(path.join(ROOT, f), path.join(staging, f));
  });
  if (published.indexOf("sw.js") >= 0) fs.writeFileSync(path.join(staging, "sw.js"), serviceWorker(published));
  // A dot file, so actions/upload-pages-artifact (which leaves out hidden files) never publishes it.
  fs.writeFileSync(path.join(staging, MARKER), "Made by tools/build-site.js; the next build may replace this folder.\n");
  fs.rmSync(out, {recursive: true, force: true});
  fs.renameSync(staging, out);
  return published;
}

module.exports = {siteFiles: siteFiles, references: references, problems: problems, build: build, checkOutput: checkOutput, serviceWorker: serviceWorker, MARKER: MARKER};

if (require.main === module) {
  if (process.argv[2] === "--list") {
    process.stdout.write(siteFiles().join("\n") + "\n");
  } else {
    var dir = path.resolve(process.argv[2] || path.join(ROOT, "_site"));
    var published = build(dir);
    console.log("Published " + published.length + " files to " + (path.relative(process.cwd(), dir) || "."));
  }
}
