// Offline use: the page tags (tools/build-offline.js), the install manifests, the offline bundles, and the service
// worker itself. The worker runs here as published (sw.js with the bundle table tools/build-site.js writes in), in a
// sandbox with a fake network that serves the repository's files, fake caches and fake pages.
"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("fs");
var path = require("path");
var vm = require("vm");
var site = require("../../tools/build-site.js");
var offline = require("../../tools/build-offline.js");

var ROOT = path.join(__dirname, "..", "..");
var ORIGIN = "https://activities.zornscience.org/";
var published = site.siteFiles();
var table = offline.bundles(published);
function read(f) { return fs.readFileSync(path.join(ROOT, f), "utf8"); }

test("every published page has the manifest link and the offline script, at its own version", function () {
  var pages = offline.pages(published);
  assert.ok(pages.length >= 90, pages.length + " pages");
  pages.forEach(function (f) {
    var html = read(f), up = f === "index.html" ? "" : "../";
    assert.equal(offline.build(f, html), html, f + " is up to date (run node tools/build-offline.js)");
    assert.equal((html.match(/<link rel="manifest"/g) || []).length, 1, f + " has one manifest link");
    assert.ok(html.indexOf('<link rel="manifest" href="' + up + 'manifest.json">') >= 0, f + " manifest link");
    var version = (html.match(/<meta name="zsa-version" content="([\d.]+)">/) || [])[1] || offline.OFFLINE_VERSION;
    var tag = '<script src="' + up + 'shared/zsa-offline.js?v=' + version + '" defer></script>';
    assert.equal(html.split(tag).length, 2, f + " has the offline script once");
    // Only the "About this activity" style sheet (tools/build-about.js) or, on the landing page, home-lang.js with
    // its template (which must close the head) may follow it.
    // The bug button script (shared/zsa-report.js) comes right after the offline script, once.
    var report = '<script src="' + up + 'shared/zsa-report.js?v=' + version + '" defer></script>';
    assert.equal(html.split(report).length, 2, f + " has the report script once");
    var at = html.indexOf(tag) + tag.length;
    assert.equal(html.slice(at, html.indexOf(report)).trim(), "", f + " report script follows the offline script");
    var rest = html.slice(html.indexOf(report) + report.length, html.indexOf("</head>")).trim();
    assert.match(rest, /^(|<link rel="stylesheet" href="\.\.\/shared\/zsa-about\.css\?v=[\d.]+">|<template id="zsa-home-es"><script src="home-es\.js\?v=[\d.]+"><\/script><\/template>\n<script src="home-lang\.js\?v=[\d.]+"><\/script>)$/, f + " offline script at the end of the head");
  });
  // The starter template, so a new activity starts with them.
  var starter = read("templates/starter/index.html");
  assert.match(starter, /<link rel="manifest" href="\.\.\/\.\.\/manifest\.json">/);
  assert.match(starter, /<script src="\.\.\/\.\.\/shared\/zsa-offline\.js\?v=1\.1\.0" defer><\/script>/);
});

test("the offline tags and tools/build-about.js agree on every page (neither undoes the other)", function () {
  var about = require("../../tools/build-about.js");
  offline.pages(published).forEach(function (f) {
    var html = read(f);
    if (html.indexOf("zsa-about.css") < 0) return; // pages without the About section
    assert.equal(about.build(html, f.split("/")[0]), html, f + " (tools/build-about.js)");
    assert.equal(offline.build(f, html), html, f + " (tools/build-offline.js)");
  });
  var sample = '<html><head><title>x</title><link rel="stylesheet" href="../shared/zsa-about.css?v=1.0.0"></head></html>';
  assert.equal(offline.build("lab/index.html", sample), '<html><head><title>x</title><link rel="manifest" href="../manifest.json"><script src="../shared/zsa-offline.js?v=1.0.0" defer></script><script src="../shared/zsa-report.js?v=1.0.0" defer></script><link rel="stylesheet" href="../shared/zsa-about.css?v=1.0.0"></head></html>');
});

test("writing the tags twice changes nothing, and old tags are replaced, not repeated", function () {
  var html = '<html><head><meta name="zsa-version" content="2.0.0"><link rel="manifest" href="old.json"><script src="../shared/zsa-offline.js?v=1.0.0" defer></script><title>x</title></head><body></body></html>';
  var once = offline.build("lab/index.html", html);
  assert.equal(offline.build("lab/index.html", once), once);
  assert.equal(once, '<html><head><meta name="zsa-version" content="2.0.0"><title>x</title><link rel="manifest" href="../manifest.json"><script src="../shared/zsa-offline.js?v=2.0.0" defer></script><script src="../shared/zsa-report.js?v=2.0.0" defer></script></head><body></body></html>');
});

