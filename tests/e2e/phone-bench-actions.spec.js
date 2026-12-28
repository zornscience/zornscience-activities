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

    for (const [lab, prefix] of [["meiosis-lab","ms"], ["energy-pyramid-lab","ep"]]) {
      test(lab + " worked example and next trial" + size, async ({page}) => {
        await open(page, lab);
        const scene = ".zsa-" + prefix + "-scene", example = ".zsa-" + prefix + "-example-box";
        await key(page, "example").focus();
        await together(page, scene, '[data-zsa-key="example"]');
        await page.keyboard.press("Enter");
        await expect(page.locator(example)).toBeFocused();
        await together(page, scene, example);
        await page.keyboard.press("Tab");
        await expect(key(page, "predict:up")).toBeFocused();
        await key(page, "predict:up").tap();
        await together(page, scene, '[data-zsa-key="run"]');
        await key(page, "run").tap();
        await together(page, scene, ".zsa-" + prefix + "-observe");
        await page.keyboard.press("Tab");
        await expect(key(page, "predict:up")).toBeFocused();
      });
    }

    test("water-safe-lab checks, flasks and meter" + size, async ({page}) => {
      await open(page, "water-safe-lab");
      const scene = ".zsa-ws-scene", meter = ".zsa-ws-meter", act = '[data-zsa-key="act"]';
      await key(page, "check-limit").press("Enter");
      await together(page, scene, meter, '[data-zsa-key="check-limit"]', "#zsa-ws-fb-limit");
      async function answer(id) {
        await key(page, id + ":right").check();
        await key(page, "check-" + id).tap();
      }
      await answer("limit");
      await page.keyboard.press("Tab");
      await expect(key(page, "act")).toBeFocused();
      await together(page, scene, meter, act);
      await page.keyboard.press("Enter");
      await together(page, scene, meter, act);
      await key(page, "act").tap();
      await together(page, scene, meter, ".zsa-ws-current input:focus");
      await answer("step1");
      await answer("volume");
      await together(page, scene, meter, act);
      await key(page, "act").tap();
      await together(page, scene, meter, act);
      await key(page, "act").tap();
      // This seed has four samples and two dilution and retest pairs.
      for (let i = 0; i < 8; i++) {
        await together(page, scene, meter, act);
        await key(page, "act").tap();
        await expect(key(page, "reading")).not.toHaveText("--");
      }
      await together(page, scene, meter, ".zsa-ws-current input:focus");
    });

    test("series-plating-lab settings, run and both cells" + size, async ({page}) => {
      await open(page, "series-plating-lab");
      const bench = [".zsa-sp-scene", ".zsa-sp-readouts", ".zsa-sp-controls"];
      await key(page, "run").press("Enter");
      await together(page, ...bench, "#zsa-sp-runnote");
      for (const id of ["pcharge","pmass"]) await page.locator('[name="zsa-sp-' + id + '"]').first().check();
      await key(page, "current:2.00").tap();
      await together(page, ...bench);
      await key(page, "time:15.0").press("Enter");
      await together(page, ...bench);
      await key(page, "run").tap();
      await expect(page.locator("#zsa-sp-result")).toContainText("2.00 A");
      await together(page, ...bench);
      await key(page, "run").press("Enter");
      await together(page, ...bench);
    });
  }
}
