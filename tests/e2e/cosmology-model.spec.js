// Cosmology Model (cosmology-model/): the run on first load, the starting points and typed numbers (errors named, the last
// good run kept), the comparison, the time slider and table, the step size check, a Big Crunch and a universe with no
// Big Bang, Spanish with ?lang=es (also switched in place without losing the numbers), embed mode and the back link,
// privacy (local files only, nothing stored, the address never changes), layout from 320 px, and axe-core at laptop and
// phone sizes. Selects by role, id, label and text; fails on any console error or CSP violation (the `problems` fixture).
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
async function go(page, query) {
  await page.goto("/cosmology-model/" + (query || ""));
  await page.waitForSelector("#zsa-cm-lead:not(:empty)");
}
async function audit(page, label) {
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
async function type(page, id, value) { await page.locator("#zsa-cm-" + id).fill(value); }
async function commit(page, id, value) { await type(page, id, value); await page.locator("#zsa-cm-" + id).press("Tab"); }

test("first load runs the original program's numbers and says how old the universe is", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Cosmology Model");
  await expect(page.locator("#zsa-cm-lead")).toHaveText("Running backward, the scale factor reaches 0 at the Big Bang. In this model the universe is 13.43 billion years old. Running forward 14 billion years, the universe grows to 2.38 times as large as today.");
  await expect(page.locator("#zsa-cm-d")).toHaveValue("0.678");
  await expect(page.locator("#zsa-cm-Om")).toHaveValue("0.3");
  await expect(page.locator("#zsa-cm-curv")).toContainText("Ωk = 1 − Ωr − Ωm − ΩΛ = 0.0000");
  await expect(page.locator("#zsa-cm-curv")).toContainText("space is flat");
  await expect(page.getByRole("button", {name: "Original program"})).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-cm-notes li")).toHaveText(["The paper compared its age with 13.73 billion years. This run is 0.30 billion years below that."]);
  await expect(page.locator("#zsa-cm-plot")).toHaveAttribute("role", "img");
  expect(await page.locator("#zsa-cm-plot-label").textContent()).toContain("Graph of the scale factor a against time. Running backward");
  // The curve is really drawn: the canvas has dark blue pixels.
  var drawn = await page.evaluate(() => {
    var c = document.getElementById("zsa-cm-plot"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, n = 0;
    for (var i = 0; i < d.length; i += 4) if (d[i] === 30 && d[i + 1] === 58 && d[i + 2] === 138) n++;
    return n;
  });
  expect(drawn).toBeGreaterThan(500);
  await audit(page, "first load");
});

test("starting points set the numbers, and each gives its own age", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "No dark energy"}).click();
  await expect(page.locator("#zsa-cm-OL")).toHaveValue("0");
  await expect(page.locator("#zsa-cm-lead")).toContainText("the universe is 11.65 billion years old");
  await expect(page.locator("#zsa-cm-preset-note")).toHaveText("Dark energy set to 0. The universe comes out about 2 billion years too young.");
  await expect(page.locator("#zsa-cm-curv")).toContainText("space is open");
  await page.getByRole("button", {name: "Accepted values"}).click();
  await expect(page.locator("#zsa-cm-lead")).toContainText("13.86 billion years old");
  await page.getByRole("button", {name: "Dark energy tuned to 0.654"}).click();
  await expect(page.locator("#zsa-cm-lead")).toContainText("13.68 billion years old");
  await page.getByRole("button", {name: "Big Crunch"}).click();
  await expect(page.locator("#zsa-cm-lead")).toContainText("the universe stops growing at t = 7.79 billion years");
  await expect(page.locator("#zsa-cm-lead")).toContainText("(a Big Crunch)");
  await expect(page.locator("#zsa-cm-curv")).toContainText("space is closed");
});

