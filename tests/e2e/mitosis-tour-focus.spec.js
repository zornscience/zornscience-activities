"use strict";
const {test, expect} = require("@playwright/test");

// Playwright's visibility checks allow an element behind a sticky panel. Inspect the
// viewport bounds and hit test the center and near each edge without scrolling it.
async function focused(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (el === document.body) return null;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const points = [[x, y], [x, r.top + 2], [x, r.bottom - 2], [r.left + 2, y], [r.right - 2, y]];
    const inside = r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.left >= -0.5 && r.right <= innerWidth + 0.5;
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

for (const [width, height] of [[320, 192], [844, 390], [360, 640]]) for (const lang of ["en", "es"]) {
  test("mitosis tour keeps focus visible at " + width + "x" + height + " " + lang, async ({page}) => {
    await page.setViewportSize({width, height});
    await page.emulateMedia({reducedMotion: "reduce"});
    await page.goto("/mitosis-lab/?seed=7&lang=" + lang);
    const tour = page.locator("#zsa-mt-tour"), next = page.locator("#zsa-mt-tour-next");
    const controls = ["zsa-mt-guide-open", "zsa-mt-reset", "zsa-mt-prediction", "zsa-mt-next"];
    await expect(tour).toBeVisible();
    for (const key of ["Tab", "Shift+Tab"]) {
      await walk(page, key, [...controls, "zsa-mt-tour-skip", "zsa-mt-tour-next"]);
    }
    await next.focus();
    for (let i = 0; i < 4; i++) {
      await expect(next).toBeFocused();
      expect(await focused(page), "tip " + (i + 1)).toMatchObject({visible: true});
      await page.keyboard.press("Enter");
    }
    await expect(tour).toBeHidden();
    await expect(page.locator("#zsa-mt-screen-title")).toBeFocused();
    await page.keyboard.press("Tab");
    expect(await focused(page)).toMatchObject({name: "zsa-mt-prediction", visible: true});
    // A student can move on with the tour still open. The new heading must stay in view.
    await page.reload();
    await page.locator('input[name="zsa-mt-prediction"]').first().press("Space");
    await page.locator("#zsa-mt-next").press("Enter");
    expect(await focused(page)).toMatchObject({name: "zsa-mt-screen-title", visible: true});
    await next.press("Escape");
    await expect(tour).toBeHidden();
    expect(await focused(page)).toMatchObject({name: "zsa-mt-screen-title", visible: true});
    await page.goto("/mitosis-lab/?seed=7&tour=0&lang=" + lang);
    for (const key of ["Tab", "Shift+Tab"]) await walk(page, key, controls);
  });
}
