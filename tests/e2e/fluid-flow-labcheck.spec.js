"use strict";
// Fluid Flow Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for
// run 2026: Pipe X is 2.6 cm, the 3.0 cm and 2.0 cm questions use 0.40 L/s and the tank question uses 60 cm.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../fluid-flow-lab/model.js");
const data = require("../../fluid-flow-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__ffMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Pump water through|8\\.4 Fluids and Conservation Laws$|8\\.2 Pressure$|Physics 1$|AP® Physics 1)/.test(text)) window.__ffMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/fluid-flow-lab/" + query);
  await expect(page.locator("#zsa-ff-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__ffMissing)).toEqual([]);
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

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), tr = tx(es);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    const run = model.generate(SEED);
    expect([run.x, run.cq, run.pq, run.eh]).toEqual([2.6, 0.4, 0.4, 60]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The speed in the 3.0 cm section at 0.40 L/s. Not squaring the ratio is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "q:0.40")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "d:3.0")).toHaveAttribute("aria-pressed", "true");
    await key(page, "dye-task").click();
    await expect(page.locator("#zsa-ff-read-speeds")).toContainText("0.567 m/s");
    await answer(page, es, "0.424 m/s", false);
    await answer(page, es, "0.565 m/s", true);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("0.567 m/s");

    // 2. Pipe X from its gate times.
    await next(); await setup();
    await expect(key(page, "d:x")).toHaveAttribute("aria-pressed", "true");
    await key(page, "dye-task").click();
    await expect(page.locator("#zsa-ff-read-times")).toContainText("t₂ = 0.265 s");
    await answer(page, es, "2.6 cm", true);

    // 3. The pressure difference at 0.40 L/s with the 2.0 cm section. Δh in centimeters is a wrong first try.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(page.locator("#zsa-ff-read-stand")).toContainText("32.2");
    await answer(page, es, "7.64 × 10⁴ Pa", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("0.078 m");
    await answer(page, es, "764 Pa", true);

    // 4. The exit speed at 60 cm: the hole starts closed, and the speed gate agrees within 1%.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "h:60")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-ff-read-exit")).toHaveText(tr("The hole is closed."));
    await key(page, "hole").click();
    await expect(page.locator("#zsa-ff-read-exit")).toContainText("3.46 m/s");
    await answer(page, es, "3.43 m/s", true);

    // 5. The slope of v² against h.
    await next(); await setup();
    await answer(page, es, "19.6 m/s²", true);

    // The score and the code: questions 1 and 3 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^FFLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Fluid Flow Lab");
    expect(d.activity.id).toBe(61);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({throat: 0, pipex: 1, pressure: 0, exit: 1, slope: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "0.565 m/s", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "1.7 cm", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("v₁ ÷ v₂ is the ratio of the areas.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "6.2 cm", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The narrow section must be narrower than 4.0 cm.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("t₁ = 0.628 s and t₂ = 0.265 s give v₁ = 0.318 m/s and v₂ = 0.755 m/s. So d₂ = d₁√(v₁ ÷ v₂) = 4.0 cm × √(0.318 ÷ 0.755) = 2.6 cm.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the exit speed, then the code into the checker.
  for (const label of ["0.565 m/s", "2.6 cm", "764 Pa"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "11.8 m/s", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is 2gh, which is v².");
  await answer(page, false, "2.66 m/s", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("not h√(2g)");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("v = √(2gh) = √(2 × 9.8 m/s² × 0.60 m) = 3.43 m/s. The speed gate reads 3.46 m/s, within its 1% reading error.");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "9.8 m/s²", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("v² = 2gh, so the slope is 2g.");
  await answer(page, false, "19.6 m/s²", true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Fluid Flow Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("Exit speed from the tank: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "dye-task").click();
  await key(page, "record").click();
  await answer(page, false, "0.565 m/s", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("legend")).toContainText(ES[data.check.questions[0].question].replace("{cq}", "0.40").replace("{nV1}", "0.318 m/s"));
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-ff-task-title")).toHaveText(ES["Flow and pipe size"]);
  await expect(page.locator("#zsa-ff-bench table").first().locator("tbody tr")).toHaveCount(1);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-ff-check")).toBeEmpty();
  await expect(page.locator("#zsa-ff-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "0.318 m/s", false);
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
