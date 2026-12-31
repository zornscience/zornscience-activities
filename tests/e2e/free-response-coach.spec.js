// Free-Response Coach (free-response-coach/): You be the scorer, the courses, one question typed, scored, fixed, copied
// and tried again, the checks before an empty answer earns a point, paper mode, the drawing pad, the timer with a faked
// clock, the address, privacy, Spanish (also switched in place), keyboard only, phone width and axe-core on every
// screen. Selects by role, id, label and text; fails on any console error or CSP violation (the `problems` fixture).
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");
var model = require("../../free-response-coach/model.js");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var URL_PATH = "/free-response-coach/";
var LESSON = "https://zornscience.org/science/ap-chemistry/unit-1-atomic-structure-and-properties/";
async function go(page, query) {
  await page.goto(URL_PATH + (query || ""));
  await page.waitForSelector("#zsa-frc-app h2");
}
async function audit(page, label) {
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
// The page may ask before it closes with writing on it. Say yes.
function leaveFreely(page) { page.on("dialog", (d) => d.accept()); }
// The line that says how the pick went. It takes the focus, and its words sit in a span beside an icon.
var verdict = (page) => page.locator(".zsa-frc-verdict");
var button = (page, name) => page.getByRole("button", {name: name, exact: true});
// The sample answer that earns the point is A when yesFirst says so. n counts from 1.
async function pick(page, id, n, right, words) {
  var first = model.yesFirst(id, n - 1) === right;
  await page.getByRole("button", {name: new RegExp("^" + (words || "Answer") + " " + (first ? "A" : "B"))}).click();
}
async function fits(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}
async function targets(page, label) {
  var small = await page.evaluate(() => [...document.querySelectorAll("#zsa-frc-app button, #zsa-frc-app a, #zsa-frc-app textarea, #zsa-frc-app summary")].filter((n) => n.getClientRects().length).map((n) => [n.textContent.slice(0, 30), n.getBoundingClientRect()]).filter(([, b]) => b.height < 43.5 || b.width < 43.5).map(([t, b]) => t + " " + Math.round(b.width) + "x" + Math.round(b.height)));
  expect(small, label).toEqual([]);
}
var CHEM1 = {A: "Aluminum. The peaks add up to 13 electrons.", B: "It is closer.", C: "Silicon has one more proton, so it pulls harder on the 1s electrons.", D: "0.0500 mol Al and 0.150 mol Cl, so AlCl3"};
async function writeChem1(page) {
  for (var id of Object.keys(CHEM1)) await page.getByLabel("Your answer part " + id).fill(CHEM1[id]);
}

test("first load: a pair to score right away, three steps, nine AP Chemistry questions, and axe-core passes", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Free-Response Coach");
  await expect(page.getByRole("heading", {name: "You be the scorer"})).toBeVisible();
  await expect(page.getByRole("button", {name: /^Answer [AB]/})).toHaveCount(2);
  await expect(page.getByRole("button", {name: /^Unit \d: /})).toHaveCount(9);
  await expect(page.getByText("AP® is a trademark registered by the College Board")).toBeVisible();
  await audit(page, "home");
  await button(page, "AP® Biology").click();
  await expect(page.getByRole("button", {name: /^Unit \d: /})).toHaveCount(8);
  await expect(button(page, "AP® Biology")).toHaveAttribute("aria-pressed", "true");
  await button(page, "AP® Physics 1").click();
  await expect(page.getByRole("button", {name: /^Unit \d: /})).toHaveCount(8);
  await expect(page.getByRole("button", {name: /Block on a spring/})).toBeVisible();
});

test("You be the scorer: a right and a wrong pick each show which answer earns the point and why the other misses", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: /so the ions in LiNO2 are closer together/}).click();
  await expect(verdict(page)).toBeFocused();
  await expect(verdict(page)).toHaveText("Good eye! You read that like a scorer.");
  await expect(page.getByText("Why it misses:")).toBeVisible();
  await expect(page.getByRole("button", {name: /^Answer [AB]/})).toHaveCount(0);
  await audit(page, "scored pair");
  await button(page, "Next pair").click();
  await expect(page.getByRole("button", {name: /^Answer [AB]/})).toHaveCount(2);
  await expect(page.getByText("Good eye!")).toHaveCount(0);
});

