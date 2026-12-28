"use strict";
const {test, expect} = require("@playwright/test");

// The first item in each list is the action on the opening bench. A second
// copy in the task card, where present, leads straight to its Record button.
const speed = /ω = [\d.]+ rad\/s/;
const tally = /\d+ [^(]+\(RR\).*\d+ [^(]+\(RW\).*\d+ [^(]+\(WW\)/;
const labs = {
  "angular-momentum-lab": [
    ["pull", speed, "record-pull"],
    ["move", speed, "record-trial"],
    ["drop", speed, "record-drop"]
  ],
  "fluid-flow-lab": [["dye", /t₁ = [\d.]+ s.*t₂ = [\d.]+ s/, "record"]],
  "circular-gravity-lab": [
    ["spin", /T = [\d.]+ s/, "record-whirl"],
    ["drop", /[\d.]+ m\/s.*N = [\d.]+ N/, "record-loop"],
    ["go", /T = [\d.]+ h/, "record-orbit"]
  ],
  "hardy-weinberg-lab": [
    ["count", tally],
    ["pollinate", /\(WW\).*p = [\d.]+/],
    ["simulate", /(?:After 30 generations p is|Después de 30 generaciones, p es) \d/],
    ["countfield", tally]
  ]
};

// Compare with the native disabled button in the same row, including the
// opacity applied to the whole button over its bench or task card.
async function expectDisabledPaint(button) {
  await expect(button).toHaveAttribute("aria-disabled", "true");
  const {actual, native} = await button.evaluate(node => {
    const rgb = value => value.match(/\d+/g).slice(0, 3).map(Number);
    let parent = node.parentElement;
    while (getComputedStyle(parent).backgroundColor === "rgba(0, 0, 0, 0)") parent = parent.parentElement;
    const backdrop = rgb(getComputedStyle(parent).backgroundColor);
    function paint(el) {
      const {color, backgroundColor, border, opacity} = getComputedStyle(el);
      function luminance(css) {
        const linear = rgb(css).map((v, i) => {
          const c = (v * opacity + backdrop[i] * (1 - opacity)) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
      }
      const a = luminance(color), b = luminance(backgroundColor);
      return {color, backgroundColor, border, opacity, contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)};
    }
    const actual = paint(node);
    const reference = node.cloneNode(false);
    reference.removeAttribute("aria-disabled");
    reference.disabled = true;
    node.after(reference);
    const native = paint(reference);
    reference.remove();
    return {actual, native};
  });
  expect(actual).toEqual({...native, contrast: expect.any(Number)});
  expect(actual.contrast).toBeGreaterThanOrEqual(native.contrast);
}

async function finish(page, live, result) {
  // Advance the browser's animation clock until the result is announced.
  // No wall-clock sleeps, and no assumptions about the number of frames.
  for (let i = 0; i < 30; i++) {
    await page.clock.runFor(500);
    if (result.test(await live.innerText())) return;
  }
  expect(await live.innerText()).toMatch(result);
}

for (const [slug, actions] of Object.entries(labs)) {
  for (const lang of ["en", "es"]) for (const motion of ["reduce", "no-preference"]) {
    test(slug + " result focus and next Tab, " + lang + " " + motion, async ({page}) => {
      const key = name => page.locator('[data-zsa-key="' + name + '"]');
      await page.emulateMedia({reducedMotion:motion});
      await page.clock.install({time:new Date("2026-01-01T12:00:00Z")});
      await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"));
      await page.goto("/" + slug + "/?seed=1234&lang=" + lang);
      const live = page.locator('[aria-live="polite"][aria-atomic="true"]');
      await expect(live).toHaveCount(1);
      for (const [i, [name, result, record]] of actions.entries()) {
        if (i) await key("part:" + (i + 1)).press("Enter");
        const action = key(name);
        await action.press("Enter");
        await expect(action).toBeFocused();
        if (motion !== "reduce") {
          await expect(action).toBeDisabled();
          await expectDisabledPaint(action);
          if (record) await expectDisabledPaint(key(name + "-task"));
          const original = await action.elementHandle();
          await page.keyboard.press("Enter");
          expect(await original.evaluate(node => node.isConnected)).toBe(true);
        }
        await finish(page, live, result);
        await expect(action).toBeFocused();
        if (name === "count" || name === "countfield" || await action.isDisabled()) {
          await expectDisabledPaint(action);
        }
        await page.keyboard.press("Tab");
        if (name === "pollinate") await expect(key("founders")).toBeFocused();
        else await expect(page.locator('[id$="-bench"] [role="region"]:focus')).toHaveCount(1);
        if (record && motion === "reduce") {
          const copy = key(name + "-task");
          await copy.press("Enter");
          await finish(page, live, result);
          await expect(copy).toBeFocused();
          await page.keyboard.press("Tab");
          await expect(key(record)).toBeFocused();
        }
      }
      if (motion !== "reduce" && lang === "en") {
        // Returning a result must not take focus from someone who moved on.
        await page.reload();
        await key(actions[0][0]).press("Enter");
        await page.keyboard.press("Tab");
        const region = page.locator('[id$="-bench"] [role="region"]:focus');
        await expect(region).toHaveCount(1);
        await finish(page, live, actions[0][1]);
        await expect(region).toHaveCount(1);
      }
    });
  }
}
