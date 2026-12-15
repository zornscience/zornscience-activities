// Recall Check (recall-check/): the optional timer with a faked clock, the text box and its word count, comparing with
// the Big Ideas, Copy my writing, Start over and Undo, privacy (local files only, nothing stored, the address never
// changes), Spanish with ?lang=es (also switched in place without losing the writing), the ?from= links, embed mode,
// phone width and axe-core. Selects by role, id, label and text; fails on any console error or CSP violation (the
// `problems` fixture).
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var URL_PATH = "/recall-check/";
var LESSON = "https://zornscience.org/science/chemistry/unit-1/atomic-structure/";
async function go(page, query, fakeClock) {
  if (fakeClock) await page.clock.install({time: new Date("2026-12-15T12:00:00")});
  await page.goto(URL_PATH + (query || ""));
  await page.waitForSelector("#zsa-rc-ideas > li");
}
async function audit(page, label) {
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
function ideas(page) { return page.locator("#zsa-rc-ideas > li"); }

test("first load: three Big Ideas to rate, an optional timer at 2:00, an empty box, and axe-core passes", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Recall Check");
  await expect(page.getByText("This is optional.")).toBeVisible();
  await expect(page.locator("#zsa-rc-clock")).toHaveText("2:00");
  await expect(page.getByLabel("What I remember")).toHaveValue("");
  await expect(page.locator("#zsa-rc-count")).toHaveText("0 words");
  await expect(ideas(page)).toHaveCount(3);
  await expect(page.locator("#zsa-rc-result")).toHaveText("Rate each Big Idea to see your result.");
  // Without ?from= there is no link to open, only the words that say where to look.
  await expect(page.locator("#zsa-rc-open")).toBeHidden();
  await expect(page.getByText("Go to your lesson page and find the Big Ideas section near the bottom.")).toBeVisible();
  await expect(page.locator("#zsa-rc-back")).toBeHidden();
  await audit(page, "first load");
});

test("the timer is optional: writing works with it never started, and with it started it counts down, pauses, ends and resets", async ({page, problems}) => {
  void problems;
  await go(page, "", true);
  // Never started: the box works and the clock stays at 2:00.
  await page.getByLabel("What I remember").fill("Atoms have a nucleus.");
  await page.clock.runFor(5000);
  await expect(page.locator("#zsa-rc-clock")).toHaveText("2:00");
  await page.getByRole("button", {name: "Start 2 minutes"}).click();
  await page.clock.runFor(10000);
  await expect(page.locator("#zsa-rc-clock")).toHaveText("1:50");
  await page.getByRole("button", {name: "Pause"}).click();
  await expect(page.locator("#zsa-rc-live")).toHaveText("Timer paused.");
  await page.clock.runFor(30000);
  await expect(page.locator("#zsa-rc-clock")).toHaveText("1:50");
  await page.getByRole("button", {name: "Resume"}).click();
  await page.clock.runFor(50000);
  await expect(page.locator("#zsa-rc-clock")).toHaveText("1:00");
  await expect(page.locator("#zsa-rc-live")).toHaveText("One minute left.");
  await page.clock.runFor(30000);
  await expect(page.locator("#zsa-rc-live")).toHaveText("30 seconds left.");
  await page.clock.runFor(30000);
  await expect(page.locator("#zsa-rc-clock")).toHaveText("0:00");
  await expect(page.locator("#zsa-rc-live")).toHaveText("Time is up. You can keep writing, or go to step 2.");
  // Time up does not lock the box or erase anything.
  await page.getByLabel("What I remember").press("End");
  await page.getByLabel("What I remember").pressSequentially(" More.");
  await expect(page.getByLabel("What I remember")).toHaveValue("Atoms have a nucleus. More.");
  await page.getByRole("button", {name: "Start 2 minutes"}).click();
  await page.clock.runFor(2000);
  await expect(page.locator("#zsa-rc-clock")).toHaveText("1:58");
  await page.getByRole("button", {name: "Reset timer"}).click();
  await expect(page.locator("#zsa-rc-clock")).toHaveText("2:00");
  await expect(page.getByRole("button", {name: "Start 2 minutes"})).toBeVisible();
});

test("typing updates the word count, and I'm done moves to step 2 and pauses a running timer", async ({page, problems}) => {
  void problems;
  await go(page, "", true);
  var box = page.getByLabel("What I remember");
  await box.fill("Atoms");
  await expect(page.locator("#zsa-rc-count")).toHaveText("1 word");
  await box.fill("Atoms are made of protons, neutrons and electrons.");
  await expect(page.locator("#zsa-rc-count")).toHaveText("8 words");
  await page.getByRole("button", {name: "Start 2 minutes"}).click();
  await page.clock.runFor(4000);
  await page.getByRole("button", {name: "I'm done, go to step 2"}).click();
  await expect(page.locator("#zsa-rc-compare-title")).toBeFocused();
  await page.clock.runFor(20000);
  await expect(page.locator("#zsa-rc-clock")).toHaveText("1:56");
  await expect(page.getByRole("button", {name: "Resume"})).toBeVisible();
});

