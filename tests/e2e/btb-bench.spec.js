"use strict";
// The BTB Carbon Cycle Lab's large drawing: it is on the screen with the breath button in step 1 and the time slider in
// step 4 at phone, Chromebook and laptop sizes in both languages, it follows the three setups, and high contrast keeps
// the glass and the liquid colors.
const {test, expect} = require("./fixtures");
const $ = (page, id) => page.locator("#zsa-bt-" + id);

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia({reducedMotion: "reduce", ...media});
  await page.goto("/btb-carbon-cycle-lab/?seed=42&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function toWatch(page) {
  await $(page, "next").press("Enter");
  await $(page, "next").press("Enter");
  for (const [i, color] of ["blue", "yellow", "green"].entries()) await $(page, "predict-" + i).selectOption(color);
  await $(page, "start").press("Enter");
}
// Measured in the current viewport, without scrolling anything into view.
const look = (page, list) => page.evaluate(sels => {
  const scene = document.querySelector(".zsa-bt-drawing"), s = scene.getBoundingClientRect();
  const on = n => { const r = n.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1 && n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); };
  const words = [...scene.querySelectorAll("text")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: on(scene), hidden: sels.filter(x => !on(document.querySelector(x))),
    cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1),
    size: Math.min(...words.map(w => w.px)), height: s.height};
}, list);

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the drawing shares the screen with the controls " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height);
      const check = async (what, list) => {
        const now = await look(page, list);
        expect(now, what).toMatchObject({overflow: false, scene: true, hidden: [], cut: false});
        expect(now.size, "the drawing's writing").toBeGreaterThanOrEqual(9.9);
        expect(now.height, "the drawing").toBeGreaterThanOrEqual(178);
      };
      for (let i = 0; i < 7; i++) {
        await $(page, "blow").focus();
        await page.keyboard.press("Enter");
        await check("breath " + (i + 1), ["#zsa-bt-blow", ".zsa-bt-readout", ".zsa-bt-panel:first-child .zsa-bt-note"]);
      }
      await toWatch(page);
      await $(page, "time").focus();
      await page.keyboard.press("ArrowLeft");
      await check("step 4", ["#zsa-bt-time", "#zsa-bt-clock"]);
      expect(problems).toEqual([]);
    });
  }
}

test("the lamps, the foil, the spinach and the colors follow the setups", async ({page, problems}) => {
  await open(page, "en", 1366, 768);
  for (let i = 0; i < 7; i++) await $(page, "blow").click();
  await toWatch(page);
  const tubes = await page.evaluate(() => [...document.querySelectorAll(".zsa-bt-drawing > g")].filter(g => g.querySelector("rect.zsa-bt-liquid")).map(g => {
    const shown = fill => { const n = g.querySelector('[fill="url(#zsa-bt-paint-' + fill + ')"]'); let p = n; while (p !== g) { if (p.getAttribute("opacity") === "0") return false; p = p.parentElement; } return true; };
    return {lamp: shown("shade"), foil: shown("foil"), leaf: shown("leaf"), cap: shown("rubber"), color: g.querySelector("rect.zsa-bt-liquid").getAttribute("fill")};
  }));
  expect(tubes.map(({lamp, foil, leaf, cap}) => ({lamp, foil, leaf, cap}))).toEqual([
    {lamp: true, foil: false, leaf: true, cap: true}, {lamp: false, foil: true, leaf: true, cap: true}, {lamp: true, foil: false, leaf: false, cap: true}]);
  expect(new Set(tubes.map(x => x.color)).size).toBe(3);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the glass, the rack and the liquid colors " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme});
    const scene = page.locator(".zsa-bt-drawing");
    const paper = await scene.evaluate(n => getComputedStyle(n).backgroundColor);
    expect(await scene.locator('path[fill="url(#zsa-bt-paint-glass)"]').first().evaluate(n => getComputedStyle(n).stroke)).not.toBe(paper);
    expect(await scene.locator("text").first().evaluate(n => getComputedStyle(n).fill)).not.toBe(paper);
    const color = () => scene.locator("rect.zsa-bt-liquid").first().evaluate(n => getComputedStyle(n).fill);
    const blue = await color();
    for (let i = 0; i < 7; i++) await $(page, "blow").click();
    expect(await color()).not.toBe(blue);
    await expect(scene.locator(".zsa-bt-detail").first()).toBeHidden();
    expect(problems).toEqual([]);
  });
}
