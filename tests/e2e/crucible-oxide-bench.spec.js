"use strict";
const {test, expect} = require("./fixtures");
const model = require("../../crucible-oxide-lab/model.js");
const copy = require("../../crucible-oxide-lab/data.js").copy.es;
const run = model.generate(1234, {mode: 1});
const act = '[data-zsa-key="act"]';
const title = "#zsa-cox-task-title";

test.use({hasTouch: true});

async function open(page, lang, width, height, media, query = "") {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.clock.install({time: new Date("2026-01-01T00:00:00Z")});
  await page.clock.pauseAt(new Date("2026-01-01T01:00:00Z"));
  await page.goto("/crucible-oxide-lab/?seed=1234&lang=" + lang + query);
  await page.evaluate(() => document.fonts.ready);
  await page.locator(act).focus();
}

// Check the current viewport, without scrolling any element into view.
async function station(page, tool, mass = 0, control = act) {
  const reading = (mass / 1000).toFixed(3);
  const state = await page.evaluate(control => {
    const one = selector => document.querySelector(selector);
    const bounds = selector => one(selector).getBoundingClientRect();
    const scene = bounds(".zsa-cox-scene");
    const hidden = [".zsa-cox-scenebox", ".zsa-cox-display", control].filter(selector => {
      const r = bounds(selector);
      return !r.width || !r.height || r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 ||
        r.right > innerWidth + 1 || !one(selector).contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
    const cup = bounds(".zsa-cox-crucible");
    const lid = bounds(".zsa-cox-lid");
    const lcd = one(".zsa-cox-readout");
    return {
      hidden, overflow: document.documentElement.scrollWidth > innerWidth + 1,
      tools: [...document.querySelectorAll(".zsa-cox-scene > g:not(.zsa-cox-detail)")].map(g => g.getAttribute("class")),
      cupFits: cup.left >= scene.left && cup.right <= scene.right && lid.top >= scene.top && cup.bottom <= scene.bottom,
      cupWidth: cup.width / scene.width,
      reading: one(".zsa-cox-display").textContent,
      size: parseFloat(getComputedStyle(one(".zsa-cox-display")).fontSize),
      lcd: lcd && lcd.textContent,
      lcdSize: lcd && parseFloat(getComputedStyle(lcd).fontSize) * lcd.getScreenCTM().a,
      active: document.activeElement.matches(control)
    };
  }, control);
  expect(state).toMatchObject({hidden: [], overflow: false, tools: ["zsa-cox-" + tool],
    cupFits: true, active: true, reading: reading + " g", lcd: mass ? reading + " g" : null});
  expect(state.cupWidth).toBeGreaterThan(.2);
  expect(state.size).toBeGreaterThanOrEqual(20);
  if (mass) expect(state.lcdSize).toBeGreaterThanOrEqual(14);
}

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320,640], [360,640], [390,844], [844,390], [1366,768]]) {
    test("one station with its control and reading " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "no-preference"});
      await station(page, "burner");
      const tools = ["burner", "desiccator", "balance", "preparation", "balance", "burner", "burner", "desiccator", "balance"];
      const masses = {2: run.empty, 4: run.withMetal, 8: run.heatings[0]};
      for (const [i, tool] of tools.entries()) {
        if (i % 2 === 0) await page.keyboard.press("Enter");
        else await page.locator(act).tap();
        if (!masses[i]) {
          await station(page, tool);
          await expect(page.locator(".zsa-cox-flame")).toHaveCount(tool === "burner" ? 1 : 0);
          await expect(page.locator(".zsa-cox-glow")).toHaveCount(i === 6 ? 1 : 0);
          if (i === 6) {
            // Keep the white flash distinct from the lid when gradients disappear.
            for (const colorScheme of ["light", "dark"]) {
              await page.emulateMedia({forcedColors: "active", colorScheme});
              const paper = await page.locator(".zsa-cox-scene").evaluate(n => getComputedStyle(n).backgroundColor);
              const ink = await page.locator(".zsa-cox-crucible > path").first().evaluate(n => getComputedStyle(n).stroke);
              const flash = page.locator(".zsa-cox-flash path");
              expect(ink).not.toBe(paper);
              await expect(flash).toBeVisible();
              await expect(flash).toHaveCSS("fill", ink);
              await expect(flash).toHaveCSS("stroke", paper);
              await expect(page.locator(".zsa-cox-flame path").first()).toHaveCSS("stroke", ink);
              await station(page, tool);
            }
            await page.emulateMedia({forcedColors: "none", colorScheme: "light"});
          }
          await page.clock.fastForward(2500);
        }
        await station(page, tool, masses[i], i === 8 ? title : act);
        await expect(page.locator(".zsa-cox-flame, .zsa-cox-glow")).toHaveCount(0);
      }
      expect(problems).toEqual([]);
    });
  }

  for (const colorScheme of ["light", "dark"]) {
    test("forced colors and reduced motion " + lang + " " + colorScheme, async ({page, problems}) => {
      await open(page, lang, 320, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"}, "&mode=2&error=lid");
      const cup = page.locator(".zsa-cox-crucible > path").first();
      const paper = await page.locator(".zsa-cox-scene").evaluate(n => getComputedStyle(n).backgroundColor);
      const ink = await cup.evaluate(n => getComputedStyle(n).stroke);
      expect(ink).not.toBe("none");
      expect(ink).not.toBe(paper);
      await expect(cup).toHaveCSS("fill", paper);
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press("Enter");
        if (i === 1) await expect(page.locator(".zsa-cox-glass").first()).toHaveCSS("fill", "none");
        if (i === 2) await expect(page.locator(".zsa-cox-readout")).toHaveCSS("fill", ink);
      }
      await station(page, "burner");
      const warning = "The lid is off. The magnesium burns with a bright white light, and white smoke rises out of the crucible. Never look straight at burning magnesium.";
      await expect(page.locator(".zsa-cox-result")).toContainText(lang === "en" ? warning : copy[warning]);
      expect(await page.locator(".zsa-cox-scene").evaluate(n => n.getAnimations({subtree:true}).length)).toBe(0);
      // Cool and weigh. Both choices must fit before Tab moves focus.
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      const sample = model.generate(1234, {mode: 2, metal: "mg", smoke: true});
      await station(page, "balance", sample.heatings[0], '[data-zsa-key="again"]');
      await expect(page.locator('[data-zsa-key="stop"]')).toBeInViewport({ratio: 1});
      await page.keyboard.press("Tab");
      await station(page, "balance", sample.heatings[0], '[data-zsa-key="stop"]');
      await expect(page.locator('[data-zsa-key="again"]')).toBeInViewport({ratio: 1});
      expect(problems).toEqual([]);
    });
  }
}
