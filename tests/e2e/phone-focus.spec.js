"use strict";
const {test, expect, seedRandom} = require("./fixtures");
test.use({hasTouch:true, isMobile:true});

const key = (page, name) => page.locator('[data-zsa-key="' + name + '"]');
function phones(lab, run) {
  for (const lang of ["en", "es"]) {
    for (const [width, height] of [[320,640], [360,640], [390,844], [844,390]]) {
      test(lab + " " + lang + " " + width + "x" + height, async ({page, problems}) => {
        void problems;
        await page.setViewportSize({width, height});
        await page.emulateMedia({reducedMotion:"no-preference"});
        await page.addInitScript(seedRandom, 1234);
        await page.goto("/" + lab + "/?lang=" + lang + "&seed=1234");
        await run(page, width, lang);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      });
    }
  }
}

// Inspect the actual viewport after the action, without scrolling any target into view.
async function together(page, selector) {
  const stats = await page.locator(selector).evaluateAll(nodes => {
    const boxes = nodes.map(n => n.getBoundingClientRect());
    const top = Math.min(...boxes.map(b => b.top)), bottom = Math.max(...boxes.map(b => b.bottom));
    return {visible:boxes.length > 0 && boxes.every(b => b.width && b.height && b.left >= 0 && b.right <= innerWidth &&
      b.top >= 0 && b.bottom <= innerHeight), spare:innerHeight - bottom + top};
  });
  expect(stats.visible, selector).toBe(true);
  if (page.viewportSize().width === 360) expect(stats.spare).toBeGreaterThanOrEqual(20);
}

// Line boxes are rounded to whole pixels, so neighbors may share up to 1.5 px of empty space above or below their letters.
async function separate(labels) {
  const collisions = await labels.evaluateAll(nodes => {
    const boxes = nodes.map(n => n.getBoundingClientRect());
    return nodes.filter((n,i) => boxes.slice(i+1).some(b => {
      const a = boxes[i];
      return a.top < b.bottom - 1.5 && b.top < a.bottom - 1.5 && a.left < b.right && b.left < a.right;
    })).map(n => n.textContent);
  });
  expect(await labels.count()).toBeGreaterThan(1);
  expect(collisions).toEqual([]);
}

phones("building-elements-lab", async (page, width) => {
  const plus = key(page, "p-more");
  const scene = ".zsa-be-info, .zsa-be-canvas, .zsa-be-tray";
  await plus.tap();
  await expect(key(page, "z")).toHaveText("1");
  await together(page, scene);
  await key(page, "mode-free").tap();
  await expect(page.locator(".zsa-be-elz")).toHaveCount(36);
  if (width === 320) await expect(page.locator(".zsa-be-elz").first()).toHaveCSS("font-size", "14px");
  await separate(page.locator(".zsa-be-elz, .zsa-be-elsym"));
  // Check every isotope name, including the longest in each language, with a two digit mass.
  await key(page, "el:36").tap();
  const minus = key(page, "p-less");
  await minus.press("Enter");
  await together(page, scene);
  const clipped = await minus.evaluate(button => {
    const bad = [];
    for (let z = 34; z >= 1; z--) {
      button.click();
      const boxes = [".zsa-be-info", ".zsa-be-canvas", ".zsa-be-tray"].map(s => document.querySelector(s).getBoundingClientRect());
      const top = Math.min(...boxes.map(b => b.top)), bottom = Math.max(...boxes.map(b => b.bottom));
      if (top < 0 || bottom > innerHeight || (innerWidth === 360 && innerHeight - bottom + top < 20)) bad.push(z);
    }
    return bad;
  });
  expect(clipped).toEqual([]);
  await expect(key(page, "z")).toHaveText("1");
});

// The smallest and largest size, in screen pixels, of a scene's words, and whether each one is inside its drawing.
async function words(locator) {
  return locator.evaluateAll(nodes => {
    const sizes = nodes.map(n => parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a);
    return {least:Math.min(...sizes), outside:nodes.filter(n => {
      const a = n.getBoundingClientRect(), b = n.ownerSVGElement.getBoundingClientRect();
      return a.left < b.left || a.right > b.right || a.top < b.top || a.bottom > b.bottom;
    }).map(n => n.textContent)};
  });
}
// Start a run from the keyboard. Focus stays on its button through the run and the result.
async function runFrom(page, name, done) {
  await key(page, name).focus();
  await page.keyboard.press("Enter");
  await expect(key(page, name)).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, name)).toBeFocused();
  await done();
  await expect(key(page, name)).toBeFocused();
}

