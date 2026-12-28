"use strict";
const {test, expect} = require("@playwright/test");

test.use({hasTouch: true, isMobile: true});
const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');
const phones = [[320, 640], [360, 640], [390, 844], [844, 390]];

// Inspect the viewport left by the lab. Scrolling an element into view here
// would hide the original failure. Allow fractional CSS pixels at the edges.
async function together(page, selectors) {
  await expect.poll(() => page.evaluate(list => {
    const outside = list.filter(selector => {
      const matches = document.querySelectorAll(selector);
      if (matches.length !== 1) return true;
      const r = matches[0].getBoundingClientRect();
      return !r.width || !r.height || r.top < -1 || r.bottom > innerHeight + 1 ||
        r.left < -1 || r.right > innerWidth + 1;
    });
    if (document.documentElement.scrollWidth > innerWidth + 1) outside.push("horizontal overflow");
    return outside;
  }, selectors)).toEqual([]);
}

const action = '[data-zsa-key="act"]';
const volume = [".zsa-mv-scene", ".zsa-mv-meter", "#zsa-mv-display"];
const liquid = [".zsa-lq-scene", action];

for (const lang of ["en", "es"]) {
  for (const [width, height] of phones) {
    test("molar-volume-lab phone steps " + lang + " " + width, async ({page}) => {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.goto("/molar-volume-lab/?seed=1234&lang=" + lang);
      const act = key(page, "act");
      for (let step = 1; step <= 12; step++) {
        const label = await act.innerText();
        if (step % 2) await act.press("Enter");
        else await act.tap();
        const next = step === 12 ? "#zsa-mv-task-title" : action;
        await expect(page.locator(next)).toBeFocused();
        await expect(page.locator(next)).not.toHaveText(label);
        await together(page, [...volume, next]);
        if (step === 2) await expect(key(page, "reading")).toHaveText(/ g$/);
        if (step === 12) await expect(key(page, "reading")).toHaveText(/ mmHg$/);
      }

      // Finish the calculations and restart from the final card, not the run bar.
      for (const id of ["moles", "pressure", "stp", "molar"]) {
        await key(page, id + ":right").press("Space");
        await key(page, "check-" + id).press("Enter");
      }
      await key(page, "another").press("Enter");
      await expect(act).toBeFocused();
      await together(page, [...volume, action]);
      await expect(key(page, "reading")).toHaveText("--");
    });

    test("liquid-properties-lab phone trials " + lang + " " + width, async ({page}) => {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.goto("/liquid-properties-lab/?seed=1234&lang=" + lang);
      for (const part of [1, 2, 3, 4]) {
        if (part > 1) await key(page, "part:" + part).tap();
        if (part === 2) await key(page, "liquid:ipa").tap();
        if (part === 3) await key(page, "liquid:oil").tap();
        const act = key(page, "act");
        if (part % 2) await act.press("Enter");
        else await act.tap();
        await expect(act).toBeFocused();
        const visible = [...liquid, ".zsa-lq-observetitle"];
        if (part !== 3) visible.push(".zsa-lq-meter");
        await together(page, visible);
        if (part === 1) await expect(key(page, "count")).not.toHaveText("0");
        if (part === 2 || part === 4) await expect(key(page, "clock")).toHaveText("240");
      }
    });
  }

  for (const slug of ["molar-volume-lab", "liquid-properties-lab"]) {
    test(slug + " keeps the running action in view on rotation " + lang, async ({page}) => {
      await page.setViewportSize({width:320, height:640});
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.clock.install({time:new Date("2026-01-01T12:00:00Z")});
      await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"));
      await page.goto("/" + slug + "/?seed=1234&embed=1&lang=" + lang);
      const act = key(page, "act");
      const drops = slug === "liquid-properties-lab";
      const visible = drops ? [...liquid, ".zsa-lq-meter"] : [...volume, action];
      await act.press("Enter");
      await expect(act).toBeDisabled();
      await together(page, visible);
      await page.setViewportSize({width:844, height:390});
      await page.clock.runFor(50);
      await together(page, visible);
      for (let i = 0; i < 20 && await act.isDisabled(); i++) await page.clock.runFor(500);
      await expect(act).toBeEnabled();
      await expect(act).toBeFocused();
      if (drops) visible.push(".zsa-lq-observetitle");
      await together(page, visible);
    });
  }
}
