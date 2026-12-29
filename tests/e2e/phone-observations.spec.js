"use strict";
const {test, expect} = require("@playwright/test");

test.use({hasTouch:true, isMobile:true});
const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');

async function large(page, selector) {
  const targets = page.locator(selector);
  expect(await targets.count()).toBeGreaterThan(0);
  expect(await targets.evaluateAll(items => items.filter(item => {
    const box = item.getBoundingClientRect();
    return box.width < 44 || box.height < 44;
  }).map(item => item.id || item.outerHTML.slice(0, 70)))).toEqual([]);
}

async function separate(page, selector) {
  const collisions = await page.locator(selector).evaluateAll(items => {
    const boxes = items.map(item => item.getBoundingClientRect());
    return items.filter((item,i) => boxes.slice(i+1).some(other => {
      const a = boxes[i];
      return a.top < other.bottom && other.top < a.bottom && a.left < other.right && other.left < a.right;
    })).map(item => item.textContent);
  });
  expect(collisions).toEqual([]);
}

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
      await large(page, '.zsa-wp-controls button');
      await soak.tap();
      await expect(page.locator("#zsa-wp-read-bag")).toContainText("%");
      await together(page, ".zsa-wp-scene", "#zsa-wp-read-bag", '[data-zsa-key="soak"]');
      await separate(page, ".zsa-wp-plot text");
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

    test("gas-discharge-lab tube, spectrum and power" + size, async ({page}) => {
      await open(page, "gas-discharge-lab");
      await key(page,"power").tap();
      await together(page, ".zsa-gd-scene", "#zsa-gd-spectrum", '[data-zsa-key="power"]', ".zsa-gd-observetitle");
      await large(page, '[data-zsa-key="power"], #zsa-gd-marker, .zsa-gd-toggle button');
      await separate(page,"#zsa-gd-spectrum text");
      await key(page,"power").press("Enter");
      await expect(page.locator(".zsa-gd-observe")).toHaveCount(0);
      await together(page, ".zsa-gd-scene", "#zsa-gd-spectrum", '[data-zsa-key="power"]');
    });

    test("metals-reactivity-lab reaction, stopwatch and result" + size, async ({page}) => {
      await open(page, "metals-reactivity-lab");
      await large(page, '[data-zsa-key="act"], .zsa-mr-toggle button');
      await separate(page, ".zsa-mr-scene text");
      await key(page,"act").tap();
      await expect(key(page,"watch")).not.toHaveText("0.0");
      await together(page, ".zsa-mr-scene", ".zsa-mr-display", '[data-zsa-key="act"]', ".zsa-mr-observetitle");
      await key(page,"act").press("Enter");
      await together(page, ".zsa-mr-scene", ".zsa-mr-display", '[data-zsa-key="act"]', ".zsa-mr-observetitle");
    });

    if (width === 844) test("ph-buffer-lab landscape with motion controls" + size, async ({page}) => {
      await page.setViewportSize({width,height});
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.goto("/ph-buffer-lab/?seed=1234&lang="+lang);
      await page.locator("#concentration").press("ArrowRight");
      await together(page, "#concentration", "#explore-motion", "#explore-beaker", "#explore-bench-status");
      await large(page, "#explore-motion");
    });

    test("ph-buffer-lab concentration, indicator and meter" + size, async ({page}) => {
      await open(page, "ph-buffer-lab");
      const slider = page.locator("#concentration"), meter = page.locator("#explore-beaker .zsa-pb-bench-meter");
      await large(page, "#concentration, #solute");
      const before = await slider.inputValue();
      await slider.tap();
      await expect(slider).not.toHaveValue(before);
      for (const action of ["tap", "ArrowRight"]) {
        if (action !== "tap") await slider.press(action);
        await together(page, "#concentration", "#concentration-value", "#explore-beaker", "#explore-bench-status", "#panel-explore .zsa-pb-bench-caption");
        await expect(meter).toHaveText(await page.locator("#explore-ph").textContent());
        await separate(page, "#explore-beaker .zsa-pb-bench-meter, #explore-beaker .zsa-pb-bench-small");
      }
    });
  }
}