test("the install manifests: English and Mexican Spanish, one app, icons that exist at their sizes", function () {
  var en = JSON.parse(read("manifest.json")), es = JSON.parse(read("manifest-es.json"));
  assert.equal(en.name, "ZornScience Practice Activities");
  // "Practice Activities" is "Actividades de práctica" in Style Kit section 5.
  assert.equal(es.name, "Actividades de práctica de ZornScience");
  assert.equal(en.lang, "en"); assert.equal(es.lang, "es-MX");
  assert.equal(en.start_url, "./"); assert.equal(es.start_url, "./?lang=es");
  assert.equal(en.id, es.id, "both languages install the same app");
  ["short_name", "scope", "display", "background_color", "theme_color", "icons"].forEach(function (k) { assert.deepEqual(en[k], es[k], k); });
  var home = read("index.html").match(/<meta name="description" content="([^"]*)" data-zsa-es="([^"]*)">/);
  assert.equal(en.description, home[1]); assert.equal(es.description, home[2]);
  [read("manifest.json"), read("manifest-es.json")].forEach(function (text) { assert.doesNotMatch(text, /[\u2013\u2014]/, "no en or em dashes"); });
  var purposes = {};
  en.icons.forEach(function (icon) {
    assert.ok(published.indexOf(icon.src) >= 0, icon.src + " is published");
    var png = fs.readFileSync(path.join(ROOT, icon.src));
    assert.equal(png.toString("latin1", 1, 4), "PNG", icon.src);
    assert.equal(png.readUInt32BE(16) + "x" + png.readUInt32BE(20), icon.sizes, icon.src);
    purposes[icon.purpose + " " + icon.sizes] = true;
  });
  // Chrome installs a web app only with 192 and 512 pixel icons; Android and ChromeOS crop a maskable one.
  assert.deepEqual(Object.keys(purposes).sort(), ["any 192x192", "any 512x512", "maskable 512x512"]);
});

test("the bundles: shared, home and one per activity folder, holding every file its pages need", function () {
  var pages = offline.pages(published);
  assert.deepEqual(Object.keys(table).slice(0, 2), ["shared", "home"]);
  assert.equal(Object.keys(table).length, pages.length + 1, "shared plus one bundle per page");
  var inBundle = {};
  Object.keys(table).forEach(function (name) {
    assert.match(table[name].hash, /^[0-9a-f]{16}$/, name);
    Object.keys(table[name].files).forEach(function (f) {
      assert.ok(published.indexOf(f) >= 0, name + " lists " + f + ", which is published");
      assert.equal(table[name].files[f], offline.sum(fs.readFileSync(path.join(ROOT, f))), f + " sum");
      inBundle[f] = true;
    });
  });
  // Every published file is in a bundle, except what no page loads (the worker itself, the manifests, the install
  // icons, and the files for crawlers and the domain).
  var outside = published.filter(function (f) { return !inBundle[f]; });
  assert.deepEqual(outside, ["CNAME", "manifest-es.json", "manifest.json", "robots.txt", "shared/icons/icon-192.png",
    "shared/icons/icon-512.png", "shared/icons/icon-maskable-512.png", "sitemap.xml", "sw.js"]);
  // Each page, and each style sheet it uses, finds every file it loads in its own bundle or in shared.
  pages.forEach(function (p) {
    var name = offline.bundleOf(p), files = table[name].files;
    Object.keys(files).filter(function (f) { return /\.(html|css)$/.test(f); }).forEach(function (f) {
      site.references(f, read(f)).forEach(function (r) {
        if (/\.html$/.test(r.target)) return; // a link to another page
        if (/^manifest(-es)?\.json$/.test(r.target)) return; // read by the browser when installing, not by the page
        assert.ok(files[r.target] || table.shared.files[r.target], name + ": " + f + " loads " + r.address + ", which is in neither bundle");
      });
    });
  });
  // Files loaded on demand by script, and style sheets borrowed from another folder.
  ["act/bank-english.js", "act/bank-math.js", "act/bank-reading.js", "act/bank-science.js"].forEach(function (f) { assert.ok(table.act.files[f], f); });
  ["act-question-generator/bank-english.js", "act-question-generator/bank-math.js", "act-question-generator/bank-science.js"].forEach(function (f) {
    assert.ok(table["act-question-generator"].files[f], f);
  });
  assert.ok(table.home.files["home-es.js"], "the landing page Spanish");
  assert.ok(table["iodine-clock-lab"].files["equilibrium-lab/lab.css"]);
  assert.ok(table["polyatomic-ion-trainer"].files["ionic-reactions/activity.css"]);
  ["shared/zsa-codes.js", "shared/zsa-labcheck.js", "shared/zsa-i18n.js", "shared/zsa-offline.js", "shared/fonts/InterVariable.woff2", "favicon.png"]
    .forEach(function (f) { assert.ok(table.shared.files[f], f); });
});

test("the published sw.js is the repository's with the bundle table written in", function () {
  var source = read("sw.js"), out = site.serviceWorker(published);
  assert.match(source, /^ {2}var BUNDLES = null;/m);
  var written = out.match(/^ {2}var BUNDLES = (\{\n[\s\S]*?\n {2}\});$/m);
  assert.ok(written, "the table is written in");
  assert.deepEqual(JSON.parse(written[1]), table);
  assert.equal(out.replace(written[0], "  var BUNDLES = null; // tools/build-site.js replaces this line"), source, "nothing else changes");
  new vm.Script(out, {filename: "sw.js (published)"});
});

