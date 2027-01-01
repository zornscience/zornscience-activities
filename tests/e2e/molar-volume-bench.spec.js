"use strict";
// The Molar Volume Lab's large drawing: it is on the screen with the last reading and the next button after every step
// at phone, Chromebook and laptop sizes in both languages, its instruments agree with the run, and high contrast keeps
// the shapes.
const {test, expect} = require("./fixtures");
const model = require("../../molar-volume-lab/model.js");
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, query, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/molar-volume-lab/?seed=1234" + query);
  await page.evaluate(() => document.fonts.ready);
}
async function step(page) {
  await key(page, "act").focus();
  await page.keyboard.press("Enter");
}
// Measured in the current viewport, without scrolling anything into view.
const look = page => page.evaluate(() => {
  const scene = document.querySelector(".zsa-mv-scene"), s = scene.getBoundingClientRect();
  const next = document.querySelector('[data-zsa-key="act"]') || document.querySelector("#zsa-mv-task-title");
  const on = n => { const r = n.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  const words = [...scene.querySelectorAll("text:not(.zsa-mv-closenum)")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: on(scene), meter: on(document.querySelector("#zsa-mv-display")), next: on(next),
    cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1),
    size: Math.min(...words.map(w => w.px)), height: s.height};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the drawing, the last reading and the button share the screen " + lang + " " + width, async ({page, problems}) => {
      await open(page, "&lang=" + lang, width, height, {reducedMotion: "reduce"});
      for (let n = 1; n <= 12; n++) {
        await step(page);
        const now = await look(page);
        expect(now, "after step " + n).toMatchObject({overflow: false, scene: true, meter: true, next: true, cut: false});
        expect(now.size, "the drawing's writing after step " + n).toBeGreaterThanOrEqual(8);
        expect(now.height, "the drawing after step " + n).toBeGreaterThanOrEqual(180);
      }
      expect(problems).toEqual([]);
    });
  }
}

for (const [width, height] of [[360, 640], [390, 844], [844, 390], [1366, 768]]) {
  test("the acid warning is on the screen above the button that pours the acid " + width, async ({page, problems}) => {
    await open(page, "&lang=es", width, height, {reducedMotion: "reduce"});
    for (let n = 1; n <= 3; n++) await step(page);
    const note = await page.locator(".zsa-mv-safety").boundingBox(), button = await key(page, "act").boundingBox();
    expect(note.y).toBeGreaterThanOrEqual(-1);
    expect(note.y + note.height).toBeLessThanOrEqual(button.y);
    expect(button.y + button.height).toBeLessThanOrEqual(height + 1);
    await step(page);
    await expect(page.locator(".zsa-mv-safety")).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

for (const bubble of [false, true]) {
  test("the instruments agree with the run" + (bubble ? " with an air bubble" : ""), async ({page, problems}) => {
    const run = model.generate(1234, {bubble});
    await open(page, bubble ? "&error=bubble" : "", 1366, 768, {reducedMotion: "reduce"});
    const readouts = page.locator(".zsa-mv-scene .zsa-mv-readout");
    await expect(readouts).toHaveText([run.bar + " mmHg"]);
    await step(page); await step(page);
    await expect(readouts).toHaveText([run.bar + " mmHg", model.fmt.grams(run.mass) + " g"]);
    for (let n = 3; n <= 8; n++) await step(page);
    // In the close-up, the bottom of the water's curve sits where the marks give the volume of gas.
    const read = await page.evaluate(() => {
      const all = [...document.querySelectorAll(".zsa-mv-closenum")].map(n => ({v: Number(n.textContent), y: n.getBoundingClientRect().top + n.getBoundingClientRect().height / 2}));
      const curve = [...document.querySelectorAll('.zsa-mv-scene [clip-path] path[stroke="#17618a"]')][0].getBBox();
      const g = document.querySelector(".zsa-mv-scene [clip-path]"), m = g.getScreenCTM();
      const y = m.d * (curve.y + curve.height) + m.f;
      const slope = (all[all.length - 1].v - all[0].v) / (all[all.length - 1].y - all[0].y);
      return all[0].v + (y - all[0].y) * slope;
    });
    expect(Math.abs(read - (run.gas + run.air) / 10)).toBeLessThan(0.15);
    expect(problems).toEqual([]);
  });
}

test("the sandpaper moves only while the ribbon is sanded", async ({page, problems}) => {
  const moving = () => page.locator(".zsa-mv-scene").evaluate(n => n.getAnimations({subtree: true}).length);
  await open(page, "", 1366, 768, {reducedMotion: "no-preference"});
  expect(await moving()).toBe(0);
  await step(page);
  expect(await moving()).toBe(1);
  await expect(page.locator(".zsa-mv-next")).toContainText("Weigh the magnesium ribbon");
  expect(await moving()).toBe(0);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the tube, the marks and the close-up " + colorScheme, async ({page, problems}) => {
    await open(page, "&lang=es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    for (let n = 1; n <= 8; n++) await step(page);
    const scene = page.locator(".zsa-mv-scene");
    const paper = await scene.evaluate(n => getComputedStyle(n).backgroundColor);
    for (const part of [".zsa-mv-water", "[clip-path] path[fill=none]", ".zsa-mv-cage path"]) {
      expect(await scene.locator(part).first().evaluate(n => getComputedStyle(n).stroke), part).not.toBe(paper);
    }
    expect(await scene.locator(".zsa-mv-water").first().evaluate(n => getComputedStyle(n).fill)).not.toBe(paper);
    expect(await scene.locator(".zsa-mv-closenum").first().evaluate(n => getComputedStyle(n).fill)).not.toBe(paper);
    await expect(scene.locator(".zsa-mv-detail").first()).toBeHidden();
    expect(problems).toEqual([]);
  });
}
