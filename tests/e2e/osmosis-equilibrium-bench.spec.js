"use strict";
// The Osmosis at Equilibrium Lab's drawing: one drop for each molecule counted, sugar and cell size that follow the
// model, writing that is large enough and never cut off, and shapes that stay in high contrast.
const {test, expect} = require("./fixtures");
const model = require("../../osmosis-equilibrium-lab/model.js");
const RUN = model.generate(1234);
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia({reducedMotion: "reduce", ...media});
  await page.goto("/osmosis-equilibrium-lab/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
const look = page => page.evaluate(() => ["closeup", "wholecell"].map(name => {
  const pic = document.querySelector(".zsa-oe-scene .zsa-oe-" + name), s = pic.getBoundingClientRect();
  const words = [...pic.querySelectorAll("text")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  return {cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1), small: words.some(w => w.px < 11.5)};
}));

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the drawing follows the counts " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height);
      const count = sel => page.locator(".zsa-oe-scene " + sel).count();
      for (const [id, sugar] of [["lower", 2], ["equal", 6], ["higher", 10]]) {
        await key(page, "solution:" + id).click();
        expect(await count(".zsa-oe-sugar")).toBe(6 + sugar);
        expect(await count(".zsa-oe-water")).toBe(0);
        await key(page, "predict:same").check();
        await key(page, "next-window").click();
        const row = RUN.runs[id][0];
        expect(await count(".zsa-oe-flow--in .zsa-oe-water")).toBe(row.in);
        expect(await count(".zsa-oe-flow--out .zsa-oe-water")).toBe(row.out);
        await key(page, "all-windows").click();
        const last = RUN.runs[id][5];
        expect(await count(".zsa-oe-flow--in .zsa-oe-water")).toBe(last.in);
        expect(Number(await page.locator(".zsa-oe-scene .zsa-oe-cell").getAttribute("rx"))).toBeCloseTo(68 * last.volume / 100, 1);
        expect(await look(page)).toEqual([{cut: false, small: false}, {cut: false, small: false}]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(problems).toEqual([]);
    });
  }
}
for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the drawing " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme});
    await key(page, "predict:same").check();
    await key(page, "next-window").click();
    const style = (sel, name) => page.locator(".zsa-oe-closeup " + sel).first().evaluate((n, prop) => getComputedStyle(n)[prop], name);
    const back = await style("rect", "fill");
    for (const [sel, prop] of [[".zsa-oe-bead", "fill"], [".zsa-oe-water", "fill"], [".zsa-oe-sugar", "stroke"], [".zsa-oe-lane", "stroke"], ["text", "fill"]]) expect(await style(sel, prop)).not.toBe(back);
    expect(problems).toEqual([]);
  });
}
