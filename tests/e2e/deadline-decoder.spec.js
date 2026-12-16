// Deadline Decoder (deadline-decoder/): the example on first load with a fixed "today", choosing a kind of deadline and
// typing dates with the plan updating, warnings, adding up to six colleges, removing, Reset, Start blank and Undo, the
// guide, Spanish with ?lang=es (also switched in place without losing what was typed), embed mode, privacy (local files
// only, nothing stored, the address never changes) and axe-core at laptop and phone sizes. Selects by role, id, label
// and text; fails on any console error or CSP violation (the `problems` fixture).
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var URL_PATH = "/deadline-decoder/";
async function go(page, query) {
  await page.clock.setFixedTime(new Date("2026-12-08T12:00:00"));
  await page.goto(URL_PATH + (query || ""));
  await page.waitForSelector("#zsa-dd-cards > li");
}
function cards(page) { return page.locator("#zsa-dd-cards > li"); }
function steps(page) { return page.locator("#zsa-dd-timeline > li"); }
async function audit(page, label) {
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
async function fillDate(scope, label, value) { await scope.getByLabel(label, {exact: true}).fill(value); }

test("the made-up example explains itself on first load", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Deadline Decoder");
  await expect(cards(page)).toHaveCount(3);
  await expect(page.locator("#zsa-dd-today")).toHaveValue("2026-12-08");
  // Today is Dec 8: the next real deadline is the Early Decision college's decision on Dec 15, 7 days away.
  await expect(page.locator("#zsa-dd-lead")).toHaveText("Next deadline: Example Early Decision College. The college sends its decision on Dec 15, 2026 (in 7 days).");
  var ed = cards(page).nth(0);
  await expect(ed.getByRole("heading", {level: 3})).toHaveText("Example Early Decision College");
  await expect(ed.locator(".zsa-dd-badge")).toHaveText("Binding");
  await expect(ed.getByText("You must enroll if you are admitted.")).toBeVisible();
  await expect(cards(page).nth(1).locator(".zsa-dd-badge")).toHaveText("Not binding");
  // The plan is sorted by date; steps in the past say so and suggestions are marked.
  var texts = await steps(page).locator(".zsa-dd-date").allTextContents();
  var sorted = texts.slice().sort((a, b) => new Date(a) - new Date(b));
  expect(texts).toEqual(sorted);
  await expect(steps(page).first()).toHaveClass(/is-past/);
  await expect(steps(page).filter({hasText: "Suggested"}).first()).toBeVisible();
  await expect(steps(page).filter({hasText: "Dec 15, 2026"}).locator(".zsa-dd-away")).toHaveText(["in 7 days", "in 7 days"]);
  await expect(steps(page).filter({hasText: "Compare the aid award"})).toContainText("Suggested");
  await audit(page, "example");
});

test("choosing a kind and typing dates changes the plan", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "Start blank"}).click();
  await expect(cards(page)).toHaveCount(1);
  await expect(page.locator("#zsa-dd-lead")).toHaveText("Type the dates you know to see your plan.");
  var card = cards(page).first();
  await card.getByLabel("College name").fill("Maple University");
  await card.getByLabel("Kind of deadline").selectOption("ed");
  await expect(card.locator(".zsa-dd-badge")).toHaveText("Binding");
  await expect(card.getByLabel("Deadline to confirm and pay the deposit")).toBeVisible();
  await fillDate(card, "Application deadline", "2026-12-20");
  await fillDate(card, "Deadline to confirm and pay the deposit", "2027-01-30");
  await expect(page.locator("#zsa-dd-lead")).toHaveText("Next deadline: Maple University. Submit your application on Dec 20, 2026 (in 12 days).");
  // Suggested steps come 28 and 21 days before the application: Nov 22 and Nov 29 (both past).
  await expect(steps(page)).toHaveCount(5);
  await expect(steps(page).nth(0)).toContainText("Nov 22, 2026");
  await expect(steps(page).nth(0)).toContainText("Check the price and talk with your family");
  await expect(steps(page).nth(3)).toContainText("Compare the aid award with your net price before you reply.");
  await expect(steps(page).nth(4)).toContainText("Confirm that you will enroll, pay the deposit and withdraw your other applications.");
  // A not binding kind drops the price check and the deposit wording.
  await card.getByLabel("Kind of deadline").selectOption("regular");
  await expect(card.locator(".zsa-dd-badge")).toHaveText("Not binding");
  await expect(steps(page)).toHaveCount(3);
  await expect(steps(page).last()).toContainText("Tell the college yes or no.");
  // Dates in the wrong order and a passed deadline are called out.
  await fillDate(card, "Date the college sends its decision", "2026-12-01");
  await expect(card.locator(".zsa-dd-warn").first()).toContainText("the decision date is before the application deadline");
  await fillDate(card, "Application deadline", "2026-12-01");
  await expect(card.locator(".zsa-dd-warn")).toContainText("the application deadline has passed");
  await audit(page, "typed");
});

