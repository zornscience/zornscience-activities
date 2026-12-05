// Writes the EN / ES language badge on every landing page card (index.html) from shared/zsa-locales.js, so the
// badges are in the page from the first paint and the page does not need shared/zsa-locales.js to draw them.
//   Each card's tag row ends with one badge: the visible short text (hidden from screen readers) and the same thing in
//   full for a screen reader, in English, with the card's status ("es", "review" or "en") in data-zsa-locale.
//   home.js reads that status for the card links and the "(en inglés)" notices; home-es.js translates the words.
// Run from the repository root:   node tools/build-home.js
// Check only (used by the tests): node tools/build-home.js --check
// Edit which activities open in Spanish in shared/zsa-locales.js, never in the page. Node only, no dependencies.
"use strict";
var fs = require("fs");
var path = require("path");
var locales = require("../shared/zsa-locales.js");

var ROOT = path.join(__dirname, "..");
var FILE = path.join(ROOT, "index.html");

function escape(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function badge(href) {
  var b = locales.badge(href, "en");
  return '<span class="zsa-home-tag" data-zsa-locale="' + locales.status(href) + '"><span aria-hidden="true">' + escape(b.text) +
    '</span><span class="zsa-sr-only">' + escape(b.words) + "</span></span>";
}

// Old badges come out wherever they are; the new one goes at the end of the card's tag row.
function build(html) {
  var count = 0;
  var out = html.replace(/<li class="zsa-home-card">[\s\S]*?<\/li>/g, function (card) {
    var href = (card.match(/<h3><a href="([^"]+)"/) || [])[1];
    if (!href) throw new Error("landing page card without a title link: " + card.slice(0, 120));
    var cleaned = card.replace(/<span class="zsa-home-tag" data-zsa-locale="[^"]*">(?:<span[^>]*>[^<]*<\/span>)*<\/span>/g, "");
    var tags = cleaned.match(/<p class="zsa-home-tags">[\s\S]*?<\/p>/);
    if (!tags) throw new Error(href + ": no tag row (<p class=\"zsa-home-tags\">)");
    count++;
    return cleaned.replace(tags[0], tags[0].slice(0, -"</p>".length) + badge(href) + "</p>");
  });
  if (!count) throw new Error("index.html: no landing page cards");
  return out;
}

module.exports = {build: build, badge: badge};

if (require.main === module) {
  var check = process.argv.indexOf("--check") >= 0;
  var html = fs.readFileSync(FILE, "utf8"), next = build(html);
  if (html === next) console.log("The landing page badges are up to date.");
  else if (check) { console.error("Out of date (run node tools/build-home.js): index.html"); process.exit(1); }
  else { fs.writeFileSync(FILE, next); console.log("Updated index.html."); }
}
