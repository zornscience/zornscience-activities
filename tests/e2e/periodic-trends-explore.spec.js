// Periodic Trends Practice, Explore (periodic-trends/explore.js): the board's drawings and names against the Periodic
// Table's data, the comparisons, the sweeps, the tabs and their links, the keyboard, the layout and axe-core.
"use strict";
var fs = require("fs");
var path = require("path");
var {test, expect} = require("./fixtures");
var {loadData} = require("../support/load-data");
var ROOT = path.join(__dirname, "..", "..");
var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var all = loadData(path.join(ROOT, "periodic-table/data.js")).elements;
var elements = all.filter((e) => e.period >= 2 && e.period <= 5 && (e.group <= 2 || e.group >= 13));
var UNIT = {radius: " pm", en: "", ie: " kJ/mol"};

test.use({contextOptions: {reducedMotion: "reduce"}});
async function open(page, query) {
  await page.goto("/periodic-trends/" + (query || ""));
  await expect(page.locator("[data-zsa-atom]")).toHaveCount(elements.length);
}
function atom(page, symbol) { return page.locator('[data-zsa-atom="' + symbol + '"]'); }
async function compare(page, a, b) { for (var s of [a, b]) { await atom(page, s).focus(); await page.keyboard.press("Enter"); } }

test("trends explore: every atom is drawn in proportion to its value and named with it", async ({page, problems}) => {
  void problems;
  await open(page);
  for (var prop of ["radius", "en", "ie"]) {
    if (prop !== "radius") await page.locator("#zsa-ptr-see-" + prop).click();
    await expect(page.locator("#zsa-ptr-see-" + prop)).toHaveAttribute("aria-pressed", "true");
    var drawn = await page.evaluate(() => [].map.call(document.querySelectorAll("[data-zsa-atom]"), (g) => {
      var ball = g.querySelector("circle"), body = g.querySelector("path"), n = (body.getAttribute("d") || "").match(/-?[\d.]+/g);
      return {s: g.getAttribute("data-zsa-atom"), label: g.getAttribute("aria-label"),
        size: ball.getAttribute("display") === "inline" ? Number(ball.getAttribute("r")) : body.getAttribute("display") === "inline" ? n[2] - n[1] : 0};
    }));
    var top = elements.reduce((m, e) => Math.max(m, e[prop] || 0), 0), biggest = Math.max(...drawn.map((d) => d.size));
    for (var d of drawn) {
      var e = elements.find((x) => x.symbol === d.s);
      expect(Math.abs(d.size - biggest * (e[prop] || 0) / top), prop + " " + d.s).toBeLessThan(0.25);
      expect(d.label).toBe(d.s + ", " + e.name + ", " + (e[prop] === null ? "no value" : e[prop] + UNIT[prop]));
    }
  }
});

test("trends explore: comparisons name the winner and the reason", async ({page, problems}) => {
  void problems;
  await open(page);
  var verdict = page.locator("#zsa-ptr-verdict"), reason = page.locator("#zsa-ptr-reason"), sign = page.locator("#zsa-ptr-sign");
  await expect(verdict).toHaveText("Sodium has the larger atomic radius");
  await expect(reason).toHaveText("Both have 3 energy levels. Chlorine has more protons, so it pulls its electrons closer.");
  await expect(sign).toHaveText(">");
  await compare(page, "Li", "K");
  await expect(verdict).toHaveText("Potassium has the larger atomic radius");
  await expect(reason).toHaveText("Potassium has more energy levels, so its outer electrons are farther from the nucleus.");
  await compare(page, "Mg", "Br");
  await expect(reason).toContainText("different rows and columns");
  await page.locator("#zsa-ptr-see-ie").click();
  await compare(page, "N", "O");
  await expect(verdict).toHaveText("Nitrogen has the higher first ionization energy");
  await expect(reason).toContainText("Surprise! This pair does not follow the trend.");
  await page.locator("#zsa-ptr-see-en").click();
  await compare(page, "K", "Rb");
  await expect(verdict).toHaveText("Both have the same electronegativity");
  await expect(sign).toHaveText("=");
  await compare(page, "F", "Ne");
  await expect(verdict).toHaveText("No electronegativity value to compare");
});

