"use strict";
// Population Sampling Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me, Start over and the teacher checker; the language switch in place; run 2026 whatever ?seed= says; the
// lab without ?check=1; layout and axe. Storage and the clipboard are never used.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const model = require("../../population-sampling-lab/model.js");
const data = require("../../population-sampling-lab/data.js");
const lcData = require("../../population-sampling-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.es;
const SEED = data.check.seed;

test.beforeEach(async ({page}) => {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__psMissing = [];
    document.addEventListener("securitypolicyviolation", e => window.__psMissing.push("CSP: " + e.violatedDirective));
    for (const method of ["getItem", "setItem", "removeItem", "clear"]) Storage.prototype[method] = () => { throw new Error("Storage used"); };
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(require.resolve("../../shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
      const originalText = api.text;
      api.text = function(text, values) {
        if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|About this activity|Related lessons|Estimate hidden meadow, pond and ladybug populations|Population Sampling$|Biology)/.test(text)) window.__psMissing.push(text);
        return originalText(text, values);
      };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  page.__problems = problems;
});
test.afterEach(async ({page}) => {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__psMissing || [])).toEqual([]);
});

const $ = (page, id) => page.locator("#zsa-ps-" + id);
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", tagged: "estaban etiquetados"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", tagged: "were tagged"};
const textOf = es => s => (es && Object.hasOwn(ES, s) ? ES[s] : s);
const choiceLabel = (es, id, value) => {
  const q = data.check.questions.find(x => x.id === id), text = textOf(es);
  return lcData.resolve(q, lcData.values(model, SEED, text), text).choices.find(c => c[0] === value)[1];
};
async function open(page, query) {
  await page.goto("/population-sampling-lab/" + query);
  await expect($(page, "mode-title")).toBeVisible();
}
async function audit(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// One catch cycle: catch, tag and release, catch again (a finished trial starts the next one first).
async function catchTrial(page) {
  if (/Next|Siguiente/.test(await $(page, "net").textContent())) await $(page, "net").click();
  for (let i = 0; i < 3; i++) await $(page, "net").click();
}
const title = (es, key) => es ? ES[data.content.titles[key]] : data.content.titles[key];

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    // ?seed= is ignored in Lab check mode: the meadow and every catch are run 2026.
    await open(page, "?check=1&seed=7" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();
    const mode = key => expect(page.locator('[data-ps-mode="' + key + '"]')).toHaveAttribute("aria-pressed", "true");
    const squares = lcData.randomSquares(model, SEED, 3).map(c => String.fromCharCode(65 + Math.floor(c / 10)) + (c % 10 + 1));
    expect(squares).toEqual(["H9", "A6", "C1"]);

    // 1. Estimate the meadow: Set up the lab picks Random and counts nothing; the lab's Random squares are run 2026's.
    await page.locator('[data-ps-mode="problems"]').click();
    await expect($(page, "mode-title")).toHaveText(title(es, "problems"));
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await mode("quadrat");
    await expect($(page, "method")).toHaveValue("random");
    await expect($(page, "work").locator("table tbody tr")).toHaveCount(0);
    for (let i = 0; i < 3; i++) await $(page, "random").click();
    for (const cell of squares) await expect($(page, "work").locator("table").first()).toContainText(cell);
    await expect($(page, "estimate")).toHaveValue("200");
    await answer(page, es, choiceLabel(es, "meadow", "right"), true);

    // 2. Off by: check the estimate in the lab; the lab says 68%.
    await next(); await setup();
    await $(page, "reveal").click();
    await expect($(page, "quad-result")).toContainText("68%");
    await expect($(page, "quad-result")).toContainText("634");
    await answer(page, es, choiceLabel(es, "error", "ratio"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("434");
    await answer(page, es, choiceLabel(es, "error", "right"), true);

    // 3. Estimate the pond: trial 1 of the small catches recaptures 2 tagged fish.
    await next(); await setup();
    await mode("recapture");
    await expect($(page, "series")).toHaveValue("small");
    await catchTrial(page);
    await expect($(page, "pond-result")).toContainText("2 " + t.tagged);
    await expect($(page, "pond-result")).toContainText("200");
    await answer(page, es, choiceLabel(es, "recap", "right"), true);

    // 4. Small or large catches: Set up the lab opens the large series.
    await next(); await setup();
    await expect($(page, "series")).toHaveValue("large");
    await catchTrial(page);
    const large = model.capture(SEED, {M: 40, C: 40, trial: 0});
    await expect($(page, "pond-result")).toContainText(large.R + " " + t.tagged);
    await answer(page, es, choiceLabel(es, "spread", "right"), true);

    // 5. Tags fall off: the problem is tags, and a prediction comes first.
    await next(); await setup();
    await mode("problems");
    await expect($(page, "problem")).toHaveValue("wear");
    await page.locator('input[name="prediction"]').first().check();
    await catchTrial(page);
    await expect($(page, "pond-result")).toContainText(model.capture(SEED, {M: 30, C: 30, trial: 0, stream: 100}).R + " " + t.tagged);
    await answer(page, es, choiceLabel(es, "wear", "right"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^PSLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Population Sampling Lab");
    expect(d.activity.id).toBe(40);
    expect(d.version).toBe("1.5");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({meadow: 1, error: 0, recap: 1, spread: 1, wear: 1});
    expect(d.show).toBe(0);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, choiceLabel(false, "meadow", "sum"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is only the plants in the 3 squares you counted.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, choiceLabel(false, "meadow", "avg"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["meadow", "error", "recap", "spread"]) {
    await answer(page, false, choiceLabel(false, id, "right"), true);
    await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await answer(page, false, choiceLabel(false, "wear", "same"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Only 9 tagged fish were recaptured with the problem on, compared with 11 with it off.");
  await answer(page, false, choiceLabel(false, "wear", "low"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Population Sampling Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Tags fall off: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its squares", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  for (let i = 0; i < 3; i++) await $(page, "random").click();
  await answer(page, false, choiceLabel(false, "meadow", "right"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("legend")).toContainText("Elige Al azar en Cómo elegir los cuadros");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect($(page, "work").locator("table").first()).toContainText("H9");
  await expect($(page, "estimate")).toHaveValue("200");
});

test("without ?check=1 there is no Lab check and the seed is the student's own", async ({page}) => {
  await open(page, "?seed=7");
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect($(page, "labcheck")).toBeEmpty();
  await $(page, "method").selectOption("random");
  await $(page, "random").click();
  const cell = model.randomQuadrat(7, [], 0);
  await expect($(page, "work").locator("table").first()).toContainText(String.fromCharCode(65 + Math.floor(cell / 10)) + (cell % 10 + 1));
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, choiceLabel(es, "meadow", "big"), false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await audit(page, width + " " + lang);
    });
  }
}
