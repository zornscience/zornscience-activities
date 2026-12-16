// The ZornScience Tutor prototype (wordpress/zornscience-tutor/includes/prototype.php), run with `php`
// (tests/php/tutor-prototype-test.php). Off (no ZST_PROTOTYPE in wp-config.php), the chat request and the widget
// are exactly what they were before. On: the calculator and molar mass tools, the answer-leak guard, the tool loop,
// the photo read-back, the Socratic reminder and the lesson context, with every model reply mocked. Also checks the
// tool's atomic masses against the Interactive Periodic Table and the copy for em dashes.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("fs");
var path = require("path");
var {execFileSync} = require("child_process");

var ROOT = path.join(__dirname, "..", "..");
var PLUGIN = path.join(ROOT, "wordpress", "zornscience-tutor");
var PROTO = path.join(PLUGIN, "includes", "prototype.php");
var RUN = path.join(ROOT, "tests", "php", "tutor-prototype-test.php");
var MARKUP = path.join(ROOT, "tests", "php", "tutor-markup.php");

test("the prototype file has no PHP syntax errors", function () {
  assert.match(execFileSync("php", ["-l", PROTO], {encoding: "utf8"}), /No syntax errors/);
});

test("prototype off: the request to Anthropic is byte-for-byte what the tutor sent before, with a lesson, a photo and five turns", function () {
  assert.match(execFileSync("php", [RUN, "off"], {encoding: "utf8"}), /^OK \d+/);
});

test("prototype on: tools, arithmetic, answer leaks, photo read-back, Socratic reminder and lesson context", function () {
  assert.match(execFileSync("php", [RUN, "on"], {encoding: "utf8"}), /^OK \d+/);
});

test("the widget's config carries lessonContext when the Lesson context setting or the prototype is on, and only then", function () {
  var off = execFileSync("php", [MARKUP, "http://127.0.0.1:4173", "-", "-", "-", "nolesson"], {encoding: "utf8"});
  var def = execFileSync("php", [MARKUP, "http://127.0.0.1:4173"], {encoding: "utf8"});
  var protoOnly = execFileSync("php", [MARKUP, "http://127.0.0.1:4173", "-", "-", "proto", "nolesson"], {encoding: "utf8"});
  assert.equal(off.indexOf("lessonContext"), -1);
  assert.match(def, /&quot;lessonContext&quot;:true/);
  assert.match(protoOnly, /&quot;lessonContext&quot;:true/);
  assert.equal(def.replace(/,&quot;lessonContext&quot;:true/, ""), off.replace(/(<th[^>]*>Lesson context<\/th>)?/, ""), "nothing else in the markup changes");
});

test("molar_mass uses exactly the masses on the ZornScience Interactive Periodic Table", function () {
  var src = fs.readFileSync(path.join(ROOT, "periodic-table", "data.js"), "utf8");
  var site = {};
  for (var m of src.matchAll(/"symbol":"([A-Za-z]+)","name":"[^"]+","mass":"([^"]+)"/g)) site[m[1]] = Number(m[2].replace(/[[\]]/g, ""));
  var php = "define('ABSPATH','/');require '" + PROTO.replace(/'/g, "\\'") + "';echo json_encode(zst_proto_atomic_masses());";
  var tool = JSON.parse(execFileSync("php", ["-r", php], {encoding: "utf8"}));
  assert.deepEqual(Object.keys(tool), Object.keys(site), "same elements in the same order");
  for (var sym in site) assert.equal(tool[sym], site[sym], sym);
});

test("no em dash in the prototype or its tests", function () {
  for (var f of [PROTO, RUN, __filename, path.join(PLUGIN, "assets", "chat.js"), path.join(PLUGIN, "readme.txt")]) {
    assert.equal(fs.readFileSync(f, "utf8").indexOf("\u2014"), -1, f);
  }
});

test("lesson context (1.9.9), prototype off: a lesson link adds the page title note, bad paths are ignored, the link script adds only the page's own path", function () {
  assert.match(execFileSync("php", [RUN, "lesson"], {encoding: "utf8"}), /^OK \d+/);
});
