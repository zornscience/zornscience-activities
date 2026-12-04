"use strict";
// Ion Ratio Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and Spanish;
// Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout and axe
// at phone and laptop sizes. The formulas come from the model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const model = require("../../ion-ratio-lab/model.js");
const data = require("../../ion-ratio-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective)));
  await page.goto("/ion-ratio-lab/" + query);
  await expect(page.locator("#zsa-ir-task-title")).toBeVisible();
  page.__problems = problems;
}
const finish = page => expect(page.__problems).toEqual([]);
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
const tr = (es, text) => es ? ES[text] : text;
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const RIGHT = {
  mgcl: "2, because magnesium gives 2 electrons and each chlorine atom takes 1",
  mgn: "6: three magnesium atoms lose 6 and two nitrogen atoms gain 6",
  cao: model.answer("ca-o"),
  alo: "2 aluminum ions and 3 oxide ions",
  zero: "Every electron a metal atom loses is gained by a nonmetal atom, so the positive and negative charges cancel."
};
const label = (es, id) => id === "cao" ? RIGHT.cao : tr(es, RIGHT[id]);
async function times(page, k, n) { for (let i = 0; i < n; i++) await key(page, k).click(); }

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Magnesium and chlorine, balanced in the lab.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "pair:mg-cl")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-zsa-key="lost"]')).toHaveText("0");
    await key(page, "atoms-x-up").click();
    await key(page, "nonmetal:0").click(); await key(page, "nonmetal:1").click();
    await expect(page.locator('[data-zsa-key="lost"]')).toHaveText("2");
    await answer(page, es, label(es, "mgcl"), true);

    // 2. Magnesium and nitrogen: a wrong first try.
    await next(); await setup();
    await expect(key(page, "pair:mg-n")).toHaveAttribute("aria-pressed", "true");
    await answer(page, es, tr(es, "5: magnesium has 2 to give and nitrogen needs 3"), false);
    await times(page, "atoms-m-up", 2); await key(page, "atoms-x-up").click();
    await times(page, "nonmetal:0", 3); await times(page, "nonmetal:1", 3);
    await expect(page.locator('[data-zsa-key="lost"]')).toHaveText("6");
    await answer(page, es, label(es, "mgn"), true);

    // 3. Calcium oxide cutouts. The setup keeps the pieces already placed.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "pair:ca-o")).toHaveAttribute("aria-pressed", "true");
    await key(page, "check-fit").click();
    await answer(page, es, label(es, "cao"), true);

    // 4. Aluminum oxide cutouts, then 5.
    await next(); await setup();
    await expect(key(page, "pair:al-o")).toHaveAttribute("aria-pressed", "true");
    await key(page, "pieces-m-up").click(); await times(page, "pieces-x-up", 2);
    await expect(page.locator('[data-zsa-key="total"]')).toHaveText("2(+3) + 3(−2) = 0");
    await answer(page, es, label(es, "alo"), true);
    await next(); await setup();
    await expect(key(page, "part:4")).toHaveAttribute("aria-current", "step");
    await answer(page, es, label(es, "zero"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^IRLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Ion Ratio Lab");
    expect(d.activity.id).toBe(48);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({mgcl: 1, mgn: 0, cao: 1, alo: 1, zero: 1});
    expect(d.show).toBe(0);
    // Part 1 kept the electrons moved for the check.
    await key(page, "part:1").click();
    await expect(page.locator('[data-zsa-key="lost"]')).toHaveText("6");
    await key(page, "pair:mg-cl").click();
    await expect(page.locator('[data-zsa-key="lost"]')).toHaveText("2");
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "1, because one atom of each element always bonds", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Then magnesium would still have 1 electron to give.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "2, because chlorine is always diatomic, Cl₂", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("each chloride ion is separate");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("MgCl₂");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["mgcl", "mgn"]) { await answer(page, false, label(false, id), true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "Ca₂O₂", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Two of each fit, but a formula uses the smallest whole-number ratio.");
  await answer(page, false, "CaO₂", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  for (const id of ["alo", "zero"]) { await answer(page, false, label(false, id), true); if (id === "alo") await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Ion Ratio Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Calcium oxide cutouts: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "nonmetal:0").click();
  await answer(page, false, label(false, "mgcl"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator('[data-zsa-key="lost"]')).toHaveText("1");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-ir-check")).toBeEmpty();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, tr(es, "7, because chlorine has 7 valence electrons"), false);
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
