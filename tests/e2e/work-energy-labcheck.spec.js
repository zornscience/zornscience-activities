"use strict";
// Work and Energy Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for run
// 2026: k = 220 N/m, μ = 0.20 and Motor X 5.0 W; the check uses the 750 g cart with a 4 cm push, a 30 cm release over
// 40 cm of sandpaper and a 1.0 kg load.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../work-energy-lab/model.js");
const data = require("../../work-energy-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__weMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Launch a cart with a spring and find|3\\.[1-5] |Physics 1$|AP® Physics 1)/.test(text)) window.__weMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/work-energy-lab/" + query);
  await expect(page.locator("#zsa-we-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__weMissing)).toEqual([]);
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
const tx = es => (s, values) => plain((es && Object.hasOwn(ES, s) ? ES[s] : s).replace(/\{(\w+)\}/g, (m, k) => values && values[k] !== undefined ? values[k] : m));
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
    expect([run.k, run.mu, run.P, run.cm, run.cx, run.cH, run.cd, run.cl]).toEqual([220, 0.2, 5, 750, 4, 30, 40, 1000]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The spring constant: the 750 g cart with a 4 cm push. Keeping a ½ on one side is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "m:750")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "x:4")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-we-read-v")).toHaveText(tr("Speed gate: launch the cart to read its speed."));
    await key(page, "launch-task").click();
    await expect(page.locator("#zsa-we-read-v")).toHaveText(tr("Speed gate: v = {v} m/s.", {v: "0.692"}));
    await answer(page, es, "112 N/m", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "k = mv² ÷ x²" : "so the ½s cancel");
    await answer(page, es, "224 N/m", true);

    // 2. The thermal energy: 30 cm over 40 cm of sandpaper.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "H:30")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "d:40")).toHaveAttribute("aria-pressed", "true");
    await key(page, "slide-task").click();
    await expect(page.locator("#zsa-we-read-h")).toHaveText(tr("Highest point on the second ramp: h = {h}.", {h: "21.9 cm"}));
    await answer(page, es, "0.397 J", true);

    // 3. μ from the same slide.
    await next(); await setup();
    await expect(page.locator("#zsa-we-read-h")).toContainText("21.9 cm");
    await answer(page, es, "0.20", true);

    // 4. Motor X's power with the 1.0 kg load. The work between the gates is a wrong first try.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "load:1000")).toHaveAttribute("aria-pressed", "true");
    await key(page, "lift-task").click();
    await expect(page.locator("#zsa-we-read-t")).toHaveText(tr("Timer: t = {t} s from gate 1 to gate 2.", {t: "1.57"}));
    await answer(page, es, "7.84 J", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("mgd");
    await answer(page, es, "5.00 W", true);

    // 5. The spring's work on the cart alone, from question 1's launch.
    await next(); await setup();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await answer(page, es, "+0.180 J", true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^WELC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Work and Energy Lab");
    expect(d.activity.id).toBe(63);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({spring: 0, thermal: 1, friction: 1, power: 0, work: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "224 N/m", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "1.47 J", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is all of the starting energy, mgH.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "1.07 J", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is the energy the block still had at its highest point, mgh.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The marker reads h = 21.9 cm. The thermal energy is mg(H − h) = (0.500 kg)(9.8 m/s²)(0.081 m) = 0.397 J.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the power, then the code into the checker.
  for (const label of ["224 N/m", "0.397 J", "0.20"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "0.510 kg·m/s", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Multiply by g = 9.8 m/s² too.");
  await answer(page, false, "12.3 W", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Power is work ÷ time, not work × time");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The timer reads t = 1.57 s, so v = 0.800 m ÷ 1.57 s = 0.510 m/s, and P = mgv = (1.000 kg)(9.8 m/s²)(0.510 m/s) = 5.00 W.");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "−0.180 J", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("so its work on the cart is positive.");
  await answer(page, false, "+0.180 J", true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Work and Energy Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("Motor X's power: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "launch-task").click();
  await key(page, "record-launch").click();
  await answer(page, false, "224 N/m", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText(ES["Lab check"]);
  await expect(lc(page).locator("legend")).toContainText(ES[data.check.questions[0].question].replace("{cm}", "750").replace("{cx}", "4"));
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-we-task-title")).toHaveText(ES["Launch"]);
  await expect(page.locator("#zsa-we-bench table").first().locator("tbody tr")).toHaveCount(1);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-we-check")).toBeEmpty();
  await expect(page.locator("#zsa-we-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "8.98 N/m", false);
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
