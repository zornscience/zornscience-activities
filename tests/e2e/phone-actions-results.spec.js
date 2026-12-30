"use strict";
const {test, expect} = require("@playwright/test");
const {seedRandom} = require("./fixtures");
test.use({hasTouch:true, isMobile:true});

async function open(page, lab, lang, extra = "") {
  await page.addInitScript(seedRandom, 1234);
  await page.goto("/" + lab + "/?seed=1234&lang=" + lang + extra);
  await page.evaluate(() => document.fonts.ready);
}

async function together(page, ...selectors) {
  const boxes = [];
  for (const selector of selectors) {
    const item = page.locator(selector);
    await expect(item).toBeVisible();
    const box = await item.boundingBox();
    expect(box.x, selector).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width, selector).toBeLessThanOrEqual(page.viewportSize().width + 1);
    expect(box.y, selector).toBeGreaterThanOrEqual(-1);
    expect(box.y + box.height, selector).toBeLessThanOrEqual(page.viewportSize().height + 1);
    for (const other of boxes) {
      expect(box.x >= other.x + other.width - 1 || box.x + box.width <= other.x + 1 ||
        box.y >= other.y + other.height - 1 || box.y + box.height <= other.y + 1, selector).toBe(true);
    }
    boxes.push(box);
  }
  const height = Math.max(...boxes.map(b => b.y + b.height)) - Math.min(...boxes.map(b => b.y));
  if (page.viewportSize().width === 360) expect(height).toBeLessThanOrEqual(620);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
  for (const lang of ["en", "es"]) {
    test.describe(lang + " " + width + "x" + height, () => {
      test.use({viewport:{width, height}, reducedMotion:width === 360 ? "no-preference" : "reduce"});

      test("titration-lab drop, both volume readings and longest color", async ({page}) => {
        for (const mode of ["", "&indicator=none", "&mode=redox"]) {
          await open(page, "titration-lab", lang, mode);
          const drop = page.locator("#zsa-ti-drop");
          await drop.evaluate(node => node.scrollIntoView({block:"center"}));
          await drop.tap();
          for (const id of ["reading", "v"]) await expect(page.locator("#zsa-ti-" + id + "-value")).toHaveText("0.05 mL");
          if (mode === "&indicator=none") await expect(page.locator("#zsa-ti-color-value")).toContainText(lang === "es" ? "sin indicador" : "no indicator");
          await together(page, "#zsa-ti-apparatus", "#zsa-ti-bench-title ~ dl", "#zsa-ti-flows", "#zsa-ti-drop");
        }
      });
    });
  }
}
