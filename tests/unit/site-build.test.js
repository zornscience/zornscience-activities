// The published site (tools/build-site.js, deployed by .github/workflows/deploy.yml): only the site goes out, and
// every page it publishes finds the files it refers to.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("fs");
var os = require("os");
var path = require("path");
var site = require("../../tools/build-site.js");

var published = site.siteFiles();

test("answer keys, briefs, notes, tests, tools, plugins and build inputs are not published", function () {
  var leaks = published.filter(function (f) {
    return /\.(md|pdf|csv|json|py|php|yml)$/i.test(f) || /TEACHER_NOTES/i.test(f) ||
      /^(claude|docs|templates|tests|tools|wordpress|node_modules|test-results|\.github)\//.test(f) ||
      /(^|\/)(tools|screenshots)\//.test(f) || /^(package(-lock)?\.json|playwright\.config\.js|\.gitignore|\.nojekyll)$/.test(f);
  });
  assert.deepEqual(leaks, []);
});

test("no lab check answer key is tracked anywhere in the repository", function () {
  // The keys were removed from the whole history on Nov 30, 2026, because the repository is public. A key added again,
  // or brought back by merging a branch made before the rewrite, fails here.
  var tracked = require("child_process").execFileSync("git", ["ls-files", "-z"], {cwd: path.join(__dirname, "../.."), encoding: "utf8"})
    .split("\0").filter(Boolean);
  assert.deepEqual(tracked.filter(function (f) { return /-key[^/]*\.pdf$/i.test(f); }), []);
});

test("the landing page, every activity in the sitemap and the shared files are published", function () {
  ["index.html", "home.js", "home-lang.js", "home-es.js", "home.css", "favicon.png", "robots.txt", "sitemap.xml", "CNAME",
    "shared/zsa-base.css", "shared/zsa-i18n.js", "shared/fonts/InterVariable.woff2", "shared/fonts/Inter-OFL.txt",
    "check/index.html", "gas-lab/index.html", "act/fonts/AtkinsonHyperlegible-Regular.woff2"].forEach(function (f) {
    assert.ok(published.indexOf(f) >= 0, f);
  });
  assert.deepEqual(site.problems(published), []);
});

test("a missing file, stylesheet font or sitemap page fails the build", function () {
  var without = function (f) { return published.filter(function (p) { return p !== f; }); };
  assert.ok(site.problems(without("shared/zsa-base.css")).some(function (p) { return /refers to \.\.\/shared\/zsa-base\.css/.test(p); }));
  assert.ok(site.problems(without("act/fonts/AtkinsonHyperlegible-Bold.woff2")).some(function (p) { return /^act\/act\.css refers to/.test(p); }));
  assert.ok(site.problems(without("gas-lab/index.html")).indexOf("sitemap.xml lists gas-lab/, which is not published") >= 0);
});

test("references resolve folders, parent paths and queries, and skip outside addresses", function () {
  var refs = site.references("gas-lab/index.html",
    '<a href="../"> <a href="../check/?code=1"> <script src="lab.js?v=1"></script> <a href="https://zornscience.org/">' +
    ' <a href="#top"> <a href="mailto:a@b.c"> <img src="data:image/png;base64,AA"> <a href="//example.org/x">');
  assert.deepEqual(refs.map(function (r) { return r.target; }), ["index.html", "check/index.html", "gas-lab/lab.js"]);
  assert.deepEqual(site.references("act/act.css", '@font-face{src:url("fonts/A.woff2") format("woff2")} a{background:url(data:x)}')
    .map(function (r) { return r.target; }), ["act/fonts/A.woff2"]);
});

test("the build copies exactly the published files", function () {
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), "zsa-site-"));
  try {
    site.build(dir);
    var copied = [];
    (function walk(d) {
      fs.readdirSync(d, {withFileTypes: true}).forEach(function (e) {
        var p = path.join(d, e.name);
        if (e.isDirectory()) walk(p); else copied.push(path.relative(dir, p).split(path.sep).join("/"));
      });
    })(dir);
    assert.deepEqual(copied.sort(), published);
    assert.equal(fs.readFileSync(path.join(dir, "gas-lab/index.html"), "utf8"), fs.readFileSync(path.join(__dirname, "../../gas-lab/index.html"), "utf8"));
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});
