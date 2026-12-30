"use strict";
const {test, expect} = require("@playwright/test");

test.use({hasTouch:true, isMobile:true});
const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');

async function large(page, selector) {
  const targets = page.locator(selector);
  expect(await targets.count()).toBeGreaterThan(0);
  expect(await targets.evaluateAll(items => items.filter(item => {
    const box = item.getBoundingClientRect();
    return box.width < 44 || box.height < 44;
  }).map(item => item.id || item.outerHTML.slice(0, 70)))).toEqual([]);
}

async function separate(page, selector) {
  const collisions = await page.locator(selector).evaluateAll(items => {
    const boxes = items.map(item => item.getBoundingClientRect());
    return items.filter((item,i) => boxes.slice(i+1).some(other => {
      const a = boxes[i];
      return a.top < other.bottom && other.top < a.bottom && a.left < other.right && other.left < a.right;
    })).map(item => item.textContent);
  });
  expect(collisions).toEqual([]);
}

// Inspect the viewport the student sees without scrolling to any of the targets.
async function together(page, ...selectors) {
  await expect.poll(() => page.evaluate(list => {
    const hidden = list.filter(selector => {
      const nodes = document.querySelectorAll(selector);
      if (nodes.length !== 1) return true;
      const node = nodes[0], r = node.getBoundingClientRect();
      if (!r.width || !r.height || r.top < -1 || r.bottom > innerHeight + 1 ||
          r.left < -1 || r.right > innerWidth + 1) return true;
      return !node.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    if (document.documentElement.scrollWidth > innerWidth + 1) hidden.push("sideways scroll");
    return hidden;
  }, selectors)).toEqual([]);
}

for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
  for (const lang of ["en", "es"]) {
    const size = " " + lang + " " + width + "x" + height;
    async function open(page, slug) {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
      await page.evaluate(() => document.fonts.ready);
    }

    test("iodine-clock-lab stock, result and focus" + size, async ({page}) => {
      await open(page, "iodine-clock-lab");
      await large(page, "#stock, .presets button, #action, #reset, #speed");
      const action = page.locator("#action");
      await action.tap();
      await expect(action).toHaveText(lang === "es" ? "Agregar agua desionizada" : "Add DI water");
      await expect(page.locator("#a-volume")).toHaveText("4.0 mL");
      await together(page, "#bench", "#action", "#status", "#a-volume");
      await separate(page, '#bench text[x="211"], #beaker-label, #stopwatch');
      await page.locator("#reset").click();
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.reload();
      await action.press("Enter");
      await expect(action).toHaveText(lang === "es" ? "Agregar agua desionizada" : "Add DI water", {timeout:30000});
      await expect(action).toBeEnabled();
      await expect(action).toBeFocused();
      await together(page, "#bench", "#action", "#status", "#a-volume");
      await page.keyboard.press("Tab");
      await expect(page.locator("#reset")).toBeFocused();
      await page.locator('[data-mode="temperature"]').tap();
      await large(page, ".baths button");
    });

    test("cosmology-model starting points and plot" + size, async ({page}) => {
      await open(page, "cosmology-model");
      await large(page, "[data-preset]");
      const note = page.locator("#zsa-cm-preset-note");
      for (const preset of ["nolambda", "accepted"]) {
        const selector = '[data-preset="' + preset + '"]';
        const button = page.locator(selector), before = await note.textContent();
        if (preset === "nolambda") await button.tap();
        else await button.press("Enter");
        await expect(button).toHaveAttribute("aria-pressed","true");
        await expect(note).not.toHaveText(before);
        await together(page, selector, "#zsa-cm-preset-note", "#zsa-cm-plot");
      }
    });

    test("stoichiometry-yield-lab weighing and next step" + size, async ({page}) => {
      await open(page, "stoichiometry-yield-lab");
      const act = key(page,"act");
      await large(page, '[data-zsa-key="act"]');
      await separate(page, ".zsa-sy-scene text");
      await act.tap();
      await together(page, ".zsa-sy-scene", ".zsa-sy-meter", '[data-zsa-key="act"]');
      const mass = await key(page,"reading").textContent();
      await expect(page.locator(".zsa-sy-table tbody")).toContainText(mass);
      await expect(page.locator(".zsa-sy-readout")).toContainText(mass);
      await separate(page, ".zsa-sy-scene text");
      await act.press("Enter");
      await together(page, ".zsa-sy-scene", ".zsa-sy-meter", '[data-zsa-key="act"]');
    });

    test("equilibrium-k-lab run, particles and balance" + size, async ({page}) => {
      await open(page, "equilibrium-k-lab");
      const run = page.locator("#run"), verdict = page.locator(".zsa-ek-bench-verdict");
      await large(page, "#run, #reset");
      for (const input of ["touch", "keyboard"]) {
        if (input === "keyboard") await page.locator("#reset").press("Enter");
        const before = await verdict.textContent();
        if (input === "touch") await run.tap();
        else await run.press("Enter");
        await expect(verdict).not.toHaveText(before);
        await expect(page.locator("#data-table tbody tr")).toHaveCount(81);
        await together(page, "#run", "#bench-vessel", ".zsa-ek-bench-key", "#bench-balance", ".zsa-ek-bench-verdict", ".zsa-ek-bench-status");
        await separate(page, "#bench-balance text:not(.zsa-ek-bench-mystery)");
        await separate(page, "#graph text");
        expect(await page.locator(".zsa-ek-bench-vessel").evaluate(n =>
          getComputedStyle(n, "::after").position)).toBe("static");
      }
    });

    test("equilibrium-k-lab animated run with motion controls" + size, async ({page}) => {
      await page.setViewportSize({width,height});
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.goto("/equilibrium-k-lab/?seed=1234&lang="+lang);
      await page.evaluate(() => document.fonts.ready);
      await large(page, "#run, #reset, #bench-motion");
      await page.locator("#run").press("Enter");
      await together(page, "#run", "#reset", "#bench-motion", "#bench-vessel", "#bench-balance");
      await expect(page.locator("#data-table tbody tr")).toHaveCount(81, {timeout:60000});
      await together(page, "#run", "#reset", "#bench-motion", "#bench-vessel", ".zsa-ek-bench-key",
        "#bench-balance", ".zsa-ek-bench-verdict", ".zsa-ek-bench-status");
      await separate(page, "#run, #reset, #bench-motion");
    });
  }
}
