"use strict";
// ACT Science tables stay readable beside the questions, the Equilibrium Constant Lab's drag hint keeps off the
// particle key, and the first picture of Feed the Yeast keeps its captions inside.
const path = require("path");
const {test, expect} = require("@playwright/test");
const {loadData} = require("../support/load-data");
const bank = loadData(path.join(__dirname, "..", "..", "act", "bank-science.js"));

for (const [width, height] of [[1366, 657], [1280, 800], [1920, 1080], [390, 664]]) {
  test("every ACT Science table shows all its rows " + width + "x" + height, async ({page}) => {
    await page.setViewportSize({width, height});
    for (const p of bank.passages) {
      const tables = p.body.filter(b => b.kind === "table");
      if (!tables.length) continue;
      await page.goto("about:blank");
      await page.goto("/act/?codes=0&drafts=1#science");
      await page.getByRole("region", {name: "Review drafts"}).getByRole("button", {name: new RegExp("^" + p.title)}).click();
      await page.getByRole("button", {name: "Start the section"}).click();
      const boxes = page.getByRole("article").locator(".zsa-act-tbl");
      await expect(boxes).toHaveCount(tables.length);
      expect(await boxes.evaluateAll(list => list.filter(box => box.clientHeight < box.firstElementChild.offsetHeight).length), p.title).toBe(0);
      await expect(boxes.first().getByRole("cell").first()).toBeVisible();
    }
  });
}

for (const lang of ["en", "es"]) for (const [width, height] of [[1366, 657], [1024, 768], [768, 1024], [390, 664]]) {
  test("the Equilibrium Constant Lab drag hint stays below the particle key " + lang + " " + width, async ({page}) => {
    await page.setViewportSize({width, height});
    await page.goto("/equilibrium-k-lab/?lang=" + lang);
    const vessel = page.locator(".zsa-ek-bench-vessel");
    await expect(vessel).toHaveAttribute("data-zsa-dd-hint", /\S/);
    // The hint is the figure's last box in the normal flow, so the key above it can never sit behind it.
    const at = await vessel.evaluate(figure => {
      const hint = getComputedStyle(figure, "::after"), box = figure.getBoundingClientRect(), key = figure.querySelector("ul").getBoundingClientRect();
      return {position: hint.position, room: box.bottom - parseFloat(getComputedStyle(figure).paddingBottom) - key.bottom, hint: parseFloat(hint.height)};
    });
    expect(at.position).toBe("static");
    expect(at.room).toBeGreaterThanOrEqual(at.hint);
  });

  test("the first picture of Feed the Yeast keeps its captions inside and apart " + lang + " " + width, async ({page}) => {
    await page.setViewportSize({width, height});
    await page.emulateMedia({reducedMotion: "reduce"});
    await page.goto("/yeast-fermentation-lab/?lang=" + lang);
    await page.evaluate(() => document.fonts.ready);
    const labels = await page.locator(".zsa-fy-hook-scene .zsa-fy-scene-label").evaluateAll(list => list.map(label => {
      const b = label.getBBox();
      return {left: b.x, right: b.x + b.width, bottom: b.y + b.height};
    }));
    expect(labels).toHaveLength(2);
    expect(labels[0].left).toBeGreaterThanOrEqual(0);
    expect(labels[1].left).toBeGreaterThan(labels[0].right);
    expect(labels[1].right).toBeLessThanOrEqual(480);
    expect(labels[1].bottom).toBeLessThanOrEqual(300);
  });
}
