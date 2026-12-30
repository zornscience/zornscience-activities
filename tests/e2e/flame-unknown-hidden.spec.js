"use strict";
// Virtual Flame Test Lab: testing the unknown must not point at its salt. The row of symbols under the flame lifts a
// symbol (the "now" class) only while that known sample is in the flame. Each salt is tried as the unknown through the
// lab's setup hook, so nothing here depends on the random draw.
const {test, expect} = require("@playwright/test");
const model = require("../../flame-test-lab/model.js");
const {copy} = require("../../flame-test-lab/data.js");

const setUnknown = (page, id) => page.locator(".flame-lab").evaluate((root, unknown) => {
  root.dispatchEvent(new CustomEvent("zsa-ft:request-lab", {detail: {receive: lab => lab.setup({unknown})}}));
}, id);
const lifted = page => page.locator(".swatch.now").evaluateAll(chips => chips.map(c => c.dataset.sw));
const bottle = (page, id) => page.locator('[data-sample="' + id + '"]');
// Everything the workbench and tray say, on screen and to a screen reader, and how each symbol and bottle is marked,
// with the flame color text taken out. It must read the same whichever salt is the unknown.
const clues = (page, color) => page.evaluate(flame => {
  const parts = [];
  for (const el of document.querySelectorAll(".layout, .layout *")) {
    if (el.closest("svg")) continue;
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).filter(Boolean).join(" ");
    parts.push([el.id, el.getAttribute("class"), el.getAttribute("aria-label"), el.getAttribute("aria-describedby"), el.title, own].join("|"));
  }
  return parts.join("\n").split(flame).join("(flame color)");
}, color);

for (const lang of ["en", "es"]) {
  const flameText = salt => lang === "es" ? copy.es[salt.observation + " flame"] : salt.observation + " flame";

  test("flame-test-lab does not mark a symbol for the unknown, " + lang, async ({page}) => {
    await page.goto("/flame-test-lab/?lang=" + lang);
    await expect(page.locator(".swatch")).toHaveCount(model.salts.length);
    const first = {};
    for (const salt of model.salts) {
      await setUnknown(page, salt.id);
      // On its own, first.
      await bottle(page, "unknown").click();
      await expect(page.locator("#observation")).toHaveText(flameText(salt));
      expect(await lifted(page), salt.id + " as the unknown").toEqual([]);
      await expect(page.locator(".swatch.got")).toHaveCount(0);
      const alone = await clues(page, flameText(salt));
      // Straight after its own known sample, whose symbol was lifted, and with every known sample tested.
      for (const other of model.salts) await bottle(page, other.id).click();
      await bottle(page, salt.id).click();
      expect(await lifted(page)).toEqual([salt.id]);
      await bottle(page, "unknown").click();
      await expect(page.locator("#observation")).toHaveText(flameText(salt));
      expect(await lifted(page), salt.id + " as the unknown, all tested").toEqual([]);
      await expect(page.locator(".swatch.got")).toHaveCount(model.salts.length);
      const after = await clues(page, flameText(salt));
      if (!first.alone) Object.assign(first, {alone, after});
      expect(alone).toBe(first.alone);
      expect(after).toBe(first.after);
    }
  });

  test("flame-test-lab still lifts the symbol of a known sample, " + lang, async ({page}) => {
    await page.goto("/flame-test-lab/?lang=" + lang);
    for (const salt of model.salts) {
      await bottle(page, salt.id).click();
      await expect(page.locator("#observation")).toHaveText(flameText(salt));
      expect(await lifted(page)).toEqual([salt.id]);
      await expect(page.locator('.swatch[data-sw="' + salt.id + '"]')).toHaveClass(/\bgot\b/);
    }
    await page.locator("#clear").click();
    expect(await lifted(page)).toEqual([]);
    await expect(page.locator(".swatch.got")).toHaveCount(model.salts.length);
  });
}
