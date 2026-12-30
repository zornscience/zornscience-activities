"use strict";
const {test, expect} = require("@playwright/test");
const {seedRandom} = require("./fixtures");
test.use({hasTouch:true, isMobile:true});

async function open(page, lab, lang, extra = "") {
  await page.addInitScript(seedRandom, 1234);
  await page.goto("/" + lab + "/?seed=1234&lang=" + lang + extra);
  await page.evaluate(() => document.fonts.ready);
}

async function together(page, ...selectors) {
  const boxes = [];
  for (const selector of selectors) {
    const item = page.locator(selector);
    await expect(item).toBeVisible();
    const box = await item.boundingBox();
    expect(box.x, selector).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width, selector).toBeLessThanOrEqual(page.viewportSize().width + 1);
    expect(box.y, selector).toBeGreaterThanOrEqual(-1);
    expect(box.y + box.height, selector).toBeLessThanOrEqual(page.viewportSize().height + 1);
    for (const other of boxes) {
      expect(box.x >= other.x + other.width - 1 || box.x + box.width <= other.x + 1 ||
        box.y >= other.y + other.height - 1 || box.y + box.height <= other.y + 1, selector).toBe(true);
    }
    boxes.push(box);
  }
  const height = Math.max(...boxes.map(b => b.y + b.height)) - Math.min(...boxes.map(b => b.y));
  if (page.viewportSize().width === 360) expect(height).toBeLessThanOrEqual(620);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
  for (const lang of ["en", "es"]) {
    test.describe(lang + " " + width + "x" + height, () => {
      test.use({viewport:{width, height}, reducedMotion:width === 360 ? "no-preference" : "reduce"});

      test("titration-lab drop, both volume readings and longest color", async ({page}) => {
        for (const mode of ["", "&indicator=none", "&mode=redox"]) {
          await open(page, "titration-lab", lang, mode);
          const drop = page.locator("#zsa-ti-drop");
          await drop.evaluate(node => node.scrollIntoView({block:"center"}));
          await drop.tap();
          for (const id of ["reading", "v"]) await expect(page.locator("#zsa-ti-" + id + "-value")).toHaveText("0.05 mL");
          if (mode === "&indicator=none") await expect(page.locator("#zsa-ti-color-value")).toContainText(lang === "es" ? "sin indicador" : "no indicator");
          await together(page, "#zsa-ti-apparatus", "#zsa-ti-bench-title ~ dl", "#zsa-ti-flows", "#zsa-ti-drop");
        }
      });

      test("yeast-fermentation-lab opening scene, observation and replay", async ({page}) => {
        await open(page, "yeast-fermentation-lab", lang);
        const hook = "#zsa-fy-screen-hook";
        const scene = hook + " svg[role=img]", replay = hook + " .zsa-fy-scene-foot button";
        const observation = hook + " .zsa-fy-observed";
        const action = page.locator("#zsa-fy-action");
        await action.tap();
        await expect(page.locator(observation)).toBeVisible({timeout:15000});
        await together(page, scene, observation, replay, hook + " legend", "#zsa-fy-guide");
        const prompt = await page.locator("#zsa-fy-guide").boundingBox();
        const choices = await page.locator(hook + " fieldset").boundingBox();
        expect(prompt.y + prompt.height).toBeLessThanOrEqual(choices.y);
        const labels = page.locator(scene + " text");
        expect(await labels.evaluateAll(nodes => {
          const bounds = nodes[0].ownerSVGElement.getBoundingClientRect();
          const [clock, dough, bottle] = nodes.map(n => n.getBoundingClientRect());
          return clock.bottom < dough.top && dough.left >= bounds.left && dough.right < bottle.left &&
            bottle.right <= bounds.right && bottle.bottom <= bounds.bottom;
        })).toBe(true);
        await page.locator(replay).tap();
        await expect(page.locator(replay)).toBeVisible({timeout:15000});
        await together(page, scene, observation, replay, "#zsa-fy-guide");
        await page.locator(hook + " input[type=radio]").first().tap();
        await expect(page.locator("#zsa-fy-stage > #zsa-fy-guide #zsa-fy-action")).toBeEnabled();
        await expect(action).toBeVisible();
      });

      test("ion-charge-trainer keeps eight groups in view for the longest element name", async ({page}) => {
        await open(page, "ion-charge-trainer", lang);
        const buttons = page.locator("button[data-symbol]");
        const longest = await buttons.evaluateAll(nodes => nodes.reduce((a,b) =>
          a.getAttribute("aria-label").length >= b.getAttribute("aria-label").length ? a : b).dataset.symbol);
        for (const symbol of ["Li", longest]) {
          const button = page.locator('button[data-symbol="' + symbol + '"]');
          await button.tap();
          await expect(button).toHaveAttribute("aria-pressed", "true");
          expect(await button.evaluate(node => getComputedStyle(node.parentElement).gridTemplateColumns.split(" ").length)).toBe(8);
          expect(await buttons.evaluateAll(nodes => nodes.every(n => {
            const box = n.getBoundingClientRect();
            return box.left >= 0 && box.right <= innerWidth && box.height >= 44 && n.scrollWidth <= n.clientWidth + 1;
          }))).toBe(true);
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        }
      });

      test("work-energy-lab both Launch buttons keep focus through the gate reading", async ({page}) => {
        await open(page, "work-energy-lab", lang);
        const key = name => '[data-zsa-key="' + name + '"]';
        const gate = page.locator("#zsa-we-read-v");
        for (const [start, mass, push] of [["launch", 750, 4], ["launch-task", 750, 10]]) {
          await page.locator(key("m:" + mass)).tap();
          await page.locator(key("x:" + push)).tap();
          const source = page.locator(key(start));
          await source.focus();
          await page.keyboard.press("Enter");
          await expect(gate).toContainText("m/s", {timeout:15000});
          if (push === 4) await expect(gate).toHaveText(/0[.]\d{3} m\/s/);
          await expect(page.locator(key("launch"))).toBeFocused();
          await expect(page.locator(key("launch"))).toBeEnabled();
          await expect(page.locator("#zsa-we-live")).toContainText("m/s");
          await together(page, "#zsa-we-scenebox", "#zsa-we-reads", key("launch"));
          const symbols = page.locator("#zsa-we-scenebox .zsa-we-svgsym");
          await expect(symbols).toHaveCount(2);
          expect(await symbols.evaluateAll(nodes => {
            const panel = nodes[0].parentElement.querySelector("rect").getBoundingClientRect();
            const [spring, kinetic] = nodes.map(n => n.getBoundingClientRect());
            return spring.left >= panel.left && spring.right < kinetic.left &&
              kinetic.right <= panel.right && Math.max(spring.bottom, kinetic.bottom) <= panel.bottom + 1;
          })).toBe(true);
          await page.keyboard.press("Tab");
          await expect(page.locator("#zsa-we-bench [role=region]").first()).toBeFocused();
        }
      });
    });
  }
}