test("typing a number reruns the model, a bad number is named and the last good run stays", async ({page, problems}) => {
  void problems;
  await go(page);
  // Before version 1.0.2 a step of 0.01 jumped over the Big Bang here and gave 16.80.
  await commit(page, "OL", "0.2");
  await expect(page.locator("#zsa-cm-lead")).toContainText("the universe is 11.86 billion years old");
  await commit(page, "OL", "0.654");
  await expect(page.getByRole("button", {name: "Original program"})).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#zsa-cm-preset-note")).toHaveText("Your own numbers.");
  var good = await page.locator("#zsa-cm-lead").textContent();
  expect(good).toContain("billion years old");
  await type(page, "OL", "abc");
  await expect(page.locator("#zsa-cm-OL-error")).toHaveText("Use digits and a decimal point, like 0.3.");
  await expect(page.locator("#zsa-cm-OL")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#zsa-cm-lead")).toHaveText(good);
  await type(page, "OL", "50");
  await expect(page.locator("#zsa-cm-OL-error")).toHaveText("Type a number from 0 to 10.");
  await type(page, "OL", "");
  await expect(page.locator("#zsa-cm-OL-error")).toHaveText("Type a number.");
  await type(page, "OL", "0,69");
  await expect(page.locator("#zsa-cm-OL-error")).toBeHidden();
  await expect(page.locator("#zsa-cm-OL")).not.toHaveAttribute("aria-invalid", "true");
  await commit(page, "d", "0.2");
  await expect(page.locator("#zsa-cm-d-error")).toHaveText("Type a number from 0.3 to 1.5.");
});

test("a universe with no Big Bang says so, and a step size that is too big gets a warning", async ({page, problems}) => {
  void problems;
  await go(page);
  await commit(page, "Om", "0.01"); await commit(page, "OL", "5"); await commit(page, "Or", "0");
  await expect(page.locator("#zsa-cm-lead")).toContainText("this model has no Big Bang");
  await page.getByRole("button", {name: "Original program"}).click();
  await page.locator("#zsa-cm-h").selectOption("0.1");
  await expect(page.locator("#zsa-cm-notes")).toContainText("A step size of 0.1 is too big.");
  await page.locator("#zsa-cm-h").selectOption("0.001");
  await expect(page.locator("#zsa-cm-lead")).toContainText("13.43 billion years old");
  await expect(page.locator("#zsa-cm-notes")).not.toContainText("too big");
});

test("the comparison adds a second line to the legend and says how much younger the universe is", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.locator("#zsa-cm-legend li")).toHaveCount(2);
  await page.getByLabel("Also show the same universe with no dark energy (ΩΛ = 0)").check();
  await expect(page.locator("#zsa-cm-legend li")).toHaveCount(3);
  await expect(page.locator("#zsa-cm-legend")).toContainText("Same universe with no dark energy");
  await expect(page.locator("#zsa-cm-notes")).toContainText("With no dark energy the age is 11.");
  await expect(page.locator("#zsa-cm-notes")).toContainText("younger than with it.");
  await audit(page, "comparison");
});

test("the time slider, the table and the forward limit give the same numbers", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.locator("#zsa-cm-time-out")).toHaveText("At this moment (today) the scale factor is 1.000, so the universe is 1.000 times as large as today.");
  var slider = page.locator("#zsa-cm-time");
  await slider.focus();
  for (var i = 0; i < 5; i++) await slider.press("ArrowRight");
  await expect(page.locator("#zsa-cm-time-out")).toContainText("0.50 billion years from now");
  await slider.press("Home");
  await expect(page.locator("#zsa-cm-time-out")).toContainText("billion years ago");
  await expect(slider).toHaveAttribute("aria-valuetext", /billion years ago/);
  await page.getByText("Show the numbers as a table").click();
  var rows = page.locator("#zsa-cm-table-body tr");
  await expect(rows).toHaveCount(14);
  await expect(rows.first().locator("th")).toHaveText("-13.43");
  await expect(rows.first().locator("td")).toHaveText("0.000");
  await expect(page.locator("#zsa-cm-table-body tr", {hasText: /^0\.00/})).toContainText("1.000");
  await page.locator("#zsa-cm-future").selectOption("50");
  await expect(page.locator("#zsa-cm-lead")).toContainText("Running forward 50 billion years");
  await expect(slider).toHaveAttribute("max", /^(49\.9|50)$/);
});

