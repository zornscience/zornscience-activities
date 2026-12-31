"use strict";
// The Physics Graphing Lab's track: the cart points at its position on the scale, its wheels turn, the track and its
// main button are on the first screen, and high contrast keeps the drawing.
const {test, expect} = require("./fixtures");
const M = require("../../physics-graphing-lab/physics.js");

async function open(page, query, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia({reducedMotion: "reduce", ...media});
  await page.goto("/physics-graphing-lab/" + query);
  await page.evaluate(() => document.fonts.ready);
}
for (const lang of ["en", "es"]) {
  for (const [width, height] of [[360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the track is on the first screen and follows the model " + lang + " " + width, async ({page, problems}) => {
      for (const s of M.SCENARIOS) {
        await open(page, "?scenario=" + s.id + "&lang=" + lang, width, height);
        const seen = await page.locator("#zsa-pg-track").boundingBox();
        expect(seen.y + seen.height).toBeLessThanOrEqual(height);
        if (height > 600) expect(await page.locator("#zsa-pg-play").evaluate(n => n.getBoundingClientRect().bottom)).toBeLessThanOrEqual(height);
        const turns = new Set();
        for (const time of [0, 3, 10]) {
          await page.locator("#zsa-pg-time").fill(String(time));
          const x = M.stateAt(s.x0, s.v0, s.a, time).x;
          // The labels are the scale: two of them give meters per pixel.
          const read = await page.evaluate(() => {
            const middle = n => { const r = n.getBoundingClientRect(); return r.left + r.width / 2; };
            const labels = [...document.querySelectorAll(".zsa-pg-track-label")].slice(0, -1).map(n => [parseFloat(n.textContent.replace("−", "-")), middle(n)]);
            const [a, b] = [labels[0], labels[labels.length - 1]];
            return {meters: a[0] + (middle(document.querySelector(".zsa-pg-pointer")) - a[1]) * (b[0] - a[0]) / (b[1] - a[1]), wheel: document.querySelector(".zsa-pg-wheel").parentNode.getAttribute("transform"), range: b[0] - a[0]};
          });
          expect(Math.abs(read.meters - x)).toBeLessThan(read.range * .02);
          turns.add(read.wheel);
        }
        if (s.v0 || s.a) expect(turns.size).toBeGreaterThan(1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(problems).toEqual([]);
    });
  }
}
for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the track " + colorScheme, async ({page, problems}) => {
    await open(page, "?scenario=turn&lang=es", 390, 844, {forcedColors: "active", colorScheme});
    const style = (sel, name) => page.locator("#zsa-pg-track " + sel).first().evaluate((n, prop) => getComputedStyle(n)[prop], name);
    const back = await style(".zsa-pg-room", "fill");
    for (const [sel, prop] of [[".zsa-pg-cart-body", "fill"], [".zsa-pg-rail", "stroke"], [".zsa-pg-arrow", "stroke"], ["text", "fill"]]) expect(await style(sel, prop)).not.toBe(back);
    expect(problems).toEqual([]);
  });
}
