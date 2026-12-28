"use strict";
const {test, expect, seedRandom} = require("./fixtures");

// Read the actual foreground and the first opaque surface behind each piece of text.
// Finish CSS transitions so a flip never measures an arbitrary intermediate frame.
async function checkCard(page, answer, state) {
  const card = page.locator("#card");
  await expect(card).toHaveAttribute("aria-pressed", String(answer));
  const results = await page.evaluate(revealed => {
    const study = document.querySelector("#flash-study");
    study.getAnimations({subtree: true}).forEach(a => a.finish());
    function luminance(color) {
      const [r, g, b] = color.match(/[\d.]+/g).map(n => {
        const v = Number(n) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    const selectors = ["#card-label", "#card-side", "#card-content", "#flip-label",
      "#again span", "#again small", "#known span", "#known small"];
    if (revealed) selectors.push("#card-context");
    const text = selectors.map(s => study.querySelector(s));
    text.push(...study.querySelectorAll("#card-content :is(sub,sup), #card-context:not([hidden]) :is(sub,sup)"));
    return text.map(el => {
      const name = el.id || el.parentElement.id + " " + el.localName;
      if (!el.checkVisibility({opacityProperty: true, visibilityProperty: true}) || !el.textContent.trim()) return {name, ratio: 0};
      const ink = getComputedStyle(el).color;
      let surface = el;
      while (getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)") surface = surface.parentElement;
      const paper = getComputedStyle(surface).backgroundColor;
      const a = luminance(ink), b = luminance(paper);
      return {name, ink, paper, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)};
    });
  }, answer);
  expect(results.filter(r => r.ratio < 4.5), state).toEqual([]);
}

for (const lang of ["en", "es"]) for (const direction of ["name", "formula", "mixed"]) {
  test("polyatomic-ion-trainer card text has 4.5:1 contrast, " + lang + " " + direction, async ({page}) => {
    await page.addInitScript(seedRandom, 7);
    await page.setViewportSize({width: 360, height: 640});
    await page.goto("/polyatomic-ion-trainer/?lang=" + lang);
    await page.locator("#study-options summary").click();
    await page.locator("#direction").selectOption(direction);
    await page.locator("#set").selectOption("ends");
    await page.locator("#start").click();
    const card = page.locator("#card");
    for (const [width, height] of [[360, 640], [844, 390], [1366, 768]]) {
      await page.setViewportSize({width, height});
      await checkCard(page, false, "question at " + width);
      await card.hover();
      await checkCard(page, false, "hovered question");
      await card.press("Enter");
      await checkCard(page, true, "answer at " + width);
      await card.press("Space");
      await checkCard(page, false, "back to question");
    }
    await card.click();
    await page.locator("#again").click();
    for (const state of ["next", "repeat"]) {
      await checkCard(page, false, state + " question");
      await card.click();
      await checkCard(page, true, state + " answer");
      await page.locator("#known").click();
    }
    await page.locator("#review").click();
    await checkCard(page, false, "review question");
    await card.click();
    await checkCard(page, true, "review answer");
  });
}
