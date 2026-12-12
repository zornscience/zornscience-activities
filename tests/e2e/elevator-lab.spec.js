"use strict";
// Elevator Scale Lab in the browser: the whole lab start to finish in English and Spanish with mistakes, the keyboard
// and focus, the language switch in place, links, and layout and axe at phone and laptop sizes. Every test fails on
// console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has
// no Mexican Spanish. The readings come from m = 50.0 kg, g = 9.8 m/s² and a = 2.0 m/s²: 590, 490 and 390 N.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const data = require("../../elevator-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const LESSON = "science/physics/unit-2-forces-and-newtons-laws/newtons-second-law/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__evMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Ride an elevator on a bathroom scale|Newton's Second Law$|Net Force$|Free-Body Diagrams$|Mass and Weight$|2\\.6 Gravitational Force$|Physics$|Physics 1$)/.test(text)) window.__evMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/elevator-lab/" + query);
  await expect(page.locator("#zsa-ev-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__evMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
const t = (es, text, values) => fill(tr(es, text), values || {});
async function ride(page, dir, change, prediction) {
  await key(page, "dir:" + dir).click();
  await key(page, "change:" + change).click();
  await key(page, "predict:" + prediction).check();
  await key(page, "ride").click();
}
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
const REST = "490 N";
const reading = (es, compare, n) => t(es, "Scale reading: {reading}", {reading: t(es, {
  above: "{n}, more than at rest ({rest})", at: "{n}, the same as at rest", below: "{n}, less than at rest ({rest})"}[compare], {n, rest: REST})});

for (const lang of ["en", "es"]) {
  test("the whole lab start to finish, with mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, es ? "?lang=es" : "");
    await expect(page.locator(".zsa-ev-scene title")).toHaveText(t(es, "The elevator is at rest. The rider stands on a bathroom scale that reads {n}.", {n: REST}));

    // A ride needs both choices and a prediction.
    await key(page, "ride").click();
    await expect(page.locator("#zsa-ev-note")).toHaveText(tr(es, "Choose the direction and how the speed changes first."));
    await key(page, "dir:up").click();
    await expect(key(page, "dir:up")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "dir:up")).toBeFocused();
    await key(page, "change:faster").click();
    await expect(page.locator("#zsa-ev-ridetext")).toHaveText(t(es, "Ride: {ride}.", {ride: tr(es, "Going up, speeding up")}));
    await key(page, "ride").click();
    await expect(page.locator("#zsa-ev-note")).toHaveText(tr(es, "Make a prediction first."));

    // Going up while speeding up: a wrong prediction (less), then the cards and the reading.
    await key(page, "predict:below").check();
    await key(page, "ride").click();
    await expect(page.locator("#zsa-ev-reading")).toHaveText(reading(es, "above", "590 N"));
    await expect(page.locator("#zsa-ev-fb-ride")).toContainText(tr(es, "Your prediction did not match."));
    await expect(page.locator("#zsa-ev-fb-ride")).toContainText(tr(es, "The acceleration points up, so the net force on the rider points up. The scale has to push up harder than gravity pulls down."));
    await expect(page.locator("#zsa-ev-equation")).toContainText("FN = m(g + a) = (50.0 kg)(9.8 m/s² + 2.0 m/s²) = 590 N");
    await expect(page.locator("#zsa-ev-equation sub").first()).toHaveText("N");
    await expect(page.locator(".zsa-ev-card--v")).toContainText("+3.0 m/s (" + tr(es, "up") + ")");
    await expect(page.locator(".zsa-ev-card--a")).toContainText("+2.0 m/s² (" + tr(es, "up") + ")");
    await expect(page.locator(".zsa-ev-card--f")).toContainText(t(es, "Weight, F_g: {n} down", {n: REST}).replace("F_g", "Fg"));
    await expect(page.locator(".zsa-ev-scene title")).toContainText(tr(es, "The acceleration points up."));
    await expect(key(page, "predict:below")).toBeDisabled();
    await key(page, "ride").click();
    await expect(page.locator("#zsa-ev-note")).toHaveText(tr(es, "You rode this one. Change the ride to try another."));

    // Pin it, twice, then pin going up at a steady speed (a right prediction).
    await key(page, "pin").click();
    await expect(page.locator("#zsa-ev-pinnote")).toHaveText(t(es, "Ride pinned to the table ({n} of 2).", {n: 1}));
    await key(page, "pin").click();
    await expect(page.locator("#zsa-ev-pinnote")).toHaveText(tr(es, "That ride is already in the table."));
    await key(page, "change:steady").click();
    await expect(page.locator("#zsa-ev-reading")).toHaveCount(0);
    await key(page, "pin").click();
    await expect(page.locator("#zsa-ev-pinnote")).toHaveText(tr(es, "Ride the elevator first, then pin the ride."));
    await key(page, "predict:at").check();
    await key(page, "ride").click();
    await expect(page.locator("#zsa-ev-reading")).toHaveText(reading(es, "at", REST));
    await expect(page.locator("#zsa-ev-fb-ride")).toContainText(tr(es, "Your prediction matched."));
    await key(page, "pin").click();
    const table = page.locator("#zsa-ev-table");
    await expect(table.locator("tbody tr")).toHaveCount(2);
    await expect(table).toContainText("590 N");
    await expect(table).toContainText("0 m/s² (" + tr(es, "no acceleration") + ")");

    // Comparison 1: a wrong answer, then the acceleration. Focus moves to comparison 2.
    await check(page, "q1", "velocity");
    await expect(page.locator("#zsa-ev-fb-q1")).toContainText(tr(es, "Both rides move up, so the velocity points the same way in both rows. Look for the column that changes."));
    await expect(key(page, "check-q1")).toBeFocused();
    await check(page, "q1", "mass");
    await expect(page.locator("#zsa-ev-fb-q1")).toContainText(t(es, "The rider's mass is 50.0 kg on every ride, and the weight stays {n}. Something else changes from row to row.", {n: REST}));
    await check(page, "q1", "acceleration");
    await expect(page.locator("#zsa-ev-fb-q1")).toContainText(tr(es, "The velocity points the same way in both rows, but the acceleration is different, and so is the scale reading. The acceleration explains the difference."));
    await expect(key(page, "stage-2")).toBeFocused();
    await expect(key(page, "stage-1")).toContainText(tr(es, "(done)"));
    await expect(page.locator(".zsa-ev-hint")).toHaveText(tr(es, "These two rides do not fit. Clear the table and pin two rides with opposite directions and the same acceleration."));

    // Comparison 2: a full table, a pair that does not fit, then going up slowing down and going down speeding up.
    await ride(page, "up", "slower", "below");
    await key(page, "pin").click();
    await expect(page.locator("#zsa-ev-pinnote")).toHaveText(tr(es, "The table holds two rides. Clear it to pin new ones."));
    await key(page, "clear").click();
    await expect(page.locator("#zsa-ev-pinnote")).toHaveText(tr(es, "The table is clear."));
    await expect(table).toContainText(tr(es, "No rides pinned yet."));
    await key(page, "pin").click();
    await expect(page.locator(".zsa-ev-hint")).toHaveText(t(es, "Rides pinned: {n} of 2.", {n: 1}));
    await ride(page, "down", "faster", "above");
    await expect(page.locator("#zsa-ev-reading")).toHaveText(reading(es, "below", "390 N"));
    await expect(page.locator("#zsa-ev-equation")).toContainText("(50.0 kg)(9.8 m/s² + (−2.0 m/s²)) = 390 N");
    await expect(page.locator(".zsa-ev-card--v")).toContainText("−3.0 m/s (" + tr(es, "down") + ")");
    await key(page, "pin").click();
    await check(page, "q2", "velocity");
    await expect(page.locator("#zsa-ev-fb-q2")).toContainText(tr(es, "The velocities point in opposite directions, yet the scale readings are the same. So the direction of the velocity does not set the reading."));
    await check(page, "q2", "acceleration");
    await expect(page.locator("#zsa-ev-fb-q2")).toContainText(tr(es, "The velocities point in opposite directions, but the accelerations match, and so do the scale readings. The reading depends on the acceleration, not on the way the elevator moves."));
    await expect(key(page, "stage-3")).toBeFocused();

    // Transfer: going down while slowing down. 390 N first, then 590 N, then ride it.
    await check(page, "q3", "below");
    await expect(page.locator("#zsa-ev-fb-q3")).toContainText(tr(es, "Moving down does not make the reading drop. Slowing down while going down means the acceleration points up."));
    await check(page, "q3", "at");
    await expect(page.locator("#zsa-ev-fb-q3")).toContainText(tr(es, "That would be the reading at a steady speed. This elevator is slowing down, so it has an acceleration."));
    await check(page, "q3", "above");
    await expect(page.locator("#zsa-ev-fb-q3")).toContainText(t(es, "Going down while slowing down, the acceleration points up ({a}), the same as going up while speeding up. Same acceleration, same reading: {n}.", {a: "+2.0 m/s²", n: "590 N"}));
    await expect(key(page, "transfer-ride")).toBeFocused();
    await key(page, "transfer-ride").click();
    await expect(key(page, "predict:above")).toBeFocused();
    await expect(key(page, "dir:down")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "change:slower")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await key(page, "ride").click();
    await expect(page.locator("#zsa-ev-reading")).toHaveText(reading(es, "above", "590 N"));
    await expect(page.locator("#zsa-ev-fb-ride")).toContainText(tr(es, "Your prediction matched."));

    // The summary names apparent weight only now, and Copy my data.
    await expect(page.locator(".zsa-ev-done")).toContainText(tr(es, "The scale reading is also called the apparent weight. It is more than the weight when the acceleration points up, and less when it points down."));
    const data = page.locator("#zsa-ev-datatable");
    await expect(data).toContainText(t(es, "v = {v}, a = {a}, scale reading {n}. My prediction: {p}.", {v: "+3.0 m/s", a: "+2.0 m/s²", n: "590 N", p: tr(es, "less than at rest")}));
    await expect(data).toContainText(t(es, "v = {v}, a = {a}, scale reading {n}. My prediction: {p}.", {v: "−3.0 m/s", a: "+2.0 m/s²", n: "590 N", p: tr(es, "more than at rest")}));
    await expect(data).toContainText(tr(es, "Transfer: going down, slowing down"));
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-ev-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("50.0 kg");
    expect(copied).toContain(tr(es, "The acceleration"));
    await finish(page);
  });
}

