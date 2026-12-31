"use strict";
// The reaction box drawn as equipment (kinetics-lab 1.4.0): it shares one screen with the Pause button and the
// Temperature slider at phone, Chromebook and laptop sizes in both languages, keeps the model's 3 by 2 shape, its
// thermometer, heating plate and piston follow the settings, and high contrast keeps the picture.
const {test, expect} = require("./fixtures");

async function open(page, query, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(Object.assign({reducedMotion: "reduce"}, media));
  await page.goto("/kinetics-lab/?" + query);
  await page.evaluate(() => document.fonts.ready);
}
async function set(page, id, value) {
  await page.locator("#zsa-kn-" + id).evaluate((el, v) => {
    el.value = v;
    el.dispatchEvent(new Event("input", {bubbles: true}));
    el.dispatchEvent(new Event("change", {bubbles: true}));
  }, String(value));
}

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1024, 768], [1366, 657]]) {
    test("the box, Play and Temperature share one screen " + lang + " " + width, async ({page, problems}) => {
      await open(page, "lang=" + lang, width, height);
      if (width < 980) await page.locator("#zsa-kn-chamber").evaluate(el => el.scrollIntoView({block: "start", behavior: "instant"}));
      const now = await page.evaluate(() => {
        const box = id => document.getElementById("zsa-kn-" + id).getBoundingClientRect(), c = box("canvas"), f = box("frame");
        const on = r => r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1;
        const words = [...document.querySelectorAll(".zsa-kn-notch-label")].map(n => n.getBoundingClientRect()).filter(r => r.width && r.right > f.left);
        return {overflow: document.documentElement.scrollWidth > innerWidth + 1, canvas: on(c), temp: on(box("temp")), play: on(box("play")), shape: c.width / c.height, width: c.width,
          inside: c.left > f.left && c.right < f.right && c.top > f.top && c.bottom < f.bottom, cut: words.some(r => r.left < f.left - 1 && innerWidth >= 980)};
      });
      expect(now).toMatchObject({overflow: false, canvas: true, temp: true, inside: true, cut: false});
      if (height > 500) expect(now.play).toBe(true);
      expect(now.shape).toBeCloseTo(1.5, 1);
      expect(now.width).toBeGreaterThanOrEqual(width < 600 ? width * 0.75 : width < 980 ? 230 : 400);
      expect(problems).toEqual([]);
    });
  }
}

test("the thermometer, the heating plate and the piston follow the settings", async ({page, problems}) => {
  await open(page, "", 1366, 768);
  const read = () => page.evaluate(() => ({red: Number(document.querySelector("rect.zsa-kn-fill").getAttribute("height")),
    glow: Number(document.querySelector(".zsa-kn-heat").getAttribute("opacity")), grip: document.querySelector(".zsa-kn-grip").getBoundingClientRect().left}));
  const before = await read();
  await set(page, "temp", 600);
  const hot = await read();
  expect(hot.red).toBeGreaterThan(before.red + 200);
  expect(hot.glow).toBe(1);
  await set(page, "volume", 0.5);
  await expect.poll(async () => (await read()).grip).toBeLessThan(before.grip - 60);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the picture " + colorScheme, async ({page, problems}) => {
    await open(page, "lang=es", 360, 640, {forcedColors: "active", colorScheme});
    const seen = await page.evaluate(() => {
      const css = (sel, name) => getComputedStyle(document.querySelector(sel))[name];
      return [css(".zsa-kn-key-a", "backgroundColor"), css(".zsa-kn-key-c", "backgroundColor"), css(".zsa-kn-glass", "stroke")];
    });
    expect(new Set(seen).size).toBe(3);
    expect(problems).toEqual([]);
  });
}
