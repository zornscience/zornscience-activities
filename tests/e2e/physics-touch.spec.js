"use strict";
const {test, expect} = require("@playwright/test");

test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, reducedMotion: "reduce"});

// Start in the object's own coordinates. Aim past the stops in the drawing's
// coordinates so rounding screen pixels cannot decide the expected reading.
const labs = [
  {slug: "hookes-law-lab", tool: "#hanger", grip: [465, 76], high: 5, low: -5},
  {slug: "snells-law-lab", tool: "#laser", grip: [-45, 0], out: [160, 300], back: [550, 90], high: 80, low: 0},
  {slug: "torque-rotation-lab", tool: ".zsa-tq-grab", grip: [0, 65], out: [710, 100], back: [140, 300], high: 100, low: 51},
  {slug: "pendulum-lab", tool: "#bob", grip: [0, 23], out: [820, 170], back: [450, 350], high: 60, low: 0}
];

async function points(page, lab) {
  return page.locator(lab.tool).evaluate((el, {grip, out, back, tool}) => {
    el.scrollIntoView({block: "center", behavior: "instant"});
    const svg = el.ownerSVGElement;
    function point(node, xy) {
      const {x, y} = new DOMPoint(...xy).matrixTransform(node.getScreenCTM());
      return {x, y, id: 1};
    }
    const start = point(el, grip);
    if (!document.elementFromPoint(start.x, start.y)?.closest(tool)) throw Error("Missed " + tool);
    const rect = svg.getBoundingClientRect();
    const blank = {x: rect.left + rect.width * 0.14, y: rect.top + rect.height * 0.7, id: 1};
    return {start, blank, scroll: scrollY,
      high: out ? point(svg, out) : {...start, y: start.y + 70},
      low: back ? point(svg, back) : {...start, y: start.y - 70}};
  }, lab);
}

function reading(page, lab) {
  return page.evaluate(tool => {
    if (tool === "#hanger") return Number(document.querySelector(tool).getAttribute("aria-valuenow"));
    if (tool === ".zsa-tq-grab") return Number(document.querySelector("#zsa-tq-read-mark").textContent.match(/\d+/g).at(-1));
    return Number(document.querySelector("#angle").value);
  }, lab.tool);
}

async function touchInput(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.contacts = [];
    for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) {
      document.addEventListener(type, e => {
        if (e.isTrusted && e.pointerType === "touch") window.contacts.push([e.type, e.pointerId]);
      }, true);
    }
  });
  // Chromium performs hit testing, gesture recognition and pointer capture.
  const session = await page.context().newCDPSession(page);
  return (type, ...touchPoints) => session.send("Input.dispatchTouchEvent", {type, touchPoints});
}

