// Switching language reloads most activities, and a practice set, a trainer round or a Lab check lives only in memory.
// The EN / ES links (shared/zsa-i18n.js) ask before a reload would lose answers, in the page's own language: Stay (the
// first focus, and Escape) keeps everything and returns focus to the link; Switch reloads in the other language. With
// nothing at risk, the link reloads as before; the language already showing does nothing; activities that switch in
// place never ask.
"use strict";
const fs = require("node:fs");
const {test, expect, seedRandom} = require("./fixtures");
const bank = require("../../apchem-unit1-practice/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const u1 = (page, name) => page.locator("#zsa-u1-" + name);

async function audit(page) {
  await page.evaluate(AXE);
  const out = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(out.violations.map(v => ({id: v.id, nodes: v.nodes.map(n => n.target)}))).toEqual([]);
}
// A mark on the window that a reload would wipe.
async function mark(page) { await page.evaluate(() => { document.documentElement.setAttribute("data-test-mark", "kept"); }); }
async function marked(page) { return page.evaluate(() => document.documentElement.getAttribute("data-test-mark")); }
function dialog(page) { return page.getByRole("dialog"); }
const ES = page => page.getByRole("link", {name: "ES Español", exact: true});
const EN = page => page.getByRole("link", {name: "EN English", exact: true});

async function practiceAnswer(page, correct) {
  const id = await u1(page, "play").getAttribute("data-question-id"), q = bank.questions.find(x => x.id === id);
  if (q.type === "mc") await page.locator('input[name="answer"][value="' + (correct ? q.answer : (q.answer + 1) % 4) + '"]').check();
  else { await u1(page, "value").fill(correct ? q.display : "999999"); await u1(page, "unit").selectOption(q.unit); }
  await u1(page, "check").click();
}
async function practiceStart(page, query) {
  await page.addInitScript(seedRandom, 7);
  await page.goto("/apchem-unit1-practice/" + (query || ""));
  await u1(page, "topic").locator('input[value="mixed"]').check();
  await u1(page, "start").click();
  await expect(u1(page, "play")).toBeVisible();
}

test("practice: an answered set asks before switching; Stay and Escape keep the set, Switch reloads in Spanish", async ({page, problems}) => {
  void problems;
  await practiceStart(page);
  await practiceAnswer(page, true);
  await u1(page, "next").click();
  await practiceAnswer(page, false);
  const question = await u1(page, "play").getAttribute("data-question-id");
  await mark(page);
  await ES(page).click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page)).toHaveAccessibleName("Switch to Spanish?");
  await expect(dialog(page)).toHaveAccessibleDescription("The page will reload in Spanish, and your answers so far will be lost.");
  await expect(dialog(page).getByRole("button", {name: "Stay", exact: true})).toBeFocused();
  await audit(page);
  // Stay: nothing changes, and focus goes back to the link.
  await dialog(page).getByRole("button", {name: "Stay", exact: true}).click();
  await expect(dialog(page)).toBeHidden();
  await expect(ES(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
  await expect(page).not.toHaveURL(/lang=es/);
  await expect(u1(page, "play")).toHaveAttribute("data-question-id", question);
  await expect(u1(page, "score")).toHaveText("1 of 48 correct");
  await expect(u1(page, "progress").locator('[data-state="missed"]')).toHaveCount(1);
  // Escape from the keyboard does the same.
  await page.keyboard.press("Enter");
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await expect(ES(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
  await expect(u1(page, "score")).toHaveText("1 of 48 correct");
  // Switch follows the link.
  await ES(page).click();
  await dialog(page).getByRole("button", {name: "Switch", exact: true}).click();
  await expect(page).toHaveURL(/\?lang=es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  expect(await marked(page)).toBe(null);
});

test("practice: no question before the first answer, after the results, or for the language already showing", async ({page, problems}) => {
  void problems;
  await practiceStart(page);
  // The language already showing: no dialog and no reload, even with an answer given.
  await practiceAnswer(page, true);
  await mark(page);
  await EN(page).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await marked(page)).toBe("kept");
  await expect(u1(page, "score")).toHaveText("1 of 48 correct");
  // A set with no answer yet switches at once.
  await u1(page, "next").click();
  await page.goto("/apchem-unit1-practice/");
  await u1(page, "start").click();
  await ES(page).click();
  await expect(page).toHaveURL(/\?lang=es$/);
  await expect(dialog(page)).toHaveCount(0);
  // The results are showing: nothing more to lose.
  await page.goto("/apchem-unit1-practice/");
  await u1(page, "topic").locator("input").nth(1).check();
  await u1(page, "start").click();
  const total = Number((await u1(page, "count").textContent()).split("/")[1]);
  for (let i = 0; i < total; i++) { await practiceAnswer(page, true); await u1(page, "next").click(); }
  await expect(u1(page, "results")).toBeVisible();
  await ES(page).click();
  await expect(page).toHaveURL(/\?lang=es$/);
  await expect(dialog(page)).toHaveCount(0);
});

// An answer typed or chosen but not yet checked is lost by a reload too. It once switched without asking.
test("practice: an answer typed or chosen but not checked asks before switching", async ({page, problems}) => {
  void problems;
  await page.addInitScript(seedRandom, 5);
  await page.goto("/apchem-unit1-practice/");
  await u1(page, "topic").locator('input[value="mixed"]').check();
  await u1(page, "start").click();
  const id = await u1(page, "play").getAttribute("data-question-id");
  expect(bank.questions.find(x => x.id === id).type).toBe("numeric");
  // A typed value, not checked.
  await u1(page, "value").fill("12.0");
  await mark(page);
  await ES(page).click();
  await expect(dialog(page)).toHaveAccessibleDescription("The page will reload in Spanish, and your answers so far will be lost.");
  await page.keyboard.press("Escape");
  await expect(ES(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
  await expect(u1(page, "value")).toHaveValue("12.0");
  await expect(u1(page, "play")).toHaveAttribute("data-question-id", id);
  // A unit chosen, with the value erased.
  await u1(page, "value").fill("");
  const unit = await u1(page, "unit").locator("option").nth(1).getAttribute("value");
  await u1(page, "unit").selectOption(unit);
  await ES(page).click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(u1(page, "unit")).toHaveValue(unit);
  expect(await marked(page)).toBe("kept");
  // Both erased: nothing is at risk, so the link reloads at once.
  await u1(page, "unit").selectOption("");
  await ES(page).click();
  await expect(page).toHaveURL(/\?lang=es$/);
  await expect(dialog(page)).toHaveCount(0);
});

test("practice in Spanish: a choice selected but not checked asks before switching", async ({page, problems}) => {
  void problems;
  await practiceStart(page, "?lang=es");
  const id = await u1(page, "play").getAttribute("data-question-id"), q = bank.questions.find(x => x.id === id);
  expect(q.type).toBe("mc");
  await page.locator('input[name="answer"][value="' + q.answer + '"]').check();
  await mark(page);
  await EN(page).click();
  await expect(dialog(page)).toHaveAccessibleName("¿Cambiar a inglés?");
  await expect(dialog(page)).toHaveAccessibleDescription("La página se volverá a cargar en inglés y se perderán tus respuestas hasta ahora.");
  await dialog(page).getByRole("button", {name: "Quedarme", exact: true}).click();
  await expect(EN(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
  await expect(page.locator('input[name="answer"][value="' + q.answer + '"]')).toBeChecked();
  await expect(u1(page, "score")).toHaveText("0 de 48 correctas");
});

// The dialog's close event can arrive after a student has already moved on. It must not pull focus back to the link,
// or the next keystroke (here the Delete that clears the y value) goes to the link instead of the field.
test("graphing: a late dialog close does not take focus from the field the student moved to", async ({page, problems}) => {
  void problems;
  // Hold the dialog's close handlers until focus reaches the y field, the worst moment for them to run.
  await page.addInitScript(() => {
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (type, fn, opts) {
      if (type === "close" && this instanceof HTMLDialogElement) {
        const real = fn, self = this;
        fn = function (e) {
          const h = ev => {
            if (/^y value/.test((ev.target.getAttribute && ev.target.getAttribute("aria-label")) || "")) {
              document.removeEventListener("focusin", h, true);
              setTimeout(() => real.call(self, e), 0);
            }
          };
          document.addEventListener("focusin", h, true);
        };
      }
      return add.call(this, type, fn, opts);
    };
  });
  await page.goto("/virtual-lab-graphing/");
  await page.getByRole("textbox", {name: "x value, row 1", exact: true}).fill("1");
  await page.getByRole("textbox", {name: "y value, row 1", exact: true}).fill("2");
  await ES(page).click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(ES(page)).toBeFocused();
  await page.getByRole("textbox", {name: "y value, row 1", exact: true}).fill("");
  await expect(page.locator("#zsa-vlg-pointcount")).toHaveText("0 points");
});

// Virtual Lab Graphing keeps its table only in the tab. Switching language once reset it with no warning.
test("graphing: entered data asks before switching, and the question names the data", async ({page, problems}) => {
  void problems;
  const vlg = name => page.locator("#zsa-vlg-" + name);
  await page.goto("/virtual-lab-graphing/");
  // An empty tool switches at once.
  await ES(page).click();
  await expect(page).toHaveURL(/\?lang=es$/);
  await expect(dialog(page)).toHaveCount(0);
  await EN(page).click();
  await expect(page).not.toHaveURL(/lang=es/);
  await expect(dialog(page)).toHaveCount(0);
  // One data pair.
  await page.getByRole("textbox", {name: "x value, row 1", exact: true}).fill("1");
  await page.getByRole("textbox", {name: "y value, row 1", exact: true}).fill("2");
  await expect(vlg("pointcount")).toHaveText("1 point");
  await mark(page);
  await ES(page).click();
  await expect(dialog(page)).toHaveAccessibleName("Switch to Spanish?");
  await expect(dialog(page)).toHaveAccessibleDescription("The page will reload in Spanish, and the data you entered will be lost.");
  await expect(dialog(page).getByRole("button", {name: "Stay", exact: true})).toBeFocused();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(ES(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
  await expect(vlg("pointcount")).toHaveText("1 point");
  // A single value in the table, a label, or text in the paste box is at risk too.
  await page.getByRole("textbox", {name: "y value, row 1", exact: true}).fill("");
  await expect(vlg("pointcount")).toHaveText("0 points");
  await ES(page).click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("textbox", {name: "x value, row 1", exact: true}).fill("");
  await vlg("title").fill("Cooling curve");
  await ES(page).click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await vlg("title").fill("");
  await page.getByText("Paste data or import CSV").click();
  await vlg("paste").fill("Time,Temp\n0,20");
  await ES(page).click();
  await expect(dialog(page)).toBeVisible();
  // Switch reloads in Spanish, with an empty tool.
  await dialog(page).getByRole("button", {name: "Switch", exact: true}).click();
  await expect(page).toHaveURL(/\?lang=es$/);
  expect(await marked(page)).toBe(null);
  // In Spanish the question is in Spanish.
  await page.getByRole("textbox", {name: "Valor de x, fila 1", exact: true}).fill("3");
  await mark(page);
  await EN(page).click();
  await expect(dialog(page)).toHaveAccessibleName("¿Cambiar a inglés?");
  await expect(dialog(page)).toHaveAccessibleDescription("La página se volverá a cargar en inglés y se perderán los datos que ingresaste.");
  await dialog(page).getByRole("button", {name: "Quedarme", exact: true}).click();
  expect(await marked(page)).toBe("kept");
  await expect(page.getByRole("textbox", {name: "Valor de x, fila 1", exact: true})).toHaveValue("3");
});

test("practice in Spanish: the question is in Mexican Spanish and Cambiar reloads in English", async ({page, problems}) => {
  void problems;
  await practiceStart(page, "?lang=es");
  await practiceAnswer(page, true);
  await mark(page);
  await ES(page).click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await marked(page)).toBe("kept");
  await EN(page).click();
  await expect(dialog(page)).toHaveAccessibleName("¿Cambiar a inglés?");
  await expect(dialog(page)).toHaveAccessibleDescription("La página se volverá a cargar en inglés y se perderán tus respuestas hasta ahora.");
  await expect(dialog(page).getByRole("button", {name: "Quedarme", exact: true})).toBeFocused();
  await audit(page);
  await dialog(page).getByRole("button", {name: "Cambiar", exact: true}).click();
  await expect(page).toHaveURL(/apchem-unit1-practice\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("Lab check: an answered check asks before switching, and a finished one asks until its code is copied", async ({page, problems, context}) => {
  void problems;
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const lc = page.locator("#zsa-at-check");
  await page.addInitScript(seedRandom, 42);
  await page.goto("/atwood-machine/?check=1");
  await expect(lc.locator("legend")).toBeVisible();
  // Opened, nothing answered yet: the link reloads at once.
  await ES(page).click();
  await expect(page).toHaveURL(/check=1&lang=es$/);
  await EN(page).click();
  await expect(page).toHaveURL(/check=1$/);
  // One wrong try on question 1.
  await lc.getByRole("radio", {name: "2.453 m/s²", exact: true}).check();
  await lc.getByRole("button", {name: "Check", exact: true}).click();
  await expect(lc.locator(".zsa-labcheck-feedback")).not.toBeEmpty();
  await mark(page);
  await ES(page).click();
  await expect(dialog(page)).toHaveAccessibleName("Switch to Spanish?");
  await page.keyboard.press("Escape");
  await expect(ES(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
  await expect(lc.getByRole("radio", {name: "2.453 m/s²", exact: true})).toBeChecked();
  await expect(lc.locator(".zsa-labcheck-feedback")).not.toBeEmpty();
  // Finish the check: the completion code is showing but not copied, so the question says the code would be lost.
  const rights = ["4.905 m/s²", "1.509 m/s²", /^T = 2\.140 N\./, /^a = 0\.000 m\/s² and T = 1\.472 N/, "0.45 s"];
  for (let i = 0; i < 5; i++) {
    await lc.getByRole("radio", typeof rights[i] === "string" ? {name: rights[i], exact: true} : {name: rights[i]}).check();
    await lc.getByRole("button", {name: "Check", exact: true}).click();
    if (i < 4) await lc.getByRole("button", {name: "Next", exact: true}).click();
    if (i === 3) {
      // Four of five done: still at risk.
      await ES(page).click();
      await expect(dialog(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog(page)).toBeHidden();
    }
  }
  await expect(lc.locator(".zsa-labcheck-code")).toBeVisible();
  await ES(page).click();
  await expect(dialog(page)).toHaveAccessibleName("Switch to Spanish?");
  await expect(dialog(page)).toHaveAccessibleDescription("The page will reload in Spanish, and the completion code you have not copied yet will be lost.");
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(ES(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
  // Copied with Copy code: nothing is at risk now, so the switch goes straight through.
  await lc.getByRole("button", {name: "Copy code", exact: true}).click();
  await expect(lc.locator(".zsa-labcheck-code-status")).toHaveText("Code copied.");
  await ES(page).click();
  await expect(page).toHaveURL(/check=1&lang=es$/);
  await expect(dialog(page)).toHaveCount(0);
});

test("Lab check: a copy from the code field counts, and in Spanish the question names the code", async ({page, problems}) => {
  void problems;
  const lc = page.locator("#zsa-at-check");
  await page.addInitScript(seedRandom, 42);
  await page.goto("/atwood-machine/?check=1&lang=es");
  await expect(lc.locator("legend")).toBeVisible();
  // Finish the check by trying the choices in order until one is right.
  const comprobar = lc.getByRole("button", {name: "Comprobar", exact: true});
  for (let i = 0; i < 5; i++) {
    const radios = lc.getByRole("radio"), n = await radios.count();
    for (let k = 0; k < n && await comprobar.isVisible(); k++) {
      await radios.nth(k).check();
      await comprobar.click();
    }
    await expect(comprobar).toBeHidden();
    if (i < 4) await lc.getByRole("button", {name: "Siguiente", exact: true}).click();
  }
  const field = lc.locator(".zsa-labcheck-code");
  await expect(field).toBeVisible();
  await mark(page);
  await EN(page).click();
  await expect(dialog(page)).toHaveAccessibleName("¿Cambiar a inglés?");
  await expect(dialog(page)).toHaveAccessibleDescription("La página se volverá a cargar en inglés y se perderá el código de finalización que todavía no has copiado.");
  // The dialog's close handler gives focus back to the link a moment after Escape (a separate task). Wait for it, or
  // it can take focus away from the field after the test has moved it there, and Ctrl+C then copies nothing.
  await page.evaluate(() => { window.zsaTestClosed = new Promise(done => document.querySelector("dialog[open]").addEventListener("close", () => done(), {once: true})); });
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.zsaTestClosed);
  expect(await marked(page)).toBe("kept");
  // Ctrl+C (Command+C on a Mac) in the field copies the code, which counts as copied.
  await field.focus();
  await expect(field).toBeFocused();
  await page.keyboard.press("ControlOrMeta+c");
  await EN(page).click();
  await expect(page).toHaveURL(/check=1$/);
  await expect(dialog(page)).toHaveCount(0);
});

test("trainer: a round with an answer asks before switching", async ({page, problems}) => {
  void problems;
  await page.addInitScript(seedRandom, 42);
  await page.goto("/ion-charge-trainer/?mode=challenges");
  await expect(page.locator("#zsa-ict-work .zsa-choice").first()).toBeVisible();
  // The round that starts with the page has no answer yet.
  await ES(page).click();
  await expect(page).toHaveURL(/\?mode=challenges&lang=es$/);
  await expect(dialog(page)).toHaveCount(0);
  await page.locator("#zsa-ict-work .zsa-choice").first().click();
  await mark(page);
  await EN(page).click();
  await expect(dialog(page)).toHaveAccessibleName("¿Cambiar a inglés?");
  await dialog(page).getByRole("button", {name: "Quedarme", exact: true}).click();
  await expect(EN(page)).toBeFocused();
  expect(await marked(page)).toBe("kept");
});

test("an activity that switches in place never asks, and its own switch still works", async ({page, problems}) => {
  void problems;
  await page.goto("/gas-laws/?check=1");
  await page.locator("#law").selectOption("charles");
  const lc = page.locator("#zsa-gs-check .zsa-labcheck");
  await lc.getByRole("button", {name: "Next", exact: true}).click();
  await lc.getByRole("radio").first().check();
  await lc.getByRole("button", {name: "Check", exact: true}).click();
  await mark(page);
  await ES(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/lang=es/);
  expect(await marked(page)).toBe("kept");
  await expect(page.locator("#law")).toHaveValue("charles");
  // The check the lab rebuilt in Spanish keeps the answer already given (its feedback now in Spanish) and the question.
  await expect(lc.locator(".zsa-labcheck-progress")).toHaveText("Pregunta 2 de 5");
  await expect(lc.locator(".zsa-labcheck-feedback")).toContainText(/Correcto\.|Inténtalo de nuevo\./);
  await expect(lc.getByRole("radio").first()).toBeVisible();
  const feedback = await lc.locator(".zsa-labcheck-feedback").textContent();
  // The language already showing changes nothing either.
  await ES(page).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(lc.locator(".zsa-labcheck-feedback")).toHaveText(feedback);
  expect(await marked(page)).toBe("kept");
});
