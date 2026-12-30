"use strict";
const {test, expect} = require("@playwright/test");
const {seedRandom} = require("./fixtures");

test.use({hasTouch:true, isMobile:true});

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
    async function open(page, slug, reducedMotion = "reduce") {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion});
      await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
      await page.evaluate(() => document.fonts.ready);
    }

    if (width === 360) {
      test("leaf-disk-lab preparation respects a focus change" + size, async ({page}) => {
        await open(page, "leaf-disk-lab", "no-preference");
        const action = page.locator("#zsa-ld-preparation button");
        // Move away in the same task, before the first animation frame.
        await action.evaluate(button => {
          button.focus();
          button.click();
          document.getElementById("zsa-ld-speed").focus();
        });
        await expect(action).toHaveText(lang === "es" ? "Agregar solución de bicarbonato" : "Add bicarbonate solution", {timeout:30000});
        await expect(page.locator("#zsa-ld-speed")).toBeFocused();
      });

      test("faraday-lab drop respects a focus change" + size, async ({page}) => {
        await open(page, "faraday-lab", "no-preference");
        const release = page.locator("#release");
        await release.evaluate(button => {
          button.focus();
          button.click();
          document.getElementById("reset").focus();
        });
        await expect(release).toHaveText(lang === "es" ? "Soltar de nuevo" : "Release again", {timeout:60000});
        await expect(page.locator("#reset")).toBeFocused();
      });
    }

    // The unknown is random, and its color name sets how many lines the reading takes.
    if (width === 360) {
      for (const [seed, en, es] of [[7,"pale pink","rosa pálido"], [1,"pink","rosa"], [4,"deep pink","rosa intenso"]]) {
        test("beers-law-lab message stays on screen with a " + en + " unknown" + size, async ({page}) => {
          await page.addInitScript(seedRandom, seed);
          await open(page, "beers-law-lab");
          await page.locator("#zsa-bl-zero").tap();
          await page.locator("#zsa-bl-unknown").tap();
          await expect(page.locator("#zsa-bl-cuvette-value")).toHaveText(lang === "es" ? "Muestra desconocida (" + es + ")" : "Unknown (" + en + ")");
          await together(page, "#zsa-bl-instrument", ".zsa-bl-readouts", "#zsa-bl-unknown", "#zsa-bl-status");
        });
      }
    }

    for (const motion of ["no-preference","reduce"]) {
      test("leaf-disk-lab preparation and focus " + motion + size, async ({page}) => {
        await open(page, "leaf-disk-lab", motion);
        const selector = "#zsa-ld-preparation button", action = page.locator(selector);
        await large(page, selector);
        await action.press("Enter");
        await expect(action).toHaveText(lang === "es" ? "Agregar solución de bicarbonato" : "Add bicarbonate solution", {timeout:30000});
        await expect(action).toBeFocused();
        await expect(action).toBeEnabled();
        await together(page, "#zsa-ld-scene svg", selector, "#zsa-ld-result");
        await separate(page, "#zsa-ld-scene svg > text");
        await action.press("Enter");
        await expect(action).toBeFocused();
        await action.press("Enter");
        await expect(page.locator("#zsa-ld-run")).toBeFocused();
        await together(page, "#zsa-ld-scene svg", "#zsa-ld-run", "#zsa-ld-result");
      });
    }

    for (const motion of ["no-preference","reduce"]) {
      test("faraday-lab strength and release focus " + motion + size, async ({page}) => {
        await open(page, "faraday-lab", motion);
        await large(page, "#strength, #release");
        await page.locator("#strength").press("ArrowRight");
        await together(page, "#strength", "#strength-value", "#apparatus");
        await page.locator("#strength").press("ArrowLeft");
        const release = page.locator("#release");
        await release.press("Enter");
        await expect(release).toHaveText(lang === "es" ? "Soltar de nuevo" : "Release again", {timeout:60000});
        await expect(release).toBeEnabled();
        await expect(release).toBeFocused();
        await together(page, "#apparatus", "#state", "#release", "#observation");
        await separate(page, ".scene-bottom span");
      });
    }

    test("atwood-machine sliders and travel limit" + size, async ({page}) => {
      await open(page, "atwood-machine", "no-preference");
      await large(page, "#m1, #m2, #release, #reset");
      for (const id of ["#m1", "#m2"]) {
        await page.locator(id).press("ArrowRight");
        await together(page, id, id + "-value", "#apparatus", "#direction");
        await page.locator(id).press("ArrowLeft");
      }
      await page.locator("#release").tap();
      await expect(page.locator("#release")).toHaveText(lang === "es" ? "Recorrido completo" : "Travel complete", {timeout:30000});
      await together(page, "#apparatus", "#release", "#reset", "#state", "#clock", "#direction");
      await separate(page, ".scene-bottom span");
    });

    test("beers-law-lab instrument and measurements" + size, async ({page}) => {
      await open(page, "beers-law-lab", "no-preference");
      const instrument = "#zsa-bl-instrument";
      await large(page, ".zsa-bl-steps button, #zsa-bl-conc");
      await page.locator("#zsa-bl-zero").tap();
      await expect(page.locator("#zsa-bl-a-value")).toHaveText("0.000");
      await expect(page.locator("#zsa-bl-instrument .zsa-bl-lcd-big")).toHaveText("A 0.000");
      await together(page, instrument, ".zsa-bl-readouts", "#zsa-bl-zero", "#zsa-bl-status");
      await separate(page, instrument + " text");
      await separate(page, ".zsa-bl-label-dark, .zsa-bl-knob, .zsa-bl-lcd");
      await page.locator("#zsa-bl-conc").fill("0.1");
      await page.locator("#zsa-bl-standard").press("Enter");
      await expect(page.locator("#zsa-bl-a-value")).not.toHaveText("0.000");
      await together(page, instrument, ".zsa-bl-readouts", "#zsa-bl-standard", "#zsa-bl-status");
      await page.locator("#zsa-bl-unknown").tap();
      await together(page, instrument, ".zsa-bl-readouts", "#zsa-bl-unknown", "#zsa-bl-status");
    });
  }
}
