"use strict";
// Circular Motion and Gravity Lab check (?check=1) in the browser: the whole check answered while doing the lab, in
// English and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without
// ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors,
// CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from
// the model for run 2026: Puck X 250 g, Cart X 300 g and Planet X 7 × 10²⁴ kg; the check uses a 200 g hanging mass at
// 20 cm, a 110 cm release and an orbit of 3.0 × 10⁷ m.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../circular-gravity-lab/model.js");
const data = require("../../circular-gravity-lab/data.js");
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
    window.__cgMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Whirl a puck on an air table and find|2\\.[69] |6\\.6 |Physics 1$|AP® Physics 1)/.test(text)) window.__cgMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/circular-gravity-lab/" + query);
  await expect(page.locator("#zsa-cg-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__cgMissing)).toEqual([]);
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
const plain = s => s.replace(/([A-Za-zΔ]+)_([A-Za-zé]+(?:,[a-zé]+)?)/g, "$1$2");
const tx = es => (s, values) => plain((es && has(ES, s) ? ES[s] : s).replace(/\{(\w+)\}/g, (m, k) => values && values[k] !== undefined ? values[k] : m));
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
    expect([run.puck, run.cart, run.planet, run.ch, run.cr, run.chh, run.co]).toEqual([250, 300, 7, 200, 20, 110, 3.0]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Puck X's mass: 200 g at 20 cm. Leaving out g is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "hang:200")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "r:20")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-cg-read-T")).toHaveText(tr("Light gate: start the puck to time one revolution."));
    await key(page, "spin-task").click();
    await expect(page.locator("#zsa-cg-read-T")).toHaveText(tr("Light gate: T = {T} s for one revolution.", {T: "1.01"}));
    await answer(page, es, "0.0260 kg", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("9.8 m/s²");
    await answer(page, es, "0.255 kg", true);

    // 2. The speed at the top from energy: the 110 cm release.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "h:110")).toHaveAttribute("aria-pressed", "true");
    await key(page, "drop-task").click();
    await expect(page.locator("#zsa-cg-read-top")).toHaveText(tr("Top of the loop: v = {v} m/s, N = {N} N.", {v: "3.12", N: "6.91"}));
    await answer(page, es, "3.13 m/s", true);

    // 3. Cart X's mass from the same run.
    await next(); await setup();
    await expect(page.locator("#zsa-cg-read-top")).toContainText("6.91");
    await answer(page, es, "0.305 kg", true);

    // 4. Planet X's mass at 3.0 × 10⁷ m. Leaving T in hours is a wrong first try.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "orbit:3")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "sat:100")).toHaveAttribute("aria-pressed", "true");
    await key(page, "go-task").click();
    await expect(page.locator("#zsa-cg-read-Th")).toHaveText(tr("Timer: T = {T} h for one orbit.", {T: "13.3"}));
    await answer(page, es, "9.03 × 10³¹ kg", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("3600 s");
    await answer(page, es, "6.97 × 10²⁴ kg", true);

    // 5. The period at twice the radius, from question 4's orbit.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await answer(page, es, "37.6 h", true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^CGLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Circular Motion and Gravity Lab");
    expect(d.activity.id).toBe(64);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({puck: 0, speed: 1, cart: 1, planet: 0, kepler: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "0.255 kg", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "4.64 m/s", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is the speed at the bottom of the loop.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "3.96 m/s", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The top of the loop is 2R above the floor, not R.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("mgh = mg(2R) + ½mv², so v = √(2g(h − 2R)) = √(2(9.8 m/s²)(0.500 m)) = 3.13 m/s.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on Planet X, then the code into the checker.
  for (const label of ["0.255 kg", "3.13 m/s", "0.305 kg"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "1.77 × 10²³ kg", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Keep the 4π².");
  await answer(page, false, "2.32 × 10¹⁷ kg", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The radius is cubed.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The timer reads T = 13.3 h = 4.79 × 10⁴ s.");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "26.6 h", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("so T grows by 2√2, not 2.");
  await answer(page, false, "37.6 h", true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Circular Motion and Gravity Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("Planet X's mass: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "spin-task").click();
  await key(page, "record-whirl").click();
  await answer(page, false, "0.255 kg", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText(ES["Lab check"]);
  await expect(lc(page).locator("legend")).toContainText(ES[data.check.questions[0].question].replace("{ch}", "200").replace("{cr}", "20"));
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-cg-task-title")).toHaveText(ES["Whirl"]);
  await expect(page.locator("#zsa-cg-bench table").first().locator("tbody tr")).toHaveCount(1);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-cg-check")).toBeEmpty();
  await expect(page.locator("#zsa-cg-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "255 kg", false);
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