// A fake browser for the worker: a network serving the repository (or offline), caches, and open pages.
function browser(opts) {
  opts = opts || {};
  var handlers = {}, stores = new Map(), net = {online: true, requests: [], body: {}};
  function key(url) { return String(url); }
  function cacheOf(map) {
    return {
      match: function (url) { var r = map.get(key(url.url || url)); return Promise.resolve(r ? r.clone() : undefined); },
      put: function (url, res) { map.set(key(url.url || url), res.clone()); return Promise.resolve(); },
      keys: function () { return Promise.resolve(Array.from(map.keys())); }
    };
  }
  var caches = {
    has: function (n) { return Promise.resolve(stores.has(n)); },
    open: function (n) { if (!stores.has(n)) stores.set(n, new Map()); return Promise.resolve(cacheOf(stores.get(n))); },
    keys: function () { return Promise.resolve(Array.from(stores.keys())); },
    delete: function (n) { return Promise.resolve(stores.delete(n)); },
    match: function (url) {
      for (var m of stores.values()) { var r = m.get(key(url)); if (r) return Promise.resolve(r.clone()); }
      return Promise.resolve(undefined);
    }
  };
  function fakeFetch(request) {
    var url = new URL(request.url || request);
    net.requests.push(url.href);
    if (net.delay) return net.delay().then(function () { return answer(url); });
    return answer(url);
  }
  function answer(url) {
    if (!net.online) return Promise.reject(new TypeError("Failed to fetch"));
    if (url.origin + "/" !== ORIGIN) return Promise.resolve(new Response("elsewhere"));
    var file = decodeURIComponent(url.pathname.slice(1));
    if (file === "" || file.slice(-1) === "/") file += "index.html";
    if (net.status && net.status[file]) return Promise.resolve(new Response("status " + net.status[file], {status: net.status[file]}));
    if (Object.prototype.hasOwnProperty.call(net.body, file)) return Promise.resolve(new Response(net.body[file]));
    if (published.indexOf(file) < 0) return Promise.resolve(new Response("Not found", {status: 404}));
    return Promise.resolve(new Response(fs.readFileSync(path.join(ROOT, file))));
  }
  var clients = (opts.pages || []).map(function (p) { return {url: ORIGIN + p}; });
  var self = {
    registration: {scope: ORIGIN},
    addEventListener: function (type, fn) { handlers[type] = fn; },
    skipWaiting: function () { return Promise.resolve(); },
    clients: {matchAll: function () { return Promise.resolve(clients); }, claim: function () { return Promise.resolve(); },
      // A page by its client id: "page:" and the page's address (see request()).
      get: function (id) { return Promise.resolve(/^page:/.test(id) ? {url: new URL(id.slice(5), ORIGIN).href} : undefined); }}
  };
  var context = vm.createContext({self: self, caches: caches, fetch: fakeFetch, Request: Request, Response: Response, URL: URL, crypto: globalThis.crypto});
  vm.runInContext(opts.source || site.serviceWorker(published), context, {filename: "sw.js"});
  function lifecycle(type) {
    var wait = Promise.resolve();
    handlers[type]({waitUntil: function (p) { wait = p; }});
    return wait;
  }
  // A request to the worker: {responded: false} when it steps aside, else the response (or the error). from: the
  // address of the page that asked (none: no page, as for a request the worker cannot place).
  function request(address, mode, from) {
    var responded = null, later = [];
    handlers.fetch({request: {url: new URL(address, ORIGIN).href, method: "GET", mode: mode || "no-cors"}, clientId: from ? "page:" + from : "",
      respondWith: function (p) { responded = p; }, waitUntil: function (p) { later.push(p); }});
    if (!responded) return Promise.all(later).then(function () { return {responded: false}; });
    return Promise.resolve(responded).then(function (res) { return Promise.all(later).then(function () { return res; }); },
      function (error) { return Promise.all(later).then(function () { return {error: error}; }); });
  }
  // A message from an open page.
  var answers = [];
  function message(data, address) {
    var wait = Promise.resolve();
    handlers.message({data: data, source: address === undefined ? null : {url: new URL(address, ORIGIN).href, postMessage: function (m) { answers.push(m); }}, waitUntil: function (p) { wait = p; }});
    return wait;
  }
  return {stores: stores, net: net, install: function () { return lifecycle("install"); }, activate: function () { return lifecycle("activate"); },
    request: request, message: message, answers: answers, clients: clients, handlers: handlers};
}
function cacheName(name) { return "zsa-offline-" + name + "-" + table[name].hash; }
function marked(b, name) { var m = b.stores.get(cacheName(name)); return !!m && m.has(ORIGIN + "zsa-offline-complete"); }

test("first visit: installing stores shared, home (the installed app's start page) and the open lab's bundle, and nothing else", async function () {
  var b = browser({pages: ["pendulum-lab/?lang=es&check=1"]});
  await b.install(); await b.activate();
  assert.deepEqual(Array.from(b.stores.keys()).sort(), [cacheName("home"), cacheName("pendulum-lab"), cacheName("shared")].sort());
  assert.ok(marked(b, "shared") && marked(b, "home") && marked(b, "pendulum-lab"));
  // The app installed from this lab launches offline in either language (both manifests start on the landing page).
  b.net.online = false;
  for (var start of ["", "?lang=es"]) assert.equal(await (await b.request(start, "navigate")).text(), read("index.html"), "start page " + (start || "./"));
  assert.equal(b.stores.get(cacheName("pendulum-lab")).size, Object.keys(table["pendulum-lab"].files).length + 1);
  // Every download skips the HTTP cache and goes to this site only.
  assert.ok(b.net.requests.every(function (u) { return u.indexOf(ORIGIN) === 0; }));
});

