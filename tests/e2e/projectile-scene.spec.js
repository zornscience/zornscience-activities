"use strict";
// The Projectile Motion Vector Lab's large drawing: the cannon and the Launch button share one screen on phones,
// Chromebooks and laptops in both languages, the smoke, shadow and dust follow the flight time, and high contrast keeps
// the shapes.
const {test, expect} = require("./fixtures");

async function open(page, query, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media || {});
  await page.goto("/projectile-lab/?" + query);
  await page.evaluate(() => document.fonts.ready);
}
async function scrub(page, value) {
  await page.locator("#zsa-pj-time").evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event("input", {bubbles: true})); }, String(value));
}
// Measured in the current viewport, without scrolling anything into view.
const look = page => page.evaluate(() => {
  const scene = document.getElementById("zsa-pj-scene"), s = scene.getBoundingClientRect(), play = document.getElementById("zsa-pj-play").getBoundingClientRect();
  const words = [...scene.querySelectorAll("text")].filter(n => n.getBoundingClientRect().width > 0);
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, top: s.top >= 0, drawing: s.bottom <= innerHeight + 1, launch: play.bottom <= innerHeight + 1, height: s.height,
    cut: words.filter(n => { const r = n.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1; }).map(n => n.textContent),
    size: Math.min(...words.map(n => parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a))};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [1024, 768], [1366, 657]]) {
    test("the drawing and the Launch button share one screen " + lang + " " + width, async ({page, problems}) => {
      for (const scenario of ["ledge", "cliff", "ground"]) {
        await open(page, "lang=" + lang + "&show=v,c,a,s&scenario=" + scenario, width, height);
        // On a phone the page's title and tools come first, so the check starts at the top of the flight.
        if (width < 600) await page.locator(".zsa-pj-scenecard").evaluate(el => el.scrollIntoView({block: "start", behavior: "instant"}));
        expect(await look(page), scenario).toMatchObject({overflow: false, top: true, drawing: true, launch: true, cut: []});
        for (const time of [0.2, 1.5, 9]) {
          await scrub(page, time);
          const now = await look(page);
          expect(now.cut, scenario + " at " + time).toEqual([]);
          expect(now.size, "the drawing's writing").toBeGreaterThanOrEqual(11);
          expect(now.height, "the drawing").toBeGreaterThanOrEqual(230);
        }
      }
      expect(problems).toEqual([]);
    });
  }
  test("the drawing fits a phone turned sideways " + lang, async ({page, problems}) => {
    await open(page, "lang=" + lang, 844, 390);
    await page.locator("#zsa-pj-scene").evaluate(el => el.scrollIntoView({block: "start", behavior: "instant"}));
    expect(await look(page)).toMatchObject({overflow: false, drawing: true, cut: []});
    expect(problems).toEqual([]);
  });
}

test("smoke, shadow and dust follow the flight time", async ({page, problems}) => {
  await open(page, "scenario=ledge", 1366, 768);
  const smoke = page.locator(".zsa-pj-smoke"), dust = page.locator(".zsa-pj-dust"), shadow = page.locator(".zsa-pj-shade[cx]").last();
  await expect(smoke).toBeHidden();
  await expect(dust).toBeHidden();
  await scrub(page, 0.1);
  await expect(smoke).toBeVisible();
  await scrub(page, 2);
  await expect(smoke).toBeHidden();
  await expect(shadow).toBeVisible();
  // The shadow stays under the ball.
  expect(await page.evaluate(() => { const c = document.querySelector(".zsa-pj-ball").getAttribute("cx"); return [...document.querySelectorAll(".zsa-pj-shade")].some(n => n.getAttribute("cx") === c); })).toBe(true);
  await scrub(page, 9);
  await expect(dust).toBeVisible();
  await page.locator("#zsa-pj-reset").click();
  await expect(dust).toBeHidden();
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the drawing " + colorScheme, async ({page, problems}) => {
    await open(page, "lang=es&show=v,c,a", 360, 640, {forcedColors: "active", colorScheme});
    await expect(page.locator(".zsa-pj-hill")).toBeHidden();
    const seen = await page.evaluate(() => {
      const css = (sel, name) => getComputedStyle(document.querySelector("#zsa-pj-scene " + sel))[name], back = css(".zsa-pj-sky", "fill");
      return [css(".zsa-pj-iron", "fill"), css(".zsa-pj-wheel", "stroke"), css(".zsa-pj-ledge", "stroke"), css(".zsa-pj-groundline", "stroke"), css(".zsa-pj-ball", "fill"),
        css(".zsa-pj-arrow-v line", "stroke"), css(".zsa-pj-arrow-vx line", "stroke"), css(".zsa-pj-arrow-a line", "stroke")].filter(c => c === back).length;
    });
    expect(seen).toBe(0);
    expect(problems).toEqual([]);
  });
}
