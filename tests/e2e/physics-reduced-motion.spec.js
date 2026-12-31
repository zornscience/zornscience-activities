// Faraday's Law, Hooke's Law and the Simple Pendulum on a device that asks for reduced motion: nothing plays by itself,
// every reading is still there, and the "Show the motion anyway" box brings the animation back.
"use strict";
const fs = require("node:fs");
const {test, expect} = require("@playwright/test");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const Faraday = require("../../faraday-lab/physics.js");
const Pendulum = require("../../pendulum-lab/physics.js");

const LABS = ["faraday-lab", "hookes-law-lab", "pendulum-lab"];
const NOTE = {en: "Your device asks for less motion", es: "Tu dispositivo pide menos movimiento"};
const BOX = {en: "Show the motion anyway", es: "Mostrar el movimiento de todos modos"};

// Counts the animation frames the lab asks for.
async function open(page, slug, lang = "en", motion = "reduce") {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__frames = 0;
    window.requestAnimationFrame = fn => { window.__frames++; return raf(fn); };
  });
  await page.emulateMedia({reducedMotion: motion});
  await page.goto("/" + slug + "/" + (lang === "es" ? "?lang=es" : ""));
  return errors;
}
async function still(page) {
  const before = await page.evaluate(() => window.__frames);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.__frames)).toBe(before);
}

for (const lang of ["en", "es"]) {
  test("faraday-lab goes straight to the result and the slider shows any moment (" + lang + ")", async ({page}) => {
    const errors = await open(page, "faraday-lab", lang);
    await expect(page.locator("#motion-note")).toContainText(NOTE[lang]);
    await expect(page.locator("#slow")).toBeDisabled();
    for (const material of ["copper", "slotted", "plastic"]) {
      await page.locator("#material").selectOption(material);
      await page.locator("#release").click();
      await expect(page.locator("#state")).toHaveText(lang === "es" ? "AMBOS IMANES ATRAPADOS" : "BOTH MAGNETS CAUGHT");
      const total = Faraday.format(Faraday.fallTime(material, 1)) + " s";
      await expect(page.locator("#replay-time")).toHaveText(total + " / " + total);
      await expect(page.locator("#pause")).toBeDisabled();
      await still(page);
    }
    await page.locator("#replay").fill("500");
    await expect(page.locator("#state")).toContainText(lang === "es" ? "EN PAUSA" : "PAUSED");
    await expect(page.locator("#pause")).toBeDisabled();
    await still(page);
    expect(errors).toEqual([]);
  });

  test("hookes-law-lab shows four cycles and the measured period at once (" + lang + ")", async ({page}) => {
    const errors = await open(page, "hookes-law-lab", lang);
    await expect(page.locator("#motion-note")).toContainText(NOTE[lang]);
    await expect(page.locator("#speed")).toBeDisabled();
    await page.locator("#release").click();
    await expect(page.locator("#period-read")).toContainText("0.628 s");
    await expect(page.locator("#clock")).toHaveText("2.51");
    await expect(page.locator("#position")).toHaveText("4.00 cm");
    await expect(page.locator("#status")).toContainText(lang === "es" ? "cuatro ciclos" : "four cycles");
    await expect(page.locator("#pause")).toBeDisabled();
    await still(page);
    await page.locator("#step").click();
    await expect(page.locator("#clock")).toHaveText("2.53");
    // From the keyboard on the hanger, with a heavier mass and with damping.
    await page.locator("#mass").fill("350");
    await page.locator("#hanger").focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.locator("#period-read")).toContainText("0.889 s");
    await page.locator("#damping").selectOption("0.6");
    await page.locator("#release").click();
    expect(Math.abs(parseFloat(await page.locator("#position").textContent()))).toBeLessThan(1);
    // A pull upward, and no pull at all.
    await page.locator("#damping").selectOption("0");
    await page.locator("#amplitude").fill("-3");
    await page.locator("#release").click();
    await expect(page.locator("#period-read")).toContainText("0.889 s");
    await page.locator("#amplitude").fill("0");
    await page.locator("#release").click();
    await expect(page.locator("#state")).toHaveText(lang === "es" ? "EN EQUILIBRIO" : "AT EQUILIBRIUM");
    await still(page);
    expect(errors).toEqual([]);
  });

  test("pendulum-lab moves a quarter of the trip per press, with exact readings (" + lang + ")", async ({page}) => {
    const errors = await open(page, "pendulum-lab", lang);
    await expect(page.locator("#motion-note")).toContainText(NOTE[lang]);
    await expect(page.locator("#speed")).toBeDisabled();
    const release = page.locator("#release"), A = 15 * Math.PI / 180, T = Pendulum.period(1, 9.81, A);
    const fastest = Math.sqrt(2 * 9.81 * (1 - Math.cos(A))).toFixed(3) + " m/s";
    const trips = lang === "es" ? ["0 oscilaciones completas", "1 oscilación completa"] : ["0 complete oscillations", "1 complete oscillation"];
    for (const [n, angle, speed] of [[1, "0.0°", fastest], [2, "-15.0°", "0.000 m/s"], [3, "0.0°", fastest], [4, "15.0°", "0.000 m/s"]]) {
      await release.press("Enter");
      await expect(page.locator("#clock")).toHaveText((n * T / 4).toFixed(2) + " s");
      await expect(page.locator("#theta")).toHaveText(angle);
      await expect(page.locator("#velocity")).toHaveText(speed);
      await expect(page.locator("#cycles")).toHaveText(trips[n === 4 ? 1 : 0]);
      await expect(page.locator("#status")).toContainText((lang === "es" ? "Cuarto " + n + " de 4" : "Quarter " + n + " of 4"));
      await expect(release).toHaveText(lang === "es" ? "▶ Siguiente cuarto del viaje" : "▶ Next quarter trip");
      await expect(release).toBeFocused();
    }
    await still(page);
    // Step still inspects the swing, and the next press goes on to the next quarter.
    await page.locator("#step").click();
    await expect(page.locator("#clock")).toHaveText((T + 0.05).toFixed(2) + " s");
    await release.click();
    await expect(page.locator("#clock")).toHaveText((1.25 * T).toFixed(2) + " s");
    // The comparison moves with it: the same period when only the mass changes.
    await page.locator("#compare-mass").click();
    for (let i = 0; i < 3; i++) await release.click();
    const [ref, bob] = await page.evaluate(() => [Number(document.querySelector("#reference-bob").getAttribute("cx")),
      Number(document.querySelector("#bob").getAttribute("transform").match(/translate\(([^ ]+)/)[1])]);
    expect(Math.abs(ref - bob)).toBeLessThan(0.01);
    await still(page);
    expect(errors).toEqual([]);
  });
}