test("offline: the stored lab opens in English and Spanish with its Lab check files, and the rest goes to the network", async function () {
  var b = browser({pages: ["pendulum-lab/"]});
  await b.install(); await b.activate();
  b.net.online = false; b.net.requests.length = 0;
  for (var address of ["pendulum-lab/", "pendulum-lab/?lang=es", "pendulum-lab/index.html?check=1&embed=1"]) {
    var page = await b.request(address, "navigate");
    assert.equal(await page.text(), read("pendulum-lab/index.html"), address);
  }
  for (var file of ["pendulum-lab/labcheck.js?v=1.3.3", "pendulum-lab/data.js?v=1.3.3", "shared/zsa-codes.js?v=1.3.3", "shared/zsa-labcheck.js?v=1.3.3",
    "shared/zsa-i18n.js?v=1.3.3", "shared/fonts/InterVariable.woff2", "favicon.png"]) {
    var res = await b.request(file);
    assert.equal(Buffer.from(await res.arrayBuffer()).compare(fs.readFileSync(path.join(ROOT, file.split("?")[0]))), 0, file);
  }
  assert.deepEqual(b.net.requests, [], "nothing went to the network");
  // A lab never opened is not stored: offline, it fails as it would without the worker.
  assert.ok((await b.request("act/", "navigate")).error);
  // Other origins, other methods and files the site does not publish pass straight through.
  assert.deepEqual(await b.request("https://zornscience.org/wp-json/zsa/v1/history"), {responded: false});
  assert.deepEqual(await b.request("sitemap.xml"), {responded: false});
  assert.deepEqual(await b.request("pendulum-lab/README.md"), {responded: false});
  assert.deepEqual(await b.request("pendulum-lab/%E0%A4%A"), {responded: false}, "a malformed address");
});

test("online: a stored file comes from the cache first, and opening another page stores its bundle", async function () {
  var b = browser({pages: ["pendulum-lab/"]});
  await b.install(); await b.activate();
  b.net.requests.length = 0;
  await b.request("pendulum-lab/lab.js?v=1.3.3");
  assert.deepEqual(b.net.requests, [], "cache first");
  var res = await b.request("act/?lang=es", "navigate");
  assert.equal(await res.text(), read("act/index.html"));
  assert.ok(marked(b, "act"), "the ACT bundle is stored after the visit");
  assert.ok(b.stores.get(cacheName("act")).has(ORIGIN + "act/bank-science.js"), "with the question banks it loads later");
  b.net.online = false;
  assert.equal(await (await b.request("act/bank-science.js?v=1.11.4")).text(), read("act/bank-science.js"));
  // A folder address without its slash goes to the slash, as the server would send it.
  var moved = await b.request("act?lang=es", "navigate");
  assert.equal(moved.status, 301); assert.equal(moved.headers.get("Location"), ORIGIN + "act/?lang=es");
});

// The ?v= check alone misses most deploys: ?v= is each activity's own version, and a shared file is asked for with the
// versions of every activity that uses it, so an activity's next version is usually already in the list. A page whose
// bundle is not stored for this release came from the network, so its files come from the network too.
test("a page from a newer deploy gets its shared files from the network even when its new ?v= is one this release knows", async function () {
  var b = browser({pages: ["pendulum-lab/"]});
  await b.install(); await b.activate();
  var known = table.shared.vers["shared/zsa-i18n.js"];
  assert.ok(known.length > 10, "many activities share this file, each with its own version");
  var reused = known.filter((v) => v !== "1.2.1")[0];
  // The new release: a new Beer's Law page that asks for a new shared script with a version string another activity
  // already uses in this release.
  b.net.body["beers-law-lab/index.html"] = "<!doctype html><title>Beer's Law, new release</title>";
  b.net.body["shared/zsa-i18n.js"] = "// zsa-i18n.js, new release";
  var page = await b.request("beers-law-lab/", "navigate");
  assert.equal(await page.text(), "<!doctype html><title>Beer's Law, new release</title>");
  assert.ok(!marked(b, "beers-law-lab"), "a page that does not match this release is not stored");
  var script = await b.request("shared/zsa-i18n.js?v=" + reused, "no-cors", "beers-law-lab/");
  assert.equal(await script.text(), "// zsa-i18n.js, new release", "the new page gets the new shared script");
  // The stored lab is of this release: its files still come from the cache, without the network.
  b.net.requests.length = 0;
  var old = await b.request("shared/zsa-i18n.js?v=" + reused, "no-cors", "pendulum-lab/");
  assert.equal(await old.text(), read("shared/zsa-i18n.js"));
  assert.deepEqual(b.net.requests, []);
  // Offline, the new page still gets the stored copy rather than nothing.
  b.net.online = false;
  assert.equal(await (await b.request("shared/zsa-i18n.js?v=" + reused, "no-cors", "beers-law-lab/")).text(), read("shared/zsa-i18n.js"));
  // Once the lab matches this release, its bundle is stored and its files come from the cache.
  b.net.online = true;
  delete b.net.body["beers-law-lab/index.html"]; delete b.net.body["shared/zsa-i18n.js"];
  await b.request("beers-law-lab/", "navigate");
  assert.ok(marked(b, "beers-law-lab"));
  b.net.requests.length = 0;
  await b.request("shared/zsa-i18n.js?v=" + reused, "no-cors", "beers-law-lab/");
  assert.deepEqual(b.net.requests, []);
});

test("a page that opened before the worker took over asks it to store its bundle", async function () {
  // The worker installed while another page was open; the student is now on a lab it did not see.
  var b = browser({pages: ["act-science/"]});
  await b.install(); await b.activate();
  assert.ok(!b.stores.has(cacheName("act")));
  await b.message("zsa-offline:store", "act/#science");
  assert.ok(marked(b, "act"), "stored on the page's request");
  // Other messages, other origins and pages outside a bundle are ignored.
  await b.message("something else", "titration-lab/");
  await b.message("zsa-offline:store", "https://zornscience.org/titration-lab/");
  await b.message("zsa-offline:store");
  assert.ok(!b.stores.has(cacheName("titration-lab")));
});

