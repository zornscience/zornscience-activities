"use strict";
// Torque and Rotation Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English
// and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations
// and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for
// run 2026: Mass X is 110 g, the stick 120 g, the rotor question uses 40 g at 10 cm and Object X is a hollow sphere.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../torque-rotation-lab/model.js");
const data = require("../../torque-rotation-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__tqMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Balance a meter stick|5\\.[456] |6\\.5 Rolling$|Physics 1$|AP® Physics 1)/.test(text)) window.__tqMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/torque-rotation-lab/" + query);
  await expect(page.locator("#zsa-tq-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__tqMissing)).toEqual([]);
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
    expect([run.x, run.stick, run.objx, run.cm, run.cr, run.ch]).toEqual([110, 120, "shell", 40, 10, 40]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Mass X: level setup A (60 to 83 cm). Swapping the distances is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "setup:A")).toHaveAttribute("aria-pressed", "true");
    for (const k of ["right5", "right5", "right5", "right5", "right1", "right1", "right1"]) await key(page, k).click();
    await expect(page.locator("#zsa-tq-read-tilt")).toHaveText(tr("The stick is level."));
    await answer(page, es, "91 g", false);
    await answer(page, es, "110 g", true);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("(100 g)(33 cm) = X(30 cm)");

    // 2. The stick's mass: setup B, level at 18 cm (from 25).
    await next(); await setup();
    await expect(key(page, "setup:B")).toHaveAttribute("aria-pressed", "true");
    for (const k of ["left5", "left1", "left1"]) await key(page, k).click();
    await expect(page.locator("#zsa-tq-read-tilt")).toHaveText(tr("The stick is level."));
    await answer(page, es, "120 g", true);

    // 3. α at 40 g and 10 cm.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "m:40")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "R:10")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-tq-read-time")).toHaveText(tr("Fall time: release the mass to time it."));
    await key(page, "release-task").click();
    await expect(page.locator("#zsa-tq-read-time")).toContainText("3.70");
    await answer(page, es, "2.43 rad/s²", true);

    // 4. I from the same release. Leaving out r is a wrong first try.
    await next(); await setup();
    await expect(page.locator("#zsa-tq-read-time")).toContainText("3.70");
    await answer(page, es, "1.60 × 10⁻¹ kg·m²", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("0.030 m");
    await answer(page, es, "4.81 × 10⁻³ kg·m²", true);

    // 5. Object X from its speed at 40 cm.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "h:40")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-tq-read-order")).toHaveText(tr("Start the race to read the speeds."));
    await key(page, "race-task").click();
    await expect(page.locator("#zsa-tq-read-speeds")).toContainText("2.19 m/s");
    await answer(page, es, tr("A hollow sphere (I = 2/3 mR²)"), true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^TQLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Torque and Rotation Lab");
    expect(d.activity.id).toBe(62);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({massx: 0, stick: 1, alpha: 1, inertia: 0, objectx: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "110 g", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "48 g", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The stick's weight acts at the 50 cm mark, 50 − 30 = 20 cm from the pivot, not 50 cm.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "80 g", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("not 30 cm.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The stick is level with the 200 g mass at the 18 cm mark, 12 cm from the pivot. The stick's weight acts at the 50 cm mark, 20 cm from the pivot: (200 g)(12 cm) = M(20 cm), so M = 120 g.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on α, then the code into the checker.
  for (const label of ["110 g", "120 g"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "0.00219 rad/s²", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("a = αr, so divide by the spool's radius: α = a ÷ r.");
  await answer(page, false, "0.0730 rad/s²", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is a, the hanging mass's acceleration.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("t = 3.70 s, so a = 2h ÷ t² = 2(0.500 m) ÷ (3.70 s)² = 0.0730 m/s², and α = a ÷ r = 0.0730 m/s² ÷ 0.030 m = 2.43 rad/s².");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "4.81 × 10⁻³ kg·m²", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "A hoop (I = mR²)", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("then compare it with 2/5, 1/2, 2/3 and 1.");
  await answer(page, false, "A hollow sphere (I = 2/3 mR²)", true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Torque and Rotation Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("Angular acceleration: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  for (const k of ["right5", "right5", "right5", "right5", "right1", "right1", "right1"]) await key(page, k).click();
  await key(page, "record").click();
  await answer(page, false, "110 g", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText(ES["Lab check"]);
  await expect(lc(page).locator("legend")).toContainText(ES[data.check.questions[0].question]);
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-tq-task-title")).toHaveText(ES["Balance"]);
  await expect(page.locator("#zsa-tq-bench table").first().locator("tbody tr")).toHaveCount(1);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-tq-check")).toBeEmpty();
  await expect(page.locator("#zsa-tq-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "415 g", false);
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
