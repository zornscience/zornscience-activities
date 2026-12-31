"use strict";
// The Virtual Lab Graphing Tool's chart on phones: readable numbers, and the same downloads as on a laptop.
const fs = require("node:fs");
const {test, expect} = require("@playwright/test");
const id = name => "#zsa-vlg-" + name;

async function load(page, data) {
  page.removeAllListeners("dialog");
  page.on("dialog", dialog => dialog.accept());
  if (["water", "gas", "candle"].includes(data)) {
    await page.locator(id("example")).selectOption(data);
    await page.locator(id("load")).click();
    return;
  }
  await page.locator(".zsa-vlg-import").evaluate(box => { box.open = true; });
  await page.locator(id("paste")).fill(data);
  await page.locator(id("import")).click();
  await expect(page.locator(id("import-error"))).toHaveText("");
}
// Text on the chart that is under 12 px, outside the drawing or touching its neighbor.
const faults = page => page.locator(id("chart") + " svg").evaluate(svg => {
  const edge = svg.getBoundingClientRect(), scale = svg.getScreenCTM().a;
  const words = Array.from(svg.querySelectorAll("text")).filter(t => getComputedStyle(t).display !== "none").map(t => {
    const r = t.getBoundingClientRect();
    return {name:t.textContent.trim(), px:parseFloat(getComputedStyle(t).fontSize) * scale, l:r.left, r:r.right, t:r.top, b:r.bottom};
  });
  const bad = [];
  words.forEach((a, i) => {
    if (a.px < 11.9) bad.push("small: " + a.name + " " + a.px.toFixed(1));
    if (a.l < edge.left - 1 || a.r > edge.right + 1 || a.t < edge.top - 1 || a.b > edge.bottom + 1) bad.push("outside: " + a.name);
    // Line boxes are rounded to whole pixels, so neighbors may share up to 2 px of empty space above or below their letters.
    words.slice(i + 1).forEach(b => {
      if (a.l < b.r && b.l < a.r && a.t < b.b - 2 && b.t < a.b - 2) bad.push("touching: " + a.name + " / " + b.name);
    });
  });
  return bad.concat(words.length > 3 ? [] : ["too few words"]);
});
const DATA = {
  water:"water", gas:"gas", candle:"candle",
  small:"Distance (m),Force (N)\n0.0015,0.00012\n0.0045,0.00031\n0.0078,0.00058",
  large:"Pressure (Pa),Volume (mL)\n101325,-2500\n151988,1650\n202650,1250",
  unnamed:"0,1\n3,-2\n6,-5.5"
};

test.describe("phone chart", () => {
  test.use({hasTouch:true, isMobile:true});
  for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
    for (const lang of ["en", "es"]) {
      test("graphing chart numbers are readable on phones " + lang + " " + width + "x" + height, async ({page}) => {
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.setViewportSize({width, height});
        await page.goto("/virtual-lab-graphing/?lang=" + lang);
        expect(await faults(page), "blank").toEqual([]);
        for (const name of Object.keys(DATA)) {
          if (name === "unnamed") for (const field of ["xname", "xunit", "yname", "yunit"]) await page.locator(id(field)).fill("");
          await load(page, DATA[name]);
          expect(await faults(page), name).toEqual([]);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect(errors).toEqual([]);
      });
    }
  }
});

test("graphing chart: a phone downloads the same graph as a laptop, and turning the phone redraws it", async ({page}) => {
  await page.setViewportSize({width:1280, height:800});
  await page.goto("/virtual-lab-graphing/");
  await load(page, "water");
  async function saved() {
    const waiting = page.waitForEvent("download");
    await page.locator(id("svg")).click();
    return fs.readFileSync(await (await waiting).path(), "utf8");
  }
  const chart = page.locator(id("chart") + " svg"), laptop = await saved();
  expect(laptop).toContain('viewBox="0 0 800 560"');
  await expect(chart).toHaveAttribute("viewBox", "0 0 800 560");
  await page.setViewportSize({width:360, height:640});
  await expect(chart).not.toHaveAttribute("viewBox", "0 0 800 560");
  expect(await saved()).toBe(laptop);
  const upright = await chart.getAttribute("viewBox");
  await page.setViewportSize({width:640, height:360});
  await expect(chart).not.toHaveAttribute("viewBox", upright);
  expect(await faults(page)).toEqual([]);
  // Paper gets the full-size drawing.
  await page.emulateMedia({media:"print"});
  await expect(chart).toHaveAttribute("viewBox", "0 0 800 560");
});
