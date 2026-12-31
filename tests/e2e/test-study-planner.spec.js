// Test Study Planner (test-study-planner/) in a real browser on a fixed day, Thursday, December 31, 2026: the live plan
// while setting up, the bars by keyboard and by dragging, starting and working through a day, Undo, a plan that repairs
// itself after missed days, days off, Feeling behind, several plans, saving (and not saving) in this browser, plan links,
// the calendar file, print, the calendar by keyboard, a test tomorrow and test day, Spanish (also switched in place),
// embed mode, privacy, high contrast, and axe-core at laptop and phone sizes. Fails on any console error or CSP
// violation (the `problems` fixture).
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var URL_PATH = "/test-study-planner/", KEY = "zsa-test-study-planner";
async function at(page, day) { await page.clock.setFixedTime(new Date(day + "T16:00:00")); }
async function go(page, query, day) {
  await at(page, day || "2026-12-31");
  await page.goto(URL_PATH + (query || ""));
  await page.waitForSelector(".zsa-tsp-cell[aria-pressed]");
}
async function start(page, query) { await go(page, query); await page.locator("#zsa-tsp-go").click(); await expect(page.locator("#zsa-tsp-day")).toBeVisible(); }
function items(page) { return page.locator("#zsa-tsp-items > li"); }
function dayCell(page, name) { return page.locator("#zsa-tsp-grid").getByRole("button", {name: name}); }
async function stored(page) { return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY); }
async function audit(page, label) {
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ") + " " + (n.any[0] ? n.any[0].message : "")).join(", "))).toEqual([]);
}
async function noSideways(page) { expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0); }

test("a plan is there on first load and follows every choice", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Test Study Planner");
  // The first load neither moves the focus nor saves anything.
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  expect(await stored(page)).toBeNull();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("Chemistry: Unit 1");
  await expect(page.locator("#zsa-tsp-tilenum")).toHaveText("10");
  await expect(page.locator("#zsa-tsp-status")).toHaveText("Everything fits, and most topics come back 2 times.");
  await expect(dayCell(page, /^Sunday, January 10\. Test day\.$/)).toBeVisible();
  await page.getByRole("button", {name: /2\s*Quantum/}).click();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("Chemistry: Units 1 and 2");
  await expect(page.getByRole("button", {name: /2\s*Quantum/})).toBeFocused();
  await page.getByRole("button", {name: "In 3 weeks"}).click();
  await expect(page.locator("#zsa-tsp-tilenum")).toHaveText("21");
  await expect(page.getByLabel("Test date")).toHaveValue("2027-01-21");
  // A day that has passed is named and changes nothing.
  await page.getByLabel("Test date").fill("2026-12-01");
  await page.getByLabel("Test date").blur();
  await expect(page.locator("#zsa-tsp-date-error")).toHaveText("That day has passed. Choose today or later.");
  await expect(page.locator("#zsa-tsp-tilenum")).toHaveText("21");
  // Topics: leave one out, mark one shaky.
  await page.locator("#zsa-tsp-topics-summary").click();
  await page.getByLabel("Ions", {exact: true}).uncheck();
  await expect(page.getByLabel("Ions", {exact: true})).toBeFocused();
  await page.getByRole("button", {name: /^Shaky: Atomic Structure$/}).click();
  await expect(page.locator("#zsa-tsp-topics-summary")).toHaveText("Choose topics and mark shaky ones (15 topics, 1 shaky)");
  await expect(page.getByRole("button", {name: /1\s*Atomic Structure/})).toContainText("5 of 6");
  await audit(page, "setup");
  // AP classes offer the exam date.
  await page.getByRole("radio", {name: "AP® Biology"}).check();
  await page.getByRole("button", {name: "AP® Exam, May 3"}).click();
  await page.getByRole("button", {name: "All units (final exam)"}).click();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("AP® Biology: AP® Exam");
  await expect(page.locator("#zsa-tsp-pager")).toBeVisible();
  await page.getByRole("button", {name: "Later weeks"}).click();
  await expect(page.locator("#zsa-tsp-maptitle")).toContainText("Your days, Jan ");
});

