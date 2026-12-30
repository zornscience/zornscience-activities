"use strict";
// Small words, drawings and keyboard focus on phones: Population Growth, the ACT Question Generator, Freezing Point,
// The Molar Mass Trap and Osmosis. Animation is on, because focus was lost only while a run was moving.
const {test, expect, seedRandom} = require("./fixtures");
test.use({hasTouch:true, isMobile:true});

const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');
function phones(lab, run, langs = ["en", "es"]) {
  for (const lang of langs) {
    for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
      test(lab + " " + lang + " " + width + "x" + height, async ({page, problems}) => {
        void problems;
        await page.setViewportSize({width, height});
        await page.emulateMedia({reducedMotion:"no-preference"});
        await page.addInitScript(seedRandom, 1234);
        await page.goto("/" + lab + "/?lang=" + lang + "&seed=1234");
        await run(page, width, lang);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      });
    }
  }
}
// Whether everything named is inside the screen right now, without scrolling to it.
async function onScreen(page, selector) {
  const out = await page.locator(selector).evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect())
    .filter(b => !b.width || b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight).map(b => [b.top, b.bottom]));
  expect(await page.locator(selector).count()).toBeGreaterThan(0);
  expect(out, selector).toEqual([]);
}
// The smallest size of a drawing's words in screen pixels, those outside the drawing, and pairs that touch.
async function words(locator, room = 0) {
  return locator.evaluateAll((nodes, room) => {
    const boxes = nodes.map(n => n.getBoundingClientRect());
    // A line box is about 1.2 em tall and its letters about 0.9 em, so only the letters' part of each box may not touch.
    const letters = boxes.map(b => ({left:b.left, right:b.right, top:b.top + b.height * 0.12, bottom:b.bottom - b.height * 0.12}));
    return {least:Math.min(...nodes.map(n => parseFloat(getComputedStyle(n).fontSize) * n.ownerSVGElement.getScreenCTM().a)),
      outside:nodes.filter((n, i) => {
        const a = boxes[i], b = n.ownerSVGElement.getBoundingClientRect();
        return a.left < b.left - room || a.right > b.right + room || a.top < b.top - room || a.bottom > b.bottom + room;
      }).map(n => n.textContent),
      touching:nodes.filter((n, i) => letters.slice(i + 1).some((b, k) => {
        const a = letters[i];
        return nodes[i + 1 + k].ownerSVGElement === n.ownerSVGElement && a.top < b.bottom - 1 && b.top < a.bottom - 1 && a.left < b.right - 1 && b.left < a.right - 1;
      })).map(n => n.textContent)};
  }, room);
}
// Start a run from the keyboard. Focus stays on its button through the run and the result.
async function runFrom(page, name) {
  await key(page, name).focus();
  await page.keyboard.press("Enter");
  await expect(key(page, name)).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, name)).toBeFocused();
}

phones("population-growth-lab", async page => {
  await runFrom(page, "grow1");
  await expect(key(page, "grow1")).not.toHaveAttribute("aria-disabled", "true", {timeout:20_000});
  await expect(key(page, "grow1")).toBeFocused();
  await runFrom(page, "grow12");
  await expect(page.locator("#zsa-pop-read-pond")).toContainText(/(Day|Día) 12:/, {timeout:30_000});
  await expect(key(page, "grow12")).toBeFocused();
  const scene = await words(page.locator(".zsa-pop-scene text"));
  expect(scene.outside).toEqual([]);
  expect(scene.touching).toEqual([]);
  const plot = page.locator(".zsa-pop-plot").locator(".zsa-pop-axis, .zsa-pop-axislabel");
  for (const axis of [null, "paxis:gain"]) {
    if (axis) await key(page, axis).tap();
    const graph = await words(plot);
    expect(graph.outside).toEqual([]);
    expect(graph.touching).toEqual([]);
    expect(graph.least).toBeGreaterThan(8.5);
  }
  // The other graphs have longer axis names and other numbers.
  for (const [part, run, read, last] of [[2, "grow24", "yeast", /(hour|hora) 24:/i], [3, "year40", "island", /(Year|Año) 40:/]]) {
    await key(page, "part:" + part).tap();
    await runFrom(page, run);
    await expect(page.locator("#zsa-pop-read-" + read)).toContainText(last, {timeout:60_000});
    await expect(key(page, run)).toBeFocused();
    if (part === 2) await key(page, "yaxis:gain").tap();
    const graph = await words(plot);
    expect(graph.outside).toEqual([]);
    expect(graph.touching).toEqual([]);
  }
});

phones("freezing-point-lab", async (page, width) => {
  await key(page, "start").tap();
  await expect(key(page, "skip")).toBeFocused();
  if (width < 844) await onScreen(page, ".zsa-fpd-apparatus, #zsa-fpd-meter, [data-zsa-key=skip]");
  await expect(key(page, "start")).toBeVisible({timeout:20_000});
  for (const tube of ["sucrose", "nacl", "cacl2"]) {
    await key(page, "tube:" + tube).tap();
    await key(page, "start").tap();
    await key(page, "skip").tap();
  }
  for (let zoomed = 0; zoomed < 2; zoomed++) {
    const graph = await words(page.locator(".zsa-fpd-graph text"));
    expect(graph.outside).toEqual([]);
    expect(graph.touching).toEqual([]);
    expect(graph.least).toBeGreaterThan(8.5);
    await key(page, "zoom").tap();
  }
});

phones("molar-mass-trap-lab", async (page, width) => {
  if (width < 540) expect((await words(page.locator('.zsa-mmt-lewis[viewBox="0 0 396 110"] text'))).least).toBeGreaterThan(10);
  expect((await words(page.locator('.zsa-mmt-lewis[viewBox="0 0 396 110"] text'))).touching).toEqual([]);
  await page.locator("#intro-start").tap();
  await expect(page.locator('#stations [data-station="wax"]')).toBeFocused();
  await onScreen(page, '#stations [data-station="wax"]');
  if (width < 844) await onScreen(page, "#wax-paper");
});

phones("osmosis-lab", async (page, width) => {
  const captions = await words(page.locator(".zsa-os-hook-art text"));
  expect(captions.outside).toEqual([]);
  expect(captions.touching).toEqual([]);
  if (width < 560) expect(captions.least).toBeGreaterThan(9.5);
  // Each caption stays inside its own panel.
  const crossing = await page.locator(".zsa-os-hook-art svg").evaluate(node => {
    const panels = [...node.querySelectorAll("rect[rx='16']")].map(n => n.getBoundingClientRect());
    return [...node.querySelectorAll("text")].filter(n => {
      const a = n.getBoundingClientRect();
      return !panels.some(b => a.left >= b.left && a.right <= b.right && a.bottom <= b.bottom);
    }).map(n => n.textContent);
  });
  expect(crossing).toEqual([]);
});

phones("act-question-generator", async (page, width) => {
  if (width < 650) await expect(page.locator(".tip-label")).toHaveCSS("font-size", "12px");
}, ["en"]);