phones("chi-square-genetics-lab", async (page, width) => {
  const scene = page.locator(".zsa-csq-scene").first(), names = scene.locator(".zsa-csq-svgfit, .zsa-csq-tally, .zsa-csq-lcd");
  await runFrom(page, "count", () => expect(page.locator("#zsa-csq-read-ear")).toContainText(/Counted|Contad/, {timeout:20_000}));
  await expect(key(page, "count")).not.toHaveAttribute("aria-disabled", "true");
  if (width < 844) {
    await together(page, ".zsa-csq-scene, #zsa-csq-read-ear, [data-zsa-key=count]");
    await separate(names);
  }
  let size = await words(names);
  expect(size.outside).toEqual([]);
  expect(size.least).toBeGreaterThan(9.5);
  await key(page, "part:2").tap();
  await runFrom(page, "sort", () => expect(page.locator("#zsa-csq-read-flies")).toContainText(/Sorted|Clasificad/, {timeout:20_000}));
  const flies = page.locator("#zsa-csq-scenebox").locator(".zsa-csq-svgfit, .zsa-csq-svgsmall");
  if (width < 844) {
    await together(page, "#zsa-csq-scenebox .zsa-csq-scene, #zsa-csq-read-flies, [data-zsa-key=sort]");
    await separate(flies);
  }
  size = await words(flies);
  expect(size.outside).toEqual([]);
  expect(size.least).toBeGreaterThan(8);
  // Tab goes on from the finished button instead of starting again at the top of the page.
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement.closest("#zsa-csq-bench, #zsa-csq-task")))).toBe(true);
});

phones("gel-electrophoresis-lab", async (page, width) => {
  const panel = page.locator(".zsa-ge-svgpanel");
  const fits = async count => {
    await expect(panel).toHaveCount(count);
    const size = await words(panel);
    expect(size.outside).toEqual([]);
    expect(size.least).toBeGreaterThan(9);
    if (width < 844) await separate(page.locator(".zsa-ge-svgpanel, .zsa-ge-lcd"));
  };
  if (width < 844) await fits(6);
  await runFrom(page, "run", () => expect(key(page, "stain")).not.toHaveAttribute("aria-disabled", "true", {timeout:20_000}));
  await page.keyboard.press("Tab");
  await expect(key(page, "stain")).toBeFocused();
  await runFrom(page, "stain", () => expect(key(page, "pour")).toBeEnabled({timeout:20_000}));
  if (width < 844) await fits(5);
  await page.keyboard.press("Tab");
  await expect(key(page, "pour")).toBeFocused();
});

phones("periodic-trends", async (page, width) => {
  const atoms = page.locator("[data-zsa-atom]");
  await expect(atoms).toHaveCount(32);
  if (width < 844) await expect(page.locator(".zsa-ptr-mode-code")).toHaveCSS("font-size", "14px");
  for (const trend of ["radius", "en"]) {
    await page.locator("#zsa-ptr-see-" + trend).tap();
    if (width === 844) continue;
    const boxes = await atoms.evaluateAll(nodes => nodes.map(n => {
      const b = n.querySelector("rect").getBoundingClientRect();
      return {x:b.left + b.width / 2, y:b.top + 3, w:b.width, h:b.height, name:n.dataset.zsaAtom};
    }));
    expect(boxes.filter(b => b.h < 44 || b.w < 30)).toEqual([]);
    // The rows' tap areas meet but do not overlap.
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => {
      if (Math.abs(a.x - b.x) < 2) expect(Math.abs(a.y - b.y), a.name + " " + b.name).toBeGreaterThanOrEqual(Math.min(a.h, b.h) - 1);
    }));
  }
  if (width < 844) {
    // A tap well above a small atom's ball still picks it.
    await page.locator("#zsa-ptr-see-radius").tap();
    await page.waitForTimeout(1500);
    const box = await page.locator('[data-zsa-atom="Kr"] rect').boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + 4);
    await expect(page.locator('[data-zsa-atom="Kr"]')).toHaveClass(/is-pick-/);
  }
});
