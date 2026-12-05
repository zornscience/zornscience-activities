// Completion codes: typo detection for the even-numbered activities in the registry (see tests/support/code-typos.js).
"use strict";
var test = require("node:test");
var {checkTypos} = require("../support/code-typos");

test("every single-character change and every adjacent swap is detected (even registry entries)", function () {
  checkTypos(0);
});
