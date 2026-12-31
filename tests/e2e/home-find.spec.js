// Landing page: card pictures, the search box and "Pick your class" (home.js), in English and Spanish, at a laptop
// and a phone size.
"use strict";
var {test, expect} = require("./fixtures");
var fs = require("fs");
var path = require("path");
var CARDS = (fs.readFileSync(path.join(__dirname, "..", "..", "index.html"), "utf8").match(/<li class="zsa-home-card">/g) || []).length;

async function open(page, lang) {
  var errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(lang === "es" ? "/?lang=es" : "/");
  await expect(page.locator(".zsa-home-find")).toBeVisible();
  return errors;
}
function visibleCards(page) {
  return page.locator(".zsa-home-card:visible");
}

test("every card shows its picture, and the pictures load as WebP", async ({page}) => {
  var errors = await open(page, "en");
  var pictures = page.locator(".zsa-home-card > img.zsa-home-thumb");
  await expect(pictures).toHaveCount(CARDS);
  var first = pictures.first();
  await first.scrollIntoViewIfNeeded();
  await expect.poll(() => first.evaluate(img => img.complete && img.naturalWidth)).toBe(480);
  expect(await pictures.evaluateAll(list => list.filter(img => img.getAttribute("alt") !== "").length)).toBe(0);
  var response = await page.request.get(await first.getAttribute("src"));
  expect(response.headers()["content-type"]).toBe("image/webp");
  expect(errors).toEqual([]);
});

test("search narrows the cards, ignores case and accents, and says how many match", async ({page}) => {
  var errors = await open(page, "en");
  await expect(visibleCards(page)).toHaveCount(CARDS);
  await expect(page.locator(".zsa-home-results")).toHaveText("");
  await page.getByLabel("Search activities").fill("TITRATION");
  await expect(page.locator(".zsa-home-results")).toHaveText(/^\d+ activit(y|ies)$/);
  var shown = await visibleCards(page).count();
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThan(10);
  expect(await visibleCards(page).evaluateAll(list => list.every(c => /titrat/i.test(c.textContent)))).toBe(true);
  // Sections and jump links with nothing left hide too.
  await expect(page.locator("#physics")).toBeHidden();
  await expect(page.locator('.zsa-home-nav a[href="#physics"]')).toBeHidden();
  await page.getByLabel("Search activities").fill("zzzz nothing");
  await expect(page.locator(".zsa-home-none")).toBeVisible();
  await expect(page.locator(".zsa-home-results")).toHaveText("0 activities");
  await page.getByLabel("Search activities").fill("");
  await expect(visibleCards(page)).toHaveCount(CARDS);
  await expect(page.locator(".zsa-home-none")).toBeHidden();
  expect(errors).toEqual([]);
});

test("Pick your class shows only that class, with AP Chemistry practice under Chemistry", async ({page}) => {
  var errors = await open(page, "en");
  var pick = page.getByLabel("Pick your class");
  await pick.selectOption("chemistry");
  await expect(page.locator("#biology")).toBeHidden();
  await expect(page.locator("#chemistry")).toBeVisible();
  await expect(page.locator('#test-prep .zsa-home-card:visible h3 a[href^="apchem-"]')).toHaveCount(9);
  await expect(page.locator('#test-prep .zsa-home-card:visible h3 a[href="act/"]')).toHaveCount(0);
  await expect(page.locator("#lab-tools")).toBeVisible();
  await pick.selectOption("biology");
  await expect(page.locator("#biology .zsa-home-card:visible")).toHaveCount(await page.locator("#biology .zsa-home-card").count());
  await expect(page.locator("#chemistry")).toBeHidden();
  await pick.selectOption("math");
  await expect(page.locator("#quantitative-skills")).toBeVisible();
  await expect(page.locator("#lab-tools")).toBeHidden();
  // Search and class together.
  await pick.selectOption("physics");
  await page.getByLabel("Search activities").fill("circuit");
  await expect(page.locator("#study-tools")).toBeHidden();  // the search waits a moment after typing, so wait for it
  expect(await visibleCards(page).evaluateAll(list => list.every(c => c.closest("section").id === "physics" || c.closest("section").id === "lab-tools"))).toBe(true);
  await pick.selectOption("");
  await page.getByLabel("Search activities").fill("");
  await expect(visibleCards(page)).toHaveCount(CARDS);
  expect(errors).toEqual([]);
});

test("in Spanish the controls are in Spanish and search matches the Spanish names without accents", async ({page}) => {
  var errors = await open(page, "es");
  await expect(page.getByLabel("Buscar actividades")).toHaveAttribute("placeholder", "Prueba con titulación o circuitos");
  await expect(page.getByLabel("Elige tu clase").locator("option").first()).toHaveText("Todas las clases");
  await page.getByLabel("Buscar actividades").fill("titulacion");
  await expect(page.locator(".zsa-home-results")).toHaveText(/^\d+ actividad(es)?$/);
  expect(await visibleCards(page).count()).toBeGreaterThan(0);
  await page.getByLabel("Buscar actividades").fill("zzzz");
  await expect(page.locator(".zsa-home-none")).toHaveText("Ninguna actividad coincide. Prueba con otra palabra o elige Todas las clases.");
  expect(errors).toEqual([]);
});

test("on a phone the controls fit the screen with no sideways scrolling", async ({page}) => {
  await page.setViewportSize({width: 360, height: 740});
  var errors = await open(page, "en");
  var box = await page.locator(".zsa-home-find").boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(360);
  for (var label of ["Search activities", "Pick your class"]) {
    var control = await page.getByLabel(label).boundingBox();
    expect(control.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(errors).toEqual([]);
});
