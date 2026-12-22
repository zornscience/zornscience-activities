// WCAG 2.4.11, Focus Not Obscured: Mitosis Detective and the BTB Carbon Cycle Lab keep their Back and Next buttons in
// a bar that sticks to the bottom of the screen. Tabbing forward and backward through a step must never leave the
// focused control behind that bar, on a phone, a small laptop or a zoomed-in screen, in English or Spanish.
"use strict";
const {test, expect} = require("@playwright/test");
const SIZES = [[320, 640], [390, 664], [1280, 617], [1366, 657]];

// Tabs through the page and lists every focused control that sits under the bar (more than 1 px of it covered).
async function covered(page, bar, key) {
  const found = [], seen = new Set();
  for (let i = 0; i < 90; i++) {
    await page.keyboard.press(key);
    const r = await page.evaluate(sel => {
      const el = document.activeElement, bars = [...document.querySelectorAll(sel)].filter(b => b.offsetParent);
      if (!el || el === document.body) return null;
      if (!el.dataset.zsaSeen) el.dataset.zsaSeen = String(window.__n = (window.__n || 0) + 1);
      const name = el.id || el.getAttribute("aria-label") || el.textContent.trim().slice(0, 40) || el.tagName;
      const box = el.getBoundingClientRect();
      const hit = bars.map(b => b.getBoundingClientRect()).find((b, n) => !bars[n].contains(el) && box.top < b.bottom && box.left < b.right && box.right > b.left && box.bottom > b.top + 1);
      return {id: el.dataset.zsaSeen, name, hidden: hit ? Math.round(box.bottom - hit.top) + " px of " + Math.round(box.height) : ""};
    }, bar);
    if (!r) continue;
    if (seen.has(r.id)) break;
    seen.add(r.id);
    if (r.hidden) found.push(r.name + ": " + r.hidden);
  }
  expect(seen.size).toBeGreaterThan(3);
  return found;
}
async function bothWays(page, bar, label) {
  for (const key of ["Tab", "Shift+Tab"]) {
    await page.evaluate(k => {
      document.querySelectorAll("[data-zsa-seen]").forEach(e => delete e.dataset.zsaSeen);
      document.activeElement.blur(); scrollTo(0, k === "Tab" ? 0 : document.documentElement.scrollHeight);
    }, key);
    expect(await covered(page, bar, key), label + " " + key).toEqual([]);
  }
}

for (const [width, height] of SIZES) for (const lang of ["en", "es"]) {
  test("focus: Mitosis Detective keeps it clear of the bottom bar at " + width + "x" + height + " " + lang, async ({page}) => {
    await page.setViewportSize({width, height});
    await page.emulateMedia({reducedMotion: "reduce"});
    await page.goto("/mitosis-lab/?seed=1&tour=0&lang=" + lang);
    const next = page.locator("#zsa-mt-next");
    await bothWays(page, ".zsa-mt-action", "step 1");
    await page.locator('input[type="radio"]').first().check();
    await next.click();
    await bothWays(page, ".zsa-mt-action", "step 2");
    await page.locator('[data-zone="meristem"]').click();
    await next.click();
    await bothWays(page, ".zsa-mt-action", "step 3");
  });
  test("focus: BTB Carbon Cycle Lab keeps it clear of the bottom bar at " + width + "x" + height + " " + lang, async ({page}) => {
    const $ = id => page.locator("#zsa-bt-" + id);
    await page.setViewportSize({width, height});
    await page.emulateMedia({reducedMotion: "reduce"});
    await page.goto("/btb-carbon-cycle-lab/?seed=42&lang=" + lang);
    await bothWays(page, ".zsa-bt-nav", "step 1");
    for (let i = 0; i < 7; i++) await $("blow").click();
    await $("next").click();
    await bothWays(page, ".zsa-bt-nav", "step 2");
    await $("next").click();
    await bothWays(page, ".zsa-bt-nav", "step 3");
    for (const [i, color] of ["blue", "yellow", "green"].entries()) await $("predict-" + i).selectOption(color);
    await $("start").click();
    await $("jump").click();
    await bothWays(page, ".zsa-bt-nav", "step 4");
  });
}

// A system font wider than the one here, or a reader's own text spacing (WCAG 1.4.12), wraps the bar's text onto more
// lines. The room kept for the bar has to grow with it.
for (const lang of ["en", "es"]) {
  test("focus: Mitosis Detective makes room for a bar that grew taller at 390x664 " + lang, async ({page}) => {
    await page.setViewportSize({width: 390, height: 664});
    await page.emulateMedia({reducedMotion: "reduce"});
    await page.goto("/mitosis-lab/?seed=1&tour=0&lang=" + lang);
    await page.locator('input[type="radio"]').first().check();
    await page.locator("#zsa-mt-next").click();
    const bar = page.locator("#zsa-mt-action"), before = (await bar.boundingBox()).height;
    await page.evaluate(() => {
      document.querySelector(".zsa-mt").style.letterSpacing = ".12em";
      document.querySelector("#zsa-mt-hint").style.lineHeight = "2.4"; // Taller in any font, even if no line wraps.
    });
    await expect.poll(async () => (await bar.boundingBox()).height).toBeGreaterThan(before);
    // The bar's new height shows at once, but the room is set by a ResizeObserver at the next frame. Wait for the room
    // itself to grow with the bar (14 px of gap above it), so a slow runner does not start tabbing a frame early.
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--zsa-mt-room").trim()
      === document.querySelector("#zsa-mt-action").offsetHeight + 14 + "px")).toBe(true);
    await bothWays(page, ".zsa-mt-action", "step 2, wide text");
  });
}

// The next step's hint can be a line longer. The room has to be right before the browser draws the next frame, or a
// quick Tab lands behind the bar.
for (const lang of ["en", "es"]) {
  test("focus: Mitosis Detective makes room for the bar at once when the step changes at 320x640 " + lang, async ({page}) => {
    await page.setViewportSize({width: 320, height: 640});
    await page.goto("/mitosis-lab/?seed=1&tour=0&lang=" + lang);
    await page.locator('input[type="radio"]').first().check();
    const spare = await page.evaluate(() => {
      document.querySelector("#zsa-mt-next").click();
      const room = document.documentElement.style.getPropertyValue("--zsa-mt-room");
      return parseFloat(room) - document.querySelector("#zsa-mt-action").offsetHeight;
    });
    expect(spare).toBeGreaterThan(0);
  });
}
