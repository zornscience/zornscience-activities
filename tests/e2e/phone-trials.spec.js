"use strict";
const {test, expect} = require("@playwright/test");
const {seedRandom} = require("./fixtures");
const scope = require("../../microscope-lab/model.js").generate(1234);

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

    for (const [lab, prefix] of [["biomolecules-lab","bm"], ["microscope-lab","vm"]]) {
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
        if (prefix === "vm") {
          const knob = key(page, "focus");
          await expect(knob).toBeFocused();
          await together(page, scene, "#zsa-vm-focusknob", "#zsa-vm-focusstate");
          await knob.fill(String(scope.focus[1][1]));
        }
        await together(page, scene, ".zsa-" + prefix + "-observe");
      });
    }

    test("kinetics-lab temperature and reaction box" + size, async ({page}) => {
      await page.addInitScript(seedRandom, 5);
      await open(page, "kinetics-lab");
      const temp = page.locator("#zsa-kn-temp");
      await temp.press("ArrowRight");
      await expect(page.locator("#zsa-kn-temp-out")).toHaveText("310 K");
      await together(page, "#zsa-kn-temp", "#zsa-kn-temp-out", "#zsa-kn-canvas");
      await temp.tap();
      await together(page, "#zsa-kn-temp", "#zsa-kn-temp-out", "#zsa-kn-canvas");
      const clock = page.locator("#zsa-kn-time-value");
      const start = await clock.innerText();
      await page.locator("#zsa-kn-play").press("Enter");
      await expect(clock).not.toHaveText(start);
      await together(page, "#zsa-kn-canvas", "#zsa-kn-play");
    });

    test("btb-carbon-cycle-lab flask, breath count and color" + size, async ({page}) => {
      await open(page, "btb-carbon-cycle-lab");
      const blow = page.locator("#zsa-bt-blow");
      const group = ["#zsa-bt-scene svg", "#zsa-bt-blow", ".zsa-bt-readout", ".zsa-bt-panel:first-child .zsa-bt-note"];
      await blow.press("Enter");
      await expect(page.locator(".zsa-bt-readout")).toContainText("1");
      await together(page, ...group);
      await blow.tap();
      await expect(page.locator(".zsa-bt-readout")).toContainText("2");
      await together(page, ...group);
      await page.locator("#zsa-bt-next").press("Enter");
      await expect(page.locator(".zsa-bt-bench #zsa-bt-scene")).toHaveCount(1);
      await page.locator("#zsa-bt-prev").press("Enter");
      await page.locator("#zsa-bt-fresh").press("Enter");
      await expect(page.locator(".zsa-bt-readout")).toContainText("0");
      await together(page, ...group);
    });
  }
}