test("two Early Decision colleges get a note, up to six colleges, Remove, Reset and Undo", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "Start blank"}).click();
  await page.getByRole("button", {name: "Add a college"}).click();
  await expect(cards(page)).toHaveCount(2);
  await cards(page).nth(0).getByLabel("Kind of deadline").selectOption("ed");
  await cards(page).nth(1).getByLabel("Kind of deadline").selectOption("ed");
  await expect(page.locator("#zsa-dd-notes li")).toContainText("You chose Early Decision for more than one college (College 1 and College 2).");
  await cards(page).nth(1).getByLabel("Kind of deadline").selectOption("rea");
  await cards(page).nth(0).getByLabel("Kind of deadline").selectOption("ea");
  await expect(page.locator("#zsa-dd-notes li")).toContainText("Restrictive Early Action usually limits early applications");
  for (var i = 0; i < 4; i++) await page.getByRole("button", {name: "Add a college"}).click();
  await expect(cards(page)).toHaveCount(6);
  await expect(page.getByRole("button", {name: "Add a college"})).toBeDisabled();
  await expect(page.getByText("You can decode up to 6 colleges.")).toBeVisible();
  await page.getByRole("button", {name: "Remove College 6"}).click();
  await expect(cards(page)).toHaveCount(5);
  await expect(page.locator("#zsa-dd-undo-text")).toHaveText("Removed College 6.");
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(cards(page)).toHaveCount(6);
  await page.getByRole("button", {name: "Reset to the example"}).click();
  await expect(cards(page)).toHaveCount(3);
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(cards(page)).toHaveCount(6);
});

test("changing today's date changes the countdowns", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.locator("#zsa-dd-today").fill("2027-05-02");
  await expect(page.locator("#zsa-dd-lead")).toHaveText("Every date you typed has passed.");
  await page.locator("#zsa-dd-today").fill("2026-12-15");
  await expect(page.locator("#zsa-dd-lead")).toContainText("(today)");
  await page.locator("#zsa-dd-today").fill("");
  await expect(page.locator("#zsa-dd-lead")).toHaveText("Type today's date to see how many days are left.");
  await expect(steps(page).first().locator(".zsa-dd-away")).toHaveCount(0);
});

test("the guide explains every kind, and only Early Decision and Early Decision II are binding", async ({page, problems}) => {
  void problems;
  await go(page);
  var kinds = page.locator(".zsa-dd-kind");
  await expect(kinds).toHaveCount(7);
  await expect(page.locator(".zsa-dd-kind summary .zsa-dd-badge--binding")).toHaveCount(2);
  await expect(page.locator(".zsa-dd-kind summary .zsa-dd-badge--limited")).toHaveCount(1);
  await kinds.filter({hasText: "Rolling admission"}).locator("summary").click();
  await expect(page.getByText("Apply early. Seats, scholarships and housing can run out.")).toBeVisible();
});

