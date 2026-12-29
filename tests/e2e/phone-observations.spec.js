"use strict";
const {test, expect} = require("@playwright/test");

test.use({hasTouch:true, isMobile:true});
const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');

// Inspect the viewport the student sees without scrolling to any of the targets.
async function together(page, ...selectors) {
  await expect.poll(() => page.evaluate(list => {
    const hidden = list.filter(selector => {
      const nodes = document.querySelectorAll(selector);
      if (nodes.length !== 1) return true;
      const node = nodes[0], r = node.getBoundingClientRect();
      if (!r.width || !r.height || r.top < -1 || r.bottom > innerHeight + 1 ||
          r.left < -1 || r.right > innerWidth + 1) return true;
      return !node.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    if (document.documentElement.scrollWidth > innerWidth + 1) hidden.push("sideways scroll");
    return hidden;
  }, selectors)).toEqual([]);
}

for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
  for (const lang of ["en", "es"]) {
    const size = " " + lang + " " + width + "x" + height;
    async function open(page, slug) {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
      await page.evaluate(() => document.fonts.ready);
    }


    test("water-potential-lab soak, balances and keyboard focus" + size, async ({page}) => {
      await open(page, "water-potential-lab");
      const soak = key(page, "soak");
      await soak.tap();
      await expect(page.locator("#zsa-wp-read-bag")).toContainText("%");
      await together(page, ".zsa-wp-scene", "#zsa-wp-read-bag", '[data-zsa-key="soak"]');
      await expect(soak).toBeFocused();
      await expect(soak).toBeDisabled();
      await page.keyboard.press("Enter");
      await expect(page.locator("#zsa-wp-read-bag")).toContainText("%");
      await page.keyboard.press("Tab");
      await expect(page.locator(".zsa-wp-tablewrap").first()).toBeFocused();
    });

    if (width === 360) test("water-potential-lab keyboard after animated soak" + size, async ({page}) => {
      await page.setViewportSize({width,height});
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.goto("/water-potential-lab/?seed=1234&lang="+lang);
      const soak = key(page,"soak");
      await soak.press("Enter");
      await expect(soak).toBeDisabled();
      await expect(soak).toBeFocused();
      await expect(page.locator("#zsa-wp-read-bag")).toContainText("%", {timeout:30000});
      await expect(soak).toBeFocused();
      await together(page, ".zsa-wp-scene", "#zsa-wp-read-bag", '[data-zsa-key="soak"]');
      await page.keyboard.press("Tab");
      await expect(page.locator(".zsa-wp-tablewrap").first()).toBeFocused();
    });
  }
}