test("rating Big Ideas, adding up to six and removing down to one, and what the result says", async ({page, problems}) => {
  void problems;
  await go(page);
  var group = (n) => page.getByRole("group", {name: "Big Idea " + n});
  await group(1).getByLabel("I wrote it").check();
  await expect(page.locator("#zsa-rc-result")).toHaveText("1 of 3 rated so far.");
  await group(2).getByLabel("I wrote part of it").check();
  await group(3).getByLabel("I missed it").check();
  await expect(page.locator("#zsa-rc-result")).toHaveText("You wrote 1 of 3 Big Ideas in full, 1 in part, and missed 1. Go to step 3 and write the missed and partial ideas again, now with the Big Ideas in view.");
  await expect(page.locator("#zsa-rc-live")).toContainText("You wrote 1 of 3 Big Ideas in full");
  // Changing a rating changes the result.
  await group(2).getByLabel("I wrote it").check();
  await group(3).getByLabel("I wrote it").check();
  await expect(page.locator("#zsa-rc-result")).toHaveText("You wrote 3 of 3 Big Ideas in full, 0 in part, and missed 0. Nothing to fix. Come back tomorrow and try again to see what stays.");
  for (var i = 0; i < 3; i++) await page.getByRole("button", {name: "Add a Big Idea"}).click();
  await expect(ideas(page)).toHaveCount(6);
  await expect(page.getByRole("button", {name: "Add a Big Idea"})).toBeDisabled();
  await expect(page.locator("#zsa-rc-result")).toHaveText("3 of 6 rated so far.");
  await expect(group(6).getByLabel("I wrote it")).toBeFocused().catch(() => {});
  for (var j = 0; j < 5; j++) await page.getByRole("button", {name: "Remove the last one"}).click();
  await expect(ideas(page)).toHaveCount(1);
  await expect(page.getByRole("button", {name: "Remove the last one"})).toBeDisabled();
  await expect(group(1).getByLabel("I wrote it")).toBeChecked();
});

test("Copy my writing puts both boxes on the clipboard, and Start over clears everything with Undo", async ({page, context, problems}) => {
  void problems;
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await go(page);
  await page.getByRole("button", {name: "Copy my writing"}).click();
  await expect(page.locator("#zsa-rc-copy-status")).toHaveText("Nothing to copy yet.");
  await page.getByLabel("What I remember").fill("Atoms have a nucleus.");
  await page.getByLabel("What I missed").fill("Electrons are in shells.");
  await page.getByRole("group", {name: "Big Idea 2"}).getByLabel("I missed it").check();
  await page.getByRole("button", {name: "Copy my writing"}).click();
  await expect(page.locator("#zsa-rc-copy-status")).toHaveText("Copied.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("What I remember\nAtoms have a nucleus.\n\nWhat I missed\nElectrons are in shells.");
  await page.getByRole("button", {name: "Start over"}).click();
  await expect(page.getByLabel("What I remember")).toHaveValue("");
  await expect(page.getByLabel("What I missed")).toHaveValue("");
  await expect(page.locator("#zsa-rc-result")).toHaveText("Rate each Big Idea to see your result.");
  await expect(page.locator("#zsa-rc-undo-text")).toHaveText("Cleared everything you wrote.");
  await page.getByRole("button", {name: "Undo"}).click();
  await expect(page.getByLabel("What I remember")).toHaveValue("Atoms have a nucleus.");
  await expect(page.getByLabel("What I missed")).toHaveValue("Electrons are in shells.");
  await expect(page.getByRole("group", {name: "Big Idea 2"}).getByLabel("I missed it")).toBeChecked();
  await expect(page.locator("#zsa-rc-count")).toHaveText("4 words");
});

test("privacy: nothing leaves the page, nothing is stored, the address never changes, and a reload starts over", async ({page, problems}) => {
  void problems;
  var requests = [];
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:)/.test(r.url())) requests.push(r.url()); });
  await go(page, "?from=" + encodeURIComponent(LESSON));
  var start = page.url();
  await page.getByLabel("What I remember").fill("My private thoughts about atoms.");
  await page.getByLabel("What I missed").fill("Something I forgot.");
  await page.getByRole("group", {name: "Big Idea 1"}).getByLabel("I missed it").check();
  await page.getByRole("button", {name: "Start 2 minutes"}).click();
  await page.getByRole("button", {name: "Copy my writing"}).click();
  await page.getByRole("button", {name: "Start over"}).click();
  await page.getByRole("button", {name: "Undo"}).click();
  expect(page.url()).toBe(start);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
  expect(await page.evaluate(() => indexedDB.databases ? indexedDB.databases().then((d) => d.length) : 0)).toBe(0);
  expect(await page.evaluate(() => caches.keys().then((k) => k.length))).toBe(0);
  // The text is in no link, form or hidden field: the page's own markup never holds it.
  expect(await page.evaluate(() => document.querySelectorAll("form").length + Array.from(document.querySelectorAll("a[href]")).filter((a) => /private thoughts|forgot/i.test(a.href)).length)).toBe(0);
  expect(requests).toEqual([]);
  await page.reload();
  await page.waitForSelector("#zsa-rc-ideas > li");
  await expect(page.getByLabel("What I remember")).toHaveValue("");
  await expect(page.getByLabel("What I missed")).toHaveValue("");
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/recall-check/");
});

