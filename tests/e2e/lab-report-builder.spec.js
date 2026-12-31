// Lab Report Builder (lab-report-builder/): the guided parts from a blank page to a finished report, sentence frames
// and their blanks, the table (typing, pasting, numbers into evidence), pictures (chosen and pasted), the checks, the
// report (copied, downloaded as a .docx, printed), what a reload, a shared computer, Erase and a saved file do, Spanish
// (also switched in place), narrow screens, forced colors and axe-core. Fails on any console error or CSP violation.
"use strict";
var fs = require("fs");
var {test, expect} = require("./fixtures");

var AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
var URL_PATH = "/lab-report-builder/", KEY = "zsa-lab-report-builder";
async function go(page, query) { await page.goto(URL_PATH + (query || "")); await page.waitForSelector("#zsa-lrb-steps button"); }
async function step(page, name) { await page.locator("#zsa-lrb-steps").getByRole("button", {name: new RegExp("^(\\d+ ?)?" + name)}).click(); await expect(page.locator("#zsa-lrb-card h2")).toHaveText(name); }
async function audit(page, label) {
  // The page's own motion (cards, the bridge) settles first, so colors are read at rest.
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.evaluate(AXE);
  var result = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map((v) => label + ": " + v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
}
function paste(page, selector, data) {
  return page.locator(selector).first().evaluate((el, d) => {
    var dt = new DataTransfer(); if (d.text) dt.setData("text/plain", d.text);
    if (d.png) { var raw = atob(d.png), bytes = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); dt.items.add(new File([bytes], "graph.png", {type: "image/png"})); }
    el.dispatchEvent(new ClipboardEvent("paste", {clipboardData: dt, bubbles: true, cancelable: true}));
  }, data);
}
var PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
// A finished short report, typed the way a student would.
async function write(page) {
  await page.getByLabel("Your question").fill("How does the length of a pendulum affect its period?");
  await page.getByLabel("Report title").fill("Pendulum Length and Period");
  await step(page, "Data");
  await page.getByLabel("Title of table 1").fill("Period at each length");
  await paste(page, 'input[data-r="-1"][data-c="0"]', {text: "Length (cm)\tPeriod (s)\n25\t1.01\n50\t1.42\n100\t2.01\n"});
  await step(page, "Claim");
  await page.getByRole("textbox", {name: "Claim"}).fill("As the length increased, the period increased.");
  await step(page, "Evidence");
  await page.getByLabel("Evidence 1", {exact: true}).fill("When the length was 25 cm, the period was 1.01 s.");
  await page.getByLabel("Evidence 2", {exact: true}).fill("When the length was 100 cm, the period was 2.01 s.");
  await step(page, "Reasoning");
  await page.getByLabel(/^The science idea/).fill("The equation T = 2\u03C0\u221A(L/g) shows that the period depends on the square root of the length.");
  await page.getByLabel(/^The connection/).fill("Four times the length gave twice the period, so the data fit the equation.");
}

test("first load: the question comes first, help is one tap away, nothing is kept yet, and axe-core passes", async ({page, problems}) => {
  void problems;
  await go(page);
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Lab Report Builder");
  await expect(page.locator("#zsa-lrb-card h2")).toHaveText("Question");
  await expect(page.locator("#zsa-lrb-steps button")).toHaveCount(6);
  await expect(page.locator("#zsa-lrb-saved")).toHaveText("Saved only in this browser.");
  await expect(page.getByRole("button", {name: "Erase", exact: true})).toBeHidden();
  await expect(page.getByRole("button", {name: "How does ___ affect ___?"})).toBeVisible();
  // The writing box and the frames are on the first screen of a school laptop.
  var frame = await page.getByRole("button", {name: "How does ___ affect ___?"}).boundingBox();
  expect(frame.y).toBeLessThan(760);
  expect(await page.evaluate((k) => [localStorage.getItem(k), sessionStorage.getItem(k)], KEY)).toEqual([null, null]);
  await audit(page, "first load");
});

