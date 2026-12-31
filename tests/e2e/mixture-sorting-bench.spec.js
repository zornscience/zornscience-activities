"use strict";
// The Mixture Sorting Lab's large picture: at phone, Chromebook and laptop sizes in both languages each test shares one
// screen with its caption and buttons, each picture shows what its caption says, and high contrast keeps the shapes.
const {test, expect} = require("./fixtures");
const model = require("../../mixture-sorting-lab/model.js");
const RUN = model.generate(2222);
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(Object.assign({reducedMotion: "reduce"}, media));
  await page.goto("/mixture-sorting-lab/?seed=2222&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
const look = page => page.evaluate(() => {
  document.querySelector(".zsa-msl-station").scrollIntoView({block: innerWidth < 980 ? "start" : "nearest", behavior: "instant"});
  const scene = document.querySelector(".zsa-msl-svg"), s = scene.getBoundingClientRect(), buttons = document.querySelector(".zsa-msl-testrow").getBoundingClientRect();
  const words = [...scene.querySelectorAll("text")].map(n => n.getBoundingClientRect());
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: s.top >= -1 && s.bottom <= innerHeight + 1, buttons: buttons.bottom <= innerHeight + 1, height: s.height,
    cut: words.some(r => r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1)};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1024, 768], [1366, 768]]) {
    test("each test shares one screen with its buttons " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height);
      for (const letter of ["A", "F"]) {
        await key(page, "pick:" + letter).click();
        for (const view of model.TESTS) {
          await key(page, "test:" + view).click();
          const now = await look(page);
          expect(now, letter + " " + view).toMatchObject({overflow: false, scene: true, cut: false});
          if (height > 500) expect(now.buttons, letter + " " + view + " buttons").toBe(true);
          expect(now.height, "the picture").toBeGreaterThanOrEqual(130);
        }
      }
      expect(problems).toEqual([]);
    });
  }
}

test("every picture shows what its caption says", async ({page, problems}) => {
  await open(page, "en", 1366, 768);
  for (const letter of model.LETTERS) {
    const {results} = model.byLetter(RUN, letter);
    await key(page, "pick:" + letter).click();
    await key(page, "test:settles").click();
    await expect(page.locator(".zsa-msl-heap"), letter + " settles").toHaveCount(results.settles ? 1 : 0);
    await key(page, "test:filter").click();
    await expect(page.locator(".zsa-msl-heap"), letter + " filter").toHaveCount(results.filter ? 1 : 0);
    await key(page, "test:beam").click();
    await expect(page.locator(".zsa-msl-ray"), letter + " beam").toHaveCount(results.beam ? 1 : 0);
  }
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the shapes " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme});
    const settles = model.LETTERS.find(k => model.byLetter(RUN, k).results.settles);
    await key(page, "pick:" + settles).click();
    const fill = sel => page.locator(".zsa-msl-svg " + sel).first().evaluate(n => getComputedStyle(n).fill);
    const back = await page.locator(".zsa-msl-svg").evaluate(n => getComputedStyle(n).backgroundColor);
    await key(page, "test:settles").click();
    expect(await fill(".zsa-msl-heap")).not.toBe(back);
    expect(await fill(".zsa-msl-liquid")).not.toBe(back);
    await key(page, "test:beam").click();
    expect(await fill(".zsa-msl-ray")).not.toBe(back);
    expect(await fill(".zsa-msl-ray")).not.toBe(await fill(".zsa-msl-liquid"));
    await expect(page.locator(".zsa-msl-svg .zsa-msl-detail").first()).toBeHidden();
    expect(problems).toEqual([]);
  });
}
