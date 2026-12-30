"use strict";
const {test, expect} = require("@playwright/test");
const {seedRandom} = require("./fixtures");

test.use({hasTouch:true, isMobile:true});

async function open(page, folder, lang) {
  await page.addInitScript(seedRandom, 1234);
  await page.goto("/" + folder + "/?lang=" + lang + "&seed=1234");
  await page.evaluate(() => document.fonts.ready);
}

async function targets(items) {
  expect(await items.count()).toBeGreaterThan(0);
  expect(await items.evaluateAll(nodes => nodes.filter(node => {
    const box = node.getBoundingClientRect();
    return box.width < 44 || box.height < 44 || node.scrollWidth > node.clientWidth + 1;
  }).map(node => node.id || node.textContent))).toEqual([]);
}

async function fits(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
  for (const lang of ["en", "es"]) {
    test.describe(lang + " " + width + "x" + height, () => {
      test.use({viewport:{width, height}});

      test("check assignment URLs fit and have full tap height", async ({page}) => {
        await open(page, "check", lang);
        await targets(page.locator("section[aria-labelledby=zsa-chk-help-title] li a"));
        await fits(page);
      });
    });
  }
}