test("a whole question: write, score each point, fix one, see the results, copy, and try again", async ({page, context, problems}) => {
  void problems; leaveFreely(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await go(page);
  await page.getByRole("button", {name: /The mystery metal/}).click();
  await expect(page).toHaveURL(/\?q=chem1$/);
  await expect(page.getByRole("heading", {name: "The mystery metal"})).toBeVisible();
  await expect(page.getByRole("img", {name: /^Photoelectron spectrum of element X/})).toBeVisible();
  await audit(page, "write");
  await writeChem1(page);
  await expect(page.getByRole("button", {name: /^Go to part [A-D] started$/})).toHaveCount(4);
  await button(page, "Score my answer").click();
  await expect(page.getByRole("heading", {name: "Point 1 of 4"})).toBeVisible();
  await expect(page.getByText("First pick the sample answer that earns the point.")).toBeVisible();
  await audit(page, "score");
  await pick(page, "chem1", 1, true);
  await expect(page.getByRole("region", {name: "Now score yours"})).toContainText(CHEM1.A);
  await button(page, "Yes, +1").click();
  await expect(button(page, "Next point")).toBeFocused();
  await button(page, "Next point").click();
  await expect(page.getByRole("heading", {name: "Point 2 of 4"})).toBeFocused();
  // A three-word reason gets one question before it earns the point. It is not marked wrong.
  await pick(page, "chem1", 2, false);
  await expect(page.getByText("Close call! Compare the two and look for what is missing.")).toBeVisible();
  await button(page, "Yes, +1").click();
  await expect(page.getByText("This point needs a full reason. Is yours all there?")).toBeFocused();
  await expect(button(page, "Next point")).toHaveCount(0);
  await button(page, "Not yet").click();
  await expect(page.getByLabel("My fix")).toBeFocused();
  await page.getByLabel("My fix").fill("The 1s electrons are closer to the nucleus, so the attraction is stronger.");
  await audit(page, "fix");
  await button(page, "Next point").click();
  for (var n of [3, 4]) { await pick(page, "chem1", n, true); await button(page, "Yes, +1").click(); await button(page, n < 4 ? "Next point" : "See my results").click(); }
  await expect(page.getByText("Your score: 3 of 4 points.")).toBeVisible();
  await expect(page.getByText("You also fixed 1 more point.")).toBeVisible();
  await expect(page.getByText("You picked the better sample answer 3 of 4 times.")).toBeVisible();
  await expect(page.locator("#zsa-frc-live")).toHaveText("Done. Your score is 3 of 4.");
  await expect(page.getByRole("link", {name: /^Review Unit 1: Atomic Structure and Properties/})).toHaveAttribute("href", LESSON);
  await audit(page, "results");
  await button(page, "Copy my work").click();
  await expect(page.getByText("Copied. Paste it into a document or your notes.")).toBeVisible();
  var text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain("My answer: " + CHEM1.A);
  expect(text).toContain("My fix: The 1s electrons are closer");
  expect(text).not.toMatch(/[*{}]|<b>/);
  await button(page, "Try this one again").click();
  await expect(page.getByLabel("Your answer part A")).toHaveValue("");
});

test("empty parts ask once, and an empty answer cannot earn a point on the first press", async ({page, problems}) => {
  void problems; leaveFreely(page);
  await go(page, "?q=chem1");
  await page.getByLabel("Your answer part A").fill("Aluminum");
  await button(page, "Score my answer").click();
  await expect(page.getByText("3 parts are empty. On the exam, try every part, because a partial answer can still earn points.")).toBeFocused();
  await button(page, "Keep writing").click();
  await expect(button(page, "Score my answer")).toBeVisible();
  await button(page, "Score my answer").click();
  await button(page, "Score it anyway").click();
  await pick(page, "chem1", 1, true);
  // The rubric asks for evidence, so an answer with no number gets a question first, and a second press counts.
  await button(page, "Yes, +1").click();
  await expect(page.getByText("This point needs numbers. Did you show them?")).toBeVisible();
  await button(page, "Yes, +1").click();
  await button(page, "Next point").click();
  await expect(page.getByText("You left this part empty.")).toBeVisible();
  await pick(page, "chem1", 2, true);
  await button(page, "Yes, +1").click();
  await expect(page.getByText("This part is empty, so there is nothing to score yet. Mark it Not yet, then write it now.")).toBeVisible();
});

test("paper mode: no boxes to type in, scoring points to the paper, and a fix is marked as done on paper", async ({page, problems}) => {
  void problems;
  await go(page, "?q=phys2");
  await button(page, "Use paper").click();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await audit(page, "paper");
  await button(page, "I wrote it. Score my answer").click();
  await expect(page.getByRole("region", {name: "Now score yours"})).toContainText("on your paper");
  await pick(page, "phys2", 1, true);
  await button(page, "Not yet").click();
  await button(page, "I fixed it on paper").click();
  await expect(button(page, "Fixed on paper")).toHaveAttribute("aria-pressed", "true");
  await audit(page, "drawings to compare");
});

test("the drawing pad: a line appears, counts as an answer, shows again while scoring, and Undo and Clear remove lines", async ({page, problems}) => {
  void problems; leaveFreely(page);
  await go(page, "?q=phys7");
  var card = page.getByRole("region", {name: "Part A"});
  await card.getByRole("button", {name: "Draw here"}).click();
  await expect(card.getByRole("button", {name: "Done drawing"})).toHaveAttribute("aria-pressed", "true");
  var box = await card.getByRole("img").first().boundingBox();
  async function line(dx) {
    await page.mouse.move(box.x + 160, box.y + 150);
    await page.mouse.down();
    await page.mouse.move(box.x + 160 + dx, box.y + 150, {steps: 6});
    await page.mouse.up();
  }
  await line(60);
  await expect(page.getByRole("button", {name: /^Go to part A started$/})).toBeVisible();
  await line(90);
  await card.getByRole("button", {name: "Undo"}).click();
  await expect(card.getByRole("button", {name: "Undo"})).toBeEnabled();
  await card.getByRole("button", {name: "Clear"}).click();
  await expect(card.getByRole("button", {name: "Undo"})).toBeDisabled();
  await expect(page.getByRole("button", {name: /^Go to part A started$/})).toHaveCount(0);
  await line(60);
  await button(page, "Score my answer").click();
  await button(page, "Score it anyway").click();
  await expect(page.getByRole("region", {name: "Now score yours"}).getByRole("img").first()).toBeVisible();
  await expect(page.getByText("You left this part empty.")).toHaveCount(0);
});

test("the timer is optional, pauses, speaks at 1 minute and at the end, and never locks the answer", async ({page, problems}) => {
  void problems; leaveFreely(page);
  await page.clock.install({time: new Date("2026-12-15T12:00:00")});
  await go(page, "?q=chem1");
  await page.clock.pauseAt(new Date("2026-12-15T13:00:00"));  // from here the clock only moves when the test moves it
  var timer = page.getByRole("timer");
  await expect(timer).toHaveText("9:00");
  await page.clock.runFor(5000);
  await expect(timer).toHaveText("9:00");
  await button(page, "Start timer").click();
  await page.clock.runFor(30000);
  await expect(timer).toHaveText("8:30");
  await button(page, "Pause").click();
  await page.clock.runFor(60000);
  await expect(timer).toHaveText("8:30");
  await button(page, "Resume").click();
  await page.clock.runFor(450000);
  await expect(timer).toHaveText("1:00");
  await page.clock.runFor(100);
  await expect(page.locator("#zsa-frc-live")).toHaveText("1 minute left.");
  await page.clock.runFor(61000);
  await expect(timer).toHaveText("0:00");
  await expect(page.locator("#zsa-frc-live")).toHaveText("Time is up. Finish your thought, then score your answer.");
  await page.getByLabel("Your answer part A").fill("Still writing");
  await expect(page.getByLabel("Your answer part A")).toHaveValue("Still writing");
  await button(page, "Reset").click();
  await expect(timer).toHaveText("9:00");
});

test("the address: a question and a course can be linked, Back keeps the writing, and only zornscience.org can be a from link", async ({page, problems}) => {
  void problems; leaveFreely(page);
  await go(page, "?course=bio");
  await expect(button(page, "AP® Biology")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", {name: /Striped snails/}).click();
  await expect(page).toHaveURL(/\?course=bio&q=bio7$/);
  await page.getByLabel("Your answer part A").fill("p = 0.60");
  await page.goBack();
  await expect(page.getByRole("heading", {name: "Pick a question"})).toBeVisible();
  await page.goForward();
  await expect(page.getByLabel("Your answer part A")).toHaveValue("p = 0.60");
  await go(page, "?q=nope");
  await expect(page.getByRole("heading", {name: "Pick a question"})).toBeVisible();
  await go(page, "?q=chem1&from=" + encodeURIComponent(LESSON));
  await expect(page.locator("#zsa-frc-back")).toHaveAttribute("href", LESSON);
  await expect(page.locator("#zsa-frc-back")).toBeVisible();
  for (var bad of ["https://example.com/", "javascript:alert(1)", "https://zornscience.org.example.com/"]) {
    await go(page, "?from=" + encodeURIComponent(bad));
    await expect(page.locator("#zsa-frc-back")).toBeHidden();
  }
});

test("privacy: nothing leaves the page, nothing is stored, the writing is never in the address, and a reload clears it", async ({page, context, problems}) => {
  void problems; leaveFreely(page);
  var requests = [];
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) requests.push(r.url()); });
  await go(page, "?q=chem1");
  await writeChem1(page);
  await button(page, "Score my answer").click();
  await pick(page, "chem1", 1, true);
  expect(requests).toEqual([]);
  expect(page.url()).toMatch(/\/free-response-coach\/\?q=chem1$/);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ""]);
  expect(await context.cookies()).toEqual([]);
  await page.reload();
  await expect(page.getByLabel("Your answer part A")).toHaveValue("");
});