test("sentence frames put their first blank under the cursor, Next blank moves on, and the help fades to words and then to nothing", async ({page, problems}) => {
  void problems;
  await go(page);
  var box = page.getByLabel("Your question");
  await page.getByRole("button", {name: "How does ___ affect ___?"}).click();
  await page.keyboard.type("light");
  await expect(box).toHaveValue("How does light affect ___?");
  await page.getByRole("button", {name: "Next blank"}).click();
  await page.keyboard.type("growth");
  await expect(box).toHaveValue("How does light affect growth?");
  await expect(page.getByRole("button", {name: "Next blank"})).toBeHidden();
  await page.getByRole("button", {name: "Connecting words"}).click();
  await expect(page.getByRole("button", {name: "How does ___ affect ___?"})).toHaveCount(0);
  await expect(page.getByRole("button", {name: "depend on"})).toBeVisible();
  await page.getByRole("button", {name: "On my own"}).click();
  await expect(page.getByText("No starters. Write it your way, then press Check.")).toBeVisible();
  await expect(page.locator(".zsa-lrb-chip")).toHaveCount(0);
  // The choice holds for the next part, which opens on Check.
  await step(page, "Claim");
  await expect(page.locator("#zsa-lrb-help-check")).toHaveAttribute("aria-pressed", "true");
});

test("symbols: the digit just typed becomes a subscript or superscript, and the tray adds a symbol at the cursor", async ({page, problems}) => {
  void problems;
  await go(page);
  var box = page.getByLabel("Your question");
  await box.click(); await page.keyboard.type("Does H2");
  await page.getByRole("button", {name: "Subscript"}).click();
  await page.keyboard.type("O at 5 ");
  await page.getByRole("button", {name: "Symbols"}).click();
  await page.getByRole("button", {name: "degree"}).click();
  await page.keyboard.type("C freeze?");
  await expect(box).toHaveValue("Does H\u2082O at 5 \u00B0C freeze?");
});

test("a blank page becomes a finished report: the bridge fills in, the checks clear, and the report shows every part", async ({page, problems}) => {
  void problems;
  await go(page);
  await write(page);
  await expect(page.locator("#zsa-lrb-line")).toHaveText("Your bridge is complete. Now check your report.");
  await expect(page.locator('#zsa-lrb-steps [data-status="done"]')).toHaveCount(5);
  await expect(page.getByRole("img", {name: "A bridge from your data to your claim. Built so far: Data, Claim, Evidence (2), Reasoning."})).toBeVisible();
  await audit(page, "reasoning");
  await step(page, "Your report");
  await expect(page.getByText("Nothing missing that this page can see. Read it out loud once.")).toBeVisible();
  var paper = page.locator("#zsa-lrb-paper");
  await expect(paper.locator("h4")).toHaveText(["Question", "Data", "Claim", "Evidence", "Reasoning"]);
  await expect(paper.locator("td")).toHaveText(["25", "1.01", "50", "1.42", "100", "2.01"]);
  await audit(page, "report");
});

test("Check says what is missing in the student's words and takes them to the part, and never says the science is right", async ({page, problems}) => {
  void problems;
  await go(page);
  await write(page);
  await step(page, "Evidence");
  await page.getByLabel("Evidence 1", {exact: true}).fill("When the length was 25, the period was 1.10 s.");
  await expect(page.getByRole("button", {name: "Check, 2 things to look at"})).toBeVisible();
  await page.getByRole("button", {name: "Check, 2 things to look at"}).click();
  await expect(page.locator(".zsa-lrb-findings li")).toHaveText(["25 has no unit.", "1.10 is not in your table. Is it a typo, or did you calculate it?"]);
  await page.getByLabel("It compares at least two results.").check();
  await audit(page, "check");
  await step(page, "Your report");
  await expect(page.getByText("2 things to look at")).toBeVisible();
  await expect(page.getByText("It cannot tell if your science is right, and it is not a grade.")).toBeVisible();
  await page.getByRole("button", {name: "Open Evidence"}).first().click();
  await expect(page.locator("#zsa-lrb-card h2")).toHaveText("Evidence");
  await expect(page.locator("#zsa-lrb-help-check")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("It compares at least two results.")).toBeChecked();
});

test("a number tapped in the table goes into the sentence with its unit, where the cursor is", async ({page, problems}) => {
  void problems;
  await go(page);
  await write(page);
  await step(page, "Evidence");
  var second = page.getByLabel("Evidence 2", {exact: true});
  await second.fill("The period was "); await second.press("End");
  await page.getByRole("button", {name: "Use 1.42 s"}).click();
  await expect(second).toHaveValue("The period was 1.42 s");
  await expect(second).toBeFocused();
});

