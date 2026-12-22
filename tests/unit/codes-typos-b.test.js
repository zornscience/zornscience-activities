// Completion codes: typo detection for a quarter of the registry (see tests/support/code-typos.js).
"use strict";
var test = require("node:test");
var {checkTypos} = require("../support/code-typos");

test("every single-character change and every adjacent swap is detected (registry entries, part 2 of 4)", function () {
  checkTypos(1);
});
