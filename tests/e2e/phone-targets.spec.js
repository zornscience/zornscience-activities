"use strict";
const {test, expect} = require("@playwright/test");
const {seedRandom} = require("./fixtures");

test.use({hasTouch:true, isMobile:true});

async function open(page, folder, lang) {
  await page.addInitScript(seedRandom, 1234);
  await page.goto("/" + folder + "/?lang=" + lang + "&seed=1234");
  await page.evaluate(() => document.fonts.ready);
}

async function targets(items) {
  expect(await items.count()).toBeGreaterThan(0);
  expect(await items.evaluateAll(nodes => nodes.filter(node => {
    const box = node.getBoundingClientRect();
    return box.width < 44 || box.height < 44 || node.scrollWidth > node.clientWidth + 1;
  }).map(node => node.id || node.textContent))).toEqual([]);
}

async function fits(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
  for (const lang of ["en", "es"]) {
    test.describe(lang + " " + width + "x" + height, () => {
      test.use({viewport:{width, height}});

      test("check assignment URLs fit and have full tap height", async ({page}) => {
        await open(page, "check", lang);
        const links = page.locator("section[aria-labelledby=zsa-chk-help-title] li a");
        await targets(links);
        // No target reaches into the next one.
        expect(await links.evaluateAll(nodes => nodes.filter((node, i) => i > 0 &&
          node.getBoundingClientRect().top < nodes[i - 1].getBoundingClientRect().bottom).map(node => node.textContent))).toEqual([]);
        await fits(page);
      });

      for (const [folder, control] of [["chemical-bonding-lab", "#equipment-control"], ["metals-lab", "#light-angle"]]) {
        test(folder + " light slider and all equipment captions", async ({page}) => {
          await open(page, folder, lang);
          const slider = page.locator(control);
          // The watch glass ends at y=383 in Bonding and y=394 in Metals.
          const glass = page.locator("#apparatus text").filter({hasText:/BOROSILICATE|BOROSILICATO/});
          await expect(glass).toBeVisible();
          expect(await glass.evaluate(label => {
            const box = label.getBBox();
            const root = label.ownerSVGElement;
            const bounds = label.getBoundingClientRect();
            const point = root.createSVGPoint();
            point.x = bounds.left;
            point.y = bounds.top;
            const start = point.matrixTransform(root.getScreenCTM().inverse());
            return start.x >= 0 && start.y > 394 && start.x + box.width <= 900 && start.y + box.height <= 460;
          })).toBe(true);
          for (const sample of await page.locator("button[data-sample]").all()) {
            await sample.tap();
            await targets(slider);
            const before = await slider.inputValue();
            await slider.tap({position:{x:(await slider.boundingBox()).width * (Number(before) > 50 ? 0.2 : 0.8), y:6}});
            await expect(slider).not.toHaveValue(before);
            await expect(page.locator("#observation")).not.toBeEmpty();
            await fits(page);
          }
          // Exercise every translation, including the longest station name.
          for (const station of await page.locator("button[data-station]").all()) {
            await station.tap();
            await expect(station).toHaveAttribute("aria-pressed", "true");
            const caption = page.locator("#equipment");
            expect(await caption.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(14);
            expect(await caption.evaluate(node => {
              const label = node.getBoundingClientRect();
              const scene = document.getElementById("apparatus").getBoundingClientRect();
              return label.bottom <= scene.top && label.left >= scene.left - 1 &&
                label.right <= scene.right + 1 && node.scrollWidth <= node.clientWidth + 1;
            })).toBe(true);
            await fits(page);
          }
        });
      }

      test("equilibrium-thermo-lab whole cards respond and show keyboard focus", async ({page}) => {
        await open(page, "equilibrium-thermo-lab", lang);
        const links = page.locator("li h2 a");
        await expect(links).toHaveCount(2);
        await page.locator("header a").last().focus();
        for (const link of await links.all()) {
          await page.keyboard.press("Tab");
          await expect(link).toBeFocused();
          expect(await link.evaluate(a => {
            const card = a.closest("li");
            card.scrollIntoView({block:"center", behavior:"instant"});
            const style = getComputedStyle(card);
            const rect = card.getBoundingClientRect();
            // The title link's pseudo-element covers the artwork and the open prompt.
            const points = [rect.top + 36, rect.bottom - 36];
            return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2 &&
              rect.width >= 44 && rect.height >= 44 &&
              points.every(y => document.elementFromPoint(rect.left + 40, y)?.closest("a") === a);
          })).toBe(true);
        }
        await fits(page);
      });
    });
  }
}
