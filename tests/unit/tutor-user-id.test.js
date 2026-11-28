// The ZornScience Tutor plugin (wordpress/zornscience-tutor/): PHP syntax, and the anonymous daily visitor ID it
// sends to Anthropic as metadata.user_id (tests/php/tutor-user-id-test.php).
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var path = require("path");
var {execFileSync} = require("child_process");

var ROOT = path.join(__dirname, "..", "..");

test("the tutor plugin's PHP has no syntax errors", function () {
  var out = execFileSync("php", ["-l", path.join(ROOT, "wordpress", "zornscience-tutor", "zornscience-tutor.php")], {encoding: "utf8"});
  assert.match(out, /No syntax errors/);
});

test("the request to Anthropic carries a daily, opaque metadata.user_id and never the IP", function () {
  var out = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-user-id-test.php")], {encoding: "utf8"});
  assert.match(out, /^OK \d+/);
});
