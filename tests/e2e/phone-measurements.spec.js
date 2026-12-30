"use strict";
const {test, expect} = require("@playwright/test");
const {seedRandom} = require("./fixtures");

test.use({hasTouch:true, isMobile:true});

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
      if (!r.width || !r.height || r.top < -1 || r.bottom > (innerWidth === 360 ? innerHeight - 20 : innerHeight + 1) ||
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
    async function open(page, slug, reducedMotion = "no-preference") {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion});
      await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
      await page.evaluate(() => document.fonts.ready);
    }

    test("electrochemistry-lab playback and full event text" + size, async ({page}) => {
      await open(page, "electrochemistry-lab");
      const controls = ["#cell-scene", "#run", "#step", "#restart", "#status"];
      await large(page, ".zsa-ec-playback button");
      await page.locator("#run").tap();
      await expect(page.locator("#status")).toContainText(lang === "es" ? "reproduciendo" : "Running");
      await together(page, ...controls);
      await page.locator("#restart").tap();
      await page.locator("#example").selectOption("Zn,Ag");
      // The silver sample uses the longer plural form and two-digit event numbers.
      for (let i = 1; i <= 12; i++) await page.locator("#step").press("Enter");
      await expect(page.locator("#status")).toContainText(lang === "es" ? "Evento 12 de 12" : "Event 12 of 12");
      await together(page, ...controls);
      await separate(page, ".vessel-caption");
      await page.locator("#builder summary").click();
      await page.locator("#reset").click();
      await separate(page, ".vessel-caption");
    });
  }
}
