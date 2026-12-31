"use strict";
// Mission Planner in the browser: all three missions and nine patches in English and Spanish with misses first, the
// flight with motion on, the keyboard, the language switch in place, links, and layout and axe at phone and laptop
// sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text the page asks
// zsa-i18n.js to translate that has no Mexican Spanish.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const data = require("../../mission-planner/data.js");
const model = require("../../mission-planner/model.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const LESSON = "science/physics/unit-6-fields/gravitational-fields-and-orbits/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__mpMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Launch into orbit, then plan|Universal Gravitation$|4\\.3 Conservation of Linear Momentum$|Physics$|Physics 1$)/.test(text)) window.__mpMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/mission-planner/" + query);
  await expect(key(page, "launch")).toBeVisible();
  page.__problems = problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__mpMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const t = (es, text, values) => (es ? ES[text] : text).replace(/\{(\w+)\}/g, (m, k) => (values || {})[k] === undefined ? m : values[k]);
const title = page => page.locator(".zsa-mp-title");
const day = (y, m, d) => String(model.julian(y, m, d) - model.FIRST_DAY);
async function fly(page, settings) {
  for (const [name, value] of Object.entries(settings)) await key(page, name).fill(String(value));
  await key(page, "launch").click();
}
const patches = (page, n) => expect(page.locator(".zsa-mp-goal--on")).toHaveCount(n);

for (const lang of ["en", "es"]) {
  test("all three missions and nine patches, with misses first (" + lang + ")", async ({page}) => {
    test.slow();
    const es = lang === "es";
    await open(page, es ? "?lang=es" : "");

    // Orbit: down, around, a circle, away.
    await fly(page, {burn: 5});
    await expect(title(page)).toHaveText(t(es, "Back to the ground"));
    await expect(key(page, "launch")).toBeFocused();
    await patches(page, 0);
    await fly(page, {burn: 9});
    await expect(title(page)).toHaveText(t(es, "You are in orbit"));
    await patches(page, 1);
    await fly(page, {burn: 7.75});
    await expect(title(page)).toHaveText(t(es, "That is a circle"));
    await fly(page, {burn: 10.95});
    await expect(title(page)).toHaveText(t(es, "Goodbye, Earth"));
    await patches(page, 3);

    // Moon: the first plan points at the Moon and misses. The hint, a pass, a weak brake, a good one, then the loop home.
    await key(page, "next").click();
    await expect(key(page, "tab:moon")).toBeFocused();
    await expect(page.locator(".zsa-mp-plan")).toContainText(t(es, "straight at the Moon"));
    await key(page, "launch").click();
    await expect(title(page)).toHaveText(t(es, "The Moon was not there"));
    await key(page, "ghost").click();
    await expect(key(page, "ghost")).toHaveAttribute("aria-pressed", "true");
    await fly(page, {when: 57.5, burn: 3.13});
    await expect(title(page)).toHaveText(t(es, "You are at the Moon!"));
    await patches(page, 1);
    await key(page, "brake").fill("0.2");
    await key(page, "launch").click();
    await expect(title(page)).toHaveText(t(es, "The Moon let you go"));
    await key(page, "brake-again").click();
    await key(page, "brake").fill("0.7");
    await key(page, "launch").click();
    await expect(title(page)).toHaveText(t(es, "You are orbiting the Moon"));
    await patches(page, 2);
    await fly(page, {when: 60, burn: 3.12});
    await expect(title(page)).toHaveText(t(es, "Home, with no fuel"));
    await patches(page, 3);

    // Mars: a closed window, an arrival, another window and a fast trip.
    await key(page, "next").click();
    await key(page, "launch").click();
    await expect(title(page)).toHaveText(t(es, "You got there first"));
    await fly(page, {when: day(2028, 12, 3), burn: 3.55});
    await expect(title(page)).toHaveText(t(es, "Welcome to Mars"));
    await expect(page.locator(".zsa-mp-control--wide output")).toHaveText(es ? "3 de diciembre de 2028" : "December 3, 2028");
    await fly(page, {when: day(2031, 1, 21), burn: 3.5});
    await patches(page, 2);
    await fly(page, {when: day(2028, 12, 24), burn: 4.15});
    await patches(page, 3);

    // The student's own numbers in the physics cards, and Why? opens the right one.
    await key(page, "why").click();
    await expect(page.locator("#zsa-mp-card-window")).toHaveAttribute("open", "");
    await expect(page.locator("#zsa-mp-yours-window")).toContainText("2031");
    await expect(page.locator("#zsa-mp-yours-push")).toContainText("61%");

    // The log and the clipboard.
    await expect(page.locator("#zsa-mp-log")).toContainText(t(es, "{n} of 9", {n: 9}));
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-mp-copystatus")).toHaveText(t(es, "Copied. Paste it into your worksheet or document."));
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(t(es, "Welcome to Mars"));
    await finish(page);
  });
}