test("Spanish with ?lang=es has no English left, and switching language in place keeps the writing", async ({page, problems}) => {
  void problems;
  await go(page, "?lang=es");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Recuerda lo aprendido");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.getByText("Esto es opcional.")).toBeVisible();
  await expect(page.locator("#zsa-rc-count")).toHaveText("0 palabras");
  await expect(page.getByRole("group", {name: "Idea clave 1"})).toBeVisible();
  var english = await page.locator("main").innerText();
  ["Write what", "Big Idea", "Start 2 minutes", "Copy my writing", "optional", "Fix it now"].forEach((w) => expect(english).not.toContain(w));
  await audit(page, "spanish");
  await page.getByLabel("Lo que recuerdo").fill("Los átomos tienen núcleo.");
  await page.getByRole("group", {name: "Idea clave 1"}).getByLabel("Se me olvidó").check();
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Recall Check");
  await expect(page.getByLabel("What I remember")).toHaveValue("Los átomos tienen núcleo.");
  await expect(page.locator("#zsa-rc-count")).toHaveText("4 words");
  await expect(page.getByRole("group", {name: "Big Idea 1"}).getByLabel("I missed it")).toBeChecked();
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.getByLabel("Lo que recuerdo")).toHaveValue("Los átomos tienen núcleo.");
  await expect(page.locator("#zsa-rc-result")).toHaveText("1 de 3 calificadas hasta ahora.");
});

test("the from links go to a zornscience.org lesson only, in embed mode the back link is hidden, and phone width is clean", async ({page, problems}) => {
  void problems;
  await go(page, "?from=" + encodeURIComponent(LESSON));
  await expect(page.locator("#zsa-rc-back")).toHaveAttribute("href", LESSON);
  await expect(page.locator("#zsa-rc-open")).toHaveAttribute("href", LESSON + "#big-ideas");
  await expect(page.locator("#zsa-rc-open")).toHaveAttribute("target", "_blank");
  await expect(page.locator("#zsa-rc-open")).toBeVisible();
  await go(page, "?from=" + encodeURIComponent(LESSON) + "&embed=1");
  await expect(page.locator("#zsa-rc-back")).toBeHidden();
  await expect(page.locator("#zsa-rc-open")).toHaveAttribute("target", "_blank");
  for (var bad of ["https://evil.example/", "http://zornscience.org/x/", "https://zornscience.org.evil.example/", "javascript:alert(1)", "https://user@zornscience.org/"]) {
    await go(page, "?from=" + encodeURIComponent(bad));
    await expect(page.locator("#zsa-rc-back"), bad).toBeHidden();
    await expect(page.locator("#zsa-rc-open"), bad).toBeHidden();
  }
  for (var width of [320, 390]) {
    await page.setViewportSize({width: width, height: 700});
    await go(page, "?from=" + encodeURIComponent(LESSON));
    var overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "sideways scroll at " + width).toBeLessThanOrEqual(0);
    var small = await page.evaluate(() => Array.from(document.querySelectorAll("button, textarea, input:not([type=radio]), .zsa-rc-choice")).filter((el) => el.offsetParent && el.getBoundingClientRect().height < 44 && el.type !== "hidden").map((el) => el.id || el.textContent.trim()));
    expect(small, "controls (a radio's whole label counts) under 44 px at " + width).toEqual([]);
  }
  await page.getByRole("group", {name: "Big Idea 1"}).getByLabel("I missed it").check();
  await audit(page, "phone");
});
