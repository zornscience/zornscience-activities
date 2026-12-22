"use strict";
// tests/webkit-specs.txt lists the browser test files the weekly WebKit run uses (.github/workflows/webkit.yml).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.join(__dirname, "..", "..");

test("every file in tests/webkit-specs.txt is a browser test file, listed once", () => {
  const files = fs.readFileSync(path.join(ROOT, "tests", "webkit-specs.txt"), "utf8").split("\n").map(s => s.trim())
    .filter(s => s && !s.startsWith("#"));
  assert.ok(files.length > 50, "the list is not empty");
  assert.equal(new Set(files).size, files.length, "no file twice");
  for (const f of files) {
    assert.match(f, /^tests\/e2e\/[\w.-]+\.spec\.js$/, f);
    assert.ok(fs.existsSync(path.join(ROOT, f)), f + " exists");
  }
});