test("the time bars work by keyboard, by tap and by dragging", async ({page, problems}) => {
  void problems;
  await go(page);
  var friday = page.getByRole("slider", {name: "Friday"});
  await expect(friday).toHaveAttribute("aria-valuetext", "No time");
  await friday.focus();
  await page.keyboard.press("ArrowUp"); await page.keyboard.press("ArrowUp");
  await expect(friday).toHaveAttribute("aria-valuenow", "30");
  await expect(friday).toHaveAttribute("aria-valuetext", "30 minutes");
  await page.keyboard.press("End"); await expect(friday).toHaveAttribute("aria-valuenow", "120");
  await page.keyboard.press("Home"); await expect(friday).toHaveAttribute("aria-valuenow", "0");
  await page.getByRole("button", {name: "1 hour a day"}).click();
  await expect(friday).toHaveAttribute("aria-valuenow", "60");
  await friday.scrollIntoViewIfNeeded();
  var box = await friday.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 25);
  await expect(friday).toHaveAttribute("aria-valuenow", "30");
  var knob = await friday.locator(".zsa-tsp-knob").boundingBox();
  await page.mouse.move(knob.x + knob.width / 2, knob.y + knob.height / 2);
  await page.mouse.down();
  await page.mouse.move(knob.x + knob.width / 2, box.y + 34, {steps: 6});
  await page.mouse.up();
  await expect(friday).toHaveAttribute("aria-valuenow", "90");
  // No time at all: no plan to start.
  for (var name of ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]) { await page.getByRole("slider", {name: name}).focus(); await page.keyboard.press("Home"); }
  await expect(page.locator("#zsa-tsp-status")).toHaveText("Add some time to see your plan.");
  await expect(page.locator("#zsa-tsp-go")).toBeDisabled();
});

test("a study day: links, Got it, Not yet, Undo, and it is all there tomorrow", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: /2\s*Quantum/}).click();
  await page.locator("#zsa-tsp-go").click();
  await expect(page.locator("#zsa-tsp-stage-title")).toBeFocused();
  await expect(page.locator("#zsa-tsp-daytitle")).toHaveText("Today, Dec 31");
  await expect(items(page)).toHaveCount(3);
  // The first card is open, with links to the parts of the lesson; the others open with one tap.
  var link = items(page).first().getByRole("link", {name: /^Quick check/});
  await expect(link).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-1-atomic-structure/atomic-structure/#check");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(items(page).nth(1).getByRole("link")).toHaveCount(0);
  await items(page).nth(1).getByRole("button").first().click();
  await expect(items(page).nth(1).getByRole("link").first()).toBeVisible();
  await expect(items(page).first().getByRole("link")).toHaveCount(0);
  await audit(page, "plan");
  await page.getByRole("button", {name: /^Not yet/}).click();
  await expect(page.locator("#zsa-tsp-live")).toHaveText("Marked. 2 things left today.");
  await expect(page.getByText("Not yet. It comes back tomorrow.")).toBeVisible();
  await page.getByRole("button", {name: /^Undo/}).click();
  await expect(page.getByText("Not yet. It comes back tomorrow.")).toHaveCount(0);
  for (var i = 0; i < 3; i++) await page.getByRole("button", {name: /^Got it/}).click();
  await expect(page.locator("#zsa-tsp-daynote")).toHaveText("Done for today. See you next time.");
  await expect(page.locator("#zsa-tsp-daytitle")).toBeFocused();
  await expect(dayCell(page, /^Thursday, December 31\. Today\. 3 things to do, 30 min\. 3 done\.$/)).toHaveClass(/--done/);
  await audit(page, "day done");
  // Do one more brings tomorrow's work forward, and it counts only when marked.
  await page.getByRole("button", {name: "Do one more"}).click();
  await page.getByRole("button", {name: /^Got it/}).click();
  expect((await stored(page)).plans[0].plan.log.length).toBe(4);
  await go(page, "", "2027-01-02");
  await expect(page.locator("#zsa-tsp-daytitle")).toHaveText("Today, Jan 2");
  await expect(page.locator("#zsa-tsp-note")).toBeHidden();   // Friday was a day off, so nothing was missed
});