test("a cache cut short (no marker) is never read: the file comes from the network", async function () {
  var b = browser({pages: []});
  b.stores.set(cacheName("pendulum-lab"), new Map([[ORIGIN + "pendulum-lab/index.html", new Response("half-written copy")]]));
  b.net.requests.length = 0;
  var res = await b.request("pendulum-lab/lab.js?v=1.3.3");
  assert.equal(await res.text(), read("pendulum-lab/lab.js"));
  var page = await b.request("pendulum-lab/", "navigate");
  assert.equal(await page.text(), read("pendulum-lab/index.html"), "not the half-written copy");
  assert.ok(b.net.requests.indexOf(ORIGIN + "pendulum-lab/") >= 0, "asked the network");
  assert.ok(marked(b, "pendulum-lab"), "and the visit stores it whole");
});

test("a download that does not match this version stores nothing for that bundle", async function () {
  var b = browser({pages: ["hookes-law-lab/"]});
  b.net.body["hookes-law-lab/labcheck.js"] = "an older copy still on the server";
  await b.install(); await b.activate();
  assert.ok(marked(b, "shared"));
  assert.ok(!b.stores.has(cacheName("hookes-law-lab")), "no half-stored bundle");
  delete b.net.body["hookes-law-lab/labcheck.js"];
  await b.request("hookes-law-lab/", "navigate");
  assert.ok(marked(b, "hookes-law-lab"), "the next visit stores it");
});

test("install fails when the shared bundle cannot be stored, so a broken update never takes over", async function () {
  var b = browser({pages: ["pendulum-lab/"]});
  b.net.body["shared/zsa-codes.js"] = "truncated";
  await assert.rejects(b.install());
});

test("an update refreshes the bundles this browser kept, then removes their old caches", async function () {
  var b = browser({pages: []});
  var old = "zsa-offline-pendulum-lab-0123456789abcdef", gone = "zsa-offline-retired-lab-0123456789abcdef";
  b.stores.set(old, new Map([[ORIGIN + "pendulum-lab/index.html", new Response("old page")]]));
  b.stores.set(gone, new Map());
  b.stores.set("someone-else", new Map());
  await b.install();
  assert.ok(marked(b, "pendulum-lab"), "the kept lab is refreshed while the old worker still serves");
  assert.ok(b.stores.has(old), "the old copy stays until this worker takes over: the previous worker still reads it");
  await b.activate();
  assert.ok(!b.stores.has(old), "old version removed"); assert.ok(!b.stores.has(gone), "removed lab's cache removed");
  assert.ok(b.stores.has("someone-else"), "caches the worker did not make stay");
});

test("an update that refreshes several kept labs still downloads at most four files at once in the whole worker", async function () {
  var b = browser({pages: []});
  ["pendulum-lab", "hookes-law-lab", "act", "act-question-generator", "gas-laws"].forEach(function (name) {
    if (table[name]) b.stores.set("zsa-offline-" + name + "-0123456789abcdef", new Map([[ORIGIN + name + "/index.html", new Response("old page")]]));
  });
  var inFlight = 0, most = 0;
  b.net.delay = function () { inFlight++; most = Math.max(most, inFlight); return new Promise(function (r) { setTimeout(r, 1); }).then(function () { inFlight--; }); };
  await b.install();
  assert.ok(most > 1 && most <= 4, "at most four downloads at once across every bundle (" + most + ")");
  assert.ok(marked(b, "pendulum-lab"), "the kept labs are still refreshed");
});

test("an update that cannot refresh a lab keeps the old copy for offline use", async function () {
  var b = browser({pages: []});
  var old = "zsa-offline-pendulum-lab-0123456789abcdef";
  b.stores.set(old, new Map([[ORIGIN + "pendulum-lab/index.html", new Response("old page")], [ORIGIN + "zsa-offline-complete", new Response("")]]));
  b.net.body["pendulum-lab/lab.js"] = "mid-deploy";
  await b.install(); await b.activate();
  assert.ok(b.stores.has(old), "kept");
  b.net.online = false;
  assert.equal(await (await b.request("pendulum-lab/?lang=es", "navigate")).text(), "old page");
  // Back online and fixed: the next visit stores the new version and drops the old one.
  b.net.online = true; delete b.net.body["pendulum-lab/lab.js"];
  await b.request("pendulum-lab/", "navigate");
  assert.ok(marked(b, "pendulum-lab")); assert.ok(!b.stores.has(old));
});

test("a temporary server error (5xx) on a lab page opens the kept old copy; a 404 or a missing copy shows the server's answer", async function () {
  var b = browser({pages: []});
  var old = "zsa-offline-pendulum-lab-0123456789abcdef";
  b.stores.set(old, new Map([[ORIGIN + "pendulum-lab/index.html", new Response("old page")], [ORIGIN + "zsa-offline-complete", new Response("")]]));
  b.net.body["pendulum-lab/lab.js"] = "mid-deploy";
  await b.install(); await b.activate();
  b.net.status = {"pendulum-lab/index.html": 503};
  assert.equal(await (await b.request("pendulum-lab/", "navigate")).text(), "old page", "503 falls back to the kept copy");
  b.net.status = {"pendulum-lab/index.html": 404};
  var gone = await b.request("pendulum-lab/", "navigate");
  assert.equal(gone.status, 404, "a 404 is not replaced");
  b.net.status = {"hookes-law-lab/index.html": 503};
  var none = await b.request("hookes-law-lab/", "navigate");
  assert.equal(none.status, 503, "no stored copy: the server's own answer is shown");
});