test("the table grows, moves down with Enter, keeps full rows from being removed, and a picture can be chosen or pasted", async ({page, problems}) => {
  void problems;
  await go(page);
  await step(page, "Data");
  await page.getByLabel("Row 4, column 1").fill("9"); await page.getByLabel("Row 4, column 1").press("Enter");
  await expect(page.getByLabel("Row 5, column 1")).toBeFocused();
  await page.getByRole("button", {name: "Remove the last row"}).click();
  await expect(page.getByRole("button", {name: "Remove the last row"})).toBeDisabled();
  // A row that has just been filled cannot be removed, and one that has just been cleared can.
  await page.getByLabel("Row 4, column 1").fill(""); await expect(page.getByRole("button", {name: "Remove the last row"})).toBeEnabled();
  await page.getByLabel("Row 4, column 1").fill("9"); await expect(page.getByRole("button", {name: "Remove the last row"})).toBeDisabled();
  await page.getByRole("button", {name: "Add a column"}).click();
  await expect(page.getByLabel("Heading of column 4")).toBeFocused();
  await page.locator("#zsa-lrb-file").setInputFiles({name: "photo.png", mimeType: "image/png", buffer: Buffer.from(PNG, "base64")});
  await expect(page.getByLabel("Title of picture 1")).toBeFocused();
  await paste(page, "body", {png: PNG});
  await expect(page.locator(".zsa-lrb-pic")).toHaveCount(2);
  await page.locator("#zsa-lrb-file").setInputFiles({name: "bad.png", mimeType: "image/png", buffer: Buffer.from("not a picture")});
  await expect(page.locator("#zsa-lrb-picnote")).toHaveText("That file did not open as a picture. Use a PNG or JPG.");
  await page.getByRole("button", {name: "Remove picture 2"}).click();
  await expect(page.locator(".zsa-lrb-pic")).toHaveCount(1);
  await audit(page, "data");
});

test("Copy for Google Docs puts headings, a real table and the picture on the clipboard, and Download makes a Word file", async ({page, context, problems, browserName}) => {
  void problems;
  await go(page);
  await write(page);
  await step(page, "Data");
  await page.locator("#zsa-lrb-file").setInputFiles({name: "photo.png", mimeType: "image/png", buffer: Buffer.from(PNG, "base64")});
  await page.getByLabel("Title of picture 1").fill("Period and length");
  await step(page, "Your report");
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", {name: "Copy for Google Docs"}).click();
    await expect(page.getByText("Copied. Now put it in Google Docs:")).toBeVisible();
    var got = await page.evaluate(async () => { var item = (await navigator.clipboard.read())[0], out = {}; for (var type of item.types) out[type] = await (await item.getType(type)).text(); return out; });
    var parsed = await page.evaluate((html) => { var d = new DOMParser().parseFromString(html, "text/html"), all = (s) => Array.from(d.querySelectorAll(s)).map((e) => e.textContent); return {h1: all("h1"), h2: all("h2"), th: all("th"), td: all("td"), img: Array.from(d.images).map((i) => [i.getAttribute("src").slice(0, 22), i.alt])}; }, got["text/html"]);
    expect(parsed).toEqual({h1: ["Pendulum Length and Period"], h2: ["Question", "Data", "Claim", "Evidence", "Reasoning"], th: ["Length (cm)", "Period (s)"], td: ["25", "1.01", "50", "1.42", "100", "2.01"], img: [["data:image/png;base64,", "Period and length"]]});
    expect(got["text/plain"]).toContain("25\t1.01");
  }
  var wait = page.waitForEvent("download");
  await page.getByRole("button", {name: "Download for Docs or Word"}).click();
  var file = await wait;
  expect(file.suggestedFilename()).toBe("pendulum-length-and-period.docx");
  var bytes = fs.readFileSync(await file.path());
  expect(bytes.readUInt32LE(0)).toBe(0x04034b50); expect(bytes.includes("word/document.xml")).toBe(true); expect(bytes.includes("word/media/image1.png")).toBe(true);
  await expect(page.getByText("Downloaded. Now turn it in:")).toBeVisible();
});

test("on paper there is only the report, with a line for the name", async ({page, problems}) => {
  void problems;
  await go(page);
  await write(page);
  await page.emulateMedia({media: "print"});
  await expect(page.locator("#zsa-lrb-paper h3")).toBeVisible();
  await expect(page.locator(".zsa-lrb-nameline")).toBeVisible();
  for (var gone of ["#zsa-lrb-stage", "#zsa-lrb-card", "[data-zsa-header]", ".zsa-lrb-modebar", ".zsa-footer", ".zsa-about"]) await expect(page.locator(gone).first()).toBeHidden();
});