test("Show the motion anyway plays each lab, and unchecking it stops the motion", async ({page}) => {
  await open(page, "faraday-lab");
  await page.getByLabel(BOX.en).check();
  await expect(page.locator("#slow")).toBeEnabled();
  await page.locator("#release").click();
  await expect(page.locator("#state")).toHaveText("MAGNETS FALLING");
  await page.getByLabel(BOX.en).uncheck();
  await expect(page.locator("#state")).toHaveText("BOTH MAGNETS CAUGHT");
  await still(page);

  await page.goto("/hookes-law-lab/");
  await page.getByLabel(BOX.en).check();
  await page.locator("#release").click();
  await expect(page.locator("#state")).toHaveText("OSCILLATING");
  await page.getByLabel(BOX.en).uncheck();
  await expect(page.locator("#state")).toHaveText("PAUSED");
  await still(page);

  await page.goto("/pendulum-lab/");
  await page.getByLabel(BOX.en).check();
  await page.locator("#release").click();
  await expect(page.locator("#state")).toHaveText("OSCILLATING");
  await expect(page.locator("#release")).toHaveText("Ⅱ Pause");
  await page.getByLabel(BOX.en).uncheck();
  await expect(page.locator("#state")).toHaveText("PAUSED");
  await still(page);
});

test("without the setting the labs look and run as before, and turning it on mid-visit shows the note", async ({page}) => {
  for (const slug of LABS) {
    await open(page, slug, "en", "no-preference");
    await expect(page.locator("#motion-note")).toBeHidden();
    await page.locator("#release").click();
    await expect(page.locator("#state")).toHaveText(slug === "faraday-lab" ? "MAGNETS FALLING" : "OSCILLATING");
    await page.emulateMedia({reducedMotion: "reduce"});
    await expect(page.locator("#motion-note")).toBeVisible();
    await expect(page.locator("#state")).toHaveText(slug === "faraday-lab" ? "BOTH MAGNETS CAUGHT" : "PAUSED");
    await still(page);
  }
});

for (const lang of ["en", "es"]) for (const [width, height] of [[320, 640], [390, 844], [1366, 657]]) {
  test("the note fits and passes axe at " + width + "x" + height + " (" + lang + ")", async ({page}) => {
    await page.setViewportSize({width, height});
    for (const slug of LABS) {
      await open(page, slug, lang);
      await expect(page.getByLabel(BOX[lang])).toBeVisible();
      await page.locator("#release").click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), slug).toBe(true);
      const box = await page.locator(".motion-choice").boundingBox();
      expect(box.height, slug).toBeGreaterThanOrEqual(44);
      await page.evaluate(AXE);
      const out = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
      expect(out.violations.map(v => slug + " " + v.id + ": " + v.nodes.map(n => n.target.join(" ")).join(", "))).toEqual([]);
    }
  });
}