// Audit findings H-01 and J-01: the kept old copy is useful offline only if the old page's own scripts and its own
// shared files load too, from the release it was stored with, not this release's shared files. Its marker names the
// old shared bundle, which stays while the old copy needs it.
test("an update that cannot refresh a lab keeps a working old copy: its page, its scripts and its shared files", async function () {
  var b = browser({pages: []});
  var oldHash = "0123456789abcdef", oldShared = "fedcba9876543210";
  var old = "zsa-offline-pendulum-lab-" + oldHash, sharedOld = "zsa-offline-shared-" + oldShared, oldVersion = "0.0.1", page = "pendulum-lab/?lang=es";
  b.stores.set(old, new Map([[ORIGIN + "pendulum-lab/index.html", new Response("old page")],
    [ORIGIN + "pendulum-lab/lab.js", new Response("old lab script")], [ORIGIN + "zsa-offline-complete", new Response(oldShared)]]));
  b.stores.set(sharedOld, new Map([[ORIGIN + "shared/zsa-base.css", new Response("old shared style")],
    [ORIGIN + "shared/zsa-i18n.js", new Response("old shared script")], [ORIGIN + "zsa-offline-complete", new Response(oldShared)]]));
  b.net.body["pendulum-lab/lab.js"] = "mid-deploy";
  await b.install(); await b.activate();
  assert.ok(b.stores.has(old), "the old lab is kept");
  assert.ok(b.stores.has(sharedOld), "and so is the old shared bundle it needs");
  assert.ok(marked(b, "shared"), "this release's shared bundle is stored as well");
  b.net.online = false;
  assert.equal(await (await b.request(page, "navigate")).text(), "old page");
  var script = await b.request("pendulum-lab/lab.js?v=" + oldVersion, "no-cors", page);
  assert.ok(!script.error, "the old page's lab.js loads offline: " + (script.error && script.error.message));
  assert.equal(await script.text(), "old lab script");
  var css = await b.request("shared/zsa-base.css?v=" + oldVersion, "no-cors", page);
  assert.ok(!css.error, "the old page's shared style sheet loads offline: " + (css.error && css.error.message));
  assert.equal(await css.text(), "old shared style", "from its own release, not this one");
  // Even with a ?v= this release also uses, the old page gets its own release's shared script.
  var known = table.shared.vers["shared/zsa-i18n.js"][0];
  assert.equal(await (await b.request("shared/zsa-i18n.js?v=" + known, "no-cors", page)).text(), "old shared script");
  // A file the old shared bundle never had comes from this release's copy rather than failing.
  var font = await b.request("shared/fonts/InterVariable.woff2", "no-cors", page);
  assert.equal(Buffer.from(await font.arrayBuffer()).compare(fs.readFileSync(path.join(ROOT, "shared/fonts/InterVariable.woff2"))), 0);
  // Another lab stored whole for this release still gets this release's shared files.
  b.net.online = true;
  await b.request("hookes-law-lab/", "navigate");
  b.net.online = false;
  assert.equal(await (await b.request("shared/zsa-base.css?v=" + table.shared.vers["shared/zsa-base.css"][0], "no-cors", "hookes-law-lab/")).text(), read("shared/zsa-base.css"));
  // Back online and fixed: the lab's next visit stores its new version, drops its old copy and the old shared bundle.
  b.net.online = true; delete b.net.body["pendulum-lab/lab.js"];
  await b.request("pendulum-lab/", "navigate");
  assert.ok(marked(b, "pendulum-lab"));
  assert.ok(!b.stores.has(old), "the old lab copy is gone");
  assert.ok(!b.stores.has(sharedOld), "the old shared bundle is gone once nothing needs it");
});

test("an old shared bundle no kept copy names is removed, and an older empty marker pins nothing", async function () {
  var b = browser({pages: []});
  var old = "zsa-offline-pendulum-lab-0123456789abcdef", sharedOld = "zsa-offline-shared-fedcba9876543210";
  // A copy stored before markers named their release: it is kept, but it cannot say which shared bundle it needs.
  b.stores.set(old, new Map([[ORIGIN + "pendulum-lab/index.html", new Response("old page")], [ORIGIN + "zsa-offline-complete", new Response("")]]));
  b.stores.set(sharedOld, new Map([[ORIGIN + "shared/zsa-base.css", new Response("old shared style")], [ORIGIN + "zsa-offline-complete", new Response("")]]));
  b.net.body["pendulum-lab/lab.js"] = "mid-deploy";
  await b.install(); await b.activate();
  assert.ok(b.stores.has(old));
  assert.ok(!b.stores.has(sharedOld), "an old shared bundle nothing names goes on activate");
  // A whole bundle carried over unchanged gets this release's shared hash in its marker.
  assert.equal(await b.stores.get(cacheName("home")).get(ORIGIN + "zsa-offline-complete").clone().text(), table.shared.hash);
});

test("a bundle downloads a few files at a time, and one bad file stores nothing", async function () {
  var b = browser({pages: []});
  var inFlight = 0, most = 0;
  b.net.delay = function () { inFlight++; most = Math.max(most, inFlight); return new Promise(function (r) { setTimeout(r, 1); }).then(function () { inFlight--; }); };
  await b.install(); await b.activate();
  await b.message("zsa-offline:store", "act/");
  assert.ok(marked(b, "act"));
  assert.ok(most > 1 && most <= 4, "at most four downloads at once (" + most + ")");
  var file = Object.keys(table["act-question-generator"].files)[0];
  b.net.body[file] = "// not this version";
  await b.message("zsa-offline:store", "act-question-generator/");
  assert.ok(!b.stores.has(cacheName("act-question-generator")), "no partial bundle");
});

