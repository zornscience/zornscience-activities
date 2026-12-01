// Writes the start screen's skill cards (English) into each question-set practice page (every page whose <main> has
// data-zsa-practice), from the page's data.js and the shared engine, so the cards are in the HTML at first paint and
// nothing below them moves when shared/zsa-practice.js starts. The cards go inside the PREFIX-topic fieldset between
// <!-- zsa-practice-cards --> markers; the engine attaches to them, and writes them again only in Spanish.
// Run from the repository root:   node tools/build-practice.js
// Check only (used by the tests): node tools/build-practice.js --check
// Change the cards in data.js (topics, titles, summaries, generators) or in shared/zsa-practice.js (startMarkup), never in
// the pages, then run this. Node only, no dependencies.
"use strict";
var fs = require("fs");
var path = require("path");
var M = require("../shared/zsa-practice-model.js");
var engine = require("../shared/zsa-practice.js");

var ROOT = path.join(__dirname, "..");
var START = "<!-- zsa-practice-cards -->", END = "<!-- /zsa-practice-cards -->";

// Every folder whose index.html is a question-set practice page.
function pages() {
  return fs.readdirSync(ROOT).filter(function (slug) {
    var file = path.join(ROOT, slug, "index.html");
    return fs.existsSync(file) && fs.existsSync(path.join(ROOT, slug, "data.js")) && /<main\b[^>]*\sdata-zsa-practice="/.test(fs.readFileSync(file, "utf8"));
  }).sort();
}

function bankOf(slug) {
  var bank = require(path.join(ROOT, slug, "data.js"));
  return typeof bank === "function" ? bank(M) : bank;
}

// The cards for a page: the first topic is chosen, as the engine chooses it, and each generated skill carries the kinds
// of question it asks (sampled here with the engine's fixed seed, so the page does not have to).
function cards(slug, prefix) {
  var bank = bankOf(slug);
  return START + engine.startMarkup(prefix, bank, M, "en", function (topic) { return engine.sampleKinds(bank, topic.id); }, bank.topics[0].id) + END;
}

function build(html, slug) {
  var prefix = (html.match(/<main\b[^>]*\sdata-zsa-practice="([^"]+)"/) || [])[1];
  if (!prefix) throw new Error(slug + ": no data-zsa-practice");
  var open = html.match(new RegExp('<fieldset id="' + prefix + '-topic"[^>]*>'));
  if (!open) throw new Error(slug + ": no " + prefix + "-topic fieldset");
  var from = open.index + open[0].length, to = html.indexOf("</fieldset>", from);
  if (to < 0) throw new Error(slug + ": unclosed " + prefix + "-topic fieldset");
  return html.slice(0, from) + cards(slug, prefix) + html.slice(to);
}

module.exports = {build: build, pages: pages};

if (require.main === module) {
  var check = process.argv.indexOf("--check") >= 0, stale = [];
  pages().forEach(function (slug) {
    var file = path.join(ROOT, slug, "index.html");
    var html = fs.readFileSync(file, "utf8"), next = build(html, slug);
    if (next === html) return;
    if (check) stale.push(slug);
    else { fs.writeFileSync(file, next); console.log("updated " + slug); }
  });
  if (stale.length) { console.error("Out of date, run node tools/build-practice.js: " + stale.join(", ")); process.exit(1); }
}
