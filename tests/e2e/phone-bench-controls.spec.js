"use strict";
const {test, expect} = require("@playwright/test");

test.use({hasTouch:true, isMobile:true});
async function large(page, selector) {
  const targets = page.locator(selector);
  expect(await targets.count()).toBeGreaterThan(0);
  expect(await targets.evaluateAll(items => items.filter(item => {
    const box = item.getBoundingClientRect();
    return box.width < 44 || box.height < 44;
  }).map(item => item.id || item.outerHTML.slice(0, 70)))).toEqual([]);
}

// Chromium recognizes real touch gestures through CDP. Exercise the same
// out-and-back motion with the mouse on engines without a touch drag API.
async function dragThumb(page, browserName, hit, input) {
  const box = await hit.boundingBox(), x = box.x + box.width/2, y = box.y + box.height/2;
  const scroll = await page.evaluate(() => scrollY);
  const cdp = browserName === "chromium" ? await page.context().newCDPSession(page) : null;
  async function move(type, dx, dy) {
    if (cdp) return cdp.send("Input.dispatchTouchEvent", {type,
      touchPoints:type === "touchEnd" ? [] : [{x:x+dx,y:y+dy,id:1}]});
    if (type === "touchEnd") return page.mouse.up();
    await page.mouse.move(x+dx,y+dy);
    if (type === "touchStart") await page.mouse.down();
  }
  await move("touchStart",0,0);
  await move("touchMove",24,-24);
  await move("touchMove",40,-48);
  await expect.poll(async () => Number(await input.inputValue())).toBeGreaterThan(0.08);
  await move("touchMove",14,-18);
  await move("touchMove",4,0);
  await move("touchEnd");
  await expect.poll(async () => Number(await input.inputValue())).toBeLessThan(0.04);
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  if (cdp) await cdp.detach();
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

    test("virtual-lab-graphing Load keeps the named chart and result in sight" + size, async ({page}) => {
      await open(page, "virtual-lab-graphing");
      page.on("dialog", dialog => dialog.accept());
      const chart = page.locator("#zsa-vlg-chart");
      expect(await chart.evaluate(el => parseFloat(getComputedStyle(el,"::before").fontSize))).toBeGreaterThanOrEqual(14);
      for (const example of ["water","gas","candle"]) {
        await page.locator("#zsa-vlg-example").selectOption(example);
        const previous = await page.locator("#zsa-vlg-title").inputValue();
        await page.locator("#zsa-vlg-load").tap();
        await together(page, "#zsa-vlg-load", "#zsa-vlg-chart", "#zsa-vlg-chartnote");
        await expect(page.locator("#zsa-vlg-title")).not.toHaveValue(previous);
        await expect(chart).toHaveAttribute("data-zsa-title", await page.locator("#zsa-vlg-title").inputValue());
        await large(page, ".zsa-vlg-remove");
      }
    });

    test("equilibrium-lab keeps changes beside the reactor and state" + size, async ({page}) => {
      await open(page, "equilibrium-lab");
      const state = page.locator("#state"), before = await state.textContent();
      await page.locator("#add").tap();
      await expect(state).not.toHaveText(before);
      await together(page, "#add", "#vessel", "#state");
      await large(page, "#temp, #volume");
      await separate(page, "#eq-graph text");
      await page.locator("#system").selectOption("ions");
      await page.locator("#ion-add").tap();
      await together(page, "#ion-add", "#ion-view", "#ion-state");
      await large(page, "#ion-temp");
      await separate(page, "#ion-graph text");
    });

    test("standing-waves-lab focus, cursor targets and separation" + size, async ({page, browserName}) => {
      await open(page, "standing-waves-lab");
      if (await page.locator("#mobile-setup").isVisible()) await page.locator("#mobile-setup > summary").tap();
      await large(page, ".investigation summary, .model-note summary, .cursor-hit, #frequency-up, #frequency-down, [data-harmonic]");
      await page.locator(".apparatus-viewport").focus();
      await page.keyboard.press("Tab");
      const handle = page.locator('[data-cursor="a"]');
      await expect(handle).toBeFocused();
      await expect(handle.locator(".cursor-hit")).toHaveCSS("outline-style","solid");
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#cursor-a")).toHaveValue("0.001");
      await page.locator("#cursor-a").press("ArrowRight");
      await expect(page.locator("#separation")).toHaveText("0.398 m");
      await together(page, "#cursor-a", ".apparatus-viewport", "#separation");
      await page.locator("#cursor-b").press("Home");
      await page.locator("#cursor-a").press("Home");
      await separate(page, ".cursor-hit");
      for (const letter of ["a","b"]) {
        const hit = page.locator('[data-cursor="'+letter+'"] .cursor-hit');
        const input = page.locator("#cursor-"+letter);
        await input.press("Home");
        await dragThumb(page, browserName, hit, input);
        await input.press("Home");
        await hit.tap({position:{x:40,y:22}});
        expect(Number(await page.locator("#cursor-"+letter).inputValue())).toBeGreaterThan(0);
        await page.locator("#cursor-"+letter).press("End");
        await together(page, "#cursor-"+letter, ".apparatus-viewport", "#separation", '[data-cursor="'+letter+'"] .cursor-hit');
      }
    });

    test("circuit-builder Wire and full-size placement controls work with the board visible" + size, async ({page}) => {
      await open(page, "circuit-builder");
      const wire = "#zsa-cb-tool-wire", board = "#zsa-cb-board", place = "#zsa-cb-spot-place";
      await page.locator(wire).tap();
      await expect(page.locator(wire)).toHaveAttribute("aria-pressed","true");
      await together(page, wire, board);
      await large(page, ".zsa-cb-tool, #zsa-cb-spotpick, #zsa-cb-spot-place");
      await separate(page, ".zsa-cb-tag, .zsa-cb-probehead");
      const spot = page.locator('[data-slot="h:0,0"]'), empty = await spot.getAttribute("aria-label");
      await page.locator("#zsa-cb-spotpick").selectOption("h:0,0");
      await page.locator(place).tap();
      await expect(spot).not.toHaveAttribute("aria-label",empty);
      await together(page, board, "#zsa-cb-spotpick", place);
    });
  }
}
