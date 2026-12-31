"use strict";
// The Biomolecules Food Testing Lab's large drawing: it is on the screen after a row at phone, Chromebook and laptop
// sizes in both languages, every tube, spot and well has the model's color, the drops and the color change play once,
// and high contrast keeps the shapes and the results.
const {test, expect} = require("./fixtures");
const model = require("../../biomolecules-lab/model.js");
const RUN = model.generate(1234);
const PART = {1: "sugar", 2: "starch", 3: "protein", 4: "fat"};
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/biomolecules-lab/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function press(page, k) {
  await key(page, k).focus();
  await page.keyboard.press("Enter");
}
async function row(page, guess) {
  await press(page, "predict:" + guess);
  await press(page, "run");
}
// Measured in the current viewport, without scrolling anything into view.
const look = page => page.evaluate(() => {
  const scene = document.querySelector(".zsa-bm-scene"), s = scene.getBoundingClientRect();
  const words = [...scene.querySelectorAll("text")].map(n => ({r: n.getBoundingClientRect(), px: parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a}));
  return {scenes: document.querySelectorAll(".zsa-bm-scene").length,
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    seen: s.top >= -1 && s.bottom <= innerHeight + 1 && s.left >= -1 && s.right <= innerWidth + 1,
    cut: words.some(w => w.r.left < s.left - 1 || w.r.right > s.right + 1 || w.r.top < s.top - 1 || w.r.bottom > s.bottom + 1),
    crossed: words.some((a, i) => words.some((b, j) => j > i && a.r.left < b.r.right && b.r.left < a.r.right && a.r.top < b.r.bottom && b.r.top < a.r.bottom)),
    size: Math.min(...words.map(w => w.px)), height: s.height};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the bench is large and on the screen after a row " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "reduce"});
      for (const n of [1, 2, 3, 4, 5]) {
        await press(page, "part:" + n);
        await press(page, "example");
        await row(page, "up");
        const now = await look(page);
        expect(now, "part " + n).toMatchObject({scenes: 1, overflow: false, seen: true, cut: false, crossed: false});
        expect(now.size, "the drawing's writing in part " + n).toBeGreaterThanOrEqual(10.5);
        expect(now.height, "the drawing in part " + n).toBeGreaterThanOrEqual(190);
      }
      expect(problems).toEqual([]);
    });
  }
}

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the safety note is read before the first trial of each test " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "reduce"});
      for (const n of [1, 2, 3, 4]) {
        await press(page, "part:" + n);
        await key(page, "example").focus();
        await expect(page.locator(".zsa-bm-safety")).toHaveCount(1);
        const seen = await page.evaluate(() => {
          const note = document.querySelector(".zsa-bm-safety"), go = document.querySelector('[data-zsa-key="example"]');
          const a = note.getBoundingClientRect(), b = go.getBoundingClientRect();
          return {above: a.bottom <= b.top, first: !!(note.compareDocumentPosition(go) & Node.DOCUMENT_POSITION_FOLLOWING), note: a.top >= -1 && a.bottom <= innerHeight + 1, button: b.top >= -1 && b.bottom <= innerHeight + 1};
        });
        expect(seen, "part " + n).toEqual({above: true, first: true, note: true, button: true});
      }
      // The key terms follow the task card.
      expect(await page.evaluate(() => document.getElementById("zsa-bm-task").nextElementSibling.id)).toBe("zsa-bm-terms");
      expect(problems).toEqual([]);
    });
  }
}

test("every tube, spot and well shows the model's result, and only after its row", async ({page, problems}) => {
  await open(page, "en", 1366, 768, {reducedMotion: "reduce"});
  for (const n of [1, 2, 3]) {
    const name = PART[n], fills = () => page.locator(".zsa-bm-tube > .zsa-bm-result").evaluateAll(list => list.map(x => x.getAttribute("fill")));
    await press(page, "part:" + n);
    const clear = (await fills())[0];
    expect(new Set(await fills()).size).toBe(1);
    await press(page, "example");
    for (let i = 0; i < 5; i++) {
      if (i) await row(page, "same");
      expect(await fills()).toEqual(model.ROWS[name].map((sample, j) => j <= i ? model.result(sample, name).hex : clear));
    }
  }
  const spots = page.locator(".zsa-bm-scene .zsa-bm-result");
  await press(page, "part:4");
  await press(page, "example");
  for (let i = 1; i < 5; i++) await row(page, "same");
  await expect(spots).toHaveCount(model.ROWS.fat.filter(sample => model.result(sample, "fat").positive).length);
  await press(page, "part:5");
  await press(page, "example");
  for (let i = 1; i < 4; i++) await row(page, "same");
  const wells = await spots.evaluateAll(list => list.map(x => x.getAttribute("fill")));
  expect(wells).toEqual(model.foodRows(RUN).flatMap(food => model.TESTS.map(name => model.result(food, name))
    .filter(r => r.test !== "fat" || r.positive).map(r => r.test === "fat" ? "url(#zsa-bm-clear)" : r.hex)));
  expect(problems).toEqual([]);
});

test("the drops and the color change play once after a run, and never with reduced motion", async ({page, problems}) => {
  const moving = () => page.locator(".zsa-bm-scene").evaluate(n => n.getAnimations({subtree: true}).length);
  await open(page, "en", 1366, 768, {reducedMotion: "no-preference"});
  expect(await moving()).toBe(0);
  await press(page, "example");
  expect(await moving()).toBeGreaterThan(0);
  await press(page, "predict:up");
  expect(await moving()).toBe(0);
  await press(page, "run");
  expect(await moving()).toBeGreaterThan(0);
  await page.emulateMedia({reducedMotion: "reduce"});
  await row(page, "down");
  expect(await moving()).toBe(0);
  await expect(page.locator(".zsa-bm-clear")).toHaveCSS("opacity", "0");
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the tubes, the results and the numbers " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    await press(page, "example");
    const scene = page.locator(".zsa-bm-scene");
    const paper = await scene.evaluate(n => getComputedStyle(n).backgroundColor);
    expect(await page.locator(".zsa-bm-tube > path").first().evaluate(n => getComputedStyle(n).stroke)).not.toBe(paper);
    const water = await page.locator(".zsa-bm-tube > .zsa-bm-result").first().evaluate(n => getComputedStyle(n).fill);
    const hex = model.result("water", "sugar").hex;
    expect(water).toBe("rgb(" + [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(", ") + ")");
    // The mint number stands on a filled circle, the others on the page color.
    const ink = await scene.locator(".zsa-bm-svgnum").evaluateAll(list => list.map(n => getComputedStyle(n).fill));
    expect(ink[0]).toBe(paper);
    for (const color of ink.slice(1)) expect(color).not.toBe(paper);
    await expect(scene.locator(".zsa-bm-detail").first()).toBeHidden();
    expect(problems).toEqual([]);
  });
}
