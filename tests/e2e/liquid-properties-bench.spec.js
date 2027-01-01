"use strict";
// The Properties of Liquids Lab's large drawing: it is on the screen with its meter, the button and the result after
// each trial at phone, Chromebook and laptop sizes in both languages, what it shows follows the model, and high
// contrast keeps the shapes.
const {test, expect} = require("./fixtures");
const model = require("../../liquid-properties-lab/model.js");
const RUN = model.generate(1234);
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/liquid-properties-lab/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function trial(page, part, id) {
  if (await key(page, "part:" + part).getAttribute("aria-current") !== "step") await key(page, "part:" + part).press("Enter");
  await key(page, "liquid:" + id).press("Enter");
  await key(page, "act").focus();
  await page.keyboard.press("Enter");
}
// Measured in the current viewport, without scrolling anything into view.
const look = page => page.evaluate(() => {
  const scene = document.querySelector(".zsa-lq-scene"), s = scene.getBoundingClientRect();
  const on = sel => { const n = document.querySelector(sel); if (!n) return true; const r = n.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  const words = [...scene.querySelectorAll("text")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: on(".zsa-lq-scene"), meter: on(".zsa-lq-meter"),
    act: on('[data-zsa-key="act"]'), result: on(".zsa-lq-observetitle"),
    cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1),
    size: Math.min(...words.map(w => w.px)), height: s.height};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the drawing, its meter, the button and the result share the screen " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "reduce"});
      for (const [part, id] of [[1, "water"], [1, "oil"], [2, "ipa"], [2, "oil"], [3, "ipa"], [3, "oil"], [4, "butanol"]]) {
        await trial(page, part, id);
        await expect(key(page, "act")).toBeFocused();
        const now = await look(page);
        expect(now, part + " " + id).toMatchObject({overflow: false, scene: true, meter: true, act: true, result: true, cut: false});
        expect(now.size, "the drawing's writing").toBeGreaterThanOrEqual(9);
        expect(now.height, "the drawing").toBeGreaterThanOrEqual(180);
      }
      expect(problems).toEqual([]);
    });
  }
}

test("the drawing follows the model", async ({page, problems}) => {
  await open(page, "en", 1366, 768, {reducedMotion: "reduce"});
  const dome = async () => (await page.locator(".zsa-lq-dome").boundingBox()).height;
  await expect(page.locator(".zsa-lq-dome")).toHaveCount(0);
  const tall = {};
  for (const id of model.FOUR) { await trial(page, 1, id); tall[id] = await dome(); }
  expect(tall.water).toBeGreaterThan(tall.ipa);
  expect(tall.ipa).toBeGreaterThan(tall.acetone);
  expect(tall.acetone).toBeGreaterThan(tall.oil);
  // The dot at the end of the curve sits at the last temperature on the graph's own scale.
  await trial(page, 2, "acetone");
  const read = await page.evaluate(() => {
    const mid = n => { const r = n.getBoundingClientRect(); return r.top + r.height / 2; };
    const lines = [...document.querySelectorAll(".zsa-lq-grid")].slice(0, 6).map(mid);
    return (lines[0] - mid(document.querySelector("ellipse.zsa-lq-solid"))) / (lines[0] - lines[5]) * 25;
  });
  expect(Math.abs(read - model.temp(RUN, "acetone", model.WINDOW))).toBeLessThan(0.3);
  await expect(page.locator(".zsa-lq-oil")).toHaveCount(0);
  await trial(page, 3, "acetone");
  await expect(page.locator(".zsa-lq-oil")).toHaveCount(0);
  await trial(page, 3, "oil");
  await expect(page.locator(".zsa-lq-oil")).toHaveCount(1);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the penny, the graph and the two layers " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    const scene = page.locator(".zsa-lq-scene");
    const paper = await scene.evaluate(n => getComputedStyle(n).backgroundColor);
    const style = (sel, name) => scene.locator(sel).first().evaluate((n, prop) => getComputedStyle(n)[prop], name);
    await trial(page, 1, "water");
    expect(await style(".zsa-lq-dome", "fill")).not.toBe(paper);
    expect(await style("ellipse:not(.zsa-lq-detail)", "stroke")).not.toBe(paper);
    await expect(scene.locator(".zsa-lq-detail").first()).toBeHidden();
    await trial(page, 2, "ipa");
    expect(await style(".zsa-lq-curve", "stroke")).not.toBe(paper);
    expect(await style("text", "fill")).not.toBe(paper);
    await trial(page, 3, "oil");
    expect(await style(".zsa-lq-oil", "stroke")).not.toBe(paper);
    expect(await style(".zsa-lq-liquid", "fill")).not.toBe(await style(".zsa-lq-oil", "fill"));
    expect(problems).toEqual([]);
  });
}
