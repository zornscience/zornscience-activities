"use strict";
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const $ = (page, id) => page.locator("#zsa-ns-" + id);
async function audit(page) {
  await page.evaluate(fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"));
  const violations = await page.evaluate(async () => (await window.axe.run({runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]}})).violations.map(v => ({id: v.id, nodes: v.nodes.map(n => n.target.join(" ")).slice(0, 3)})));
  expect(violations).toEqual([]);
}
async function set(page, z, n) {
  await $(page, "protons").fill(String(z)); await $(page, "protons").dispatchEvent("change");
  await $(page, "neutrons").fill(String(n)); await $(page, "neutrons").dispatchEvent("change");
}
test.beforeEach(async ({page}) => {
  const errors = [], requests = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (!r.url().startsWith("http://127.0.0.1") && !r.url().startsWith("data:")) requests.push(r.url()); });
  page.__errors = errors; page.__requests = requests;
});
test.afterEach(async ({page}) => {
  expect(page.__errors).toEqual([]);
  expect(page.__requests).toEqual([]);
});

test("nuclear stability: buttons change the nucleus, the element and the label", async ({page}) => {
  await page.goto("/nuclear-stability/");
  await expect(page.locator("h1")).toHaveText("Nuclear Stability Model");
  await expect($(page, "name")).toHaveText("Hydrogen-1");
  await expect($(page, "badge")).toHaveText("Stable");
  await $(page, "n-plus").click();
  await $(page, "n-plus").click();
  await expect($(page, "name")).toHaveText("Hydrogen-3");
  await expect($(page, "badge")).toHaveText("Radioactive");
  await expect($(page, "message")).toContainText("too many neutrons");
  await $(page, "p-plus").click();
  await expect($(page, "name")).toHaveText("Helium-4");
  await expect($(page, "live")).toContainText("New element: helium.");
  await expect($(page, "nuclide")).toHaveAttribute("aria-label", "Nuclide symbol for helium-4");
  await expect($(page, "mass")).toHaveText("4");
  await expect($(page, "atomic")).toHaveText("2");
  await $(page, "p-minus").click();
  await $(page, "p-minus").click();
  await expect($(page, "badge")).toHaveText("No element");
  await expect($(page, "p-minus")).toBeDisabled();
  await set(page, 19, 21);
  await expect($(page, "message")).toContainText("Potassium-40 is radioactive, even though potassium has stable isotopes");
  await set(page, 40, 99);
  await expect($(page, "protons")).toHaveValue("20");
  await expect($(page, "neutrons")).toHaveValue("30");
  await expect($(page, "p-plus")).toBeDisabled();
  await expect($(page, "nucleus").locator("circle.zsa-ns-proton")).toHaveCount(20);
  await expect($(page, "nucleus").locator("circle.zsa-ns-neutron")).toHaveCount(30);
  await expect($(page, "chart").locator("circle.zsa-ns-dot")).toHaveCount(45);
  await audit(page);
});

test("nuclear stability: all six challenges, with feedback, a hint and Show me", async ({page}) => {
  await page.goto("/nuclear-stability/?mode=challenges");
  await $(page, "check").click();
  await expect($(page, "feedback")).toContainText("Carbon has 6 protons");
  await $(page, "hint").click();
  await expect($(page, "hint-text")).toContainText("Carbon is element 6");
  await set(page, 6, 6);
  await $(page, "check").click();
  await expect($(page, "count")).toHaveText("Challenge 2 of 6");
  await expect($(page, "trail").locator("li")).toHaveCount(1);
  await $(page, "check").click();
  await expect($(page, "feedback")).toContainText("right element");
  await $(page, "check").click();
  await $(page, "show").click();
  await expect($(page, "name")).toHaveText("Carbon-14");
  await expect($(page, "trail")).toContainText("Shown:");
  for (const [z, n] of [[7, 6], [8, 10], [9, 10], [18, 22]]) {
    await set(page, z, n);
    await $(page, "check").click();
  }
  await expect($(page, "count")).toHaveText("All 6 challenges done");
  await expect($(page, "summary-title")).toBeFocused();
  await expect(page.locator(".zsa-ns-score")).toHaveText("Solved on your first check: 4 of 6.");
  await audit(page);
  await $(page, "again").click();
  await expect($(page, "count")).toHaveText("Challenge 1 of 6");
});

test("nuclear stability es: Spanish labels, names and messages", async ({page}) => {
  await page.goto("/nuclear-stability/?lang=es&mode=challenges");
  await expect(page).toHaveTitle("Modelo de estabilidad nuclear | ZornScience");
  await expect($(page, "name")).toHaveText("Hidrógeno-1");
  await expect($(page, "badge")).toHaveText("Estable");
  await set(page, 6, 8);
  await expect($(page, "message")).toHaveText("El carbono-14 es radiactivo. Tiene demasiados neutrones para sus 6 protones, así que tarde o temprano va a decaer.");
  await $(page, "check").click();
  await expect($(page, "feedback")).toHaveText("Todavía no. Ya tienes el elemento correcto. Ahora cambia el número de neutrones.");
  await expect($(page, "back")).toHaveAttribute("href", "https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/nuclear-stability-and-nuclear-energy/");
  await audit(page);
});

