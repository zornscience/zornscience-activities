"use strict";
// The Is This Water Safe? lab's large drawing: it is on the screen with the last reading and the next control after
// every action at phone, Chromebook and laptop sizes in both languages, it follows the model, and high contrast keeps
// the shapes.
const {test, expect} = require("./fixtures");
const model = require("../../water-safe-lab/model.js");
const RUN = model.generate(1234);
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/water-safe-lab/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function answer(page, id) {
  await key(page, id + ":right").check();
  await key(page, "check-" + id).press("Enter");
}
async function act(page) {
  await key(page, "act").focus();
  await page.keyboard.press("Enter");
}
// The next control: the action, or the first choice of the next check. Measured without scrolling anything into view.
const look = page => page.evaluate(() => {
  const scene = document.querySelector(".zsa-ws-scene"), s = scene.getBoundingClientRect();
  const next = document.querySelector('[data-zsa-key="act"]') || document.querySelector(".zsa-ws-current input");
  const on = n => { const r = n.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  const words = [...scene.querySelectorAll("text")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scene: on(scene), meter: on(document.querySelector("#zsa-ws-display")), next: on(next),
    cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1),
    size: Math.min(...words.map(w => w.px)), height: s.height};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the drawing, the last reading and the next control share the screen " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "reduce"});
      const good = {overflow: false, scene: true, meter: true, next: true, cut: false};
      const check = async what => {
        const now = await look(page);
        expect(now, what).toMatchObject(good);
        expect(now.size, "the drawing's writing").toBeGreaterThanOrEqual(8.5);
        expect(now.height, "the drawing").toBeGreaterThanOrEqual(180);
      };
      await answer(page, "limit");
      for (let n = 1; n <= 2; n++) { await act(page); await check("action " + n); }
      await answer(page, "step1"); await answer(page, "volume");
      // Two actions for the standards, four taps, then a dilution and a second test for each tap over range.
      const over = RUN.taps.filter(x => x.reading === null).length;
      for (let n = 3; n <= 8 + 2 * over; n++) { await act(page); await check("action " + n); }
      expect(problems).toEqual([]);
    });
  }
}

for (const [width, height] of [[360, 640], [390, 844], [844, 390], [1366, 768]]) {
  test("the copper(II) sulfate warning stands above the first action " + width, async ({page, problems}) => {
    await open(page, "es", width, height, {reducedMotion: "reduce"});
    await answer(page, "limit");
    // The new part starts at its title, so a student meets the warning on the way down to the button.
    const note = await page.locator(".zsa-ws-safety").boundingBox(), button = await key(page, "act").boundingBox();
    expect(note.y).toBeGreaterThanOrEqual(-1);
    expect(note.y).toBeLessThan(height);
    expect(note.y + note.height).toBeLessThanOrEqual(button.y);
    await act(page);
    await expect(page.locator(".zsa-ws-safety")).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

test("the display and the colors follow the model", async ({page, problems}) => {
  await open(page, "en", 1366, 768, {reducedMotion: "reduce"});
  await answer(page, "limit");
  await act(page); await act(page);
  // The drawing does not give away the first answer.
  await expect(page.locator(".zsa-ws-small-label")).toHaveCount(0);
  await answer(page, "step1");
  await expect(page.locator(".zsa-ws-small-label")).toHaveText(["1.00 × 10⁻³ M"]);
  await answer(page, "volume");
  await act(page); await act(page);
  await expect(page.locator(".zsa-ws-readout")).toHaveText("Calibrated");
  for (const x of RUN.taps) {
    await act(page);
    await expect(page.locator(".zsa-ws-readout")).toHaveText(x.reading === null ? "Over range" : model.fmt.units(x.reading));
  }
  const strength = (await page.locator('.zsa-ws-scene g:has(> .zsa-ws-bottlelabel) > .zsa-ws-liquid').evaluateAll(list => list.map(n => Number(n.getAttribute("fill-opacity")))));
  expect(strength.length).toBe(4);
  RUN.taps.forEach((a, i) => RUN.taps.forEach((b, j) => { if (a.conc > b.conc && b.reading !== null) expect(strength[i], a.tap + " and " + b.tap).toBeGreaterThan(strength[j]); }));
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the flasks, the bottles and the display " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    await answer(page, "limit");
    await act(page); await act(page);
    const scene = page.locator(".zsa-ws-scene");
    const paper = await scene.evaluate(n => getComputedStyle(n).backgroundColor);
    const style = (sel, name) => scene.locator(sel).first().evaluate((n, prop) => getComputedStyle(n)[prop], name);
    expect(await style('path[fill="url(#zsa-ws-glass)"]', "stroke")).not.toBe(paper);
    expect(await style(".zsa-ws-liquid", "fill")).not.toBe(paper);
    expect(await style(".zsa-ws-readout", "fill")).not.toBe(paper);
    await expect(scene.locator(".zsa-ws-detail").first()).toBeHidden();
    expect(problems).toEqual([]);
  });
}
