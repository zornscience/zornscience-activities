// Retired activities: their old addresses send visitors to the activity that replaced them.
"use strict";
var {test, expect} = require("./fixtures");

test("the old Ionic Formula Builder address opens the Ionic Reaction Builder", async ({page, problems}) => {
  void problems;
  await page.goto("/ionic-formula-builder/");
  await page.waitForURL("**/ionic-reactions/");
  await expect(page).toHaveTitle("Ionic Reaction Builder | ZornScience");
});

// Audit finding G-01: the old addresses used a fixed refresh, so ?lang=es and ?embed=1 were lost on the way.
test("the old addresses keep the options the new activity understands, and drop the rest", async ({page, problems}) => {
  void problems;
  await page.goto("/ionic-formula-builder/?lang=es&embed=1&utm=x");
  await page.waitForURL("**/ionic-reactions/?lang=es&embed=1");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("[data-zsa-activity]")).toHaveClass(/zsa--embedded/);
  await page.goto("/act-science/?embed=1&codes=0&lang=es");
  await page.waitForURL("**/act/?embed=1&codes=0#science");
  await expect(page.getByRole("heading", {level: 1, name: "ACT Science Practice"})).toBeVisible();
  await expect(page.locator("[data-zsa-activity]")).toHaveClass(/zsa--embedded/);
  await page.goto("/act-science/");
  await page.waitForURL("**/act/#science");
});

test("without JavaScript the old addresses still go to the new activity", async ({browser}) => {
  var context = await browser.newContext({javaScriptEnabled: false});
  var page = await context.newPage();
  await page.goto("/ionic-formula-builder/?lang=es");
  await page.waitForURL("**/ionic-reactions/");
  await page.goto("/act-science/");
  await page.waitForURL("**/act/#science");
  await context.close();
});

test("the landing page links the Ionic Reaction Builder and shows the ZornScience favicon", async ({page, problems}) => {
  void problems;
  await page.goto("/");
  await expect(page.getByRole("link", {name: "Ionic Reaction Builder"})).toHaveAttribute("href", "ionic-reactions/");
  await expect(page.locator('a[href*="ionic-formula-builder"]')).toHaveCount(0);
  var icon = await page.evaluate(async () => {
    var href = document.querySelector('link[rel="icon"]').href;
    var img = new Image(); img.src = href; await img.decode();
    return {href: href, width: img.naturalWidth};
  });
  expect(icon.href).toMatch(/\/favicon\.png$/);
  expect(icon.width).toBeGreaterThan(0);
});