test("Spanish: every screen, the figures and the lesson link, and switching in place keeps the writing", async ({page, problems}) => {
  void problems; leaveFreely(page);
  await go(page, "?lang=es");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Práctica de respuesta libre");
  await expect(button(page, "Química AP®")).toHaveAttribute("aria-pressed", "true");
  await audit(page, "Spanish home");
  await go(page, "?q=chem1");
  await page.getByLabel("Your answer part A").fill("Aluminio, 13 electrones");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.getByRole("heading", {name: "El metal misterioso"})).toBeVisible();
  await expect(page.getByLabel("Tu respuesta parte A")).toHaveValue("Aluminio, 13 electrones");
  await expect(page.getByRole("img", {name: /^Espectro fotoelectrónico/})).toContainText("Energía de ligadura (MJ/mol)");
  await button(page, "Calificar mi respuesta").click();
  await button(page, "Calificar de todos modos").click();
  for (var n of [1, 2, 3, 4]) {
    await pick(page, "chem1", n, true, "Respuesta");
    await button(page, "Todavía no").click();
    await button(page, n < 4 ? "Siguiente punto" : "Ver mis resultados").click();
  }
  await expect(page.getByText("Tu resultado: 0 de 4 puntos.")).toBeVisible();
  await expect(page.getByRole("link", {name: /^Repasar la Unidad 1/})).toHaveAttribute("href", LESSON.replace(".org/", ".org/es/"));
  var words = await page.locator("#zsa-frc-app").innerText();
  expect(words).not.toMatch(/\b(?:Answer|Point|Your|the|Score|Unit|Part|Next|Fix)\b/);
  await audit(page, "Spanish results");
});

