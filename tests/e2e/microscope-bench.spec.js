"use strict";
// The Virtual Microscope Lab's large drawing: it is on the screen with the worked example, the Run button and each result at phone,
// Chromebook and laptop sizes in both languages, what it shows follows the model, and high contrast keeps the shapes.
const {test, expect} = require("./fixtures");
const model = require("../../microscope-lab/model.js");
const RUN = model.generate(1234);
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/microscope-lab/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function press(page, k) {
  await key(page, k).focus();
  await page.keyboard.press("Enter");
}
// Measured in the current viewport, without scrolling anything into view.
const look = (page, sel) => page.evaluate(what => {
  const scene = document.querySelector(".zsa-vm-scene"), s = scene.getBoundingClientRect();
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
        await check(".zsa-vm-example-box");
        await press(page, "predict:up");
        await check('[data-zsa-key="run"]');
        await press(page, "run");
        if (part < 4) {
          await check("#zsa-vm-focusstate");
          await key(page, "focus").fill(String(RUN.focus[part][1]));
        }
        await check(".zsa-vm-observe");
      }
      expect(problems).toEqual([]);
    });
  }
}

test("the drawing follows the focus knob and the model", async ({page, problems}) => {
  await open(page, "en", 1366, 768, {reducedMotion: "reduce"});
  await press(page, "example");
  await press(page, "predict:up");
  await press(page, "run");
  const turn = () => page.locator("#zsa-vm-knob").getAttribute("transform");
  const start = await turn();
  await key(page, "focus").press("ArrowRight");
  expect(await turn()).not.toBe(start);
  await key(page, "focus").fill(String(RUN.focus[1][1]));
  // At 100x the field is 1,800 µm wide, so the 500 µm scale bar is 500/1800 of the view.
  const share = await page.evaluate(() => {
    const bar = document.querySelector('.zsa-vm-scene path[stroke="#0f2540"]').getBBox().width;
    return bar / (2 * Number(document.querySelector("#zsa-vm-clip circle").getAttribute("r")));
  });
  expect(share).toBeCloseTo(500 / 1800, 2);
  await press(page, "part:4");
  await press(page, "example");
  const out = model.result(RUN, model.PARTS[4][0]).out;
  await expect(page.locator('.zsa-vm-scene circle[fill="url(#zsa-vm-packet)"]')).toHaveCount(Math.round(out / 5));
  await expect(page.locator(".zsa-vm-display")).toHaveText("Protein out: " + out + " per hour");
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the drawing " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    const scene = page.locator(".zsa-vm-scene");
    const style = (sel, name) => scene.locator(sel).first().evaluate((n, prop) => getComputedStyle(n)[prop], name);
    const paper = await scene.evaluate(n => getComputedStyle(n).backgroundColor);
    await press(page, "example");
    expect(await style("path:not(.zsa-vm-detail)", "stroke")).not.toBe(paper);
    await expect(scene.locator(".zsa-vm-detail").first()).toBeHidden();
    await press(page, "part:4");
    await press(page, "example");
    expect(await style("ellipse:not(.zsa-vm-detail)", "stroke")).not.toBe(paper);
    expect(await style("text", "fill")).not.toBe(paper);
    expect(problems).toEqual([]);
  });
}
