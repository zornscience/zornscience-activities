// In Spanish, every link to a zornscience.org page goes to its /es/ twin (shared/zsa-embed.js, Style Kit section 4):
// the ZornScience home link, Back to the lesson and a from= back link. Files under /wp-content/ stay. Checked on every
// landing page card with Spanish (shared/zsa-locales.js), plus an in-place switch both ways and the labs that add
// /es/ to their own back link (no /es/es/).
"use strict";
var fs = require("fs");
var path = require("path");
var {test, expect} = require("@playwright/test");
var locales = require("../../shared/zsa-locales.js");

var INDEX = fs.readFileSync(path.join(__dirname, "..", "..", "index.html"), "utf8");
var SLUGS = Array.from(new Set((INDEX.match(/href="[a-z0-9-]+\/"/g) || []).map((h) => h.slice(6, -2))))
  .filter((slug) => slug !== "check" && locales.status(slug) === "es").sort();

async function englishSiteLinks(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll("a[href]"))
    .filter((a) => /^https:\/\/zornscience\.org\//.test(a.href))
    .filter((a) => !/^https:\/\/zornscience\.org\/(es|wp-content|wp-json)\//.test(a.href) || /\/es\/es\//.test(a.href))
    .filter((a) => !/^en\b/i.test(a.getAttribute("hreflang") || "") && !a.classList.contains("zs-no-translate"))
    .map((a) => (a.id || a.className || a.textContent.trim().slice(0, 30)) + " " + a.href));
}

test("the list of Spanish pages is not empty", () => {
  expect(SLUGS.length).toBeGreaterThan(90);
});

for (const slug of SLUGS) {
  test(slug + ": in Spanish, links to zornscience.org pages go to the /es/ pages", async ({page}) => {
    await page.goto("/" + slug + "/?lang=es");
    await expect(page.locator("html")).toHaveAttribute("lang", /^es/);
    await expect.poll(() => englishSiteLinks(page)).toEqual([]);
  });
}

test("an in-place switch moves the links to Spanish and back, and an English from= link opens the Spanish lesson", async ({page}) => {
  await page.goto("/kinetics-lab/");
  var back = page.locator("#zsa-kn-back");
  await expect(back).toHaveAttribute("href", "https://zornscience.org/science/ap-chemistry/");
  await page.getByRole("link", {name: /Español/}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(back).toHaveAttribute("href", "https://zornscience.org/es/science/ap-chemistry/");
  await page.getByRole("link", {name: /English/}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(back).toHaveAttribute("href", "https://zornscience.org/science/ap-chemistry/");
  await page.goto("/kinetics-lab/?lang=es&from=" + encodeURIComponent("https://zornscience.org/science/ap-chemistry/unit-5-kinetics/"));
  await expect(back).toHaveAttribute("href", "https://zornscience.org/es/science/ap-chemistry/unit-5-kinetics/");
});

// Links with data-zsa-es-href (About this activity, some brand links) are switched by zsa-i18n.js bilingual(), which keeps
// the English href it finds on load; zsa-embed.js leaves them alone so a page opened in Spanish still gets English back.
test("a page opened in Spanish and switched to English has the same links as the English page", async ({page}) => {
  var links = () => page.locator("a[href]").evaluateAll(as => as.map(a => a.getAttribute("href")).filter(h => h.indexOf("https://zornscience.org/") === 0));
  await page.goto("/kinetics-lab/");
  var english = await links();
  expect(english.length).toBeGreaterThan(3);
  await page.goto("/kinetics-lab/?lang=es");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect.poll(links).not.toEqual(english);
  await page.getByRole("link", {name: /English/}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect.poll(links).toEqual(english);
});

test("a lab that adds /es/ to its own back link gets one /es/, after load and after a switch", async ({page}) => {
  var lesson = "https://zornscience.org/es/science/biology/unit-7-cell-division/mitosis/";
  await page.goto("/mitosis-lab/?lang=es&tour=0");
  await expect(page.locator("#zsa-mt-back")).toHaveAttribute("href", lesson);
  await page.goto("/mitosis-lab/?tour=0");
  await page.getByRole("link", {name: /Español/}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("#zsa-mt-back")).toHaveAttribute("href", lesson);
});