test("with motion on, the flight plays, the numbers change and Skip to the result ends it", async ({page}) => {
  await open(page, "", true);
  await fly(page, {burn: 9});
  await expect(title(page)).toHaveText("In flight");
  const speed = page.locator(".zsa-mp-hud dd").nth(1), first = await speed.textContent();
  await expect(speed).not.toHaveText(first);
  await page.waitForTimeout(500);
  await key(page, "launch").click();
  await expect(title(page)).toHaveText("You are in orbit");
  await expect(page.locator("#zsa-mp-live")).toContainText("You are in orbit.");
  await key(page, "arrows").click();
  await expect(key(page, "arrows")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "arrows")).toBeFocused();
  // Changing the mission during a flight stops it.
  await key(page, "launch").click();
  await key(page, "tab:mars").click();
  await expect(title(page)).toHaveText("Meet Mars");
  await finish(page);
});

test("the keyboard alone flies a mission, and nothing moves focus on first load", async ({page}) => {
  await open(page, "");
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await key(page, "burn").focus();
  for (let i = 0; i < 55; i++) await page.keyboard.press("ArrowRight");
  await expect(key(page, "burn")).toHaveValue("7.75");
  await expect(key(page, "burn")).toHaveAttribute("aria-valuetext", "7.75 kilometers per second");
  await page.keyboard.press("Tab");
  await expect(key(page, "burn:more")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(key(page, "launch")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(title(page)).toHaveText("That is a circle");
  await expect(key(page, "launch")).toBeFocused();
  // Moving a slider after a flight goes back to planning and keeps focus on the slider.
  await key(page, "burn").focus();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("Fall around the Earth");
  await expect(key(page, "burn")).toBeFocused();
  await finish(page);
});

test("the language switches in place and keeps the flights and patches", async ({page}) => {
  await open(page, "");
  await fly(page, {burn: 7.75});
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(title(page)).toHaveText(ES["That is a circle"]);
  await patches(page, 2);
  await expect(page.locator("#zsa-mp-log")).toContainText("7.75 km/s");
  await expect(page.locator("#zsa-mp-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await expect(page.locator("#zsa-mp-lesson-push a")).toHaveAttribute("href", /zornscience\.org\/es\//);
  await page.getByRole("link", {name: /EN/}).first().click();
  await expect(title(page)).toHaveText("That is a circle");
  await expect(page.locator("#zsa-mp-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics-1/unit-6-energy-and-momentum-of-rotating-systems/6-6-motion-of-orbiting-satellites/"));
  await expect(page.locator("#zsa-mp-back")).toHaveAttribute("href", /6-6-motion-of-orbiting-satellites/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-mp-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [844, 390], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " x " + height + " (" + lang + ")", async ({page}) => {
      test.slow();
      await page.setViewportSize({width, height});
      await open(page, lang === "es" ? "?lang=es" : "");
      const look = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways " + label).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-mp button, .zsa-mp input, .zsa-mp summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30) || b.id, Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets " + label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      const seen = async label => {
        const box = await title(page).boundingBox();
        expect(box.y >= 0 && box.y + box.height <= height, "the report's title is in sight " + label + " " + JSON.stringify(box)).toBe(true);
      };
      await look("at load");
      await fly(page, {burn: 7.75}); await seen("orbit"); await look("after a circle");
      await key(page, "tab:moon").click();
      await key(page, "arrows").click();
      await fly(page, {when: 57.5, burn: 3.13}); await seen("Moon"); await look("beside the Moon");
      await key(page, "tab:mars").click();
      await key(page, "launch").click(); await seen("Mars"); await look("after a miss");
      for (const summary of await page.locator(".zsa-mp-card summary, .zsa-mp-model summary").all()) await summary.click();
      await look("with every card open");
      await finish(page);
    });
  }
}
