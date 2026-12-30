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
      if (!r.width || !r.height || r.top < -1 || r.bottom > (innerWidth === 360 ? innerHeight - 20 : innerHeight + 1) ||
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
    async function open(page, slug, reducedMotion = "no-preference") {
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion});
      await page.addInitScript(seedRandom, 1234);
      await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
      await page.evaluate(() => document.fonts.ready);
    }

    test("electrochemistry-lab playback and full event text" + size, async ({page}) => {
      await open(page, "electrochemistry-lab");
      const controls = ["#cell-scene", "#run", "#step", "#restart", "#status"];
      await large(page, ".zsa-ec-playback button");
      await page.locator("#run").tap();
      await expect(page.locator("#status")).toContainText(lang === "es" ? "reproduciendo" : "Running");
      await together(page, ...controls);
      await page.locator("#restart").tap();
      await page.locator("#example").selectOption("Zn,Ag");
      // The silver sample uses the longer plural form and two-digit event numbers.
      for (let i = 1; i <= 12; i++) await page.locator("#step").press("Enter");
      await expect(page.locator("#status")).toContainText(lang === "es" ? "Evento 12 de 12" : "Event 12 of 12");
      await together(page, ...controls);
      await separate(page, ".vessel-caption");
      // Reverse the cell to put the plural on the other half of the sentence.
      await page.locator("#mode").selectOption("electrolytic");
      for (let i = 1; i <= 12; i++) await page.locator("#step").press("Enter");
      await expect(page.locator("#status")).toContainText(lang === "es" ? "Evento 12 de 12" : "Event 12 of 12");
      await together(page, ...controls);
      await separate(page, ".vessel-caption");
      await expect(page.locator("#builder")).toHaveAttribute("open", "");
      await page.locator("#reset").click();
      await separate(page, ".vessel-caption");
    });

    test("equipotential-lab map, strength and long readings" + size, async ({page}) => {
      await open(page, "equipotential-lab");
      const probe = page.locator("#probe");
      await large(page, "#probe, #strength");
      await page.locator("#strength").press("End");
      await together(page, "#strength", "#charge-value", "#board", "#voltage");
      await page.locator("#strength").press("Home");
      await page.locator("#strength").press("ArrowRight");
      await probe.press("ArrowUp");
      const visible = ["#board", "#probe", "#voltage", "#position", "#field-value", "#probe-insight"];
      await expect(page.locator("#probe-insight")).toContainText(lang === "es" ? "voltaje casi cero" : "Near-zero voltage");
      await together(page, ...visible);
      await page.locator("#preset").selectOption("like");
      await probe.press("ArrowDown");
      await expect(page.locator("#probe-insight")).toContainText(lang === "es" ? "campo es cero" : "Zero field");
      await together(page, ...visible);
      await separate(page, ".meter-top span, .lcd, .probe-info > *");
    });
    if (width === 360) {
      test("equipotential-lab two real touches keep the first probe owner" + size, async ({page}) => {
        await open(page, "equipotential-lab");
        const probe = page.locator("#probe"), position = page.locator("#position");
        await probe.focus();
        const box = await probe.boundingBox();
        const contact = (id,dx,dy) => ({id, x:box.x+box.width/2+dx, y:box.y+box.height/2+dy});
        const session = await page.context().newCDPSession(page);
        const touch = (type,...touchPoints) => session.send("Input.dispatchTouchEvent", {type,touchPoints});
        const before = await position.textContent();
        await touch("touchStart",contact(1,0,0));
        const first = contact(1,24,-30);
        await touch("touchMove",first);
        await expect(position).not.toHaveText(before);
        const held = await position.textContent(), reading = await page.locator("#voltage").textContent();
        await touch("touchStart",first,contact(2,-60,48));
        await touch("touchMove",first,contact(2,-75,57));
        expect(await position.textContent()).toBe(held);
        expect(await page.locator("#voltage").textContent()).toBe(reading);
        await touch("touchMove",contact(1,35,-45),contact(2,-75,57));
        await expect(position).not.toHaveText(held);
        await touch("touchEnd");
      });
    }

    test("scientific-calculator keypad and second function indicator" + size, async ({page}) => {
      await open(page, "scientific-calculator");
      const second = '[data-key="2nd"]';
      await large(page, ".keypad [data-key]");
      await separate(page, ".keypad [data-key], .key > span:not(:empty)");
      await page.locator("#expression").click();
      await page.keyboard.type("1/7");
      await page.keyboard.press("Enter");
      await expect(page.locator("#answer")).toHaveText("0.1428571429");
      await page.locator(second).tap();
      await expect(page.locator("#indicators")).toContainText("2nd");
      await together(page, second, ".lcd", "#answer", "#indicators");
      // The longest translated second-function prompt uses the same fixed LCD.
      await page.locator('[data-key="0"]').evaluate(button => button.click());
      await expect(page.locator("#answer")).toHaveText(lang === "es" ?
        "¿Restablecer ajustes, memoria y entrada?" : "Reset settings, memory and entry?");
      await together(page, second, ".lcd", "#answer", "#indicators");
      await page.locator('[data-key="CLEAR"]').evaluate(button => button.click());
      await page.locator("#fullscreen").tap();
      await expect(page.locator("body")).toHaveClass(/calculator-fullscreen/);
      await large(page, second);
      await together(page, second, "#indicators", "#answer");
      await expect(page.locator("#answer")).toHaveText("0.1428571429");
    });

    test("video-analysis-lab next frame and ruler ends" + size, async ({page}) => {
      await open(page, "video-analysis-lab");
      const next = page.locator("#zsa-va-next");
      const visible = ["#zsa-va-overlay", "#zsa-va-frame-read", "#zsa-va-next", "#zsa-va-slider"];
      for (const [clip,last] of [["drop",42], ["projectile",37]]) {
        await page.locator('input[name="zsa-va-clip"][value="' + clip + '"]').check();
        await next.tap();
        await expect(page.locator("#zsa-va-slider")).toHaveValue("1");
        await together(page, ...visible);
        await large(page, ".zsa-va-ruler .zsa-va-hit");
        await separate(page, ".zsa-va-overlay text");
        for (const key of ["a","b"]) {
          const end = page.locator('[data-zsa-va-handle="' + key + '"]');
          const box = await end.boundingBox();
          // A tap 20 CSS pixels from the center is beyond the old hit area.
          await page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2 + 20);
          await expect(end).toBeFocused();
          await expect(page.locator("#zsa-va-slider")).toHaveValue("1");
        }
        await page.locator("#zsa-va-slider").fill(String(last - 1));
        await next.press("Enter");
        await expect(page.locator("#zsa-va-frame-read")).toContainText(lang === "es" ? "Cuadro " + last + " de " + last : "Frame " + last + " of " + last);
        await together(page, ...visible);
        await separate(page, ".zsa-va-gaxes text");
      }
    });
  }
}

