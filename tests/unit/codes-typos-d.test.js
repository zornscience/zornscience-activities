// Completion codes: typo detection for a quarter of the registry, registry entries 3, 7, 11, ... (see tests/support/code-typos.js).
"use strict";
var test = require("node:test");
var {checkTypos} = require("../support/code-typos");

test("every single-character change and every adjacent swap is detected (registry entries 3, 7, 11, ...)", function () {
  checkTypos(3);
});
