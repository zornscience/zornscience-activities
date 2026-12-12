// The landing page: the EN / ES badges that tools/build-home.js writes into index.html from shared/zsa-locales.js,
// the Spanish strings in home-es.js, and how the page loads them (English visitors never fetch the Spanish).
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const home = require("../../tools/build-home.js");
const locales = require("../../shared/zsa-locales.js");

const root = path.join(__dirname, "..", "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const page = read("index.html");

// The strings home-es.js hands to home.js, read by running it against a stand-in page.
function spanish() {
  let listener = null;
  const main = {addEventListener: (type, fn) => { if (type === "zsa:request-home-es") listener = fn; }};
  vm.runInNewContext(read("home-es.js"), {document: {querySelector: () => main}});
  let strings = null;
  listener({detail: {receive: s => { strings = s; }}});
  return strings;
}

// Every piece of text and every translatable attribute inside <main>, as shared/zsa-i18n.js visits them.
function englishStrings(html) {
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  const out = new Set();
  const decode = s => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
  for (const m of main.matchAll(/>([^<]+)</g)) if (m[1].trim()) out.add(decode(m[1].trim()));
  for (const m of main.matchAll(/\s(?:aria-label|placeholder|title|alt)="([^"]*)"/g)) out.add(decode(m[1]));
  return out;
}

test("index.html has the badges tools/build-home.js writes (run node tools/build-home.js)", () => {
  assert.equal(page, home.build(page));
});

test("every card ends its tag row with exactly one badge that matches shared/zsa-locales.js", () => {
  const cards = [...page.matchAll(/<li class="zsa-home-card">([\s\S]*?)<\/li>/g)].map(m => m[1]);
  assert.equal(cards.length, 108);
  const counts = {es: 0, review: 0, en: 0};
  cards.forEach(card => {
    const href = card.match(/<h3><a href="([^"]+)"/)[1];
    const badges = card.match(/data-zsa-locale="/g) || [];
    assert.equal(badges.length, 1, href);
    assert.ok(card.includes(home.badge(href) + "</p>"), href + ": the badge closes the tag row");
    counts[locales.status(href)]++;
  });
  assert.deepEqual(counts, {es: 106, review: 0, en: 2});
  assert.equal(home.badge("gas-lab/"), '<span class="zsa-home-tag" data-zsa-locale="es"><span aria-hidden="true">EN / ES</span><span class="zsa-sr-only">Available in English and Spanish</span></span>');
  assert.equal(home.badge("act/"), '<span class="zsa-home-tag" data-zsa-locale="en"><span aria-hidden="true">English only</span><span class="zsa-sr-only">English only</span></span>');
});

test("the badge tool replaces old badges, follows a status change and fails on a card it cannot read", () => {
  const card = '<li class="zsa-home-card">\n<h3><a href="mitosis-lab/">Mitosis</a></h3>\n<p class="zsa-home-tags"><span class="zsa-home-tag">Virtual lab</span></p>\n</li>';
  const once = home.build(card);
  assert.equal(once, card.replace("</span></p>", "</span>" + home.badge("mitosis-lab/") + "</p>"));
  assert.equal(home.build(once), once, "running it again changes nothing");
  // A stale badge (Mitosis Detective written as published) is replaced by the current one.
  assert.equal(home.build(once.replace(home.badge("mitosis-lab/"), home.badge("gas-lab/"))), once);
  assert.throws(() => home.build('<li class="zsa-home-card"><h3>No link</h3></li>'), /without a title link/);
  assert.throws(() => home.build('<li class="zsa-home-card"><h3><a href="gas-lab/">Gas</a></h3></li>'), /no tag row/);
  assert.throws(() => home.build("<main></main>"), /no landing page cards/);
});

test("home-es.js translates every English string on the landing page, and the badge words match shared/zsa-locales.js", () => {
  const es = spanish();
  // Text that reads the same in both languages: subject counts, the EN / ES badge, the ACT topic and names (the
  // cards add " (en inglés)") and the footer.
  const same = /^(?:\d+|EN \/ ES|ACT|ACT Practice|ACT Question Generator|ZornScience|CC BY-NC-SA 4\.0)$/;
  const missing = [...englishStrings(page)].filter(text => !same.test(text) && !Object.hasOwn(es, text));
  assert.deepEqual(missing, []);
  ["es", "none"].forEach(kind => {
    const en = locales.badge(kind === "es" ? "gas-lab/" : "act/", "en"), translated = locales.badge(kind === "es" ? "gas-lab/" : "act/", "es");
    [["text", en.text], ["words", en.words]].forEach(([key, english]) => {
      assert.equal(english === translated[key] ? english : es[english], translated[key], kind + " " + key);
    });
  });
  assert.equal(es["Practice Activities"], "Actividades de práctica");
  // The notice home.js adds to a card that opens in English is the one in shared/zsa-locales.js.
  assert.ok(read("home.js").includes('note.textContent = "' + locales.EN_NOTE + '";'));
});

test("English visitors never load the Spanish strings or the locale list", () => {
  const head = page.slice(0, page.indexOf("</head>"));
  // home-es.js appears only inside the inert template, which home-lang.js and home.js read.
  assert.match(head, /<template id="zsa-home-es"><script src="home-es\.js\?v=\d+\.\d+\.\d+"><\/script><\/template>/);
  assert.equal(page.split("home-es.js").length, 2);
  assert.doesNotMatch(page, /zsa-locales\.js/);
  // home-lang.js is not deferred, so it can hide a Spanish page before the first paint, and it closes the head, so
  // the style sheets and scripts before it are already downloading while it is fetched.
  assert.match(head, /<template id="zsa-home-es">[^\n]*<\/template>\n<script src="home-lang\.js\?v=\d+\.\d+\.\d+"><\/script>\n$/);
  assert.ok(head.lastIndexOf('<link rel="stylesheet"') < head.indexOf("home-lang.js") && head.lastIndexOf(" defer>") < head.indexOf("home-lang.js"));
  assert.match(head, /<script src="home\.js\?v=\d+\.\d+\.\d+" defer><\/script>/);
  // home-lang.js does nothing unless the address asks for Spanish, exactly as shared/zsa-i18n.js decides.
  assert.match(read("home-lang.js"), /if \(new URLSearchParams\(location\.search\)\.get\("lang"\) !== "es"\) return;/);
  // The page shows itself after a while even if the Spanish never arrives.
  assert.match(read("home.css"), /\.zsa-home-wait \.zsa-home \{visibility:hidden;animation:zsa-home-show 0s 3s forwards;\}/);
});

test("home-lang.js hides only a Spanish page and starts downloading home-es.js", () => {
  function run(search) {
    const added = [], classes = [];
    const template = {content: {querySelector: () => ({getAttribute: () => "home-es.js?v=1.0.0"})}};
    vm.runInNewContext(read("home-lang.js"), {
      URLSearchParams, location: {search},
      document: {getElementById: id => id === "zsa-home-es" ? template : null, documentElement: {classList: {add: c => classes.push(c)}},
        createElement: tag => ({tag}), head: {appendChild: el => added.push(el)}}
    });
    return {added, classes};
  }
  assert.deepEqual(run(""), {added: [], classes: []});
  assert.deepEqual(run("?lang=fr"), {added: [], classes: []});
  assert.deepEqual(run("?lang=es"), {added: [{tag: "link", rel: "preload", as: "script", href: "home-es.js?v=1.0.0"}], classes: ["zsa-home-wait"]});
});