test("nothing moves focus on first load, and the keyboard reaches the ride controls", async ({page}) => {
  await open(page, "");
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await key(page, "dir:down").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "dir:down")).toHaveAttribute("aria-pressed", "true");
  await expect(key(page, "dir:down")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(key(page, "change:faster")).toBeFocused();
  await page.keyboard.press("Tab"); await page.keyboard.press("Tab");
  await expect(key(page, "change:slower")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.locator("#zsa-ev-ridetext")).toHaveText("Ride: Going down, slowing down.");
  await page.keyboard.press("Tab");
  await expect(key(page, "predict:above")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(key(page, "predict:above")).toBeChecked();
  await key(page, "ride").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-ev-reading")).toHaveText("Scale reading: 590 N, more than at rest (490 N)");
  await expect(page.locator("#zsa-ev-live")).toContainText("The scale reads 590 N.");
  await finish(page);
});

test("the language switches in place keeping the rides, the table and the answers", async ({page}) => {
  await open(page, "");
  await ride(page, "up", "faster", "above");
  await key(page, "pin").click();
  await ride(page, "up", "slower", "below");
  await key(page, "pin").click();
  await check(page, "q1", "acceleration");
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("#zsa-ev-task-title")).toHaveText(ES["Compare the rides"]);
  await expect(page.locator("#zsa-ev-table tbody tr")).toHaveCount(2);
  await expect(page.locator("#zsa-ev-table")).toContainText(ES["Going up, slowing down"]);
  await expect(page.locator("#zsa-ev-reading")).toHaveText(ES["Scale reading: {reading}"].replace("{reading}", ES["{n}, less than at rest ({rest})"].replace("{n}", "390 N").replace("{rest}", REST)));
  await expect(page.locator("#zsa-ev-fb-q1")).toContainText(ES["The velocity points the same way in both rows, but the acceleration is different, and so is the scale reading. The acceleration explains the difference."]);
  await expect(page.locator(".zsa-ev-model summary")).toHaveText(ES["About this model"]);
  await expect(page.locator("#zsa-ev-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await page.getByRole("link", {name: /EN/}).first().click();
  await expect(page.locator("#zsa-ev-task-title")).toHaveText("Compare the rides");
  await expect(page.locator("#zsa-ev-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-ev-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/physics-1/unit-2-force-and-translational-dynamics/2-6-gravitational-force/"));
  await expect(page.locator("#zsa-ev-back")).toHaveAttribute("href", /2-6-gravitational-force/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-ev-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, es ? "?lang=es" : "");
      const look = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways " + label).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-ev button, .zsa-ev-choice, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets " + label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await look("at load");
      await ride(page, "up", "faster", "above");
      await key(page, "pin").click();
      await ride(page, "up", "steady", "at");
      await key(page, "pin").click();
      await look("after two rides");
      await check(page, "q1", "acceleration");
      await key(page, "clear").click();
      await ride(page, "up", "slower", "below"); await key(page, "pin").click();
      await ride(page, "down", "faster", "below"); await key(page, "pin").click();
      await check(page, "q2", "acceleration");
      await check(page, "q3", "above");
      await look("at the end");
      await finish(page);
    });
  }
}
