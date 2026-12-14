// The ZornScience Tutor daily cap alert email (tests/php/tutor-cap-alert-test.php): sent at 80% and at the cap,
// once each per day, to the admin_email option, with counts only.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var path = require("path");
var {execFileSync} = require("child_process");

var ROOT = path.join(__dirname, "..", "..");

test("the cap alert email is sent once at 80% and once at the cap, counts only", function () {
  var out = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-cap-alert-test.php")], {encoding: "utf8"});
  assert.match(out, /^OK \d+/);
});