for (const lang of ["en", "es"]) for (const lab of labs) {
  test.describe(lab.slug + " (" + lang + ")", () => {
    test.beforeEach(async ({page}) => {
      await page.goto("/" + lab.slug + "/?seed=1234&lang=" + lang);
    });

    test("out and back without panning, cancel at the last reading, then grab again", async ({page}) => {
      const send = await touchInput(page);
      const {start, high, low, scroll} = await points(page, lab);
      await send("touchStart", start);
      for (const [target, value] of [[high, lab.high], [low, lab.low], [high, lab.high]]) {
        await send("touchMove", target);
        await expect.poll(() => reading(page, lab)).toBe(value);
        expect(await page.evaluate(() => scrollY)).toBe(scroll);
      }
      expect(await page.evaluate(() => window.contacts.some(([type]) => type === "pointercancel"))).toBe(false);
      await send("touchCancel");
      // The cancel can reach the page a frame after the last queued move.
      await expect.poll(() => page.evaluate(() => window.contacts.at(-1)[0])).toBe("pointercancel");
      expect(await reading(page, lab)).toBe(lab.high);
      if (lab.tool === "#hanger") {
        await expect(page.locator("#pause")).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator("#step")).toBeEnabled();
      }
      if (lab.tool === ".zsa-tq-grab") await expect(page.locator('[data-zsa-key="right1"]')).toBeDisabled();
      const again = await points(page, lab);
      await send("touchStart", again.start);
      await send("touchMove", again.low);
      await expect.poll(() => reading(page, lab)).toBe(lab.low);
      await send("touchEnd");
      // This device asks for less motion, so letting go shows the finished run at once instead of playing it.
      if (lab.tool === "#hanger") {
        await expect(page.locator("#status")).toContainText(lang === "es" ? "cuatro ciclos" : "four cycles");
        await expect(page.locator("#pause")).toBeDisabled();
      }
      else expect(await reading(page, lab)).toBe(lab.low);
    });

    test("moving and lifting a second finger cannot change or release the first grip", async ({page}) => {
      const send = await touchInput(page);
      const {start, high, low, scroll} = await points(page, lab);
      await send("touchStart", start);
      const held = await reading(page, lab);
      await send("touchStart", start, {...start, x: start.x + 2, id: 2});
      const ids = await page.evaluate(() => window.contacts.filter(([type]) => type === "pointerdown").map(([, id]) => id));
      expect(ids).toHaveLength(2);
      const second = {...low, id: 2};
      await send("touchMove", start, second);
      // The browser may queue the move until the next frame.
      await expect.poll(() => page.evaluate(() => window.contacts)).toContainEqual(["pointermove", ids[1]]);
      expect(await reading(page, lab)).toBe(held);
      await send("touchEnd", second);
      expect(await reading(page, lab)).toBe(held);
      await send("touchMove", high);
      await expect.poll(() => reading(page, lab)).toBe(lab.high);
      await send("touchEnd");
      const events = await page.evaluate(() => window.contacts);
      expect(events.filter(([type]) => type === "pointerup" || type === "pointercancel"))
        .toEqual([["pointerup", ids[1]], ["pointerup", ids[0]]]);
      expect(await page.evaluate(() => scrollY)).toBe(scroll);
    });

    test("keyboard and tap controls reach the same upper stop as a drag", async ({page}) => {
      for (const input of ["keyboard", "tap"]) {
        if (input === "tap") await page.reload();
        expect(await reading(page, lab)).not.toBe(lab.high);
        if (lab.tool === ".zsa-tq-grab") {
          const plus = page.locator('[data-zsa-key="right5"]');
          for (let i = 0; i < 8; i++) {
            if (input === "keyboard") await plus.press("Enter");
            else await plus.tap();
            expect(await reading(page, lab)).toBe(60 + 5 * (i + 1));
          }
        } else {
          if (lab.tool === "#bob") await page.locator("#settings-toggle").tap();
          const range = page.locator(lab.tool === "#hanger" ? "#amplitude" : "#angle");
          if (input === "keyboard") {
            if (lab.tool === "#hanger") {
              for (let i = 0; i < 10; i++) await page.locator("#hanger").press("ArrowDown");
            } else if (lab.tool === "#laser") await page.locator("#laser").press("End");
            else await range.press("End");
          } else {
            await range.evaluate(el => el.scrollIntoView({block: "center", behavior: "instant"}));
            const box = await range.boundingBox();
            await page.touchscreen.tap(box.x + box.width - 4, box.y + box.height / 2);
            if (lab.tool === "#hanger") {
              // Read the initial displacement in the click event, before the first animation frame.
              await page.evaluate(() => document.querySelector("#release").addEventListener("click", () => {
                window.releasedAt = Number(document.querySelector("#hanger").getAttribute("aria-valuenow"));
              }, {once: true}));
              await page.locator("#release").tap();
              expect(await page.evaluate(() => window.releasedAt)).toBe(lab.high);
              continue;
            }
          }
        }
        expect(await reading(page, lab)).toBe(lab.high);
      }
    });

    test("a swipe on the drawing outside the grip scrolls the page", async ({page}) => {
      const send = await touchInput(page);
      const {blank, scroll} = await points(page, lab);
      await send("touchStart", blank);
      for (const dy of [25, 65, 110]) await send("touchMove", {...blank, y: blank.y - dy});
      await send("touchEnd");
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(scroll);
    });
  });
}

for (const lang of ["en", "es"]) {
  test("snells-law-lab protractor still snaps by drag, key and tap (" + lang + ")", async ({page}) => {
    for (const input of ["drag", "keyboard", "tap"]) {
      await page.goto("/snells-law-lab/?seed=1234&lang=" + lang);
      const pro = page.locator("#protractor");
      if (input === "drag") {
        const send = await touchInput(page);
        const {start, high} = await points(page, {tool: "#protractor", grip: [0, 0], out: [500, 300]});
        await send("touchStart", start);
        await send("touchMove", high);
        await send("touchEnd");
      } else if (input === "keyboard") await pro.press("Enter");
      else await page.locator("#snap").tap();
      await expect(pro).toHaveAttribute("transform", "translate(480 300)");
    }
  });
}
