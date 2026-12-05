// The ZornScience Tutor age screen (1.8.0) on the server, run with `php` (tests/php/tutor-age-test.php): the signed
// pass (missing, bad signature, expired, stretched), /zst/v1/chat refusing requests without one, /zst/v1/age (the
// under-13 path and Prefer not to answer get no pass), its rate limit, the Spanish messages, and that no answer is
// stored. Also checks the plugin copy and the Settings row.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("fs");
var path = require("path");
var {execFileSync} = require("child_process");

var ROOT = path.join(__dirname, "..", "..");
var PLUGIN = path.join(ROOT, "wordpress", "zornscience-tutor");
var PHP = fs.readFileSync(path.join(PLUGIN, "zornscience-tutor.php"), "utf8");
var JS = fs.readFileSync(path.join(PLUGIN, "assets", "chat.js"), "utf8");

test("the age pass, the chat and age endpoints, the rate limit and no stored answer (PHP)", function () {
  var out = execFileSync("php", [path.join(ROOT, "tests", "php", "tutor-age-test.php")], {encoding: "utf8"});
  assert.match(out, /^OK \d+/);
});

test("the age screen's text exists in English and Spanish, and no tutor copy has an em dash", function () {
  // The I18N tables in chat.js: every age screen key in both languages, and different words in each.
  var sandbox = {window: {}, document: {readyState: "loading", addEventListener: function () {}}, navigator: {}};
  var src = JS.replace("  // Exposed for testing only.", "  window.ZST_I18N = I18N;\n  // Exposed for testing only.");
  require("vm").runInNewContext(src, sandbox);
  var I18N = sandbox.window.ZST_I18N;
  var keys = ["ageQuestion", "ageHelp", "ageUnder13", "age13to17", "age18plus", "ageNoAnswer", "ageContinue", "ageChoose", "ageReady", "lessonsOnly", "lessonsLink"];
  for (var k of keys) {
    assert.equal(typeof I18N.en[k], "string", "en " + k);
    assert.equal(typeof I18N.es[k], "string", "es " + k);
    assert.notEqual(I18N.en[k], I18N.es[k], k + " is translated");
  }
  assert.deepEqual(Object.keys(I18N.en).sort(), Object.keys(I18N.es).sort(), "both languages have the same keys");
  // The note under the chat is unchanged.
  assert.match(I18N.en.note, /^The ZornScience tutor is an AI program, not a person\. /);
  assert.match(PHP, /<p class="zst-note" data-zst-note>The ZornScience tutor is an AI program, not a person\. /);
  for (var f of ["zornscience-tutor.php", "assets/chat.js", "assets/chat.css", "readme.txt", "includes/default-prompt.txt"]) {
    assert.equal(fs.readFileSync(path.join(PLUGIN, f), "utf8").indexOf("—"), -1, "no em dash in " + f);
  }
});

test("Settings has \"Require age screen\" (on by default) next to \"Chat enabled\"", function () {
  assert.match(PHP, /'age_gate'\s+=> 1,/);
  assert.match(PHP, /<th scope="row">Chat enabled<\/th>[\s\S]{0,600}<th scope="row">Require age screen<\/th>/);
  assert.match(PHP, /name="age_gate" value="1" <\?php checked\( \$s\['age_gate'\], 1 \); \?>/);
  assert.match(PHP, /\$out\['age_gate'\]\s+= empty\( \$in\['age_gate'\] \) \? 0 : 1;/);
});
