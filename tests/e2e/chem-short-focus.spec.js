"use strict";
const {test, expect} = require("@playwright/test");

// Playwright's visibility checks allow an element behind a sticky panel. Inspect the
// viewport bounds and hit test the center and near each edge without scrolling it.
async function focused(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (el === document.body) return null;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    // A box taller than the screen (the data table, at 320 x 192 in Spanish) cannot fit, so it has to fill the screen.
    const top = Math.max(r.top, 0), bottom = Math.min(r.bottom, innerHeight), tall = r.height > innerHeight;
    const points = tall ? [[x, innerHeight / 2], [x, top + 2], [x, bottom - 2], [r.left + 2, innerHeight / 2], [r.right - 2, innerHeight / 2]]
      : [[x, y], [x, r.top + 2], [x, r.bottom - 2], [r.left + 2, y], [r.right - 2, y]];
    const fits = tall ? bottom - top >= innerHeight - 16 : r.top >= -0.5 && r.bottom <= innerHeight + 0.5;
    const inside = fits && r.left >= -0.5 && r.right <= innerWidth + 0.5;
    const clear = points.every(([a, b]) => el.contains(document.elementFromPoint(a, b)));
    return {name: el.dataset.zsaKey || el.id || el.name || el.className || el.tagName,
      visible: inside && clear, top: r.top, bottom: r.bottom};
  });
}

async function walk(page, key, required) {
  const visited = [], hidden = [];
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press(key);
    const stop = await focused(page);
    if (!stop) break;
    visited.push(stop.name);
    if (!stop.visible) hidden.push(stop);
  }
  expect(visited, key).toEqual(expect.arrayContaining(required));
  expect(hidden, key).toEqual([]);
}

for (const [width, height] of [[320, 192], [844, 390]]) for (const lang of ["en", "es"]) {
  for (const [lab, required] of [
    ["isotope-lab", ["bin:0", "bin:1", "bin:2", "atom:0", "look:0"]],
    ["initial-rates-lab", ["part:1", "part:2", "check-fits"]]
  ]) {
    test(lab + " keeps focus clear of the equipment at " + width + "x" + height + " " + lang, async ({page}) => {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion: "reduce"});
      await page.goto("/" + lab + "/?seed=7&lang=" + lang);
      await walk(page, "Tab", lab === "initial-rates-lab" ? [...required, "fits:law1"] : required);
      await walk(page, "Shift+Tab", required);
      if (lab === "isotope-lab") {
        // Weigh an atom, then sort it. The rebuilt tray gets focus back from the bin.
        await page.locator('[data-zsa-key="new"]').press("Enter");
        expect(await focused(page)).toMatchObject({name: "atom:0", visible: true});
        for (const key of ["Enter", "Shift+Tab", "Enter"]) {
          await page.keyboard.press(key);
          expect(await focused(page), key).toMatchObject({visible: true});
        }
        await expect(page.locator(".zsa-iso-atom:focus")).toHaveCount(1);
      }
    });
  }
}

for (const lang of ["en", "es"]) {
  test("initial-rates-lab keeps controls clear of the flask at 360x640 " + lang, async ({page}) => {
    await page.setViewportSize({width:360, height:640});
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/initial-rates-lab/?seed=7&lang=" + lang);
    const required = ["part:1", "part:2", "check-fits", "fits:law1"];
    await walk(page, "Tab", required);
    await walk(page, "Shift+Tab", required);
  });

  test("isotope-lab keeps each mass and unit inside its bin at 320 px " + lang, async ({page}) => {
    await page.setViewportSize({width:320, height:640});
    await page.goto("/isotope-lab/?seed=7&lang=" + lang);
    await page.evaluate(() => document.fonts.ready);
    const masses = page.locator(".zsa-iso-binbtn .zsa-iso-binmass");
    await expect(masses).toHaveCount(3);
    // Measure the actual lines of text, since a span can fit while its text overflows.
    const overflow = await masses.evaluateAll(nodes => nodes.filter(node => {
      const box = node.closest("button").getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = Array.from(range.getClientRects());
      return !lines.length || lines.some(r => r.left < box.left || r.right > box.right ||
        r.top < box.top || r.bottom > box.bottom);
    }).map(node => node.textContent));
    expect(overflow).toEqual([]);
  });
}