test("nuclear stability: clean share link, safe lesson link and embed", async ({page}) => {
  await page.goto("/nuclear-stability/?from=https://zornscience.org/science/chemistry/unit-1-atomic-structure/atomic-structure/");
  await expect($(page, "back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-1-atomic-structure/atomic-structure/");
  await page.goto("/nuclear-stability/?from=https://evil.example/");
  await expect($(page, "back")).toHaveAttribute("href", /^https:\/\/zornscience\.org\//);
  await page.locator("#zsa-th-share-toggle").click();
  await expect(page.locator("#zsa-th-share-url")).toHaveValue("https://activities.zornscience.org/nuclear-stability/");
  await page.goto("/nuclear-stability/?embed=1");
  await expect(page.locator(".zsa-about")).toBeHidden();
});

test("nuclear stability: no sideways scroll from 320 to 1920 px", async ({page}) => {
  for (const width of [320, 390, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({width, height: 800});
    for (const lang of ["", "?lang=es"]) {
      await page.goto("/nuclear-stability/" + lang);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), width + lang).toBeLessThanOrEqual(0);
    }
  }
});

test("nuclear stability: drag a ball into the nucleus, tap a ball, drag a particle out, and switch to Challenges", async ({page}) => {
  await page.goto("/nuclear-stability/");
  await expect(page.locator(".zsa-ns-tasks")).toBeHidden();
  const nucleus = await $(page, "nucleus").boundingBox();
  const centre = {x: nucleus.x + nucleus.width / 2, y: nucleus.y + nucleus.height / 2};
  const neutronBall = await page.locator("#zsa-ns-neutrons-label .zsa-ns-key").boundingBox();
  await page.mouse.move(neutronBall.x + 20, neutronBall.y + 20);
  await page.mouse.down();
  await page.mouse.move(centre.x, centre.y, {steps: 8});
  await page.mouse.up();
  await expect($(page, "neutrons")).toHaveValue("1");
  // A drop outside the nucleus adds nothing.
  await page.mouse.move(neutronBall.x + 20, neutronBall.y + 20);
  await page.mouse.down();
  await page.mouse.move(centre.x, nucleus.y - 120, {steps: 8});
  await page.mouse.up();
  await expect($(page, "neutrons")).toHaveValue("1");
  // A tap adds one.
  const protonBall = await page.locator("#zsa-ns-protons-label .zsa-ns-key").boundingBox();
  await page.mouse.click(protonBall.x + 20, protonBall.y + 20);
  await expect($(page, "protons")).toHaveValue("2");
  await expect($(page, "name")).toHaveText("Helium-3");
  // A particle dragged out of the nucleus is removed.
  const ball = await $(page, "nucleus").locator("circle.zsa-ns-neutron").first().boundingBox();
  await page.mouse.move(ball.x + ball.width / 2, ball.y + ball.height / 2);
  await page.mouse.down();
  await page.mouse.move(centre.x, nucleus.y - 150, {steps: 8});
  await page.mouse.up();
  await expect($(page, "neutrons")).toHaveValue("0");
  await page.locator("#zsa-ns-mode-challenges").click();
  await expect(page.locator(".zsa-ns-tasks")).toBeVisible();
  await expect(page.locator("#zsa-ns-mode-challenges")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#zsa-ns-mode-explore").click();
  await expect(page.locator(".zsa-ns-tasks")).toBeHidden();
});

test("nuclear stability: the chart is on demand in Explore and open in Challenges", async ({page}) => {
  await page.goto("/nuclear-stability/");
  await expect($(page, "chart")).toBeHidden();
  await expect($(page, "chart-toggle")).toHaveText("Show chart");
  await expect($(page, "chart-toggle")).toHaveAttribute("aria-expanded", "false");
  await $(page, "chart-toggle").click();
  await expect($(page, "chart")).toBeVisible();
  await expect($(page, "chart-toggle")).toHaveText("Hide chart");
  await expect($(page, "chart").locator("circle.zsa-ns-dot")).toHaveCount(45);
  await $(page, "chart-toggle").click();
  await expect($(page, "chart")).toBeHidden();
  await $(page, "mode-challenges").click();
  await expect($(page, "chart")).toBeVisible();
  await page.goto("/nuclear-stability/?lang=es");
  await expect($(page, "chart-toggle")).toHaveText("Mostrar gráfica");
  await page.goto("/nuclear-stability/?check=1");
  await expect($(page, "chart")).toBeVisible();
});