test("a reload keeps the report, a shared computer keeps it in the tab only, and Erase leaves nothing behind", async ({page, context, problems}) => {
  void problems;
  await go(page);
  await write(page);
  await page.reload();
  await expect(page.getByText("Welcome back. This is the report from this browser. Not yours? Erase it.")).toBeVisible();
  await expect(page.locator("#zsa-lrb-card h2")).toHaveText("Reasoning");
  await expect(page.getByLabel(/^The connection/)).toHaveValue(/Four times the length/);
  await audit(page, "welcome back");
  await page.getByRole("button", {name: "Keep going"}).click();
  await page.getByRole("button", {name: "My work"}).click();
  await page.getByLabel("Shared computer? Erase my report when I close this tab.").check();
  await expect(page.locator("#zsa-lrb-saved")).toHaveText("Saved only in this tab. Press Erase when you finish.");
  await audit(page, "my work");
  expect(await page.evaluate((k) => [localStorage.getItem(k) === null, sessionStorage.getItem(k) === null], KEY)).toEqual([true, false]);
  // The next student's tab is blank.
  var other = await context.newPage(); await go(other);
  await expect(other.getByLabel("Your question")).toHaveValue(""); await other.close();
  await page.reload();
  await expect(page.getByText("Welcome back.")).toBeVisible();
  await page.getByRole("button", {name: "Erase", exact: true}).click();
  await expect(page.getByRole("button", {name: "Keep it"})).toBeFocused();
  await page.locator("#zsa-lrb-dialog-erase").getByRole("button", {name: "Erase it"}).click();
  await expect(page.getByLabel("Your question")).toHaveValue("");
  await page.waitForTimeout(500);
  expect(await page.evaluate((k) => [localStorage.getItem(k), sessionStorage.getItem(k)], KEY)).toEqual([null, null]);
});

test("two tabs: a blank tab never erases a report, both tabs show the same report, and a shared tab leaves the other one alone", async ({page, context, problems}) => {
  void problems;
  await go(page);
  var other = await context.newPage(); await go(other);
  await write(page); await step(page, "Evidence");
  // The tab that was blank now has the report, and moving around in it loses nothing.
  await expect(other.getByLabel("Your question")).toHaveValue("How does the length of a pendulum affect its period?");
  await step(other, "Evidence");
  await other.getByLabel("Evidence 1", {exact: true}).fill("At 25 cm, the period was 1.01 s."); await step(other, "Reasoning");
  await expect(page.getByLabel("Evidence 1", {exact: true})).toHaveValue("At 25 cm, the period was 1.01 s.");
  // A third tab on a shared computer, with its own report, does not touch the kept one.
  var third = await context.newPage(); await go(third);
  await third.evaluate((k) => { sessionStorage.setItem(k, JSON.stringify({saved: Date.now(), report: Object.assign(JSON.parse(localStorage.getItem(k)).report, {step: "question"})})); }, KEY);
  await third.reload(); await expect(third.locator("#zsa-lrb-saved")).toHaveText("Saved only in this tab. Press Erase when you finish.");
  await step(third, "Claim");
  await third.getByRole("button", {name: "Erase", exact: true}).click(); await third.locator("#zsa-lrb-dialog-erase").getByRole("button", {name: "Erase it"}).click();
  await expect(third.locator("#zsa-lrb-card h2")).toHaveText("Question");
  expect(await page.evaluate((k) => localStorage.getItem(k) !== null, KEY)).toBe(true);
  await expect(page.getByLabel("Evidence 1", {exact: true})).toHaveValue("At 25 cm, the period was 1.01 s.");
});

