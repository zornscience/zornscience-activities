// The ACT Practice History WordPress plugin (wordpress/zornscience-act-history/): PHP syntax, and its behavior
// against a SQLite stand-in for the WordPress database (tests/php/act-history-test.php).
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var path = require("path");
var {execFileSync} = require("child_process");

var ROOT = path.join(__dirname, "..", "..");
var PLUGIN = path.join(ROOT, "wordpress", "zornscience-act-history");

test("the plugin's PHP files have no syntax errors", function () {
  ["zornscience-act-history.php", "uninstall.php"].forEach(function (f) {
    var out = execFileSync("php", ["-l", path.join(PLUGIN, f)], {encoding: "utf8"});
    assert.match(out, /No syntax errors/, f);
  });
});

// The PDF encoding in the history test needs iconv (UTF-8 to Windows-1252); the database stand-in needs pdo_sqlite.
// Without them the test used to fail deep inside PHP on accented letters and curly quotes, so check up front. The tutor
// tests need mbstring (mb_strlen and mb_substr: WordPress supplies them on a site without it, the stand-ins do not).
test("the PHP extensions the plugin tests need are loaded: ctype, iconv, mbstring, pdo, pdo_sqlite", function () {
  var loaded = execFileSync("php", ["-m"], {encoding: "utf8"}).toLowerCase().split(/\r?\n/);
  var missing = ["ctype", "iconv", "mbstring", "pdo", "pdo_sqlite"].filter(function (m) { return loaded.indexOf(m) < 0; });
  assert.deepEqual(missing, [], "enable these PHP extensions (see TESTING.md, PHP requirements): " + missing.join(", "));
});

test("codes, history, saving, validation, rate limits, allowed sites and cleanup", function () {
  var out = execFileSync("php", [path.join(ROOT, "tests", "php", "act-history-test.php")], {encoding: "utf8"});
  assert.match(out, /^OK \d+/);
});

// The save and delete race (Codex review 2, 2E-01) against a real MySQL or MariaDB server, two connections in two PHP
// processes. Needs a scratch database it may empty: ZSA_RACE_DB=host:user:password:database (and PHP's mysqli).
test("a delete, the purge and delete-all cannot leave a score without its code (real MySQL)", {skip: process.env.ZSA_RACE_DB ? false : "set ZSA_RACE_DB to run it"}, function () {
  var out = execFileSync("php", [path.join(ROOT, "tests", "php", "act-history-mysql-race.php")], {encoding: "utf8"});
  assert.match(out, /^OK \d+$/m);
});