test("missed days repair themselves without blame", async ({page, problems}) => {
  void problems;
  await start(page);
  await go(page, "", "2027-01-06");
  await expect(page.locator("#zsa-tsp-note")).toContainText(/Welcome back\. I moved \d+ things into the days you have left\. You are still on track to do your best\./);
  await expect(page.locator("#zsa-tsp-status")).toContainText("Everything fits");
  await page.getByRole("button", {name: "Day before"}).click();
  await expect(page.locator("#zsa-tsp-daynote")).toHaveText("Nothing marked done on this day. That is OK, it all moved forward.");
  await page.getByRole("button", {name: "OK"}).click();
  await expect(page.locator("#zsa-tsp-note")).toBeHidden();
  await page.reload();
  await expect(page.locator("#zsa-tsp-daytitle")).toHaveText("Today, Jan 6");
  await expect(page.locator("#zsa-tsp-note")).toBeHidden();
});

test("days off, a longer day, Feeling behind and changing the plan halfway", async ({page, problems}) => {
  void problems;
  await start(page);
  await dayCell(page, /^Monday, January 4\./).click();
  await page.getByRole("button", {name: "Take this day off"}).click();
  await expect(dayCell(page, "Monday, January 4. Day off.")).toBeVisible();
  await expect(page.locator("#zsa-tsp-daynote")).toHaveText("A day off. Rest is part of the plan.");
  await page.getByRole("button", {name: "15 minutes more this day"}).click();
  await expect(page.getByRole("button", {name: "15 minutes more this day"})).toBeFocused();
  await expect(dayCell(page, /^Monday, January 4\. \d thing/)).toBeVisible();
  await page.getByRole("button", {name: "Feeling behind?"}).click();
  await expect(page.locator("#zsa-tsp-help-title")).toBeFocused();
  await audit(page, "help");
  await page.getByRole("button", {name: /^Take today off/}).click();
  await expect(dayCell(page, "Thursday, December 31. Today. Day off.")).toBeVisible();
  await page.locator("#zsa-tsp-note").getByRole("button", {name: "Undo"}).click();
  await expect(dayCell(page, /^Thursday, December 31\. Today\. \d thing/)).toBeVisible();
  // Halfway through, the topics change and what was done stays done.
  await page.getByRole("button", {name: /^Got it/}).first().click();
  await page.getByRole("button", {name: "Change my plan"}).click();
  await page.getByRole("button", {name: /3\s*Ionic Bonding/}).click();
  await page.getByRole("button", {name: "Update my plan"}).click();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("Chemistry: Units 1 and 3");
  var kept = (await stored(page)).plans[0].plan;
  expect(kept.log.length).toBe(1);
  // Cancel leaves the plan alone.
  await page.getByRole("button", {name: "Change my plan"}).click();
  await page.getByRole("button", {name: "Tomorrow"}).click();
  await page.getByRole("button", {name: "Cancel"}).click();
  expect((await stored(page)).plans[0].plan.test).toBe(kept.test);
});

test("two tests at once, saving turned off, a full store, and Delete leaves nothing behind", async ({page, problems}) => {
  void problems;
  await start(page);
  await page.getByRole("button", {name: "New test"}).click();
  await expect(page.locator("#zsa-tsp-setup-title")).toBeFocused();
  // The arrow keys walk through the classes, and the focus stays on the chosen one.
  await page.getByLabel("Chemistry", {exact: true}).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByLabel("Physics", {exact: true})).toBeChecked();
  await expect(page.getByLabel("Physics", {exact: true})).toBeFocused();
  await page.locator("#zsa-tsp-go").click();
  await expect(page.locator("#zsa-tsp-tabs button")).toHaveCount(3);
  await page.getByRole("button", {name: /^Chemistry: Unit 1/}).click();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("Chemistry: Unit 1");
  for (var left = 1; left >= 0; left--) {
    await page.getByRole("button", {name: "Delete this plan"}).click();
    await expect(page.locator("#zsa-tsp-note")).toContainText("Delete this plan from this device?");
    await page.locator("#zsa-tsp-note").getByRole("button", {name: "Delete", exact: true}).click();
  }
  await expect(page.locator("#zsa-tsp-setup")).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.getByLabel("Save it on this device").uncheck();
  await page.locator("#zsa-tsp-go").click();
  await page.getByRole("button", {name: /^Got it/}).first().click();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.reload();
  await expect(page.locator("#zsa-tsp-setup")).toBeVisible();
  // A browser that cannot save says so and points to the link and print.
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error("full"); }; });
  await page.locator("#zsa-tsp-go").click();
  await expect(page.locator("#zsa-tsp-note")).toContainText("This browser is not saving your plan. Use Copy plan link or Print to keep it.");
});