test("in the repository (no table) the worker stores nothing and has no fetch listener, so the browser skips it", async function () {
  var b = browser({pages: ["pendulum-lab/"], source: read("sw.js")});
  await b.install(); await b.activate();
  assert.equal(b.stores.size, 0);
  assert.equal(b.handlers.fetch, undefined);
  await b.message("zsa-offline:store", "pendulum-lab/");
  assert.equal(b.stores.size, 0);
});

test("the page script registers the worker at the site root, asks it to store the page, and follows the page language for the manifest", async function () {
  var src = read("shared/zsa-offline.js");
  function run(lang, opts) {
    opts = opts || {};
    var registered = [], observers = [], posted = [];
    var link = {href: "https://activities.zornscience.org/manifest.json"};
    var doc = {currentScript: {src: "https://activities.zornscience.org/shared/zsa-offline.js?v=1.3.3"},
      documentElement: {lang: lang}, querySelector: function () { return link; }};
    var listeners = [], shown = [];
    function element(tag) {
      var el = {tag: tag, children: [], attrs: {}, style: {}, listeners: {}, textContent: "",
        setAttribute: function (k, v) { el.attrs[k] = v; }, removeAttribute: function (k) { delete el.attrs[k]; },
        appendChild: function (c) { el.children.push(c); c.parent = el; },
        addEventListener: function (type, fn) { el.listeners[type] = fn; }, focus: function () { doc.activeElement = el; },
        remove: function () { el.removed = true; if (el.parent) el.parent.children.splice(el.parent.children.indexOf(el), 1); }};
      return el;
    }
    doc.createElement = function (tag) { return element(tag); };
    doc.body = element("body"); doc.body.appendChild = function (c) { shown.push(c); };
    doc.head = element("head"); doc.querySelector = function (sel) { return /^link\[data-zsa-offline-css\]/.test(sel) ? null : link; };
    var nav = opts.noWorker ? {} : {serviceWorker: {
      addEventListener: function (type, fn) { if (type === "message") listeners.push(fn); },
      register: function (url, o) { registered.push([url, o.scope]); return opts.reject ? Promise.reject(new Error("blocked")) : Promise.resolve(); },
      controller: opts.controller || null,
      ready: Promise.resolve({active: {postMessage: function (m) { posted.push(m); }}})}};
    var win = {};
    win.self = win; win.top = opts.framed ? {} : win;
    var fake = opts.timers ? {setTimeout: function (fn, ms) { opts.timers.push({fn: fn, ms: ms, cleared: false}); return opts.timers.length; },
      clearTimeout: function (id) { if (opts.timers[id - 1]) opts.timers[id - 1].cleared = true; }} : {setTimeout: setTimeout, clearTimeout: clearTimeout};
    var ctx = vm.createContext({document: doc, navigator: nav, URL: URL, window: win, setTimeout: fake.setTimeout, clearTimeout: fake.clearTimeout,
      MutationObserver: function (fn) { this.observe = function () { observers.push(fn); }; }});
    vm.runInContext(src, ctx);
    return {registered: registered, link: link, doc: doc, observers: observers, posted: posted, listeners: listeners, shown: shown};
  }
  var en = run("en");
  assert.deepEqual(en.registered, [["https://activities.zornscience.org/sw.js", "https://activities.zornscience.org/"]]);
  await new Promise(function (resolve) { setTimeout(resolve, 0); });
  assert.deepEqual(en.posted, ["zsa-offline:store"]);
  assert.equal(en.link.href, "https://activities.zornscience.org/manifest.json");
  var es = run("es-MX");
  assert.equal(es.link.href, "https://activities.zornscience.org/manifest-es.json");
  // Switching language in place updates it.
  es.doc.documentElement.lang = "en"; es.observers.forEach(function (fn) { fn(); });
  assert.equal(es.link.href, "https://activities.zornscience.org/manifest.json");
  assert.deepEqual(run("en", {noWorker: true}).registered, []);
  // In a frame (embedded in a lesson) it registers nothing: offline there would need the host page offline too.
  var framed = run("en", {framed: true});
  assert.deepEqual(framed.registered, []);
  await new Promise(function (resolve) { setTimeout(resolve, 0); });
  assert.deepEqual(framed.posted, []);
  assert.doesNotThrow(function () { run("en", {reject: true}); });
  // The worker's answer: a failed save stays on the page with a retry that asks the worker again; a good one says so.
  var failed = run("en");
  await new Promise(function (resolve) { setTimeout(resolve, 0); });
  failed.listeners.forEach(function (fn) { fn({data: {type: "zsa-offline:status", ok: false}}); });
  var box = failed.shown[0];
  assert.equal(box.attrs.role, "status");
  assert.equal(box.attrs["data-state"], "failed");
  var retry = box.children.find(function (c) { return c.tag === "button"; });
  assert.ok(retry, "a retry button");
  // Audit finding F-01: a keyboard user on Try again keeps focus on the same button while it saves and after a second
  // failure; a click while saving asks nothing more.
  retry.focus();
  retry.listeners.click();
  assert.deepEqual(failed.posted, ["zsa-offline:store", "zsa-offline:store"]);
  assert.equal(retry.attrs["aria-disabled"], "true", "marked busy, not removed, while it saves");
  assert.ok(!retry.removed && box.children.indexOf(retry) >= 0);
  assert.equal(box.children[0].textContent, "Saving…");
  retry.listeners.click();
  assert.equal(failed.posted.length, 2, "no second request while one is pending");
  failed.listeners.forEach(function (fn) { fn({data: {type: "zsa-offline:status", ok: false}}); });
  assert.equal(failed.shown.length, 1, "the same note");
  assert.strictEqual(box.children.find(function (c) { return c.tag === "button"; }), retry, "the same button after a second failure");
  assert.equal(retry.attrs["aria-disabled"], undefined);
  assert.equal(failed.doc.activeElement, retry, "focus stays on it");
  retry.listeners.click();
  assert.equal(failed.posted.length, 3);
  // The retry works while the button has focus: focus moves to the note, which now says so and stays until left.
  failed.listeners.forEach(function (fn) { fn({data: {type: "zsa-offline:status", ok: true}}); });
  assert.ok(retry.removed);
  assert.equal(failed.doc.activeElement, box);
  assert.equal(box.tabIndex, -1);
  assert.equal(box.children[0].textContent, "Ready offline");
  assert.ok(!box.removed, "still shown while it has focus");
  box.listeners.blur();
  assert.ok(box.removed, "gone once focus leaves it");
  // Retry (3J-01): it asks the worker that controls the page now, not the one the page started with; a worker that
  // never answers gives up after 60 seconds, which puts the Try again button back; an answer cancels that wait.
  var timers = [], newer = {posted: [], postMessage: function (m) { newer.posted.push(m); }};
  var silent = run("en", {controller: newer, timers: timers});
  await new Promise(function (resolve) { setTimeout(resolve, 0); });
  silent.listeners.forEach(function (fn) { fn({data: {type: "zsa-offline:status", ok: false}}); });
  var sbox = silent.shown[0], sretry = sbox.children.find(function (c) { return c.tag === "button"; });
  var before = silent.posted.length;
  sretry.listeners.click();
  assert.deepEqual(newer.posted, ["zsa-offline:store"], "the page's current controller is asked");
  assert.equal(silent.posted.length, before, "not the worker it started with");
  var wait = timers.filter(function (t) { return t.ms === 60000; }).pop();
  assert.ok(wait && !wait.cleared, "a 60 second wait is running");
  assert.equal(sretry.attrs["aria-disabled"], "true");
  wait.fn();
  assert.equal(sretry.attrs["aria-disabled"], undefined, "silence puts Try again back");
  assert.equal(sbox.attrs["data-state"], "failed");
  sretry.listeners.click();
  var wait2 = timers.filter(function (t) { return t.ms === 60000; }).pop();
  assert.ok(wait2 !== wait && !wait2.cleared);
  silent.listeners.forEach(function (fn) { fn({data: {type: "zsa-offline:status", ok: true}}); });
  assert.equal(sbox.attrs["data-state"], "ready", "an answer ends the retry");
  var good = run("es-MX");
  good.listeners.forEach(function (fn) { fn({data: {type: "zsa-offline:status", ok: true}}); });
  assert.equal(good.shown[0].attrs["data-state"], "ready");
  assert.equal(good.shown[0].children[0].textContent, "Listo sin conexión");
});

