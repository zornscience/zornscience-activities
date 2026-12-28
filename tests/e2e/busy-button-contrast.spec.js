"use strict";
const {test, expect} = require("@playwright/test");

// The action button stays focusable while a step runs (aria-disabled), so its
// text has to stay readable on the dark busy color, with and without a pointer.
const labs = ["crucible-oxide-lab", "liquid-properties-lab", "metals-reactivity-lab",
  "molar-volume-lab", "stoichiometry-yield-lab", "water-safe-lab"];
const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');

function contrast(button) {
  return button.evaluate(node => {
    const {color, backgroundColor} = getComputedStyle(node);
    const luminance = css => {
      const linear = css.match(/\d+/g).slice(0, 3).map(v => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const a = luminance(color), b = luminance(backgroundColor);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
}

for (const slug of labs) {
  for (const lang of ["en", "es"]) {
    test(slug + " keeps the working button readable " + lang, async ({page}) => {
      await page.emulateMedia({reducedMotion: "no-preference"});
      await page.clock.install({time: new Date("2026-01-01T12:00:00Z")});
      await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"));
      await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
      if (slug === "water-safe-lab") {
        // The bench opens once the copper limit is set.
        await key(page, "limit:right").check();
        await key(page, "check-limit").click();
      }
      const act = key(page, "act");
      // Weighing finishes at once, so go on to the first step that takes time.
      for (let i = 0; i < 4 && await act.getAttribute("aria-disabled") !== "true"; i++) await act.press("Enter");
      await expect(act).toHaveAttribute("aria-disabled", "true");
      await page.mouse.move(0, 0);
      expect(await contrast(act)).toBeGreaterThanOrEqual(4.5);
      const box = await act.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      expect(await act.evaluate(node => node.matches(":hover"))).toBe(true);
      expect(await contrast(act)).toBeGreaterThanOrEqual(4.5);
    });
  }
}
