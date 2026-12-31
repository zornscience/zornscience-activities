"use strict";
// The Photoelectric Effect Lab's large drawing: it stays on the screen with the lamp's controls at phone, Chromebook and
// laptop sizes in both languages, what it shows follows the model, the electrons cross the tube once, and high contrast
// keeps the shapes.
const {test, expect} = require("./fixtures");
const model = require("../../photoelectric-lab/model.js");
const RUN = model.generate(1234);
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/photoelectric-lab/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function press(page, k) {
  await key(page, k).focus();
  await page.keyboard.press("Enter");
}
// Measured in the current viewport, without scrolling anything into view.
const look = (page, k) => page.evaluate(name => {
  const scene = document.querySelector(".zsa-pe-scene"), s = scene.getBoundingClientRect();
  const b = document.querySelector('[data-zsa-key="' + name + '"]'), r = b.getBoundingClientRect();
  const words = [...scene.querySelectorAll("text")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  const on = x => x.top >= -1 && x.bottom <= innerHeight + 1 && x.left >= -1 && x.right <= innerWidth + 1;
  // On a phone held sideways a strip of the page header can still show, so most of the drawing is enough there.
  const share = (Math.min(s.bottom, innerHeight) - Math.max(s.top, 0)) / s.height;
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: innerHeight < 500 ? share > .8 : on(s), button: on(r),
    clear: b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)),
    cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1),
    size: Math.min(...words.map(w => w.px)), height: s.height};
}, k);

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390]]) {
    test("the drawing stays on the screen with the lamp's buttons " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "reduce"});
      const good = {overflow: false, scene: true, button: true, clear: true, cut: false};
      for (const k of ["preset:red", "preset:dim", "preset:bright", "record", "lamp", "level:2", "minus1", "plus10"]) {
        await press(page, k);
        await expect(key(page, k)).toBeFocused();
        const now = await look(page, k);
        expect(now, k).toMatchObject(good);
        expect(now.size, "the drawing's writing").toBeGreaterThanOrEqual(10.5);
        expect(now.height, "the drawing").toBeGreaterThanOrEqual(190);
      }
      await press(page, "part:2");
      for (const k of ["lamp", "minus10", "minus1", "record-threshold"]) {
        await press(page, k);
        expect(await look(page, k), "part 2, " + k).toMatchObject(good);
      }
      expect(problems).toEqual([]);
    });
  }
  test("the drawing and the trial buttons share a laptop screen " + lang, async ({page, problems}) => {
    await open(page, lang, 1366, 768, {reducedMotion: "reduce"});
    for (const k of ["preset:red", "preset:dim", "preset:bright", "record"]) {
      await press(page, k);
      const now = await look(page, k);
      expect(now, k).toMatchObject({overflow: false, scene: true, button: true, clear: true, cut: false});
      expect(now.height, "the drawing").toBeGreaterThanOrEqual(370);
    }
    expect(problems).toEqual([]);
  });
}

test("rays, electrons, arrows and digits follow the model", async ({page, problems}) => {
  await open(page, "en", 1366, 768, {reducedMotion: "reduce"});
  const scene = page.locator(".zsa-pe-scene");
  await expect(scene.locator(".zsa-pe-ray")).toHaveCount(0);
  await expect(scene.locator(".zsa-pe-digits")).toHaveText("0");
  await press(page, "lamp");
  for (const metal of [model.KNOWN, RUN.metal]) {
    if (metal !== model.KNOWN) { await press(page, "part:2"); await press(page, "lamp"); }
    const lengths = [];
    for (const [nm, level] of [[700, 5], [600, 2], [450, 1], [250, 4]]) {
      await page.locator("#zsa-pe-wave").fill(String(nm));
      await press(page, "level:" + level);
      const r = model.reading(metal, nm, level);
      await expect(scene.locator(".zsa-pe-ray")).toHaveCount(level);
      await expect(scene.locator(".zsa-pe-electron")).toHaveCount(r.ejects ? level : 0);
      await expect(scene.locator(".zsa-pe-digits")).toHaveText(String(r.count));
      await expect(scene.locator(".zsa-pe-svgvalue")).toHaveText(nm + " nm");
      if (r.ejects) lengths.push([r.ke, await scene.locator(".zsa-pe-electron").first().evaluate(n => n.getBBox().width)]);
    }
    // More kinetic energy, a longer arrow.
    lengths.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < lengths.length; i++) expect(lengths[i][1]).toBeGreaterThan(lengths[i - 1][1]);
  }
  expect(problems).toEqual([]);
});

test("the electrons cross the tube once after a trial button, and never with reduced motion", async ({page, problems}) => {
  const moving = () => page.locator(".zsa-pe-scene").evaluate(n => n.getAnimations({subtree: true}).length);
  await open(page, "en", 1366, 768, {reducedMotion: "no-preference"});
  expect(await moving()).toBe(0);
  await press(page, "preset:bright");
  expect(await moving()).toBe(5);
  await press(page, "record");
  expect(await moving()).toBe(0);
  await page.emulateMedia({reducedMotion: "reduce"});
  await press(page, "preset:dim");
  expect(await moving()).toBe(0);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the lamp, the tube, the light and the electrons " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    await press(page, "preset:bright");
    const scene = page.locator(".zsa-pe-scene");
    const paper = await scene.evaluate(n => getComputedStyle(n).backgroundColor);
    for (const part of ["rect", ".zsa-pe-ray path[fill=none]:not(.zsa-pe-detail)", ".zsa-pe-electron ellipse"]) {
      expect(await scene.locator(part).first().evaluate(n => getComputedStyle(n).stroke), part).not.toBe(paper);
    }
    expect(await scene.locator(".zsa-pe-electron .zsa-pe-solid").first().evaluate(n => getComputedStyle(n).fill)).not.toBe(paper);
    expect(await scene.locator(".zsa-pe-digits").evaluate(n => getComputedStyle(n).fill)).not.toBe(paper);
    await expect(scene.locator(".zsa-pe-detail").first()).toBeHidden();
    expect(problems).toEqual([]);
  });
}
