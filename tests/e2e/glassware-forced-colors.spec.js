"use strict";
const {test, expect} = require("@playwright/test");
const ionic = require("../../net-ionic-lab/model.js");
const {copy} = require("../../net-ionic-lab/data.js");

// Measure the opaque surface actually behind the ink. Text has a paper stroke
// under its fill and each beaker tick has its own wider stroke over the liquid.
async function check(svg, lines) {
  const result = await svg.evaluate((root, selector) => {
    function luminance(color) {
      if (!/^rgb\(/.test(color)) throw Error("Expected opaque paint, got " + color);
      const [r, g, b] = color.match(/\d+/g).map(Number).map(n => n / 255)
        .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    function contrast(a, b) {
      const x = luminance(a), y = luminance(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    }
    const paper = getComputedStyle(root).backgroundColor;
    const min = (query, isText) => {
      const nodes = [...root.querySelectorAll(query)];
      if (!nodes.length) throw Error("Missing " + query);
      return Math.min(...nodes.map(node => {
        const css = getComputedStyle(node);
        if (!node.checkVisibility({opacityProperty:true, visibilityProperty:true}) ||
            css.opacity !== "1" || !parseFloat(css.strokeWidth) || css.strokeOpacity !== "1") return 0;
        if (isText) {
          if (!node.textContent.trim() || css.fillOpacity !== "1" || css.stroke !== paper ||
              !css.paintOrder.startsWith("stroke")) return 0;
          return contrast(css.fill, css.stroke);
        }
        if (node.matches(".graduation")) {
          const bg = getComputedStyle(node.previousElementSibling);
          if (bg.display === "none" || bg.stroke !== paper || parseFloat(bg.strokeWidth) <= parseFloat(css.strokeWidth)) return 0;
        }
        return contrast(css.stroke, paper);
      }));
    };
    return [min("text", true), min(selector, false)];
  }, lines);
  expect(result[0]).toBeGreaterThanOrEqual(4.5);
  expect(result[1]).toBeGreaterThanOrEqual(3);
}

for (const lang of ["en", "es"]) for (const colorScheme of ["light", "dark"]) for (const width of [360, 1366]) {
  test.describe(lang + " " + colorScheme + " " + width, () => {
    test.use({viewport:{width, height:width === 360 ? 640 : 768}});
    test.beforeEach(async ({page}) => {
      await page.emulateMedia({forcedColors:"active", colorScheme, reducedMotion:"reduce"});
    });

    test("calorimetry-lab probe, cup and temperature scale", async ({page}) => {
      await page.goto("/calorimetry-lab/?seed=1234&lang=" + lang);
      const cup = page.locator("#cal-apparatus");
      async function inspect() {
        await expect(cup.locator(".probe-tick")).toHaveCount(6);
        await expect(cup.locator("text")).toHaveCount(4);
        await check(cup, ".probe-tick, rect[height='155'], path[stroke='#7f9dab'], path[fill='url(#water-fill)']");
        await check(page.locator("#cal-graph"), "path");
      }
      await inspect();
      await page.locator("#start-cal").click();
      await page.locator("#cal-finish").click();
      await inspect();
      await page.locator("#reset-cal").click();
      for (const value of ["foam2", "paper", "glass"]) {
        await page.locator("#cup").selectOption(value);
        await inspect();
      }
    });

    test("solutions-lab flask and magnifier retain the fill line and report only observed colors", async ({page}) => {
      await page.goto("/solutions-lab/?seed=1234&lang=" + lang);
      const blue = lang === "es" ? "azul" : "blue";
      async function inspect(mode) {
        for (const suffix of ["drawing", "meniscus"]) {
          const svg = page.locator("#" + mode + "-" + suffix);
          await expect(svg.locator("text")).toHaveCount(2);
          await expect(svg.locator(".fill-line")).not.toHaveCSS("stroke-dasharray", "none");
          await check(svg, "path[stroke]");
        }
      }
      await inspect("make");
      await page.locator("#make-solute").selectOption("cuso4");
      for (const id of ["tare", "scoop-big", "transfer"]) await page.locator("#" + id).click();
      await expect(page.locator("#make-color")).toBeEmpty();
      await page.locator("#dissolve").click();
      await expect(page.locator("#make-color")).toBeVisible();
      await expect(page.locator("#make-color")).toContainText(blue);
      await page.evaluate(() => {
        for (let i = 0; i < 3; i++) document.querySelector("#make-squirt").click();
        for (let i = 0; i < 20; i++) document.querySelector("#make-drop").click();
      });
      await page.locator("#mix").click();
      await expect(page.locator("#make-readouts")).toContainText(blue);
      await inspect("make");
      await page.locator("#make-reset").click();
      await expect(page.locator("#make-color")).toBeEmpty();
      await page.locator("#tab-dilute").click();
      for (const [stock, color] of [["nacl-2", lang === "es" ? "incolora" : "colorless"], ["cuso4-1", blue]]) {
        await page.locator("#stock").selectOption(stock);
        await expect(page.locator("#dilute-color")).toBeEmpty();
        await inspect("dilute");
        await page.locator("#dilute-transfer").click();
        await expect(page.locator("#dilute-color")).toContainText(color);
        await inspect("dilute");
        await page.locator("#dilute-reset").click();
      }
    });

    test("net-ionic-lab glass and graduations over liquid and solid", async ({page}) => {
      await page.clock.install();
      await page.goto("/net-ionic-lab/?seed=1234&lang=" + lang);
      const glass = page.locator("#apparatus"), observation = page.locator("#observation-text");
      async function inspect() {
        await expect(glass.locator(".graduation")).toHaveCount(4);
        await expect(glass.locator('text[text-anchor="end"]')).toHaveText(["40", "30", "20", "10"]);
        await expect(glass.locator(".capacity")).toHaveText("50 mL");
        await expect(glass.locator(':scope > path[fill="url(#glass)"]')).toHaveCSS("fill", "none");
        await check(glass, '.graduation, path[fill="url(#glass)"], :scope > ellipse[stroke]');
      }
      await inspect();
      for (const trial of [0, 4, 9]) {
        await page.locator('[data-trial="' + trial + '"]').click();
        const text = ionic.observation(trial);
        const result = lang === "es" ? copy.es[text] : text;
        await expect(observation).not.toHaveText(result);
        await page.locator("#mix").click();
        await page.clock.fastForward(3000);
        await expect(observation).toHaveText(result);
        await expect(observation).toBeVisible();
        await expect(glass).toHaveAttribute("data-volume", "20.000");
        await inspect();
        if (trial) {
          await page.clock.fastForward(10000);
          await page.clock.fastForward(100);
          await expect(glass).toHaveAttribute("data-settling", "1.000");
          await inspect();
        }
      }
    });
  });
}
