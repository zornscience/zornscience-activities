"use strict";
// Is This Water Safe? Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English
// and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from
// the model for run 2026: tap A is the far above tap, B the trap, C safe and D over the limit on scale.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../water-safe-lab/model.js");
const data = require("../../water-safe-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const Q1 = data.check.questions[0].question;
const PIPET = data.check.questions[2].choices[0][1];

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__wsMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Act as a water quality technician|Dilutions$|Molarity Calculations$|Beer's Law$|Chemistry$)/.test(text)) window.__wsMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/water-safe-lab/" + query);
  await expect(page.locator("#zsa-ws-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__wsMissing)).toEqual([]);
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
const tx = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function act(page, n) {
  for (let i = 0; i < n; i++) {
    const b = key(page, "act");
    await expect(b).not.toHaveAttribute("aria-disabled", "true", {timeout: 8000});
    await b.click();
  }
}
async function labCheck(page, id) {
  await key(page, id + ":right").check();
  await key(page, "check-" + id).click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), tr = tx(es);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    const run = model.generate(SEED);
    expect(run.taps.map(x => x.role)).toEqual(["high", "trap", "safe", "over"]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The limit in mol/L, checked by the lab too.
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await labCheck(page, "limit");
    await answer(page, es, "2.0 × 10⁻⁵ M", true);

    // 2. The first dilution. Forgetting that V₂ is the final volume is a wrong first try.
    await next(); await setup();
    await act(page, 2);
    await labCheck(page, "step1");
    await answer(page, es, "1.11 × 10⁻³ M", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("90.0 mL");
    await answer(page, es, "1.00 × 10⁻³ M", true);

    // 3. Why a volumetric pipet.
    await next(); await setup();
    await labCheck(page, "volume");
    await act(page, 2);
    await expect(page.locator("#zsa-ws-bench table").first()).toContainText("0.308");
    await answer(page, es, tr(PIPET), true);

    // 4. The trap tap: B reads Over range, then 1.36 × 10⁻⁵ M diluted, which is 6.80 × 10⁻⁵ M in the tap water.
    await next(); await setup();
    await act(page, 4 + 2 + 2);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText("1.36 × 10⁻⁵ M");
    await expect(lc(page).locator("legend")).toContainText("1.36 × 10⁻⁵ M");
    await answer(page, es, "6.80 × 10⁻⁵ M", true);

    // 5. The verdict, after the lab's own factor, tap and verdict checks.
    await next(); await setup();
    for (const id of ["factor", "high", "trap"]) await labCheck(page, id);
    await expect(page.locator("#zsa-ws-fb-trap")).toContainText("6.80 × 10⁻⁵ M");
    for (const [tap, v] of Object.entries({A: "above", B: "above", C: "safe", D: "above"})) await key(page, "verdict:" + tap + ":" + v).check();
    await key(page, "check-verdict").click();
    await expect(page.locator("#zsa-ws-fb-verdict")).toHaveClass(/good/);
    await answer(page, es, (es ? "Las llaves" : "Taps") + " A, B " + (es ? "y" : "and") + " D", true);

    // The score and the code: question 2 was wrong first, the other four right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^WSLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Is This Water Safe? Copper Dilution Lab");
    expect(d.activity.id).toBe(58);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({limit: 1, step1: 0, pipet: 1, trap: 1, verdict: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "2.0 × 10⁻² M", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That treats the milligrams as grams.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "8.3 × 10⁻² M", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("0.0013 g/L ÷ 63.55 g/mol = 2.0 × 10⁻⁵ M");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the trap tap, then the code into the checker.
  for (const label of ["2.0 × 10⁻⁵ M", "1.00 × 10⁻³ M", PIPET]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "1.36 × 10⁻⁵ M", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is the diluted sample.");
  await answer(page, false, "2.72 × 10⁻⁶ M", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Without the factor, tap B would look safe");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "Only taps A and D", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Tap B looks safe only if you forget the dilution factor.");
  await answer(page, false, "Taps A, B and D", true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Is This Water Safe? Copper Dilution Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("The tap that looks safe: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await labCheck(page, "limit");
  await act(page, 2);
  await answer(page, false, "2.0 × 10⁻⁵ M", true);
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
  await expect(page.locator("#zsa-ws-task-title")).toHaveText(ES["Make the standards"]);
  await expect(page.locator("#zsa-ws-live")).not.toHaveText("");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-ws-check")).toBeEmpty();
  await expect(page.locator("#zsa-ws-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "1.3 × 10⁻³ M", false);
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
