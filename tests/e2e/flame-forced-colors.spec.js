"use strict";
const {test, expect} = require("@playwright/test");
const model = require("../../flame-test-lab/model.js");
const {copy} = require("../../flame-test-lab/data.js");

// The browser removes gradients in forced colors. Check actual system colors and
// shapes, without tying the test to a particular palette, font or text size.
async function checkDrawing(page) {
  const missing = await page.evaluate(() => {
    const failures = [];
    const scene = getComputedStyle(document.querySelector("#dropzone"));
    const paper = scene.backgroundColor, ink = scene.color;
    if (paper === ink || paper === "rgba(0, 0, 0, 0)") failures.push("chamber");
    for (const selector of [".base", ".stem", ".tube", ".rim", ".collar", ".valve", ".flame", ".bottle"]) {
      const parts = document.querySelectorAll(selector);
      if (!parts.length) failures.push(selector);
      for (const part of parts) {
        const css = getComputedStyle(part);
        const edge = css.borderTopColor === ink && parseFloat(css.borderTopWidth) > 0;
        if (!part.checkVisibility({opacityProperty: true}) || (!edge && css.backgroundColor !== ink)) failures.push(selector);
      }
    }
    if (getComputedStyle(document.querySelector(".flame-core")).backgroundColor !== paper) failures.push("flame core");
    for (const label of document.querySelectorAll(".scene-caption, .scene-caption small, .readout strong, .readout small, .sample-name, .formula, .swatch b")) {
      if (!label.checkVisibility({opacityProperty: true, visibilityProperty: true}) || !label.textContent.trim()) failures.push(label.className);
    }
    if (getComputedStyle(document.querySelector(".hose path")).stroke !== ink) failures.push("hose");
    for (const bottle of document.querySelectorAll(".bottle")) {
      if (getComputedStyle(bottle, "::before").backgroundColor !== ink) failures.push("cap");
      const label = getComputedStyle(bottle.querySelector("[data-symbol]"));
      if (label.color === label.backgroundColor) failures.push("bottle symbol");
    }
    return failures;
  });
  expect(missing).toEqual([]);
}

for (const lang of ["en", "es"]) for (const colorScheme of ["light", "dark"]) {
  test("flame-test-lab equipment and observations in forced colors, " + lang + " " + colorScheme, async ({page}) => {
    await page.emulateMedia({forcedColors: "active", colorScheme});
    await page.setViewportSize(colorScheme === "light" ? {width: 360, height: 640} : {width: 1366, height: 768});
    await page.goto("/flame-test-lab/?lang=" + lang);
    const tr = key => lang === "es" ? copy.es[key] : key;
    const scene = page.locator("#dropzone"), observation = page.locator("#observation");
    const ready = async () => {
      await expect(observation).toHaveText(tr("A clean blue flame. Ready to explore?"));
      await expect(scene).not.toHaveAttribute("aria-describedby", "observation");
    };
    await ready();
    await expect(page.locator(".bottle")).toHaveCount(model.salts.length + 1);
    await checkDrawing(page);
    for (const salt of model.salts) {
      const color = tr(salt.observation + " flame");
      await page.locator('[data-sample="' + salt.id + '"]').press("Enter");
      await expect(observation).toHaveText(color);
      await expect(scene).toHaveAccessibleDescription(color);
    }
    await page.locator("#clear").click();
    await ready();
    // Use each possible unknown through the lab's setup hook, independent of the random draw.
    for (const salt of model.salts) {
      await page.locator(".flame-lab").evaluate((root, id) => {
        root.dispatchEvent(new CustomEvent("zsa-ft:request-lab", {detail: {receive: lab => lab.setup({unknown: id})}}));
      }, salt.id);
      await ready();
      await page.locator('[data-sample="unknown"]').click();
      const color = tr(salt.observation + " flame");
      await expect(page.locator("#sample-label")).toHaveText(tr("UNKNOWN SAMPLE · OBSERVING"));
      await expect(observation).toHaveText(color);
      await expect(observation).toBeVisible();
      await expect(scene).toHaveAccessibleDescription(color);
      await expect(page.locator(".swatch.got")).toHaveCount(0);
      const lifted = await page.locator(".swatch").evaluateAll(chips => chips.some(c => getComputedStyle(c).transform !== "none"));
      expect(lifted).toBe(false);
    }
    await checkDrawing(page);
    await page.locator("#new").click();
    await ready();
  });
}
