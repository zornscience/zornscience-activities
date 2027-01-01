"use strict";
// The Population Sampling Lab's drawings: a flower for each plant in a counted square, a fish for each one caught, a
// ring for each tag, the pond and its button on one screen, and high contrast.
const {test, expect} = require("./fixtures");
const model = require("../../population-sampling-lab/model.js");
const SEED = 1234;
const $ = (page, id) => page.locator("#zsa-ps-" + id);

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia({reducedMotion: "reduce", ...media});
  await page.goto("/population-sampling-lab/?seed=" + SEED + "&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
for (const lang of ["en", "es"]) {
  for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
    test("the drawings follow the counts " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height);
      const field = model.meadow(SEED), rich = field.counts.indexOf(Math.max(...field.counts));
      await page.locator('[data-cell="' + rich + '"]').click();
      expect(await page.locator('[data-cell="' + rich + '"] circle').count()).toBe(field.counts[rich]);
      await page.locator('[data-ps-mode="recapture"]').click();
      for (const size of ["small", "large"]) {
        await $(page, "series").selectOption(size);
        const M = size === "small" ? 20 : 40, r = model.capture(SEED, {M, C: M, trial: 0});
        const fish = () => page.locator(".zsa-ps-pond .zsa-ps-fish").count(), rings = () => page.locator(".zsa-ps-pond .zsa-ps-ring").count();
        expect([await fish(), await rings()]).toEqual([0, 0]);
        await $(page, "net").click(); expect([await fish(), await rings()]).toEqual([M, 0]);
        await $(page, "net").click(); expect([await fish(), await rings()]).toEqual([M, M]);
        await $(page, "net").click(); expect([await fish(), await rings()]).toEqual([M, r.R]);
      }
      const boxes = await page.evaluate(() => ["#zsa-ps-work .zsa-ps-pond svg", "#zsa-ps-net"].map(sel => { const b = document.querySelector(sel).getBoundingClientRect(); return [b.top, b.bottom]; }));
      if (width > 600) expect(Math.max(boxes[0][1], boxes[1][1]) - Math.min(boxes[0][0], boxes[1][0])).toBeLessThanOrEqual(height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(problems).toEqual([]);
    });
  }
}
for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the pond " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 390, 844, {forcedColors: "active", colorScheme});
    await page.locator('[data-ps-mode="recapture"]').click();
    await $(page, "net").click(); await $(page, "net").click();
    const style = (sel, name) => page.locator(".zsa-ps-pond " + sel).first().evaluate((n, prop) => getComputedStyle(n)[prop], name);
    const back = await style(".zsa-ps-water", "fill");
    expect(await style(".zsa-ps-fish path", "fill")).not.toBe(back);
    expect(await style(".zsa-ps-ring", "stroke")).not.toBe(back);
    expect(problems).toEqual([]);
  });
}
