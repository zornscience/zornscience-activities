// The whole question bank for Node (the tests): {english, math, science}, each a list of 400 questions, joined from
// the three files tools/build-bank.py writes. The page itself loads one subject's file at a time.
"use strict";
module.exports = {
  english: require("../bank-english.js"),
  math: require("../bank-math.js"),
  science: require("../bank-science.js")
};
