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

    async function touchTarget(page) {
      const size = await page.locator(".model-note summary").boundingBox();
      expect(size.width).toBeGreaterThanOrEqual(44);
      expect(size.height).toBeGreaterThanOrEqual(44);
    }
    async function labelSize(page, selector) {
      return page.locator(selector).first().evaluate(node =>
        parseFloat(getComputedStyle(node).fontSize) * (node.getScreenCTM ? node.getScreenCTM().a : 1));
    }

    test("homeostasis-lab example, graph and prediction" + size, async ({page}) => {
      await open(page, "homeostasis-lab");
      const graph = ".zsa-hm-scene";
      await key(page, "example").focus();
      await together(page, graph, '[data-zsa-key="example"]');
      await page.keyboard.press("Enter");
      await together(page, graph, ".zsa-hm-example-box");
      await page.keyboard.press("Tab");
      await expect(key(page, "predict:up")).toBeFocused();
      await key(page, "predict:up").tap();
      await together(page, graph, '[data-zsa-key="run"]');
      await key(page, "run").tap();
      await together(page, graph, ".zsa-hm-observe");
      if (width === 320) {
        await key(page, "part:4").tap();
        await key(page, "example").tap();
        await together(page, graph, ".zsa-hm-example-box");
        expect(await labelSize(page, ".zsa-hm-svgkey")).toBeGreaterThanOrEqual(14);
        const [normal, sensor] = await page.locator(".zsa-hm-svgkey").evaluateAll(nodes =>
          nodes.map(node => node.getBoundingClientRect().toJSON()));
        expect(normal.right).toBeLessThan(sensor.left);
        expect(sensor.right).toBeLessThanOrEqual(width);
      }
    });

    test("osmosis-equilibrium-lab window counts and comparison" + size, async ({page}) => {
      await open(page, "osmosis-equilibrium-lab");
      const views = [".zsa-oe-bench .zsa-oe-closeup", ".zsa-oe-bench .zsa-oe-wholecell", "#zsa-oe-readout"];
      await key(page, "next-window").press("Enter");
      await together(page, ...views, "#zsa-oe-needpred");
      await page.locator(".zsa-oe-predict input").first().check();
      await key(page, "next-window").press("Enter");
      await together(page, ...views, '[data-zsa-key="next-window"]', '[data-zsa-key="all-windows"]');
      if (width === 320) expect(await labelSize(page, ".zsa-oe-closeup .zsa-oe-svgsmall")).toBeGreaterThanOrEqual(14);
      await key(page, "next-window").tap();
      await together(page, ...views, '[data-zsa-key="next-window"]');
      await key(page, "all-windows").tap();
      await expect(page.locator("#zsa-oe-compare-title")).toBeFocused();
      await together(page, ...views, "#zsa-oe-compare-title");
    });

    test("gravimetric-lab oven, focus and balance" + size, async ({page}) => {
      await page.clock.install({time:new Date("2026-01-01T00:00:00Z")});
      await page.clock.pauseAt(new Date("2026-01-01T01:00:00Z"));
      await open(page, "gravimetric-lab");
      await touchTarget(page);
      const action = page.locator("#action"), bench = ["#bench", "#balance-display", "#action"];
      await action.focus();
      await together(page, ...bench);
      await page.keyboard.press("Enter");
      await expect(action).toBeDisabled();
      await expect(action).toBeFocused();
      await together(page, ...bench);
      await page.keyboard.press("Enter");
      await page.clock.fastForward(4300);
      await expect(page.locator("#step-counter")).toContainText("02");
      await expect(action).toBeFocused();
      await together(page, ...bench);
      await action.tap();
      await page.clock.fastForward(4300);
      await expect(action).toBeFocused();
      await together(page, ...bench);
      await page.keyboard.press("Enter");
      await page.clock.fastForward(4300);
      await together(page, ...bench);
      await expect(page.locator("#balance-display")).toHaveText(await page.locator("#balance-reading").textContent());
      expect(await labelSize(page, "#balance-display")).toBeGreaterThanOrEqual(14);
      await page.keyboard.press("Tab");
      // The chemistry panel is hidden at the existing 760 px breakpoint.
      const chemistry = page.locator(".chemistry");
      await expect(chemistry).toBeVisible({visible:width > 760});
      await expect(width > 760 ? chemistry : page.locator("#zsa-gv-check summary")).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(action).toBeFocused();
      for (let step = 4; step <= 23; step++) {
        await together(page, ...bench);
        await page.keyboard.press("Enter");
        await page.clock.fastForward(4300);
        if (step < 23) await expect(action).toBeFocused();
      }
      await expect(page.locator("#reveal")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("#identity")).toBeFocused();
    });

    test("inclined-plane angle, block and explanation" + size, async ({page}) => {
      await open(page, "inclined-plane");
      await touchTarget(page);
      const angle = page.locator("#angle"), ramp = ["#angle", "#angle-value", "#apparatus", "#explanation"];
      await angle.press("ArrowRight");
      await expect(page.locator("#angle-value")).toHaveText("20.1°");
      await together(page, ...ramp);
      await angle.tap();
      await together(page, ...ramp);
      if (width === 320) expect(await labelSize(page, ".scene-topline span")).toBeGreaterThanOrEqual(14);

      // Hold the block at the top even above the critical angle.
      await page.locator("#pause").tap();
      for (const degrees of [5, 20, 45]) {
        await angle.fill(String(degrees));
        const labels = page.locator("#vectors text");
        await expect(labels).toHaveCount(5);
        const overlaps = await labels.evaluateAll(nodes => {
          const frame = document.querySelector("#apparatus").getBoundingClientRect();
          const boxes = nodes.map(n => n.getBoundingClientRect());
          return nodes.filter((n, i) => {
            const a = boxes[i];
            return a.left < frame.left || a.top < frame.top || a.right > frame.right ||
              a.bottom > frame.bottom || boxes.some((b, j) => i !== j &&
                a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
          }).map(n => n.textContent);
        });
        expect(overlaps, degrees + " degrees").toEqual([]);
      }
    });
  }
}
