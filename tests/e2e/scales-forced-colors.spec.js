"use strict";
const {test, expect} = require("@playwright/test");

// SVG marks are drawn on an opaque Canvas surface. Check both that surface
// and the paper painted behind labels which cross a grid line or a cart.
async function checkPlot(svg, marks, labels = "text") {
  const result = await svg.evaluate((root, {marks, labels}) => {
    function light(color) {
      if (!color.startsWith("rgb(")) throw Error("Not opaque: " + color);
      const [r, g, b] = color.match(/\d+/g).map(x => Number(x) / 255)
        .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    const paper = getComputedStyle(root).backgroundColor;
    function minimum(query, text) {
      const items = [...root.querySelectorAll(query)];
      if (!items.length) throw Error("Missing " + query);
      return Math.min(...items.map(el => {
        const style = getComputedStyle(el);
        if (!el.checkVisibility({opacityProperty:true, visibilityProperty:true}) || style.opacity !== "1") return 0;
        if (text && (!el.textContent.trim() || (style.stroke !== "none" && style.stroke !== paper))) return 0;
        const fill = text || el.tagName === "circle";
        if (fill ? style.fillOpacity !== "1" : (style.strokeOpacity !== "1" || !parseFloat(style.strokeWidth))) return 0;
        const a = light(fill ? style.fill : style.stroke), b = light(paper);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      }));
    }
    return [minimum(labels, true), minimum(marks, false)];
  }, {marks, labels});
  expect(result[0]).toBeGreaterThanOrEqual(4.5);
  expect(result[1]).toBeGreaterThanOrEqual(3);
}

// The caption strips are outside the particle chamber. Read the painted glyphs,
// independent of their font, position within the strip, or random particle positions.
async function checkCaptions(canvas) {
  await expect.poll(() => canvas.evaluate(el => {
    const css = getComputedStyle(el), ink = css.color, paper = css.backgroundColor;
    if (ink === paper || !paper.startsWith("rgb(")) return false;
    const rgb = ink.match(/\d+/g).map(Number);
    const ctx = el.getContext("2d");
    function hasInk(y) {
      const data = ctx.getImageData(0, y, el.width, 21).data;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i+3] > 200 && rgb.every((v, k) => v === data[i+k])) return true;
      }
      return false;
    }
    // Chromium's two emulated palettes are black on white and white on black.
    return rgb.every(v => v === rgb[0]) && [0, 255].includes(rgb[0]) &&
      paper.match(/\d+/g).every(v => Number(v) === 255 - rgb[0]) && hasInk(0) && hasInk(el.height - 21);
  })).toBe(true);
}

for (const lang of ["en", "es"]) for (const colorScheme of ["light", "dark"]) for (const width of [360, 1366]) {
  test.describe(lang + " " + colorScheme + " " + width, () => {
    test.use({viewport:{width, height:width === 360 ? 640 : 768}});
    test.beforeEach(async ({page}) => {
      await page.emulateMedia({forcedColors:"active", colorScheme, reducedMotion:"reduce"});
    });
    const url = slug => "/" + slug + "/?lang=" + lang + "&seed=1234";

    test("reaction-energy-lab energy axis, scale and arrows", async ({page}) => {
      await page.goto(url("reaction-energy-lab"));
      const plot = page.locator(".zsa-re-bench-drawing svg");
      await expect(plot.locator("text").filter({hasText:/^\d+$/})).toHaveText(["0","50","100","150","200","250","300"]);
      await expect(plot.locator("line[stroke='#cbd5e1']")).toHaveCount(7);
      await checkPlot(plot, "line, path, .zsa-re-ball", "text, tspan");
      await page.locator("#catalyst").check();
      await page.locator("#run-reaction").click();
      await expect(page.locator("#reaction-progress")).toHaveValue("100");
      await expect(plot.locator(".zsa-re-path-cat")).not.toHaveCSS("stroke-dasharray", "none");
      await checkPlot(plot, "line, path, .zsa-re-ball", "text, tspan");
    });

    test("free-energy-lab phase boundaries and scale", async ({page}) => {
      await page.goto(url("free-energy-lab"));
      const plot = page.locator("#phase-chamber");
      await expect(plot.locator("text")).toHaveText(["273 K", "373 K"]);
      const ticks = plot.locator("line:not([stroke-dasharray])");
      await expect(ticks).toHaveCount(2);
      for (const temp of [298, 273, 373, 420]) {
        if (temp !== 298) await page.locator("#phase-temperature").fill(String(temp));
        await expect(page.locator("#phase-state")).toContainText(temp + " K");
        await checkPlot(plot, "line:not([stroke-dasharray]), .thermometer-fill, rect[stroke]");
        if (temp === 273 || temp === 373) {
          const tick = await ticks.nth(temp === 273 ? 0 : 1).getAttribute("y1");
          expect(Number(await plot.locator(".zsa-fe-knob").getAttribute("cy"))).toBeCloseTo(Number(tick), 0);
        }
      }
    });

    test("gas-laws temperature and volume captions while paused", async ({page}) => {
      await page.goto(url("gas-laws"));
      const canvas = page.locator("#particles"), graph = page.locator("#graph");
      await expect(page.locator("#pause")).toHaveAttribute("aria-pressed", "true");
      await checkCaptions(canvas);
      await checkPlot(graph, "path, circle");
      await page.selectOption("#law", "charles");
      const before = await page.locator("#number-V").inputValue();
      await page.locator("#range-T").press("End");
      await expect(page.locator("#number-V")).not.toHaveValue(before);
      await checkCaptions(canvas);
      await checkPlot(graph, "path, circle");
      await page.emulateMedia({colorScheme:colorScheme === "light" ? "dark" : "light", forcedColors:"active", reducedMotion:"reduce"});
      await checkCaptions(canvas);
    });

    test("collision-carts velocity values, shafts, heads and zero dots", async ({page}) => {
      await page.goto(url("collision-carts"));
      const track = page.locator("#apparatus"), vectors = track.locator("#vectors");
      const check = () => checkPlot(track, "#vectors path, #vectors circle", "#vectors text");
      await expect(vectors.locator("text")).toHaveText(["vA 0.80", "vB = 0"]);
      await expect(vectors.locator("path")).toHaveCount(2);
      await expect(vectors.locator("circle")).toHaveCount(1);
      await check();
      // Deterministic model steps through the rebound, with no real-time wait.
      await page.evaluate(() => {for (let i = 0; i < 86; i++) document.querySelector("#step").click();});
      await expect(vectors.locator("text")).toHaveText(["vA = 0", "vB 0.80"]);
      await check();
      await page.locator("#show-p").check();
      await expect(vectors.locator("text")).toHaveCount(4);
      await check();
      await page.locator("#velocity1").fill("-0.5");
      await expect(vectors.locator("text")).toContainText(["vB -0.50"]);
      await check();
    });
  });
}
