// Writes the EN / ES language badge on every landing page card (index.html) from shared/zsa-locales.js, so the
// badges are in the page from the first paint and the page does not need shared/zsa-locales.js to draw them, and the
// picture at the top of each card: <folder>/thumb.webp (made by tools/build-thumbs.js), with ?v= set from the
// picture's own contents so a new picture is never hidden by an old cached one. A card whose folder has no picture yet
// gets none. The picture is decorative (alt=""): the card's title link says where it goes.
//   Each card's tag row ends with one badge: the visible short text (hidden from screen readers) and the same thing in
//   full for a screen reader, in English, with the card's status ("es", "review" or "en") in data-zsa-locale.
//   home.js reads that status for the card links and the "(en inglés)" notices; home-es.js translates the words.
// Run from the repository root:   node tools/build-home.js
// Check only (used by the tests): node tools/build-home.js --check
// Edit which activities open in Spanish in shared/zsa-locales.js, never in the page. Node only, no dependencies.
"use strict";
var fs = require("fs");
var path = require("path");
var crypto = require("crypto");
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

var THUMB_W = 480, THUMB_H = 300;

// The picture tag for a card, or "" when its folder has no thumb.webp. read(file) returns the picture's bytes or null.
// The address is in data-src: home.js moves it to src only when the browser is online, because offline a picture is
// there only if its own activity was stored, and the landing page must open offline without a failed request.
function thumb(href, read) {
  var folder = href.split("/")[0], bytes = read(folder + "/thumb.webp");
  if (!bytes) return "";
  var v = crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  return '<img class="zsa-home-thumb" data-src="' + folder + "/thumb.webp?v=" + v + '" alt="" width="' + THUMB_W + '" height="' + THUMB_H +
    '" loading="lazy" decoding="async">';
}

function readFile(file) {
  try { return fs.readFileSync(path.join(ROOT, file)); } catch (e) { return null; }
}

// The activity folder of every card, in page order.
function folders(html) {
  return Array.from(html.matchAll(/<li class="zsa-home-card">[\s\S]*?<h3><a href="([^"\/]+)\//g)).map(function (m) { return m[1]; });
}

// Old badges and pictures come out wherever they are; the new badge goes at the end of the card's tag row and the
// picture first in the card.
function build(html, read) {
  read = read || readFile;
  var count = 0;
  var out = html.replace(/<li class="zsa-home-card">[\s\S]*?<\/li>/g, function (card) {
    var href = (card.match(/<h3><a href="([^"]+)"/) || [])[1];
    if (!href) throw new Error("landing page card without a title link: " + card.slice(0, 120));
    var cleaned = card.replace(/<span class="zsa-home-tag" data-zsa-locale="[^"]*">(?:<span[^>]*>[^<]*<\/span>)*<\/span>/g, "")
      .replace(/\n?<img class="zsa-home-thumb"[^>]*>/g, "");
    var tags = cleaned.match(/<p class="zsa-home-tags">[\s\S]*?<\/p>/);
    if (!tags) throw new Error(href + ": no tag row (<p class=\"zsa-home-tags\">)");
    count++;
    var picture = thumb(href, read);
    cleaned = cleaned.replace(tags[0], tags[0].slice(0, -"</p>".length) + badge(href) + "</p>");
    return picture ? cleaned.replace('<li class="zsa-home-card">', '<li class="zsa-home-card">\n' + picture) : cleaned;
  });
  if (!count) throw new Error("index.html: no landing page cards");
  return out;
}

module.exports = {build: build, badge: badge, thumb: thumb, folders: folders, THUMB_W: THUMB_W, THUMB_H: THUMB_H};

if (require.main === module) {
  var check = process.argv.indexOf("--check") >= 0;
  var html = fs.readFileSync(FILE, "utf8"), next = build(html);
  if (html === next) console.log("The landing page badges and pictures are up to date.");
  else if (check) { console.error("Out of date (run node tools/build-home.js): index.html"); process.exit(1); }
  else { fs.writeFileSync(FILE, next); console.log("Updated index.html."); }
}
