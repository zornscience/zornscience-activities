"use strict";
// The Energy Pyramid and Trophic Cascade Lab's large drawing: it is on the screen with the worked example, the Run button and each result at phone,
// Chromebook and laptop sizes in both languages, it follows the model, and high contrast keeps the shapes.
const {test, expect} = require("./fixtures");
const model = require("../../energy-pyramid-lab/model.js");
const RUN = model.generate(1234);
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/energy-pyramid-lab/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function press(page, k) {
  await key(page, k).focus();
  await page.keyboard.press("Enter");
}
// Measured in the current viewport, without scrolling anything into view.
const look = (page, sel) => page.evaluate(what => {
  const scene = document.querySelector(".zsa-ep-scene"), s = scene.getBoundingClientRect();
  const on = n => { const r = n.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  const words = [...scene.querySelectorAll("text")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: on(scene), target: on(document.querySelector(what)),
    cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1),
    size: Math.min(99, ...words.map(w => w.px)), height: s.height};
}, sel);
const good = {overflow: false, scene: true, target: true, cut: false};

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the drawing shares the screen with the trial and its result " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "reduce"});
      for (const part of [1, 2, 3, 4]) {
        await press(page, "part:" + part);
        const check = async sel => {
          const now = await look(page, sel);
          expect(now, "part " + part + " " + sel).toMatchObject(good);
          expect(now.size, "the drawing's writing").toBeGreaterThanOrEqual(8);
          expect(now.height, "the drawing").toBeGreaterThanOrEqual(150);
        };
        await press(page, "example");
        await check(".zsa-ep-example-box");
        await press(page, "predict:up");
        await check('[data-zsa-key="run"]');
        await press(page, "run");
        await check(".zsa-ep-observe");
      }
      expect(problems).toEqual([]);
    });
  }
}

test("the drawings show the model's numbers", async ({page, problems}) => {
  await open(page, "en", 1366, 768, {reducedMotion: "reduce"});
  const count = sel => page.locator(".zsa-ep-scene " + sel).count();
  for (let i = 0; i < 4; i++) {
    if (i) await press(page, "predict:down");
    await press(page, i ? "run" : "example");
    expect(await count(".zsa-ep-step")).toBe(i + 1);
  }
  await press(page, "part:3");
  for (let i = 0; i < 4; i++) {
    if (i) await press(page, "predict:down");
    await press(page, i ? "run" : "example");
    const r = model.result(RUN, model.PARTS[3][i]);
    expect([await count(".zsa-ep-otter"), await count(".zsa-ep-urchin"), await count(".zsa-ep-kelp")]).toEqual([r.otters, r.urchins, r.kelp]);
  }
  await press(page, "part:4");
  for (let i = 0; i < 4; i++) {
    if (i) await press(page, "predict:down");
    await press(page, i ? "run" : "example");
    const r = model.result(RUN, model.PARTS[4][i]);
    expect(await count(".zsa-ep-tile")).toBe(RUN.species);
    expect(await count(".zsa-ep-tile:not(.zsa-ep-lost)") - await count(".zsa-ep-cross")).toBe(r.species);
  }
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the drawing " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    const scene = page.locator(".zsa-ep-scene");
    const style = (sel, name) => scene.locator(sel).first().evaluate((n, prop) => getComputedStyle(n)[prop], name);
    await press(page, "example");
    expect(await style(".zsa-ep-step rect:not(.zsa-ep-detail)", "stroke")).not.toBe(await style(".zsa-ep-step rect:not(.zsa-ep-detail)", "fill"));
    expect(await style(".zsa-ep-svgsmall", "fill")).not.toBe(await style(".zsa-ep-step rect:not(.zsa-ep-detail)", "fill"));
    expect(problems).toEqual([]);
  });
}
