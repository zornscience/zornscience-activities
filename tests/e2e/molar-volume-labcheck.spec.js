"use strict";
// Molar Volume of Hydrogen Lab check (?check=1) in the browser: the whole check answered while doing the lab, in
// English and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1;
// and layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from
// the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../molar-volume-lab/model.js");
const data = require("../../molar-volume-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const RUN = model.generate(SEED), BUBBLE = model.generate(SEED, {bubble: true});
const BUBBLE_RIGHT = "An air bubble was left in the tube, so the gas you read was more than just hydrogen.";
const Q1 = data.check.questions[0].question;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__mvMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|React a weighed piece of magnesium|1-Step Conversions$|3\\.4 Ideal Gas Law$|Chemistry$|AP Chemistry$)/.test(text)) window.__mvMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/molar-volume-lab/" + query);
  await expect(page.locator("#zsa-mv-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__mvMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question"};
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function act(page, n) {
  for (let i = 0; i < n; i++) await key(page, "act").click();
}
async function labCheck(page, id) {
  await key(page, id + ":right").check();
  await key(page, "check-" + id).click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234&error=bubble" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Weigh the magnesium: moles of hydrogen. Set up the lab turns the error off and fills in nothing.
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(page).not.toHaveURL(/error=bubble/);
    await expect(key(page, "error")).not.toBeChecked();
    await expect(page.locator("#zsa-mv-bench table")).toContainText(es ? "Todavía no hay lecturas." : "No readings yet.");
    await act(page, 2);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText(model.fmt.grams(RUN.mass) + " g");
    await answer(page, es, "0.00146 mol", true);

    // 2. Collect the hydrogen and read the conditions: the pressure of the dry hydrogen, checked by the lab too.
    await next(); await setup();
    await act(page, 10);
    await expect(page.locator("#zsa-mv-bench table")).toContainText("36.8 mL");
    await labCheck(page, "moles");
    await labCheck(page, "pressure");
    await expect(page.locator("#zsa-mv-fb-pressure")).toContainText("731.3 mmHg");
    await answer(page, es, "731.3 mmHg", true);

    // 3. The volume at STP. The barometer instead of the dry hydrogen is a wrong first try.
    await next(); await setup();
    await answer(page, es, "33.7 mL", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("731.3 mmHg");
    await labCheck(page, "stp");
    await expect(page.locator("#zsa-mv-fb-stp")).toContainText("32.9 mL");
    await answer(page, es, "32.9 mL", true);

    // 4. The molar volume.
    await next(); await setup();
    await labCheck(page, "molar");
    await expect(page.locator("#zsa-mv-fb-molar")).toContainText("22.5 L/mol");
    await answer(page, es, "22.5 L/mol", true);

    // 5. The air bubble: the lab's molar volume is the one in the question.
    await next(); await setup();
    await expect(page).toHaveURL(/error=bubble/);
    await expect(key(page, "error")).toBeChecked();
    await act(page, 12);
    expect(BUBBLE.volume).toBe(390);
    await expect(page.locator("#zsa-mv-bench table")).toContainText("39.0 mL");
    for (const id of ["moles", "pressure", "stp", "molar"]) await labCheck(page, id);
    await expect(page.locator("#zsa-mv-fb-molar")).toContainText("23.8 L/mol");
    await expect(lc(page).locator("legend")).toContainText("23.8 L/mol");
    await answer(page, es, es ? ES[BUBBLE_RIGHT] : BUBBLE_RIGHT, true);

    // The score and the code: question 3 was wrong first, the other four right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^MVLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Molar Volume of Hydrogen Lab");
    expect(d.activity.id).toBe(codes.activity("MVLC").id);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({moles: 1, pressure: 1, stp: 0, molar: 1, bubble: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "0.0176 mol", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That divides by 2.02 g/mol");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "0.863 mol", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("0.0355 g ÷ 24.31 g/mol = 0.00146 mol");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the last, then the code into the checker.
  for (const label of ["0.00146 mol", "731.3 mmHg", "32.9 mL", "22.5 L/mol"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "Some of the magnesium did not react.", false);
  await answer(page, false, "You subtracted the water vapor pressure.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Subtracting the water vapor pressure is a correct step.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Molar Volume of Hydrogen Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("An air bubble: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await act(page, 12);
  await answer(page, false, "0.00146 mol", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("legend")).toContainText(ES[Q1]);
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-mv-task-title")).toHaveText(ES["Find the molar volume"]);
  await expect(page.locator("#zsa-mv-bench table")).toContainText("36.8 mL");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-mv-check")).toBeEmpty();
  await expect(page.locator("#zsa-mv-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "0.00292 mol", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      await finish(page);
    });
  }
}
