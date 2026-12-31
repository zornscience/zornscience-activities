// shared/zsa-locales.js is the one list of which activities open in Spanish. This checks it against the activity
// pages themselves, so a card can never promise Spanish that the page does not have (or hide Spanish that it does).
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const locales = require("../../shared/zsa-locales.js");
const seo = require("../../tools/seo-pages.js");

const root = path.join(__dirname, "..", "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const cards = [...read("index.html").matchAll(/<li class="zsa-home-card">[\s\S]*?<h3><a href="([^"]+)"/g)].map(m => m[1].replace(/\/$/, ""));

// The flag that keeps each reviewed-later activity's Spanish off (none now: Mitosis Detective was published Dec 5, 2026).
const FLAGS = {};

// The flag that turns each published activity's EN / ES toggle on (the four Biology labs published Nov 28, 2026 and
// Mitosis Detective, December 5, 2026).
const PUBLISHED_FLAGS = {
  "osmosis-lab": ["osmosis-lab/data.js", /const SPANISH_READY = true;/],
  "enzyme-lab": ["enzyme-lab/i18n.js", /const SPANISH_ENABLED = true;/],
  "fruit-fly-genetics-lab": ["fruit-fly-genetics-lab/data.js", /const SPANISH_PUBLISHED = true;/],
  "yeast-fermentation-lab": ["yeast-fermentation-lab/data.js", /spanishReady: true,/],
  "mitosis-lab": ["mitosis-lab/data.js", /FLAGS = Object\.freeze\(\{spanishToggle: true\}\)/]
};

test("the list covers the landing page: 128 cards, 126 with Spanish, 2 without", () => {
  assert.equal(cards.length, 128);
  // The Video Analysis Lab has two cards: one under Physics and one under Lab tools.
  const twice = cards.filter((slug, i) => cards.indexOf(slug) !== i);
  assert.deepEqual(twice, ["video-analysis-lab"]);
  Object.keys(locales.NOT_PUBLISHED).forEach(slug => assert.ok(cards.includes(slug), slug + " is on the landing page"));
  assert.equal(cards.filter(slug => locales.status(slug + "/") === "es").length, 126);
  assert.equal(cards.filter(slug => locales.status(slug + "/") !== "es").length, 2);
});

test("every activity with published Spanish loads the language module, and no other activity does", () => {
  cards.forEach(slug => {
    const html = read(slug + "/index.html");
    const hasSpanish = /zsa-i18n\.js/.test(html);
    if (locales.status(slug + "/") === "es") assert.ok(hasSpanish, slug + " is listed with Spanish but its page has no language module");
    if (locales.status(slug + "/") === "en") assert.ok(!hasSpanish, slug + " has Spanish but is listed as English only");
  });
});

test("an activity held for review keeps its Spanish switched off until it is taken off the list", () => {
  Object.entries(locales.NOT_PUBLISHED).forEach(([slug, status]) => {
    if (status !== "review") return;
    const [file, pattern] = FLAGS[slug];
    assert.match(read(file), pattern, slug + ": the flag in " + file + " must stay off while the card says English only");
  });
});

test("a published Biology lab has its Spanish switched on", () => {
  Object.entries(PUBLISHED_FLAGS).forEach(([slug, [file, pattern]]) => {
    assert.equal(locales.status(slug + "/"), "es", slug + " is listed with Spanish");
    assert.match(read(file), pattern, slug + ": the flag in " + file + " must be on while the card says EN / ES");
  });
});

test("search tags agree: Spanish alternates and a Spanish description exist exactly for the published pages", () => {
  cards.forEach(slug => {
    const published = locales.status(slug + "/") === "es";
    assert.equal(typeof seo[slug].es === "string", published, slug + ": tools/seo-pages.js and shared/zsa-locales.js disagree");
    assert.equal(/hreflang="es"/.test(read(slug + "/index.html")), published, slug + ": the page's hreflang tags disagree with the list");
  });
});

test("card links add lang=es only for published Spanish, in Spanish only", () => {
  assert.equal(locales.link("gas-lab/", "es"), "gas-lab/?lang=es");
  assert.equal(locales.link("gas-lab/", "en"), "gas-lab/");
  assert.equal(locales.link("gas-lab/?x=1", "es"), "gas-lab/?x=1&lang=es");
  ["act/", "act-question-generator/"].forEach(href => {
    assert.equal(locales.link(href, "es"), href, href);
    assert.equal(locales.status(href) === "es", false, href);
  });
});

test("badges say what opens, in the language of the page", () => {
  assert.deepEqual(locales.badge("gas-lab/", "en"), {text: "EN / ES", words: "Available in English and Spanish"});
  assert.deepEqual(locales.badge("gas-lab/", "es"), {text: "EN / ES", words: "Disponible en inglés y español"});
  assert.equal(locales.badge("enzyme-lab/", "en").text, "EN / ES");
  assert.equal(locales.badge("act/", "en").text, "English only");
  assert.equal(locales.badge("act/", "es").text, "Solo en inglés");
});

test("the catalog descriptions are accurate", () => {
  const home = read("home-es.js"), page = read("index.html");
  assert.ok(page.includes("Graph the percent change in mass to estimate the concentration where there is no net movement of water."));
  assert.ok(home.includes("Grafica el cambio porcentual de masa para estimar la concentración en la que no hay movimiento neto de agua."));
  assert.doesNotMatch(page + home, /five-minute clock|reloj de cinco minutos/);
  assert.match(page, /optional 20-second-per-question challenge/);
  assert.match(home, /reto opcional de 20 segundos por pregunta/);
  assert.doesNotMatch(seo["polyatomic-ion-trainer"].en + seo["polyatomic-ion-trainer"].es, /five-minute|cinco minutos/);
});
