"use strict";
// Angular Momentum Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for run
// 2026: Wheel X is 0.0350 kg·m² with the hard pull, the masses go from 20 cm to 5 cm at 4.00 rad/s, and Ring X
// (0.0120 kg·m²) drops at 8.00 rad/s.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../angular-momentum-lab/model.js");
const data = require("../../angular-momentum-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__amMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Pull a string on a spinning wheel|6\\.[134] |Physics 1$|AP® Physics 1)/.test(text)) window.__amMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/angular-momentum-lab/" + query);
  await expect(page.locator("#zsa-am-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__amMissing)).toEqual([]);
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
    const es = lang === "es", t = T(es);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    const run = model.generate(SEED);
    expect([run.wheel, run.ringx, run.cpull, run.cw0, run.cfrom, run.cto, run.cdrop]).toEqual([0.035, 0.012, "hard", 4, 20, 5, 8]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The angular impulse of the hard pull. The diameter is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "pull:hard")).toHaveAttribute("aria-pressed", "true");
    await key(page, "pull").click();
    await expect(page.locator("#zsa-am-read-omega")).toContainText("5.70");
    await answer(page, es, "0.400 N·m·s", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("0.050 m");
    await answer(page, es, "0.200 N·m·s", true);

    // 2. Wheel X's I from the same pull.
    await next(); await setup();
    await expect(page.locator("#zsa-am-read-omega")).toContainText("5.70");
    await answer(page, es, "0.0351 kg·m²", true);

    // 3. The masses from 20 cm to 5 cm at 4.00 rad/s.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    for (const k of ["w0:4", "from:20", "to:5"]) await expect(key(page, k)).toHaveAttribute("aria-pressed", "true");
    await key(page, "move-task").click();
    await expect(page.locator("#zsa-am-read-omega")).toContainText("5.96");
    await answer(page, es, "5.94 rad/s", true);

    // 4. The kinetic energy factor. Squaring is a wrong first try.
    await next(); await setup();
    await answer(page, es, "2.20", false);
    await answer(page, es, "1.48", true);

    // 5. Ring X dropped at 8.00 rad/s.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    for (const k of ["ring:X", "dw0:8"]) await expect(key(page, k)).toHaveAttribute("aria-pressed", "true");
    await key(page, "drop-task").click();
    await expect(page.locator("#zsa-am-read-omega")).toContainText("5.70");
    await answer(page, es, "0.0121 kg·m²", true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^AMLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Angular Momentum Lab");
    expect(d.activity.id).toBe(70);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({impulse: 0, wheel: 1, pullin: 1, energy: 0, ringx: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "0.200 N·m·s", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "28.5 1/(kg·m²)", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is ω ÷ ΔL, upside down. ΔL = Iω, so I = ΔL ÷ ω.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "0.00616 kg·m²", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That divides by ω².");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The tachometer reads 5.70 rad/s. From rest, ΔL = Iω, so I = 0.200 N·m·s ÷ 5.70 rad/s = 0.0351 kg·m².");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the masses question, then the code into the checker.
  for (const label of ["0.200 N·m·s", "0.0351 kg·m²"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "16.0 rad/s", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("ω does not follow R.");
  await answer(page, false, "4.00 rad/s", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("ω = (0.0460 kg·m²)(4.00 rad/s) ÷ (0.0310 kg·m²) = 5.94 rad/s.");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "1.48", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "0.00863 kg·m²", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Divide by the final ω, not by ω₀");
  await answer(page, false, "0.0121 kg·m²", true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Angular Momentum Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("Pulling the masses in: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "pull").click();
  await key(page, "record-pull").click();
  await answer(page, false, "0.200 N·m·s", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText(ES["Lab check"]);
  await expect(lc(page).locator("legend")).toContainText("Elige el jalón de 8.0 N durante 0.40 s");
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-am-bench table").first().locator("tbody tr")).toHaveCount(1);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-am-check")).toBeEmpty();
  await expect(page.locator("#zsa-am-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "4.00 N·s", false);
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