test("trends explore: a sweep lights one row or column and says the trend", async ({page, problems}) => {
  void problems;
  await open(page);
  var dim = page.locator("[data-zsa-atom].is-dim"), line = page.locator("[data-zsa-sweep]"), say = page.locator("#zsa-ptr-say");
  await page.getByRole("button", {name: "Across a period"}).click();
  await expect(dim).toHaveCount(24);
  await expect(line).toHaveAttribute("data-zsa-sweep", "period decreases");
  await expect(say).toContainText("Period 3. Across a period, atomic radius decreases");
  await page.getByRole("button", {name: "Down a group"}).click();
  await expect(dim).toHaveCount(28);
  await expect(line).toHaveAttribute("data-zsa-sweep", "group increases");
  await atom(page, "Na").click({position: {x: 20, y: 40}});
  await expect(say).toContainText("Group 1. Down a group");
  await page.getByRole("button", {name: "Down a group"}).click();
  await expect(dim).toHaveCount(0);
  await expect(line).toHaveCount(0);
});

test("trends explore: tabs, links and the keyboard", async ({page, problems}) => {
  void problems;
  await open(page);
  await expect(page.locator("#zsa-ptr-challenges")).toBeHidden();
  await page.getByRole("button", {name: "Challenges Get your completion code", exact: true}).click();
  await expect(page.locator("#zsa-ptr-explore")).toBeHidden();
  await expect(page.locator("#zsa-ptr-heading")).toBeVisible();
  expect(page.url()).toContain("mode=challenges");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("#zsa-ptr-heading")).toBeVisible();
  for (var q of ["?q=radius-Na-Cl", "?trend=en", "?mode=challenges"]) { await open(page, q); await expect(page.locator("#zsa-ptr-explore")).toBeHidden(); }
  await open(page, "?trend=en");
  await page.getByRole("button", {name: "Explore", exact: true}).click();
  await expect(page.locator("#zsa-ptr-board svg")).toBeVisible();
  expect(page.url()).not.toContain("trend=");
  expect(await page.locator('[data-zsa-atom][tabindex="0"]').count()).toBe(1);
  await page.locator("#zsa-ptr-see-ie").focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Space");
  await expect(atom(page, "Ca")).toBeFocused();
  await expect(atom(page, "Ca")).toHaveAttribute("aria-pressed", "true");
});

test("trends explore: layout at every width, and axe-core", async ({page, problems}) => {
  void problems;
  for (var [w, h] of [[320, 568], [360, 640], [390, 664], [768, 1024], [1024, 700], [1280, 617], [1366, 657], [1920, 960]]) {
    await page.setViewportSize({width: w, height: h});
    for (var lang of ["", "?lang=es"]) {
      await open(page, lang);
      var m = await page.evaluate(() => ({over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        clipped: [].filter.call(document.querySelectorAll("#zsa-ptr-explore button, #zsa-ptr-explore h3, #zsa-ptr-explore li"), (b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
        small: [].filter.call(document.querySelectorAll("#zsa-ptr-explore button, header button"), (b) => b.getClientRects().length && (b.offsetHeight < 44 || b.offsetWidth < 44)).map((b) => b.textContent)}));
      expect(m, w + "x" + h + lang).toEqual({over: 0, clipped: [], small: []});
    }
  }
  for (var vp of [{width: 1366, height: 657}, {width: 390, height: 664}]) {
    await page.setViewportSize(vp);
    await open(page);
    await page.evaluate(AXE);
    for (var p of ["radius", "en", "ie"]) {
      await page.locator("#zsa-ptr-see-" + p).click();
      var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
      expect(result.violations.map((v) => vp.width + " " + p + " " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
    }
  }
});
