// The ZornScience SEO Head and ZornScience Learning Resource WordPress plugins: PHP syntax, and their behavior with
// stand-ins for WordPress (tests/php/seo-head-test.php): the site graph (Organization, WebSite) and removal of the
// other emitter's block, the WebPage node on /es/, VideoObject details and the skipped test pages, and dateModified.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var path = require("path");
var {execFileSync} = require("child_process");

var ROOT = path.join(__dirname, "..", "..");
var SCRIPT = path.join(ROOT, "tests", "php", "seo-head-test.php");

["zornscience-seo-head", "zornscience-learning-resource"].forEach(function (name) {
  test(name + " PHP has no syntax errors", function () {
    var out = execFileSync("php", ["-l", path.join(ROOT, "wordpress", name, name + ".php")], {encoding: "utf8"});
    assert.match(out, /No syntax errors/);
  });
});

[
  ["the home page: Organization and WebSite graph, sameAs, founder, tagline, foreign block removed", "home"],
  ["the Spanish home page: WebPage node and VideoObject details", "es"],
  ["a lesson: fallbacks, no WebPage or site graph", "lesson"],
  ["the SEO test pages get no VideoObject", "skipped"],
  ["LearningResource dateModified: publish-date fallback and reviewed date", "lr"],
  ["LearningResource pages: courses, virtual lab hubs, Spanish twins and skipped pages", "lr-paths"]
].forEach(function (c) {
  test(c[0], function () {
    var out = execFileSync("php", [SCRIPT, c[1]], {encoding: "utf8"});
    assert.match(out, /^OK \d+/);
  });
});
