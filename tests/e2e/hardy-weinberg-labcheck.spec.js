"use strict";
// Hardy-Weinberg Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for run
// 2026: Meadow X p = 0.55 and a seed packet with p = 0.50; the check uses the south patch (123, 201, 76), 60 red
// founders and Field C (64, 69, 67), which is the inbred kind.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../hardy-weinberg-lab/model.js");
const data = require("../../hardy-weinberg-lab/data.js");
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
    window.__hwMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Count red, pink and white flowers in a meadow|7\\.[245] |Null Hypothesis|AP® Biology|Quantitative Skills)/.test(text)) window.__hwMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/hardy-weinberg-lab/" + query);
  await expect(page.locator("#zsa-hw-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__hwMissing)).toEqual([]);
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
const COUNTED = "Counted: {r} red (RR), {p} pink (RW) and {w} white (WW).";
const GARDEN = "The garden, generation {n}: {r} red (RR), {p} pink (RW) and {w} white (WW) plants. The jar holds the gene pool: p = {pv}.";
const RIGHT5 = "Reject: fewer pink plants than expected, as when flowers pollinate themselves";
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
    expect([run.meadowP, run.packet, run.cpatch, run.cfounders, run.cType]).toEqual([0.55, 0.5, "south", 60, "inbred"]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. p for the south patch. Using the red share p² is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "patch:south")).toHaveAttribute("aria-pressed", "true");
    await key(page, "count").click();
    await expect(page.locator("#zsa-hw-read-count")).toHaveText(tr(COUNTED, {r: 123, p: 201, w: 76}));
    await answer(page, es, "0.308", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "p²" : "That is the share of red plants, p².");
    await answer(page, es, "0.559", true);

    // 2. Expected pink plants in the same patch.
    await next(); await setup();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(page.locator("#zsa-hw-read-count")).toHaveText(tr(COUNTED, {r: 123, p: 201, w: 76}));
    await answer(page, es, "197", true);

    // 3. The garden with 60 red founders.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "found:60")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-hw-read-garden")).toHaveText(tr(GARDEN, {n: 0, r: 60, p: 0, w: 40, pv: "0.600"}));
    await answer(page, es, "0.48", true);

    // 4. χ² for Field C. Leaving out the square is a wrong first try.
    await next(); await setup();
    await expect(key(page, "part:4")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "field:C")).toHaveAttribute("aria-pressed", "true");
    await key(page, "countfield").click();
    await expect(page.locator("#zsa-hw-read-field")).toHaveText(tr(COUNTED, {r: 64, p: 69, w: 67}));
    await answer(page, es, "0.93", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("χ² = Σ(o − e)² ÷ e");
    await answer(page, es, "19.31", true);

    // 5. The conclusion for Field C.
    await next(); await setup();
    await expect(key(page, "part:4")).toHaveAttribute("aria-current", "step");
    await answer(page, es, tr(RIGHT5), true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^HWLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Hardy-Weinberg Lab");
    expect(d.activity.id).toBe(65);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({patchp: 0, patchpink: 1, garden: 1, chi: 0, conclude: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "0.559", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "99", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("their frequency is 2pq, not pq.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "0.493", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Multiply by the 400 plants");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Expected pink plants = 2pq × 400 = 2(0.559)(0.441) × 400 = 197.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the conclusion, then the code into the checker.
  for (const label of ["0.559", "197", "0.48", "19.31"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "Fail to reject: Field C is in equilibrium", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("19.31 is greater than 5.99: reject the null hypothesis.");
  await answer(page, false, "Reject: pollen came in from an all-red field", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Field C's p is 0.493, close to the packet's p of 0.50.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Field C has 69 pink plants where 100 were expected");
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Hardy-Weinberg Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Field C's conclusion: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "count").click();
  await answer(page, false, "0.559", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText(ES["Lab check"]);
  await expect(lc(page).locator("legend")).toContainText("Cuenta la parcela sur de la Pradera X.");
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-hw-task-title")).toHaveText(ES["Meadow"]);
  await expect(page.locator("#zsa-hw-read-count")).toHaveText(tx(true)(COUNTED, {r: 123, p: 201, w: 76}));
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-hw-check")).toBeEmpty();
  await expect(page.locator("#zsa-hw-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "1.118", false);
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