test("Spanish with ?lang=es has no English left, and switching language in place keeps what was typed", async ({page, problems}) => {
  void problems;
  await go(page, "?lang=es");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Decodificador de fechas límite");
  await expect(page.locator("#zsa-dd-lead")).toHaveText("Próxima fecha límite: Universidad de Ejemplo de Decisión Temprana. La universidad avisa su decisión: 15 de diciembre de 2026 (en 7 días).");
  await expect(cards(page).nth(0).locator(".zsa-dd-badge")).toHaveText("Vinculante");
  await expect(cards(page).nth(1).locator(".zsa-dd-badge")).toHaveText("No vinculante");
  await expect(cards(page).nth(0).getByLabel("Tipo de fecha límite")).toHaveValue("ed");
  await expect(page.getByRole("option", {name: "Decisión Temprana (Early Decision)"}).first()).toBeAttached();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  var english = await page.locator("main").innerText();
  ["Today's date", "Application deadline", "Binding or not", "Add a college", "Suggested"].forEach((w) => expect(english).not.toContain(w));
  await audit(page, "spanish");
  // Type a name, switch to English in place, and back.
  await page.getByRole("button", {name: "Empezar en blanco"}).click();
  await page.getByLabel("Nombre de la universidad").fill("Maple University");
  await page.getByLabel("Fecha límite de solicitud").fill("2026-12-20");
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-dd-lead")).toHaveText("Next deadline: Maple University. Submit your application on Dec 20, 2026 (in 12 days).");
  await expect(page.getByLabel("College name")).toHaveValue("Maple University");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("#zsa-dd-lead")).toContainText("20 de diciembre de 2026");
});

test("privacy: nothing leaves the page, nothing is stored, the address never changes", async ({page, problems}) => {
  void problems;
  var requests = [];
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:)/.test(r.url())) requests.push(r.url()); });
  await go(page);
  var start = page.url();
  await page.getByRole("button", {name: "Start blank"}).click();
  await page.getByLabel("College name").fill("Maple University");
  await fillDate(cards(page).first(), "Application deadline", "2026-12-20");
  expect(page.url()).toBe(start);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
  expect(requests).toEqual([]);
  await page.reload();
  await page.waitForSelector("#zsa-dd-cards > li");
  await expect(cards(page)).toHaveCount(3);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/deadline-decoder/");
});

test("phone width: no sideways scrolling, and axe-core passes with a date warning showing", async ({page, problems}) => {
  void problems;
  for (var width of [320, 390]) {
    await page.setViewportSize({width: width, height: 700});
    await go(page);
    var overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "sideways scroll at " + width).toBeLessThanOrEqual(0);
    var small = await page.evaluate(() => Array.from(document.querySelectorAll("button, select, input")).filter((el) => el.offsetParent && el.getBoundingClientRect().height < 44 && el.type !== "hidden").map((el) => el.id || el.textContent.trim()));
    expect(small, "controls under 44 px at " + width).toEqual([]);
  }
  await fillDate(cards(page).first(), "Date the college sends its decision", "2026-10-01");
  await expect(cards(page).first().locator(".zsa-dd-warn").first()).toBeVisible();
  await audit(page, "phone");
});

test("embed mode hides the page chrome, and the from link goes back to a zornscience.org lesson only", async ({page, problems}) => {
  void problems;
  await go(page, "?embed=1&from=https%3A%2F%2Fzornscience.org%2Fstudents%2Fafter-high-school%2F");
  await expect(page.locator("#zsa-dd-back")).toBeHidden();
  await go(page, "?from=https%3A%2F%2Fzornscience.org%2Fstudents%2Fafter-high-school%2F");
  await expect(page.locator("#zsa-dd-back")).toHaveAttribute("href", "https://zornscience.org/students/after-high-school/");
  await go(page, "?from=https%3A%2F%2Fevil.example%2F");
  await expect(page.locator("#zsa-dd-back")).toBeHidden();
});
