// The ZornScience Tutor drops EXIF and GPS data from photos (tests/php/tutor-photo-exif-test.php).
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var path = require("path");
var {execFileSync} = require("child_process");

test("an uploaded photo loses its EXIF and GPS data before it is sent on", function () {
  var out = execFileSync("php", [path.join(__dirname, "..", "php", "tutor-photo-exif-test.php")], {encoding: "utf8"});
  assert.match(out, /^OK \d+/);
});