test("a report saved to a file opens on another computer, and a file that is not one is refused", async ({page, browser, problems}) => {
  void problems;
  await go(page);
  await write(page);
  await page.getByRole("button", {name: "My work"}).click();
  var wait = page.waitForEvent("download");
  await page.getByRole("button", {name: "Save a file to finish later"}).click();
  var file = await wait, bytes = fs.readFileSync(await file.path());
  expect(file.suggestedFilename()).toBe("pendulum-length-and-period-to-finish.json");
  var fresh = await browser.newContext(), home = await fresh.newPage();
  await home.goto(new URL(URL_PATH, page.url()).href); await home.waitForSelector("#zsa-lrb-steps button");
  await home.getByRole("button", {name: "My work"}).click();
  await home.locator("#zsa-lrb-work-file").setInputFiles({name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"app":"other"}')});
  await expect(home.locator("#zsa-lrb-work-status")).toHaveText("That is not a saved lab report. Pick the file that ends in .json.");
  await home.locator("#zsa-lrb-work-file").setInputFiles({name: "mine.json", mimeType: "application/json", buffer: bytes});
  await expect(home.locator("#zsa-lrb-card h2")).toHaveText("Reasoning");
  await expect(home.locator('#zsa-lrb-steps [data-status="done"]')).toHaveCount(5);
  await fresh.close();
});

test("a full lab report has the worksheet's parts, and Change parts matches it to the assignment without losing writing", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "Full lab report"}).click();
  await expect(page.locator("#zsa-lrb-steps .zsa-lrb-stepname")).toHaveText(["Question", "Prediction", "Procedure", "Data", "Calculations", "Claim", "Evidence", "Reasoning", "Sources of error", "Your report"]);
  await step(page, "Sources of error");
  await page.getByRole("textbox", {name: "Sources of error"}).fill("Human error.");
  await page.getByRole("button", {name: "Change parts"}).click();
  await expect(page.locator("#zsa-lrb-parts-list").getByLabel("Claim")).toBeDisabled();
  await audit(page, "parts");
  await page.locator("#zsa-lrb-parts-list").getByLabel("Sources of error").uncheck();
  await page.locator("#zsa-lrb-parts-list").getByLabel("Works cited").check();
  await page.locator("#zsa-lrb-dialog-parts").getByRole("button", {name: "Close"}).click();
  await expect(page.locator("#zsa-lrb-steps .zsa-lrb-stepname").nth(8)).toHaveText("Works cited");
  await page.getByRole("button", {name: "Change parts"}).click();
  await page.locator("#zsa-lrb-parts-list").getByLabel("Sources of error").check();
  await page.locator("#zsa-lrb-dialog-parts").getByRole("button", {name: "Close"}).click();
  await step(page, "Sources of error");
  await expect(page.getByRole("textbox", {name: "Sources of error"})).toHaveValue("Human error.");
});

test("keyboard only: a student can pick a frame, move on and reach the report without a mouse, and focus lands on each new part", async ({page, problems}) => {
  void problems;
  await go(page);
  await page.getByRole("button", {name: "What is the ___ of ___?"}).focus(); await page.keyboard.press("Enter");
  await expect(page.getByLabel("Your question")).toBeFocused();
  await page.getByRole("button", {name: "Next: Data"}).focus(); await page.keyboard.press("Enter");
  await expect(page.locator("#zsa-lrb-card h2")).toBeFocused(); await expect(page.locator("#zsa-lrb-card h2")).toHaveText("Data");
  await page.keyboard.press("Tab"); await expect(page.getByLabel("Title of table 1")).toBeFocused();
});

test("privacy: nothing is requested off the page, no cookie is set and the address never changes while a report is written", async ({page, context, problems}) => {
  void problems;
  var outside = []; page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) outside.push(r.url()); });
  await go(page);
  var before = page.url();
  await write(page);
  await step(page, "Your report");
  expect(outside).toEqual([]); expect(await context.cookies()).toEqual([]); expect(page.url()).toBe(before);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.getByLabel("Share link")).toHaveValue("https://activities.zornscience.org/lab-report-builder/");
});