// A tablet viewport keeps the charge controls and board in reach at the same time.
test.describe("equipotential-lab drag recovery", () => {
  test.use({viewport:{width:1024, height:1024}});

  async function center(node) {
    const box = await node.boundingBox();
    return {x:box.x + box.width/2, y:box.y + box.height/2};
  }

  async function checkDrags(page, drag) {
    for (const selector of ["#probe", ".field-charge"]) {
      const item = page.locator(selector).first();
      const start = await center(item);
      await drag(start, {x:start.x, y:start.y-50});
      await expect.poll(async () => (await center(item)).y, {message:selector + " can move again"})
        .toBeLessThan(start.y-25);
    }
    const map = await center(page.locator("#map"));
    const position = page.locator("#position"), before = await position.textContent();
    await page.touchscreen.tap(map.x, map.y+70);
    await expect(position).not.toHaveText(before);
  }

  for (const lang of ["en", "es"]) {
    test("Delete while holding a charge with the mouse " + lang, async ({page}) => {
      await page.goto("/equipotential-lab/?seed=1234&lang=" + lang);
      const charges = page.locator(".field-charge");
      const start = await center(charges.first());
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.keyboard.press("Delete");
      await expect(charges).toHaveCount(1);
      await page.mouse.up();
      await checkDrags(page, async (from, to) => {
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        await page.mouse.move(to.x, to.y);
        await page.mouse.up();
      });
    });

    for (const [control, release] of [["add-positive", "touchEnd"], ["add-positive", "touchCancel"], ["remove", "touchEnd"]]) {
      test("two touches rebuild the charge buttons via " + control + " and " + release + " " + lang, async ({page}) => {
        await page.goto("/equipotential-lab/?seed=1234&lang=" + lang);
        const session = await page.context().newCDPSession(page);
        const touch = (type, ...touchPoints) => session.send("Input.dispatchTouchEvent", {type, touchPoints});
        const charges = page.locator(".field-charge"), button = page.locator("#" + control);
        const first = {id:1, ...await center(charges.first())};
        const second = {id:2, ...await center(button)};
        // Chromium suppresses click during multitouch. Activate the actual control
        // on the second trusted contact while the first is still dragging.
        await button.evaluate(node => node.addEventListener("pointerdown", event => {
          if (event.isTrusted && !event.isPrimary) node.click();
        }, {once:true}));
        await touch("touchStart", first);
        await touch("touchStart", first, second);
        await expect(charges).toHaveCount(control === "remove" ? 1 : 3);
        await touch("touchMove", {...first, y:first.y+50}, second);
        if (control === "add-positive") {
          // The original charge still exists, although its button was replaced.
          await expect.poll(async () => (await center(charges.first())).y).toBeGreaterThan(first.y+25);
        }
        await touch(release);
        await checkDrags(page, async (from, to) => {
          await touch("touchStart", {id:1, ...from});
          await touch("touchMove", {id:1, ...to});
          await touch("touchEnd");
        });
      });
    }
  }
});