test("keyboard only: from the course to a scored point", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: /Iron in a tablet/}).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", {name: "Iron in a tablet"})).toBeFocused();
  await button(page, "Use paper").focus();
  await page.keyboard.press("Space");
  await button(page, "I wrote it. Score my answer").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(verdict(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(button(page, "Next point")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", {name: "Point 2 of 4"})).toBeFocused();
  // The question opens over the page and Escape closes it.
  await button(page, "See the question").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", {name: "The question"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", {name: "The question"})).toBeHidden();
});

[320, 390].forEach((width) => {
  test("phone " + width + " px: no sideways scrolling and 44 px targets on every screen, in both languages", async ({page, problems}) => {
    void problems; leaveFreely(page);
    await page.setViewportSize({width: width, height: 740});
    for (var lang of ["", "&lang=es"]) {
      await go(page, "?course=chem" + lang);
      await fits(page); await targets(page, "home" + lang);
      for (var id of ["chem8", "bio3", "phys4", "phys7"]) {
        await go(page, "?q=" + id + lang);
        await fits(page); await targets(page, id + lang);
        await page.getByRole("button", {name: lang ? "Usar papel" : "Use paper"}).click();
        await page.getByRole("button", {name: lang ? /Calificar/ : /Score my answer/}).click();
        await fits(page); await targets(page, id + " score" + lang);
        await pick(page, id, 1, true, lang ? "Respuesta" : "Answer");
        await page.getByRole("button", {name: lang ? "Todavía no" : "Not yet"}).click();
        await fits(page); await targets(page, id + " fix" + lang);
      }
    }
    await audit(page, "phone");
  });
});
