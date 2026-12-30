"use strict";
const {test, expect, seedRandom} = require("./fixtures");
test.use({hasTouch:true, isMobile:true});

const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');
function phones(lab, run) {
  for (const lang of ["en", "es"]) {
    for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
      test(lab + " " + lang + " " + width + "x" + height, async ({page, problems}) => {
        void problems;
        await page.setViewportSize({width, height});
        await page.emulateMedia({reducedMotion:"no-preference"});
        await page.addInitScript(seedRandom, 1234);
        await page.goto("/" + lab + "/?lang=" + lang + "&seed=1234");
        await run(page, width, lang);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      });
    }
  }
}

// Inspect the actual viewport after the action, without scrolling any target into view.
async function together(page, selector) {
  const stats = await page.locator(selector).evaluateAll(nodes => {
    const boxes = nodes.map(n => n.getBoundingClientRect());
    const top = Math.min(...boxes.map(b => b.top)), bottom = Math.max(...boxes.map(b => b.bottom));
    return {visible:boxes.length > 0 && boxes.every(b => b.width && b.height && b.left >= 0 && b.right <= innerWidth &&
      b.top >= 0 && b.bottom <= innerHeight), spare:innerHeight - bottom + top};
  });
  expect(stats.visible, selector).toBe(true);
  if (page.viewportSize().width === 360) expect(stats.spare).toBeGreaterThanOrEqual(20);
}

async function separate(labels) {
  const collisions = await labels.evaluateAll(nodes => {
    const boxes = nodes.map(n => n.getBoundingClientRect());
    return nodes.filter((n,i) => boxes.slice(i+1).some(b => {
      const a = boxes[i];
      return a.top < b.bottom && b.top < a.bottom && a.left < b.right && b.left < a.right;
    })).map(n => n.textContent);
  });
  expect(await labels.count()).toBeGreaterThan(1);
  expect(collisions).toEqual([]);
}

phones("building-elements-lab", async (page, width) => {
  const plus = key(page, "p-more");
  const scene = ".zsa-be-info, .zsa-be-canvas, .zsa-be-tray";
  await plus.tap();
  await expect(key(page, "z")).toHaveText("1");
  await together(page, scene);
  await key(page, "mode-free").tap();
  await expect(page.locator(".zsa-be-elz")).toHaveCount(36);
  if (width === 320) await expect(page.locator(".zsa-be-elz").first()).toHaveCSS("font-size", "14px");
  await separate(page.locator(".zsa-be-elz, .zsa-be-elsym"));
  // Check every isotope name, including the longest in each language, with a two digit mass.
  await key(page, "el:36").tap();
  const minus = key(page, "p-less");
  await minus.press("Enter");
  await together(page, scene);
  const clipped = await minus.evaluate(button => {
    const bad = [];
    for (let z = 34; z >= 1; z--) {
      button.click();
      const boxes = [".zsa-be-info", ".zsa-be-canvas", ".zsa-be-tray"].map(s => document.querySelector(s).getBoundingClientRect());
      const top = Math.min(...boxes.map(b => b.top)), bottom = Math.max(...boxes.map(b => b.bottom));
      if (top < 0 || bottom > innerHeight || (innerWidth === 360 && innerHeight - bottom + top < 20)) bad.push(z);
    }
    return bad;
  });
  expect(clipped).toEqual([]);
  await expect(key(page, "z")).toHaveText("1");
});