var ENGLISH = /\b(the|your|you|and|with|Write|Check|Example|Starters|Back|Next|Claim|Evidence|Reasoning|Data|Question|Erase|Report)\b/;
async function english(page) {
  return page.evaluate((source) => {
    var re = new RegExp(source), out = [], main = document.querySelector("main"), walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { var el = walk.currentNode.parentElement; if (!el.closest("script, style, noscript, .zsa-languages") && re.test(walk.currentNode.textContent)) out.push(walk.currentNode.textContent.trim()); }
    main.querySelectorAll("[aria-label], [placeholder]").forEach((el) => { if (!el.closest(".zsa-languages")) ["aria-label", "placeholder"].forEach((a) => { if (re.test(el.getAttribute(a) || "")) out.push(el.getAttribute(a)); }); });
    return out;
  }, ENGLISH.source);
}
test("Spanish: every part, every help tab and the report have no English left, and switching language in place keeps the writing", async ({page, problems}) => {
  void problems;
  await go(page, "?lang=es");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Arma tu reporte de laboratorio");
  await page.getByRole("button", {name: "Reporte completo"}).click();
  await page.getByRole("button", {name: "Cambiar partes"}).click();
  await page.locator("#zsa-lrb-parts-list").getByLabel("Antecedentes").check(); await page.locator("#zsa-lrb-parts-list").getByLabel("Referencias").check();
  await page.locator("#zsa-lrb-dialog-parts").getByRole("button", {name: "Cerrar"}).click();
  var parts = await page.locator("#zsa-lrb-steps button").count();
  expect(parts).toBe(12);
  for (var n = 0; n < parts; n++) {
    await page.locator("#zsa-lrb-steps button").nth(n).click();
    expect(await english(page), "part " + n).toEqual([]);
    for (var tab of ["Ejemplo", "Revisar"]) {
      var b = page.locator(".zsa-lrb-helptab", {hasText: tab});
      if (await b.count()) { await b.click(); if (tab === "Ejemplo") await page.getByRole("button", {name: "Bien hecho"}).click(); expect(await english(page), "part " + n + " " + tab).toEqual([]); }
    }
  }
  await page.locator("#zsa-lrb-steps button").nth(0).click();
  await page.getByLabel("Tu pregunta", {exact: true}).fill("\u00BFC\u00F3mo afecta la luz a la planta?");
  await page.getByRole("link", {name: "EN English", exact: true}).click();
  await expect(page.getByLabel("Your question")).toHaveValue("\u00BFC\u00F3mo afecta la luz a la planta?");
  await expect(page.getByRole("heading", {level: 1})).toHaveText("Lab Report Builder");
  await page.getByRole("link", {name: "ES Espa\u00F1ol", exact: true}).click();
  await expect(page.locator("#zsa-lrb-saved")).toHaveText("Se guarda solo en este navegador.");
  expect(await english(page)).toEqual([]);
});

for (const lang of ["en", "es"]) {
  test("narrow screens (" + lang + "): nothing runs off the side at 320 and 390, targets are 44 px, and axe-core passes", async ({page, problems}) => {
    void problems;
    for (const width of [320, 390]) {
      await page.setViewportSize({width, height: 780});
      await go(page, lang === "es" ? "?lang=es" : "");
      await page.locator("#zsa-lrb-mode-full").click();
      for (var n = 0; n < 10; n++) {
        await page.locator("#zsa-lrb-steps button").nth(n).click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), width + " part " + n).toBeLessThanOrEqual(0);
        var small = await page.locator("#zsa-lrb-work button:visible, #zsa-lrb-work summary:visible, .zsa-lrb-modebar button:visible, #zsa-lrb-work textarea:visible").evaluateAll((list) => list.map((b) => [b.textContent.slice(0, 30), b.getBoundingClientRect()]).filter((x) => x[1].height < 43.5 || x[1].width < 43.5).map((x) => x[0]));
        expect(small, width + " part " + n).toEqual([]);
      }
      // A label of the bridge stays inside the picture.
      expect(await page.evaluate(() => { var box = document.getElementById("zsa-lrb-bridge").getBoundingClientRect(); return Array.from(document.querySelectorAll("#zsa-lrb-bridge .zsa-lrb-label")).filter((l) => { var r = l.getBoundingClientRect(); return r.left < box.left || r.right > box.right; }).map((l) => l.textContent); })).toEqual([]);
    }
    await audit(page, "phone " + lang);
  });
}

test("high contrast: the part being written, the bridge and the choices are still marked", async ({page, problems, browserName}) => {
  void problems;
  test.skip(browserName !== "chromium", "forced colors are emulated in Chromium");
  await page.emulateMedia({forcedColors: "active"});
  await go(page);
  var look = await page.evaluate(() => { var on = getComputedStyle(document.querySelector('.zsa-lrb-step[aria-current="step"]')), off = getComputedStyle(document.querySelectorAll(".zsa-lrb-step")[1]), mode = getComputedStyle(document.querySelector('.zsa-lrb-mode[aria-pressed="true"]')), other = getComputedStyle(document.querySelector('.zsa-lrb-mode[aria-pressed="false"]')); return {step: on.backgroundColor !== off.backgroundColor, mode: mode.backgroundColor !== other.backgroundColor, bridge: getComputedStyle(document.querySelector(".zsa-lrb-bridge")).backgroundColor}; });
  expect(look).toEqual({step: true, mode: true, bridge: "rgb(13, 11, 43)"});
});
