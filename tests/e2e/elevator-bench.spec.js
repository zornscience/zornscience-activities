"use strict";
// The Elevator Scale Lab's large drawing: the scale reading is on the screen right after a ride at phone, Chromebook and
// laptop sizes in both languages, the arrows point the way the physics says, high contrast keeps the shapes, and the
// shaft wall moves once after a ride and not at all with reduced motion.
const {test, expect} = require("./fixtures");
const model = require("../../elevator-lab/model.js");
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');

async function open(page, lang, width, height, media) {
  await page.setViewportSize({width, height});
  await page.emulateMedia(media);
  await page.goto("/elevator-lab/?lang=" + lang);
  await page.evaluate(() => document.fonts.ready);
}
async function ride(page, r) {
  await key(page, "dir:" + r.dir).focus();
  await page.keyboard.press("Enter");
  await key(page, "change:" + r.change).focus();
  await page.keyboard.press("Enter");
  await key(page, "predict:" + r.compare).check();
  await key(page, "ride").focus();
  await page.keyboard.press("Enter");
}
// Measured in the current viewport, without scrolling anything into view.
const look = page => page.evaluate(() => {
  const one = s => document.querySelector(s), box = s => one(s).getBoundingClientRect();
  const lcd = one(".zsa-ev-displaytext"), scene = box(".zsa-ev-scene");
  const seen = s => { const r = box(s); return r.width > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; };
  const arrows = [...document.querySelectorAll(".zsa-ev-scene [class$='-head']")].map(n => n.getBoundingClientRect());
  return {overflow: document.documentElement.scrollWidth > innerWidth + 1, scale: seen(".zsa-ev-display"), rider: seen(".zsa-ev-person"),
    lcd: lcd.textContent, size: parseFloat(getComputedStyle(lcd).fontSize) * lcd.getScreenCTM().a,
    person: box(".zsa-ev-person").height / scene.height,
    inside: arrows.length === 2 && arrows.every(r => r.left >= scene.left && r.right <= scene.right && r.top >= scene.top && r.bottom <= scene.bottom)};
});

for (const lang of ["en", "es"]) {
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1366, 768]]) {
    test("the elevator is large and its reading is on the screen after a ride " + lang + " " + width, async ({page, problems}) => {
      await open(page, lang, width, height, {reducedMotion: "reduce"});
      await expect(page.locator(".zsa-ev-displaytext")).toHaveText("490 N");
      for (const id of model.SEGMENTS) {
        const r = model.byId(id);
        await ride(page, r);
        const now = await look(page);
        expect(now).toMatchObject({overflow: false, scale: true, rider: true, lcd: model.force(r.reading), inside: true});
        expect(now.size, "the scale's digits").toBeGreaterThanOrEqual(12);
        expect(now.person, "the rider fills the drawing").toBeGreaterThan(0.6);
        await expect(key(page, "ride")).toBeFocused();
      }
      expect(problems).toEqual([]);
    });
  }
}

test("the arrows point with the velocity and the acceleration", async ({page, problems}) => {
  await open(page, "en", 1366, 768, {reducedMotion: "reduce"});
  for (const id of model.SEGMENTS) {
    const r = model.byId(id);
    await ride(page, r);
    // An arrow points up when its head is above the middle of its shaft.
    const up = await page.evaluate(() => ["v", "a"].map(k => {
      const shaft = document.querySelector(".zsa-ev-scene .zsa-ev-" + k + "arrow"), head = document.querySelector(".zsa-ev-scene .zsa-ev-" + k + "arrow-head");
      if (!shaft) return head && head.tagName;
      const s = shaft.getBoundingClientRect(), h = head.getBoundingClientRect();
      return h.top + h.height / 2 < s.top + s.height / 2;
    }));
    expect(up, id).toEqual([r.v > 0, r.a === 0 ? "ellipse" : r.a > 0]);
  }
  expect(problems).toEqual([]);
});

test("the shaft wall moves once after a ride, and never with reduced motion", async ({page, problems}) => {
  const moving = () => page.locator(".zsa-ev-scene").evaluate(n => n.getAnimations({subtree: true}).length);
  await open(page, "en", 1366, 768, {reducedMotion: "no-preference"});
  expect(await moving()).toBe(0);
  await ride(page, model.ride("up", "faster"));
  expect(await moving()).toBe(1);
  // Pinning redraws the bench. The wall stays still.
  await key(page, "pin").click();
  expect(await moving()).toBe(0);
  await page.emulateMedia({reducedMotion: "reduce"});
  await ride(page, model.ride("down", "faster"));
  expect(await moving()).toBe(0);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"]) {
  test("high contrast keeps the car, the rider, the scale and both arrows " + colorScheme, async ({page, problems}) => {
    await open(page, "es", 360, 640, {forcedColors: "active", colorScheme, reducedMotion: "reduce"});
    await ride(page, model.ride("down", "slower"));
    const paper = await page.locator(".zsa-ev-scene").evaluate(n => getComputedStyle(n).backgroundColor);
    for (const part of [".zsa-ev-car > rect", ".zsa-ev-person > path", ".zsa-ev-scale > rect", ".zsa-ev-varrow", ".zsa-ev-aarrow"]) {
      const ink = await page.locator(".zsa-ev-scene " + part).first().evaluate(n => getComputedStyle(n).stroke);
      expect(ink, part).not.toBe(paper);
      expect(ink, part).not.toBe("none");
    }
    const digits = page.locator(".zsa-ev-displaytext");
    expect(await digits.evaluate(n => getComputedStyle(n).fill)).not.toBe(paper);
    await expect(page.locator(".zsa-ev-scene .zsa-ev-detail").first()).toBeHidden();
    expect(problems).toEqual([]);
  });
}