test("the step size check compares five steps and says the biggest two are off", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByText("Does the step size change the answer?").click();
  await page.getByRole("button", {name: "Run the step size check"}).click();
  var rows = page.locator("#zsa-cm-study-body tr");
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(2).locator("td")).toHaveText("13.426");
  // A step of 0.1 still shows what a step that is too big does.
  await expect(rows.nth(1).locator("td")).toHaveText("15.444");
  await expect(page.locator("#zsa-cm-study-note")).toContainText("Step sizes of 0.01 and smaller agree within 0.0");
  await page.getByText("How it compares with the research paper").click();
  await expect(page.getByText("computed the middle stages of each backward step")).toBeVisible();
});

test("Spanish with ?lang=es has no English left, and switching language in place keeps the numbers", async ({page, problems}) => {
  void problems;
  await go(page, "?lang=es");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Modelo cosmológico");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("#zsa-cm-lead")).toContainText("el universo tiene 13.43 mil millones de años");
  await expect(page.getByRole("button", {name: "Sin energía oscura"})).toBeVisible();
  await expect(page.locator("#zsa-cm-curv")).toContainText("el espacio es plano");
  var english = await page.locator("main").innerText();
  ["Run the model", "Starting points", "Step size", "scale factor", "billion years", "Choose the universe"].forEach((w) => expect(english).not.toContain(w));
  await audit(page, "spanish");
  await commit(page, "OL", "0.654");
  await page.locator("#zsa-cm-time").press("End");
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-cm-OL")).toHaveValue("0.654");
  await expect(page.locator("#zsa-cm-lead")).toContainText("billion years old");
  await expect(page.locator("#zsa-cm-time-out")).toContainText("billion years from now");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("#zsa-cm-OL")).toHaveValue("0.654");
  await expect(page.locator("#zsa-cm-time-out")).toContainText("dentro de");
  await page.getByRole("button", {name: "Big Crunch"}).click();
  await expect(page.locator("#zsa-cm-lead")).toContainText("(un Big Crunch)");
});

test("privacy: nothing leaves the page, nothing is stored, the address never changes", async ({page, problems}) => {
  void problems;
  var requests = [];
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:)/.test(r.url())) requests.push(r.url()); });
  await go(page);
  var start = page.url();
  await commit(page, "OL", "0.6");
  await page.getByRole("button", {name: "Accepted values"}).click();
  expect(page.url()).toBe(start);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
  expect(requests).toEqual([]);
  await page.reload();
  await expect(page.locator("#zsa-cm-OL")).toHaveValue("0.69");
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/cosmology-model/");
});

test("phone width: no sideways scrolling, targets of 44 px, and axe-core passes with the table open", async ({page, problems}) => {
  void problems;
  for (var width of [320, 390]) {
    await page.setViewportSize({width: width, height: 700});
    await go(page);
    var overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "sideways scroll at " + width).toBeLessThanOrEqual(0);
    var small = await page.evaluate(() => Array.from(document.querySelectorAll("button, select, input")).filter((el) => el.offsetParent && el.getBoundingClientRect().height < 44 && el.type !== "hidden").map((el) => el.id || el.textContent.trim()));
    expect(small, "controls under 44 px at " + width).toEqual([]);
  }
  await page.getByText("Show the numbers as a table").click();
  await page.getByLabel("Also show the same universe with no dark energy (ΩΛ = 0)").check();
  await audit(page, "phone");
});

test("embed mode hides the page chrome, and the from link goes back to a zornscience.org page only", async ({page, problems}) => {
  void problems;
  await go(page, "?embed=1&from=https%3A%2F%2Fzornscience.org%2Fresearch%2F");
  await expect(page.locator("#zsa-cm-back")).toBeHidden();
  await go(page, "?from=https%3A%2F%2Fzornscience.org%2Fresearch%2F");
  await expect(page.locator("#zsa-cm-back")).toHaveAttribute("href", "https://zornscience.org/research/");
  await expect(page.locator("#zsa-cm-back")).toBeVisible();
  await go(page, "?from=https%3A%2F%2Fevil.example%2F");
  await expect(page.locator("#zsa-cm-back")).toBeHidden();
});

test("the landing page lists the tool and opens it in Spanish", async ({page, problems}) => {
  void problems;
  await page.goto("/?lang=es");
  var link = page.getByRole("link", {name: "Modelo cosmológico", exact: true});
  expect(new URL(await link.getAttribute("href"), page.url()).searchParams.get("lang")).toBe("es");
  await link.click();
  await expect(page.locator("h1")).toHaveText("Modelo cosmológico");
});