test("a page from a newer release is not answered with this release's copy of a shared file", async function () {
  var b = browser({pages: ["pendulum-lab/"]});
  await b.install(); await b.activate();
  var known = table.shared.vers["shared/zsa-i18n.js"];
  assert.ok(known && known.length, "the table records the ?v= values this release's pages use");
  // This release's own request is cache first, whatever else is stored.
  b.net.requests.length = 0;
  await b.request("shared/zsa-i18n.js?v=" + known[0]);
  assert.deepEqual(b.net.requests, [], "this release's version comes from the cache");
  // A newer page asks with a value this release never used: it goes to the network, and the new body comes back.
  b.net.body["shared/zsa-i18n.js"] = "// the newer release";
  var fresh = await b.request("shared/zsa-i18n.js?v=99.0.0");
  assert.equal(await fresh.text(), "// the newer release");
  assert.deepEqual(b.net.requests, [ORIGIN + "shared/zsa-i18n.js?v=99.0.0"]);
  // Offline, the stored copy is better than nothing.
  b.net.online = false;
  assert.equal(await (await b.request("shared/zsa-i18n.js?v=99.0.0")).text(), read("shared/zsa-i18n.js"));
});

test("the worker tells the page whether its bundle is whole, and a failed save can be retried", async function () {
  var b = browser({pages: []});
  await b.install(); await b.activate();
  var lab = "pendulum-lab", file = Object.keys(table[lab].files).find(function (f) { return /\.js$/.test(f); });
  // One of the lab's files does not match this version (a deploy still spreading): the bundle is not stored and the
  // page is told, while shared and home stay stored.
  b.net.body[file] = "// not this version";
  await b.message("zsa-offline:store", lab + "/");
  assert.equal(JSON.stringify(b.answers.pop()), JSON.stringify({type: "zsa-offline:status", ok: false}));
  assert.ok(!marked(b, lab) && marked(b, "shared") && marked(b, "home"));
  // The retry after the files settle stores it and says so.
  delete b.net.body[file];
  await b.message("zsa-offline:store", lab + "/");
  assert.equal(JSON.stringify(b.answers.pop()), JSON.stringify({type: "zsa-offline:status", ok: true}));
  assert.ok(marked(b, lab));
});
