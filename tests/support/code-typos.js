// Shared by tests/unit/codes-typos-a.test.js to codes-typos-d.test.js: every single-character change and every
// adjacent swap of 250 random codes per activity must be caught by the teacher checker. Each file checks a quarter of
// the registry (every fourth activity, with the same seeds as before the split), so each stays well inside the 180 s
// per-file test timeout in CI as activities are added. The work grows with the number of activities: with halves, one
// file passed 180 s on a slow runner at 65 activities.
"use strict";
var assert = require("node:assert/strict");
var codes = require("../../shared/zsa-codes.js");

var FAR = 8191; // a "today" after every encodable day

function seeded(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function int(rand, lo, hi) { return lo + Math.floor(rand() * (hi - lo + 1)); }

// A random result that fits the activity: each totals group gets a total, the item groups add up to at most
// maxItems, and each other group is at most the number of items.
function randomResult(spec, rand) {
  for (;;) {
    var groupTotals = spec.totals.map(function () { return int(rand, 0, spec.maxItems); });
    var items = spec.items.reduce(function (sum, g) { return sum + groupTotals[g]; }, 0);
    if (items > spec.maxItems || groupTotals.some(function (t) { return t > items; })) continue;
    var totals = {}, results = {};
    spec.totals.forEach(function (group, g) { group.forEach(function (key) { totals[key] = groupTotals[g]; }); });
    spec.stats.forEach(function (stat) { results[stat[0]] = int(rand, 0, totals[stat[0]]); });
    return {activity: spec.prefix, version: int(rand, 0, 7) + "." + int(rand, 0, 31) + "." + int(rand, 0, 9), day: int(rand, 0, 8191),
      items: items, totals: totals, results: results, show: int(rand, 0, 90), hints: int(rand, 0, 160)};
  }
}

// Every edit the check promises to catch: one character changed to any other, and two neighbors swapped.
var SAMPLE = 250;
var REPLACEMENTS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-";
function same(a, b) {
  var alias = {I: "1", L: "1", O: "0"};
  return (alias[a] || a) === (alias[b] || b);
}
var PARTS = 4;
function checkTypos(part) {
  var changes = 0, swaps = 0, harmless = 0;
  codes.ACTIVITIES.forEach(function (spec, n) {
    if (n % PARTS !== part) return;
    var rand = seeded(2000 + n);
    for (var i = 0; i < SAMPLE; i++) {
      var code = codes.encode(randomResult(spec, rand)), prefixEnd = spec.prefix.length;
      for (var p = 0; p < code.length; p++) {
        for (var c of REPLACEMENTS) {
          if (c === code[p]) continue;
          var edited = code.slice(0, p) + c + code.slice(p + 1);
          var row = codes.checkText(edited, FAR)[0];
          if (p > prefixEnd && same(c, code[p])) { assert.equal(row.result.code, code, "alias " + edited); harmless++; continue; }
          assert.notEqual(row.result.status, "valid", code + " changed to " + edited);
          changes++;
        }
        if (p + 1 < code.length && code[p] !== code[p + 1]) {
          var swapped = code.slice(0, p) + code[p + 1] + code[p] + code.slice(p + 2);
          var result = codes.checkText(swapped, FAR)[0].result;
          // Moving a hyphen inside the payload leaves the same characters in the same order: the same code.
          if ((code[p] === "-" || code[p + 1] === "-") && p > prefixEnd) { assert.equal(result.code, code, swapped); harmless++; continue; }
          assert.notEqual(result.status, "valid", code + " swapped to " + swapped);
          swaps++;
        }
      }
    }
  });
  assert.ok(changes > 150000 && swaps > 3000, changes + " changes, " + swaps + " swaps, " + harmless + " harmless");
}

module.exports = {checkTypos: checkTypos};
