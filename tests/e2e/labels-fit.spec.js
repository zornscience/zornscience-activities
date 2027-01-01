"use strict";
// Every word in the drawings and on the step buttons stays whole, in both languages, and a new isotope sample
// started from the keyboard puts its first atom on the screen.
const {test, expect} = require("@playwright/test");

async function open(page, slug, lang, width, height) {
  await page.setViewportSize({width, height});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
// The labels of the drawing that pass its edge.
const cut = (page, scene) => page.locator(scene + " text").evaluateAll(nodes => nodes.filter(node => {
  const b = node.getBBox(), edge = node.ownerSVGElement.viewBox.baseVal.width;
  return b.x < 0 || b.x + b.width > edge;
}).map(node => node.textContent));
// The step names that pass the edge of their button.
const spill = (page, step) => page.locator(step).evaluateAll(buttons => buttons.filter(button => {
  const box = button.getBoundingClientRect(), range = document.createRange();
  // On phones the other steps show their number, and their name is there for screen readers only (a 1 px box).
  return Array.from(button.childNodes).filter(n => !n.getBoundingClientRect || n.getBoundingClientRect().width > 1).some(n => {
    range.selectNodeContents(n);
    return Array.from(range.getClientRects()).some(r => r.width > 1 && (r.right > box.right + 0.5 || r.left < box.left - 0.5));
  });
}).map(button => button.textContent));

for (const [lab, p] of [["energy-pyramid-lab", "ep"], ["meiosis-lab", "ms"], ["microscope-lab", "vm"]]) for (const lang of ["en", "es"]) {
  test(lab + " drawing labels stay inside the picture in all four parts " + lang, async ({page}) => {
    await open(page, lab, lang, 1366, 768);
    for (const part of [1, 2, 3, 4]) {
      await page.locator('[data-zsa-key="part:' + part + '"]').click();
      expect(await cut(page, ".zsa-" + p + "-scene"), "part " + part + " before the example").toEqual([]);
      await page.locator('[data-zsa-key="example"]').click();
      expect(await cut(page, ".zsa-" + p + "-scene"), "part " + part + " after the example").toEqual([]);
    }
  });

  for (const width of [360, 500, 768, 861, 1366]) {
    test(lab + " step names stay inside their buttons " + lang + " " + width, async ({page}) => {
      await open(page, lab, lang, width, 800);
      await expect(page.locator(".zsa-" + p + "-trackstep")).toHaveCount(4);
      expect(await spill(page, ".zsa-" + p + "-trackstep")).toEqual([]);
    });
  }
}

for (const lang of ["en", "es"]) {
  test("isotope-lab shows the first atom of a new sample started from the keyboard " + lang, async ({page}) => {
    await open(page, "isotope-lab", lang, 360, 640);
    await page.locator('[data-zsa-key="new"]').press("Enter");
    const atom = page.locator('[data-zsa-key^="atom:"][tabindex="0"]');
    await expect(atom).toBeFocused();
    expect(await atom.evaluate(node => {
      const r = node.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return r.top >= 0 && r.bottom <= innerHeight && node.contains(hit);
    })).toBe(true);
  });
}