test("a fifth plan asks which one to replace, and nothing disappears on its own", async ({page, problems}) => {
  void problems;
  await start(page);
  for (var course of ["phys", "bio", "qs"]) await start(page, "?course=" + course);
  var before = (await stored(page)).plans.map((p) => p.id);
  expect(before.length).toBe(4);
  await go(page, "?course=apchem");
  await page.locator("#zsa-tsp-go").click();
  var note = page.locator("#zsa-tsp-note");
  await expect(note).toContainText("You have 4 plans, and this page has no room for more. Pick one to replace, or tap Not now.");
  await expect(note.getByRole("button")).toHaveCount(5);
  await expect(note.getByRole("button", {name: "Not now"})).toBeFocused();
  await audit(page, "no room for a fifth plan");
  await note.getByRole("button", {name: "Not now"}).click();
  await expect(page.locator("#zsa-tsp-setup")).toBeVisible();
  expect((await stored(page)).plans.map((p) => p.id)).toEqual(before);
  await page.locator("#zsa-tsp-go").click();
  await note.getByRole("button", {name: /^Replace Physics: Unit 1, Jan /}).click();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("AP® Chemistry: Unit 1");
  await go(page);
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("AP® Chemistry: Unit 1");
  expect((await stored(page)).plans.map((p) => p.plan.course)).toEqual(["chem", "bio", "qs", "apchem"]);
});

test("a past day still opens after its topic was taken out of the plan", async ({page, problems}) => {
  void problems;
  await start(page);
  await page.getByRole("button", {name: /^Got it/}).first().click();
  await go(page, "", "2027-01-02");
  await page.getByRole("button", {name: "Change my plan"}).click();
  await page.getByRole("button", {name: /3\s*Ionic Bonding/}).click();
  await page.getByRole("button", {name: /1\s*Atomic Structure/}).click();
  await page.getByRole("button", {name: "Update my plan"}).click();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("Chemistry: Unit 3");
  await dayCell(page, /^Thursday, December 31\./).click();
  await expect(page.locator("#zsa-tsp-daytitle")).toHaveText("Thu, Dec 31");
  await expect(page.locator("#zsa-tsp-daynote")).toHaveText("What you did.");
  await expect(items(page)).toHaveCount(1);
});

test("a plan link opens the same plan for someone else and leaves the address clean", async ({page, context, browser, problems}) => {
  void problems;
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await start(page, "?course=phys&test=2027-01-15");
  await page.getByRole("button", {name: "Copy plan link"}).click();
  await expect(page.locator("#zsa-tsp-link")).toHaveText("Link copied");
  var link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/test-study-planner\/#plan=1~phys~/);
  var other = await (await browser.newContext({serviceWorkers: "block"})).newPage();
  await at(other, "2026-12-31");
  await other.goto(link);
  await expect(other.locator("#zsa-tsp-stage-title")).toHaveText("Physics: Unit 1");
  await expect(other.locator("#zsa-tsp-testday")).toHaveText("Friday, January 15");
  await expect(other.locator("#zsa-tsp-note")).toContainText("This is a plan someone made with this tool.");
  expect(other.url()).not.toContain("#");
  expect(await stored(other)).toBeNull();
  await other.goto("about:blank");
  await other.goto(link.slice(0, -12) + "~~!!");
  await expect(other.locator("#zsa-tsp-note")).toContainText("That plan link is not complete.");
  await other.context().close();
});

