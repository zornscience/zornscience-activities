// Writes the search engine tags into every page's head from tools/seo-pages.js, and builds sitemap.xml and
// robots.txt at the repository root.
//   Head of each page: the meta description, a canonical link to the clean address (no state, from= or embed=
//   parameters; GitHub Pages also serves /index.html copies, which this covers), and, for pages with Mexican
//   Spanish, hreflang links for en, es (?lang=es) and x-default. The Spanish description rides on the meta tag as
//   data-zsa-es; shared/zsa-i18n.js swaps it in, and points the canonical link at ?lang=es, when the page is Spanish.
//   Open Graph and Twitter tags, so a shared link shows the activity's name, description and picture.
//   sitemap.xml: every listed page (both languages), each with its hreflang alternates.
// Run from the repository root:   node tools/build-seo.js
// Check only (used by the tests): node tools/build-seo.js --check
// Node only, no dependencies.
"use strict";
var fs = require("fs");
var path = require("path");
var pages = require("./seo-pages.js");

var ROOT = path.join(__dirname, "..");
var ORIGIN = "https://activities.zornscience.org";

function attr(text) {
  return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function address(slug) { return ORIGIN + "/" + (slug ? slug + "/" : ""); }
function file(slug) { return path.join(ROOT, slug, "index.html"); }

// The page's title, exactly as its <title> tag spells it (already escaped).
function title(html, slug) {
  var m = html.match(/<title>([^<]*)<\/title>/);
  if (!m) throw new Error((slug || "landing page") + ": no <title>");
  return m[1].replace(/"/g, "&quot;");
}
// The picture on a shared link: the activity's own card picture, or the site icon where it has none.
function picture(slug) {
  return slug && fs.existsSync(path.join(ROOT, slug, "thumb.webp")) ? address(slug) + "thumb.webp" : ORIGIN + "/shared/icons/icon-512.png";
}

function tags(slug, name) {
  var p = pages[slug], url = address(slug), image = picture(slug);
  var out = ['<meta name="description" content="' + attr(p.en) + '"' + (p.es ? ' data-zsa-es="' + attr(p.es) + '"' : "") + ">",
    '<link rel="canonical" href="' + url + '">'];
  if (p.es) out.push('<link rel="alternate" hreflang="en" href="' + url + '">',
    '<link rel="alternate" hreflang="es" href="' + url + '?lang=es">',
    '<link rel="alternate" hreflang="x-default" href="' + url + '">');
  // Social sites and chats read these from the page as sent, without running scripts, so they are in English.
  out.push('<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="ZornScience">',
    '<meta property="og:title" content="' + name + '">',
    '<meta property="og:description" content="' + attr(p.en) + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta property="og:image:alt" content="' + name + '">',
    '<meta name="twitter:card" content="' + (/thumb\.webp$/.test(image) ? "summary_large_image" : "summary") + '">');
  return out;
}

// Old tags come out wherever they are; the new ones go right after <title>, one per line when the head is written
// one tag per line (the landing page) and run together otherwise.
function build(html, slug) {
  var out = html.replace(/<meta name="description"[^>]*>\n?/g, "")
    .replace(/<link rel="canonical"[^>]*>\n?/g, "")
    .replace(/<link rel="alternate" hreflang="[^"]*"[^>]*>\n?/g, "")
    .replace(/<meta (?:property="og:|name="twitter:)[^"]*"[^>]*>\n?/g, "");
  var at = out.indexOf("</title>");
  if (at < 0) throw new Error((slug || "landing page") + ": no <title>");
  at += "</title>".length;
  var list = tags(slug, title(html, slug));
  var multiline = out[at] === "\n";
  var block = multiline ? "\n" + list.join("\n") : list.join("");
  return out.slice(0, at) + block + out.slice(at);
}

function sitemap() {
  var urls = [];
  Object.keys(pages).forEach(function (slug) {
    var p = pages[slug];
    if (p.sitemap === false) return;
    var url = address(slug);
    var versions = p.es ? [url, url + "?lang=es"] : [url];
    versions.forEach(function (loc) {
      var lines = ["  <url>", "    <loc>" + attr(loc) + "</loc>"];
      if (p.es) {
        lines.push('    <xhtml:link rel="alternate" hreflang="en" href="' + attr(url) + '"/>',
          '    <xhtml:link rel="alternate" hreflang="es" href="' + attr(url + "?lang=es") + '"/>',
          '    <xhtml:link rel="alternate" hreflang="x-default" href="' + attr(url) + '"/>');
      }
      lines.push("  </url>");
      urls.push(lines.join("\n"));
    });
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    urls.join("\n") + "\n</urlset>\n";
}

// Crawlers may fetch everything the pages load (shared/ scripts, styles and fonts); development folders are off limits.
function robots() {
  return ["User-agent: *", "Disallow: /tests/", "Disallow: /templates/", "Disallow: /tools/", "Disallow: /wordpress/", "",
    "Sitemap: " + ORIGIN + "/sitemap.xml", ""].join("\n");
}

module.exports = {build: build, tags: tags, sitemap: sitemap, robots: robots, address: address};

if (require.main === module) {
  var check = process.argv.indexOf("--check") >= 0, stale = [];
  var outputs = Object.keys(pages).map(function (slug) {
    var f = file(slug);
    return [f, build(fs.readFileSync(f, "utf8"), slug)];
  });
  outputs.push([path.join(ROOT, "sitemap.xml"), sitemap()], [path.join(ROOT, "robots.txt"), robots()]);
  outputs.forEach(function (o) {
    var current = fs.existsSync(o[0]) ? fs.readFileSync(o[0], "utf8") : null;
    if (current === o[1]) return;
    stale.push(path.relative(ROOT, o[0]));
    if (!check) fs.writeFileSync(o[0], o[1]);
  });
  if (check && stale.length) { console.error("Out of date (run node tools/build-seo.js): " + stale.join(", ")); process.exit(1); }
  console.log(check ? "Search engine tags, sitemap.xml and robots.txt are up to date." : "Updated " + stale.length + " files.");
}
