// Completion codes: typo detection for a quarter of the registry, registry entries 1, 5, 9, ... (see tests/support/code-typos.js).
"use strict";
var test = require("node:test");
var {checkTypos} = require("../support/code-typos");

test("every single-character change and every adjacent swap is detected (registry entries 1, 5, 9, ...)", function () {
  checkTypos(1);
});