test("the calendar file and the printout hold the days ahead", async ({page, problems}) => {
  void problems;
  await start(page);
  await page.getByRole("button", {name: "Add to my calendar"}).click();
  var dialog = page.locator("#zsa-tsp-calendar");
  await expect(dialog).toBeVisible();
  await audit(page, "calendar dialog");
  await page.getByLabel("When do you usually study?").selectOption({label: "4:30 p.m."});
  var waiting = page.waitForEvent("download");
  await dialog.getByRole("button", {name: "Download the file"}).click();
  var file = await waiting;
  expect(file.suggestedFilename()).toBe("study-plan.ics");
  var text = fs.readFileSync(await file.path(), "utf8");
  expect(text.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
  expect(text).toContain("DTSTART:20261231T163000\r\n");
  expect(text).toContain("DTSTART;VALUE=DATE:20270110\r\n");
  expect(text.replace(/\r\n /g, "")).toContain("https://zornscience.org/science/chemistry/unit-1-atomic-structure/");
  await expect(page.locator("#zsa-tsp-ics")).toBeFocused();
  await page.emulateMedia({media: "print"});
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("#zsa-tsp-printout")).toBeVisible();
  await expect(page.locator("#zsa-tsp-stage")).toBeHidden();
  expect(await page.locator("#zsa-tsp-printout tbody tr").count()).toBeGreaterThan(8);
});

test("the calendar works with the arrow keys alone", async ({page, problems}) => {
  void problems;
  await start(page);
  expect(await page.locator('.zsa-tsp-cell[tabindex="0"]').count()).toBe(1);
  await dayCell(page, /^Thursday, December 31\./).focus();
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight");
  await expect(dayCell(page, /^Saturday, January 2\./)).toBeFocused();
  await expect(page.locator("#zsa-tsp-daytitle")).toHaveText("Sat, Jan 2");
  await page.keyboard.press("ArrowDown");
  await expect(dayCell(page, /^Saturday, January 9\./)).toBeFocused();
  await page.keyboard.press("End");
  await expect(dayCell(page, /Test day/)).toBeFocused();
  await expect(page.locator("#zsa-tsp-daynote")).toHaveText("Test day. Nothing new today. Eat, breathe, and go.");
  await page.keyboard.press("Home");
  await expect(dayCell(page, /^Thursday, December 31\./)).toBeFocused();
});

test("a test tomorrow is short, and test day has nothing to study", async ({page, problems}) => {
  void problems;
  await go(page, "?course=cbio&test=2027-01-01");
  await expect(page.locator("#zsa-tsp-tiletext")).toHaveText("day to go");
  await page.locator("#zsa-tsp-go").click();
  await expect(page.locator("#zsa-tsp-daynote")).toContainText("Keep it light, then get to bed.");
  await go(page, "", "2027-01-01");
  await expect(page.locator("#zsa-tsp-status")).toHaveText("Test day. Take one slow breath, then trust the work you did.");
  await expect(items(page)).toHaveCount(0);
  await audit(page, "test day");
  await go(page, "", "2027-01-05");
  await expect(page.locator("#zsa-tsp-status")).toHaveText("This test is done. Nice work getting through it.");
  await page.getByRole("button", {name: "Keep these topics for the final"}).click();
  await expect(page.locator("#zsa-tsp-tilenum")).toHaveText("14");
});

test("a lesson with no video never offers one", async ({page, problems}) => {
  void problems;
  await go(page, "?course=cbio");
  await page.getByRole("button", {name: /1\s*\w/}).first().click();
  await page.locator("#zsa-tsp-units button").last().click();
  await page.locator("#zsa-tsp-go").click();
  await expect(items(page).first()).toContainText("8.1");
  await expect(items(page).first().getByRole("link", {name: /^Video/})).toHaveCount(0);
  await expect(items(page).first().getByRole("link", {name: /^Lesson notes/})).toBeVisible();
});

