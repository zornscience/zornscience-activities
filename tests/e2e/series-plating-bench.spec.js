"use strict";
// The Series Plating Lab's large drawing: it shares one screen with the settings and the Run button at phone, Chromebook
// and laptop sizes in both languages, the coats of metal follow the masses, and high contrast keeps the shapes.
const {test, expect} = require("./fixtures");

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(Object.assign({reducedMotion: "reduce"}, media));
  await page.goto("/series-plating-lab/?lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function run(page) {
  for (const id of ["pcharge", "pmass"]) await page.locator('[name="zsa-sp-' + id + '"]').first().check();
  await page.locator('[data-zsa-key="run"]').click();
}
const look = page => page.evaluate(() => {
  document.querySelector(".zsa-sp-scenebox").scrollIntoView({block: "nearest", behavior: "instant"});
  const scene = document.querySelector(".zsa-sp-scene"), s = scene.getBoundingClientRect(), k = scene.getScreenCTM().a;
  const on = n => { const r = n.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  const words = [...scene.querySelectorAll("text")];
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: on(scene), run: on(document.querySelector('[data-zsa-key="run"]')), height: s.height,
    cut: words.filter(n => { const r = n.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1; }).map(n => n.textContent),
    size: Math.min(...words.map(n => parseFloat(getComputedStyle(n).fontSize) * k))};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1024, 768], [1366, 768]]) {
    test("the drawing, the settings and Run share one screen " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height);
      for (const after of [false, true]) {
        if (after) await run(page);
        const now = await look(page);
        expect(now, after ? "after a run" : "before").toMatchObject({overflow: false, scene: true, run: true, cut: []});
        expect(now.size, "the drawing's writing").toBeGreaterThanOrEqual(width < 360 ? 7.5 : 8);
        expect(now.height, "the drawing").toBeGreaterThanOrEqual(150);
      }
      expect(problems).toEqual([]);
    });
  }
}

test("each coat of metal follows the mass", async ({page, problems}) => {
  await open(page, "en", 1366, 768);
  const wide = () => page.locator("path.zsa-sp-plated").evaluateAll(list => list.map(n => n.getBBox().width));
  expect(await wide()).toEqual([]);
  await run(page);
  const first = await wide();
  expect(first[1]).toBeGreaterThan(first[0]);
  await page.locator('[data-zsa-key^="time:"]').last().click();
  await page.locator('[data-zsa-key^="current:"]').last().click();
  await page.locator('[data-zsa-key="run"]').click();
  const more = await wide();
  expect(more[0]).toBeGreaterThan(first[0]);
  expect(more[1]).toBeGreaterThan(first[1]);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the drawing " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme});
    await run(page);
    const seen = await page.evaluate(() => {
      const css = (sel, name) => getComputedStyle(document.querySelector(".zsa-sp-scene " + sel))[name];
      return {hatch: css('path.zsa-sp-plated[fill*="hatch"]', "fill").includes("hatch"), dots: css('path.zsa-sp-plated[fill*="dots"]', "fill").includes("dots"),
        wire: css(".zsa-sp-wire", "stroke") !== getComputedStyle(document.querySelector(".zsa-sp-scene")).backgroundColor, detail: css(".zsa-sp-detail", "display")};
    });
    expect(seen).toEqual({hatch: true, dots: true, wire: true, detail: "none"});
    expect(problems).toEqual([]);
  });
}
