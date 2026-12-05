// Writes the "About this activity" section (intro and related lessons) into each activity page from the
// registry in tools/about-data.js, and makes sure the page loads zsa-about.css.
// The section is written in English. On a page with Spanish (one that loads zsa-i18n.js), each piece of text also
// carries its Mexican Spanish in data-zsa-es and each link its /es/ address in data-zsa-es-href, and zsa-i18n.js swaps
// them in when the page language is Spanish. No script of its own: the page does not load the registry.
// Run from the repository root:   node tools/build-about.js
// Check only (used by the tests): node tools/build-about.js --check
// Edit the words and links in tools/about-data.js, never in the pages. Node only, no dependencies.
"use strict";
var fs = require("fs");
var path = require("path");
var registry = require("./about-data.js");

var ROOT = path.join(__dirname, "..");
var START = "<!-- zsa-about -->", END = "<!-- /zsa-about -->";

function escape(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// spanish: also write the Spanish text and links (data-zsa-es, data-zsa-es-href) for zsa-i18n.js.
function section(slug, spanish) {
  var a = registry.about(slug, "en"), es = spanish ? registry.about(slug, "es") : null;
  function text(i) { return es ? ' data-zsa-es="' + escape(i) + '"' : ""; }
  var items = a.lessons.map(function (l, i) {
    var s = es && es.lessons[i];
    return '<li data-zsa-lesson="' + l.key + '"><a href="' + l.href + '"' + (s ? ' data-zsa-es-href="' + s.href + '"' + text(s.title) : "") + ">" +
      escape(l.title) + "</a><span data-zsa-lesson-course" + (s ? text(s.course) : "") + ">" + escape(l.course) + "</span></li>";
  }).join("");
  var html = '<section class="zsa-about" data-zsa-about="' + slug + '" data-zsa-chrome' + (es ? " data-zsa-lang" : "") + ' aria-labelledby="zsa-about-heading">' +
    '<h2 id="zsa-about-heading" data-zsa-about-heading' + (es ? text(es.heading) : "") + ">" + escape(a.heading) + "</h2>" +
    "<p data-zsa-about-intro" + (es ? text(es.intro) : "") + ">" + escape(a.intro) + "</p>" +
    '<p class="zsa-about-label" id="zsa-about-lessons" data-zsa-about-lessons-heading' + (es ? text(es.lessonsHeading) : "") + ">" + escape(a.lessonsHeading) + "</p>" +
    '<ul aria-labelledby="zsa-about-lessons">' + items + "</ul></section>";
  return START + (a.wrap ? '<div class="' + a.wrap + '">' + html + "</div>" : html) + END;
}

// The section goes just above the page's last footer, or at the end of <main> on pages without one.
function build(html, slug) {
  var version = (html.match(/<meta name="zsa-version" content="([\d.]+)">/) || [])[1];
  if (!version) throw new Error(slug + ": no zsa-version");
  var out = html;
  var s = out.indexOf(START);
  if (s >= 0) {
    var e = out.indexOf(END, s);
    if (e < 0) throw new Error(slug + ": unclosed about section");
    out = out.slice(0, s) + out.slice(e + END.length);
  }
  var at = out.lastIndexOf("<footer");
  if (at < 0) at = out.lastIndexOf("</main>");
  if (at < 0) throw new Error(slug + ": no footer or </main>");
  out = out.slice(0, at) + section(slug, /<script\b[^>]*\ssrc="\.\.\/shared\/zsa-i18n\.js[?"]/.test(out)) + out.slice(at);
  // Assets: one stylesheet with the page's version. The page no longer loads a script for the section (the
  // registry it used to load, shared/zsa-about.js, is now tools/about-data.js), so an old tag is removed.
  out = out.replace(/<link rel="stylesheet" href="\.\.\/shared\/zsa-about\.css\?v=[\d.]+">/g, "")
    .replace(/<script src="\.\.\/shared\/zsa-about\.js\?v=[\d.]+" defer><\/script>/g, "");
  var assets = '<link rel="stylesheet" href="../shared/zsa-about.css?v=' + version + '">';
  var head = out.indexOf("</head>");
  if (head < 0) throw new Error(slug + ": no </head>");
  return out.slice(0, head) + assets + out.slice(head);
}

module.exports = {build: build, section: section};

if (require.main === module) {
  var check = process.argv.indexOf("--check") >= 0, stale = [];
  registry.activities.forEach(function (slug) {
    var file = path.join(ROOT, slug, "index.html");
    var html = fs.readFileSync(file, "utf8"), next = build(html, slug);
    if (next === html) return;
    if (check) stale.push(slug);
    else { fs.writeFileSync(file, next); console.log("updated " + slug); }
  });
  if (stale.length) { console.error("Out of date, run node tools/build-about.js: " + stale.join(", ")); process.exit(1); }
}
