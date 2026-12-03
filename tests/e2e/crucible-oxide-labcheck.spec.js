"use strict";
// Crucible Oxide Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../crucible-oxide-lab/model.js");
const data = require("../../crucible-oxide-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const TIN = model.generate(SEED, {mode: 2, metal: "sn"});
const SMOKE = model.generate(SEED, {mode: 2, metal: "mg", smoke: true});
const SMOKE_RIGHT = "White smoke of magnesium oxide escaped while the lid was off, so the product weighed too little.";

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__coxMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Burn magnesium ribbon in a crucible|Binary Compounds$|Empirical Formulas$|Gravimetric Analysis$|Chemistry$)/.test(text)) window.__coxMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/crucible-oxide-lab/" + query);
  await expect(page.locator("#zsa-cox-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__coxMissing)).toEqual([]);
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
const g3 = mg => (mg / 1000).toFixed(3) + " g";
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
// Mode 2: prepare, add the metal, then heat, cool and weigh until heating k, and stop.
async function toConstant(page, k) {
  await act(page, 5 + 3);
  for (let i = 2; i <= k; i++) { await key(page, "again").click(); await act(page, 2); }
  await key(page, "stop").click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234&mode=2" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Mode 1 to the end: oxygen by difference.
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(page).toHaveURL(/mode=1/);
    await expect(key(page, "mode:1")).toHaveAttribute("aria-pressed", "true");
    await act(page, 9);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText("28.036");
    await answer(page, es, "0.156 g", true);

    // 2. The formula, checked by the lab too.
    await next(); await setup();
    await key(page, "ratio:right").check();
    await key(page, "check-ratio").click();
    await expect(page.locator("#zsa-cox-fb-ratio")).toContainText("1.00");
    await answer(page, es, "MgO", true);

    // 3. Tin to constant mass. The first reading is a wrong first try.
    await next(); await setup();
    await expect(page).toHaveURL(/mode=2/); await expect(page).toHaveURL(/metal=sn/);
    await expect(page.locator("#zsa-cox-bench table")).toContainText(es ? "Todavía no hay lecturas." : "No readings yet.");
    await toConstant(page, model.constantAt(TIN));
    await expect(page.locator("#zsa-cox-stopdone")).toContainText(g3(TIN.heatings[3]));
    await answer(page, es, g3(TIN.heatings[0]), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(g3(TIN.heatings[1]));
    await answer(page, es, "28.461 g", true);

    // 4. The empirical formula of the tin oxide.
    await next(); await setup();
    await key(page, "ratio:right").check();
    await key(page, "check-ratio").click();
    await expect(page.locator("#zsa-cox-fb-ratio")).toContainText("1.99");
    await answer(page, es, "SnO₂", true);

    // 5. Magnesium with the lid error: the lab's ratio is the one in the question.
    await next(); await setup();
    await expect(page).toHaveURL(/metal=mg/); await expect(page).toHaveURL(/error=lid/);
    await expect(key(page, "error")).toBeChecked();
    await toConstant(page, model.constantAt(SMOKE));
    await key(page, "ratio:right").check();
    await key(page, "check-ratio").click();
    await expect(page.locator("#zsa-cox-fb-ratio")).toContainText("0.81");
    await expect(lc(page).locator("legend")).toContainText("0.81");
    await answer(page, es, es ? ES[SMOKE_RIGHT] : SMOKE_RIGHT, true);

    // The score and the code: question 3 was wrong first, the other four right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^COLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Crucible Oxide Lab");
    expect(d.activity.id).toBe(44);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({oxygen: 1, formula: 1, constant: 0, empirical: 1, smoke: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "0.393 g", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is all of the magnesium oxide");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "28.036 g", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("28.036 g − 27.880 g = 0.156 g");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the last, then the code into the checker.
  for (const label of ["0.156 g", "MgO", "28.461 g", "SnO₂"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "Some of the magnesium did not react.", false);
  await answer(page, false, "The product picked up water from the air.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("high, not low");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Crucible Oxide Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("White smoke: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await act(page, 9);
  await answer(page, false, "0.156 g", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("legend")).toContainText("¿Cuántos gramos de oxígeno se combinaron con el magnesio?");
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-cox-task-title")).toHaveText(ES["Find the formula"]);
  await expect(page.locator("#zsa-cox-bench table")).toContainText("28.036");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-cox-check")).toBeEmpty();
  await expect(page.locator("#zsa-cox-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "0.237 g", false);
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
