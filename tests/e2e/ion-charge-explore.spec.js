// Ion Charge Trainer 1.6.0: Explore (build an ion). Free play first: drag electrons on and off an atom and watch the
// charge come from the proton and electron counts. The challenges keep the old page behind ?mode=challenges.
// Expected charges come from the independent reference (tests/support/reference.js), not from the activity's data.
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");
var ref = require("../support/reference");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
async function audit(page, label) {
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
function tiles(page) { return page.locator(".zsa-ict-ex-tilevalue").allTextContents(); }
function pickElement(page, name) { return page.locator('#zsa-ict-explore .zsa-ict-ex-cell[data-symbol="' + name + '"]'); }

test("Ion Charge Trainer opens on Explore, with the challenges one tap away", async ({page, problems}) => {
  void problems;
  await page.goto("/ion-charge-trainer/");
  await expect(page.locator("#zsa-ict-explore")).toBeVisible();
  await expect(page.locator(".zsa-layout")).toBeHidden();
  await expect(page.locator("#zsa-ict-mode-explore")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", {name: "Start the challenges", exact: true}).click();
  await expect(page.locator(".zsa-layout")).toBeVisible();
  await expect(page.locator("#zsa-ict-explore")).toBeHidden();
  await expect(page.locator("#zsa-ict-element-heading")).toBeFocused();
  // The way back is in Practice options.
  await page.locator("#zsa-ict-options > summary").click();
  await page.getByRole("button", {name: "Back to Explore", exact: true}).click();
  await expect(page.locator("#zsa-ict-explore")).toBeVisible();
  await expect(page.locator("#zsa-ict-mode-explore")).toBeFocused();
  await page.goto("/ion-charge-trainer/?mode=challenges");
  await expect(page.locator("#zsa-ict-work .zsa-choice").first()).toBeVisible();
});

test("Ion Charge Trainer keeps the chosen screen in the address, so a language switch stays on it", async ({page, problems}) => {
  void problems;
  await page.goto("/ion-charge-trainer/");
  await page.getByRole("button", {name: "Start the challenges", exact: true}).click();
  await expect(page).toHaveURL(/\?mode=challenges$/);
  await page.getByRole("link", {name: "ES Español", exact: true}).click();
  await expect(page).toHaveURL(/mode=challenges&lang=es$/);
  await expect(page.locator(".zsa-layout")).toBeVisible();
  await page.locator("#zsa-ict-options > summary").click();
  await page.getByRole("button", {name: "Volver a Explorar", exact: true}).click();
  await expect(page).toHaveURL(/\?lang=es$/);
  await expect(page.locator("#zsa-ict-explore")).toBeVisible();
});

test("Ion Charge Trainer Explore: the charge is protons minus electrons for every element, and the common ion is recognised", async ({page, problems}) => {
  void problems;
  await page.goto("/ion-charge-trainer/");
  var count = 0;
  for (var e of ref.elements) {
    await pickElement(page, e.symbol).click();
    expect(await tiles(page), e.name + " neutral").toEqual([String(e.z), String(e.z), "0"]);
    var step = e.direction === "loses" ? "Remove an electron" : "Add an electron";
    for (var i = 0; i < e.moved; i++) await page.getByRole("button", {name: step, exact: true}).first().click();
    var charge = await page.locator(".zsa-ict-ex-tilevalue.is-pos, .zsa-ict-ex-tilevalue.is-neg").textContent();
    expect(charge, e.name + " ion charge").toBe((e.charge > 0 ? "+" : "−") + Math.abs(e.charge));
    await expect(page.locator(".zsa-ict-ex-hint")).toHaveClass(/is-good/);
    await expect(page.locator(".zsa-ict-ex-name")).toHaveText(e.ion.charAt(0).toUpperCase() + e.ion.slice(1));
    count++;
  }
  expect(count).toBe(19);
});

test("Ion Charge Trainer Explore: dragging an outer electron off removes it, and dragging one in adds it", async ({page, problems}) => {
  void problems;
  await page.goto("/ion-charge-trainer/");
  await pickElement(page, "Cl").click();
  await page.locator(".zsa-ict-ex-atom").scrollIntoViewIfNeeded();
  var atom = await page.locator(".zsa-ict-ex-atom").boundingBox();
  var tray = await page.locator(".zsa-ict-ball").boundingBox();
  // Chlorine cannot take two: the first electron in makes Cl-, the second is refused.
  for (var k = 0; k < 2; k++) {
    await page.mouse.move(tray.x + tray.width / 2, tray.y + tray.height / 2);
    await page.mouse.down();
    await page.mouse.move(atom.x + atom.width / 2, atom.y + atom.height / 2, {steps: 5});
    await page.mouse.up();
  }
  expect(await tiles(page)).toEqual(["17", "18", "−1"]);
  await expect(page.locator(".zsa-ict-ex-badge")).toHaveText("Full outer level, like argon");
  await page.locator(".zsa-ict-ex-atom").scrollIntoViewIfNeeded();
  atom = await page.locator(".zsa-ict-ex-atom").boundingBox();
  // Drag an outer electron far outside the atom: it leaves. An inner electron stays and the page says why.
  var outer = await page.locator(".zsa-ict-ex-orbit g.is-outer").first().boundingBox();
  await page.mouse.move(outer.x + outer.width / 2, outer.y + outer.height / 2);
  await page.mouse.down();
  await page.mouse.move(atom.x - 40, atom.y + 10, {steps: 5});
  await page.mouse.up();
  expect(await tiles(page)).toEqual(["17", "17", "0"]);
  var inner = await page.locator(".zsa-ict-ex-orbit g:not(.is-outer)").first().boundingBox();
  await page.mouse.move(inner.x + inner.width / 2, inner.y + inner.height / 2);
  await page.mouse.down(); await page.mouse.up();
  expect(await tiles(page)).toEqual(["17", "17", "0"]);
  await expect(page.locator(".zsa-ict-ex-hint")).toContainText("Inner electrons are held too tightly");
});

test("Ion Charge Trainer Explore: keyboard, limits and reduced motion", async ({page, problems}) => {
  void problems;
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/ion-charge-trainer/");
  await pickElement(page, "Na").focus();
  await page.keyboard.press("Enter");
  var add = page.getByRole("button", {name: "Add an electron", exact: true}).first();
  await add.focus(); await page.keyboard.press("Enter");
  // A metal does not take extra electrons here: the count stays and a note says what to do.
  expect(await tiles(page)).toEqual(["11", "11", "0"]);
  await expect(page.locator(".zsa-ict-ex-hint")).toContainText("Metal atoms lose electrons");
  var minus = page.getByRole("button", {name: "Remove an electron", exact: true}).first();
  await minus.focus(); await page.keyboard.press("Enter");
  expect(await tiles(page)).toEqual(["11", "10", "+1"]);
  await page.keyboard.press("Enter"); // an inner-shell electron: allowed, but rare
  expect(await tiles(page)).toEqual(["11", "9", "+2"]);
  await expect(page.locator(".zsa-ict-ex-hint")).toContainText("Rare");
  await expect(page.locator("#zsa-ict-xlive")).toContainText("Sodium");
  await expect(page.locator(".zsa-ict-ex-view")).toHaveAttribute("aria-label", /11 protons and 9 electrons/);
});

for (var vp of [{width: 1366, height: 657}, {width: 390, height: 664}]) {
  (function (vp) {
    test("Ion Charge Trainer Explore has no axe violations or sideways scrolling at " + vp.width + "x" + vp.height, async ({page, problems}) => {
      void problems;
      await page.setViewportSize(vp);
      await page.goto("/ion-charge-trainer/");
      await audit(page, "neutral atom");
      await page.getByRole("button", {name: "Remove an electron", exact: true}).first().click();
      await audit(page, "cation");
      await pickElement(page, "Cl").click();
      await page.getByRole("button", {name: "Add an electron", exact: true}).first().click();
      await audit(page, "anion with a full outer level");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    });
  })(vp);
}

test("Ion Charge Trainer Explore in Mexican Spanish", async ({page, problems}) => {
  void problems;
  await page.goto("/ion-charge-trainer/?lang=es");
  await expect(page.locator("#zsa-ict-mode-explore")).toHaveText("Explorar");
  await expect(page.locator("#zsa-ict-mode-challenges")).toHaveText("Retos");
  await page.getByRole("button", {name: "Quitar un electrón", exact: true}).first().click();
  await expect(page.locator(".zsa-ict-ex-kind")).toHaveText("Catión: un ion positivo");
  await expect(page.locator(".zsa-ict-ex-msg")).toContainText("11 protones (+) superan a 10 electrones (−) por 1");
  await expect(page.locator(".zsa-ict-ex-badge")).toHaveText("Nivel externo lleno, como neón");
  expect(await page.locator("#zsa-ict-explore").innerText()).not.toMatch(/\b(Protons|Electrons|Charge|Cation|Drag|Pick|Back to)\b/);
  await audit(page, "Spanish Explore");
});
