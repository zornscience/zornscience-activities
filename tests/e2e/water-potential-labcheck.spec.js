"use strict";
// Water Potential and Transpiration Lab check (?check=1) in the browser: the whole check answered while doing the lab,
// in English and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without
// ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors,
// CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from
// the model for run 2026: 22 °C, Bag D's beaker 0.18 M sucrose, leaf area 81 cm², 29 stomata on the lower surface and
// 6 on the upper surface.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../water-potential-lab/model.js");
const data = require("../../water-potential-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__wpMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Soak dialysis bags|2\\.[457] |Passive Transport|AP® Biology|Biology$)/.test(text)) window.__wpMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/water-potential-lab/" + query);
  await expect(page.locator("#zsa-wp-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__wpMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ") + " " + (n.any[0] && n.any[0].message || "")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question"};
const tx = es => (s, values) => (es && has(ES, s) ? ES[s] : s).replace(/\{(\w+)\}/g, (m, k) => values && values[k] !== undefined ? values[k] : m);
const RIGHT5 = "Light opens the stomata and warms the leaf, so more water vapor leaves";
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
    expect([run.temp, run.base, run.squares]).toEqual([22, 0.12, 81]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Bag D's beaker. T in °C is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "bag:D")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".zsa-wp-baglist")).toContainText(tr("Out: {s}", {s: tr("{c} M sucrose", {c: "0.18"}).replace(" M", "\u00a0M")}));
    await answer(page, es, "−0.3", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr("Use the temperature in kelvin: {T} + 273 = {K} K.", {T: 22, K: 295}));
    await answer(page, es, "−4.4", true);

    // 2. The 0.25 M slide.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "slide:5")).toHaveAttribute("aria-pressed", "true");
    await key(page, "countcells").click();
    await expect(page.locator("#zsa-wp-read-cells")).toHaveText(tr("Counted: {n} of 50 cells plasmolyzed ({pct}%).", {n: 50, pct: 100}));
    await answer(page, es, "−12.3", true);

    // 3. The fan's rate.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "cond:fan")).toHaveAttribute("aria-pressed", "true");
    await key(page, "runpot").click();
    await expect(page.locator("#zsa-wp-read-pot")).toContainText("0.49");
    await answer(page, es, "2.02", true);

    // 4. Lower ÷ upper. Upper ÷ lower is a wrong first try.
    await next(); await setup();
    await expect(key(page, "part:4")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "surface:upper")).toHaveAttribute("aria-pressed", "true");
    await key(page, "countpeel").click();
    await expect(page.locator("#zsa-wp-read-peel")).toHaveText(tr("{surface}: {n} stomata in a field of view of 0.16 mm².", {surface: tr("Upper surface"), n: 6}));
    await answer(page, es, "0.21", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr("That is upper ÷ lower. Divide the lower density by the upper density."));
    await answer(page, es, "4.8", true);

    // 5. Why the lamp raised the rate.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "cond:lamp")).toHaveAttribute("aria-pressed", "true");
    await answer(page, es, tr(RIGHT5), true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^WPLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Water Potential and Transpiration Lab");
    expect(d.activity.id).toBe(66);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({beaker: 0, slide: 1, fan: 1, ratio: 0, lamp: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "−4.4", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "−6.1", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("NaCl splits into two ions, Na⁺ and Cl⁻, so i = 2.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "12.3", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Keep the minus sign");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Ψ = ΨS = −iCRT = −(2)(0.25)(0.0831)(295) = −12.3 bars.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the lamp, then the code into the checker.
  for (const label of ["−4.4", "−12.3", "2.02", "4.8"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "Light pushes water up the stem", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Light does not push water.");
  await answer(page, false, "The lamp makes the air around the leaves more humid", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Humid air would lower the rate, as the plastic bag did.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Guard cells open the stomata in light");
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Water Potential and Transpiration Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Why the lamp raised the rate: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "soak").click();
  await answer(page, false, "−4.4", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText(ES["Lab check"]);
  await expect(lc(page).locator("legend")).toContainText("El vaso de la Bolsa D tiene sacarosa 0.18 M.");
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-wp-task-title")).toHaveText(ES["Bags"]);
  await expect(key(page, "soak")).toHaveText(ES["Soaked"]);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-wp-check")).toBeEmpty();
  await expect(page.locator("#zsa-wp-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "−8.8", false);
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