test("Spanish has no English left, and switching language keeps an unsaved plan", async ({page, problems}) => {
  void problems;
  await go(page, "?lang=es");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Planificador de estudio para tu examen");
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("Química: Unidad 1");
  await expect(page.locator("#zsa-tsp-testday")).toHaveText("Domingo 10 de enero");
  await page.locator("#zsa-tsp-go").click();
  await expect(items(page).first().getByRole("link").first()).toHaveAttribute("href", /^https:\/\/zornscience\.org\/es\/science\/chemistry\//);
  var text = await page.locator("main").innerText();
  expect(text).not.toMatch(/\b(Today|Tomorrow|days|topic|Test|Got it|Not yet|Your|plan link|Shaky|Off)\b/);
  await audit(page, "Spanish plan");
  // In place, from setup, before anything is saved.
  await page.getByRole("button", {name: "Examen nuevo"}).click();
  await page.getByRole("button", {name: /^4\s*Enlace covalente/}).click();
  var title = await page.locator("#zsa-tsp-stage-title").textContent();
  expect(title).toMatch(/^Química: Unidades 1 y 4$/);
  await page.getByRole("link", {name: /EN\s*English/}).click();
  await expect(page.locator("#zsa-tsp-stage-title")).toHaveText("Chemistry: Units 1 and 4");
  await expect(page.locator("#zsa-tsp-go")).toHaveText("Start my plan");
});

test("privacy: only this site's own files are read, nothing is sent, and no cookies", async ({page, problems}) => {
  void problems;
  var asked = [];
  page.on("request", (r) => { if (!/^(data|blob):/.test(r.url())) asked.push(r.url()); });
  await start(page);
  await page.getByRole("button", {name: /^Got it/}).first().click();
  expect(asked.filter((u) => new URL(u).hostname !== new URL(page.url()).hostname)).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe("");
  expect(new URL(page.url()).search + new URL(page.url()).hash).toBe("");
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([KEY]);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/test-study-planner/");
});

for (const width of [320, 390, 1366]) {
  test("fits at " + width + " px: no sideways scrolling, 44 px targets, axe-core", async ({page, problems}) => {
    void problems;
    await page.setViewportSize({width: width, height: width < 700 ? 800 : 650});
    for (const lang of ["", "?lang=es"]) {
      await go(page, lang);
      await page.evaluate((key) => localStorage.removeItem(key), KEY);
      await go(page, lang);
      for (const view of ["setup", "plan"]) {
        if (view === "plan") await page.locator("#zsa-tsp-go").click();
        await noSideways(page);
        var small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-tsp-layout button, .zsa-tsp-layout a[href], .zsa-tsp-below button, .zsa-tsp-tabs button, .zsa-tsp-layout summary"))
          .filter((e) => e.offsetParent).map((e) => ({name: e.className, w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height}))
          .filter((r) => r.h < 43.5 || r.w < (/zsa-tsp-cell/.test(r.name) ? 34 : 43.5)));
        expect(small).toEqual([]);
        await audit(page, width + " " + view + " " + lang);
      }
    }
  });
}

test("high contrast: the chosen day, the chosen unit and the kinds of session can be told apart", async ({page, problems}) => {
  void problems;
  await page.emulateMedia({forcedColors: "active"});
  await start(page);
  var seen = await page.evaluate(() => {
    function look(s) { var c = getComputedStyle(document.querySelector(s)); return c.backgroundColor + "|" + c.borderTopWidth; }
    return {on: look('.zsa-tsp-cell[aria-pressed="true"]'), off: look('.zsa-tsp-cell[aria-pressed="false"]'), fresh: look('.zsa-tsp-cell[aria-pressed="false"] .zsa-tsp-blk--new'), back: look('.zsa-tsp-cell[aria-pressed="false"] .zsa-tsp-blk--back')};
  });
  expect(seen.on).not.toBe(seen.off);
  expect(seen.fresh).not.toBe(seen.back);
});

test("embedded in a page: no header or footer links, and the plan still works", async ({page, problems}) => {
  void problems;
  await go(page, "?embed=1&from=" + encodeURIComponent("https://zornscience.org/science/chemistry/"));
  await expect(page.locator(".zsa-footer")).toBeHidden();
  await page.locator("#zsa-tsp-go").click();
  await expect(page.locator("#zsa-tsp-day")).toBeVisible();
  await page.evaluate((key) => localStorage.removeItem(key), KEY);
  await go(page, "?from=" + encodeURIComponent("https://zornscience.org/science/chemistry/"));
  await expect(page.getByRole("link", {name: "← Back to the lesson"})).toHaveAttribute("href", "https://zornscience.org/science/chemistry/");
});
