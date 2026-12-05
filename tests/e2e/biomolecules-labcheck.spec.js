"use strict";
// Biomolecules Food Testing Lab check (?check=1) in the browser: the whole check answered while doing the lab, in
// English and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1;
// and layout and axe at phone and laptop sizes. The mystery foods come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const model = require("../../biomolecules-lab/model.js");
const data = require("../../biomolecules-lab/data.js");
const lcData = require("../../biomolecules-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(data.check.seed);

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective)));
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/biomolecules-lab/" + query);
  await expect(page.locator("#zsa-bm-task-title")).toBeVisible();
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
// The label of a choice in the page language, with its slots filled from run 2026.
const choiceLabel = (es, id, value) => {
  const q = data.check.questions.find(x => x.id === id);
  const text = es ? (s => Object.hasOwn(ES, s) ? ES[s] : s) : (s => s);
  return lcData.resolve(q, lcData.values(model, data.check.seed, text), text).choices.find(c => c[0] === value)[1];
};
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// Run a part of tests 1 to 4, or the foods, with the right predictions.
async function runRows(page, test) {
  await key(page, "example").click();
  const n = test === "food" ? 3 : 4;
  for (let i = 1; i <= n; i++) {
    await key(page, "predict:" + (test === "food" ? model.foodDirection(RUN, i) : model.rowDirection(test, i))).click();
    await key(page, "run").click();
  }
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    expect(RUN.foods).toEqual({a: "avocado", b: "yogurt", c: "beans"});
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The water control, from part 3: Set up the lab opens part 1 and runs nothing.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "example")).toBeVisible();
    await answer(page, es, choiceLabel(es, "control", "right"), true);

    // 2. The most sugar, after running part 1.
    await next(); await setup();
    await runRows(page, "sugar");
    await expect(page.locator(".zsa-bm-table")).toContainText(tr(es, "brick red"));
    await answer(page, es, choiceLabel(es, "sugar", "right"), true);

    // 3. Starch in the sugar test, with part 2 open.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await runRows(page, "starch");
    await answer(page, es, choiceLabel(es, "starch", "right"), true);

    // 4. Mystery food A: a wrong set first, and the feedback names the test to look at again.
    await next(); await setup();
    await expect(key(page, "part:5")).toHaveAttribute("aria-current", "step");
    await runRows(page, "food");
    await expect(key(page, "food:a")).toHaveAttribute("aria-pressed", "true");
    await answer(page, es, choiceLabel(es, "foodA", "w1"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr(es, "sugar test"));
    await answer(page, es, choiceLabel(es, "foodA", "right"), true);

    // 5. Mystery food B: Set up the lab picks it and keeps the rows already run.
    await next(); await setup();
    await expect(key(page, "food:b")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".zsa-bm-badge--done")).toHaveCount(4);
    await answer(page, es, choiceLabel(es, "foodB", "right"), true);
    expect(choiceLabel(es, "foodB", "right")).toBe(tr(es, "Nonfat yogurt"));

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^BMLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Biomolecules Food Testing Lab");
    expect(d.activity.id).toBe(53);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({control: 1, sugar: 1, starch: 1, foodA: 0, foodB: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, choiceLabel(false, "control", "positive"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Water has no sugar, starch, protein or fat.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, choiceLabel(false, "control", "rinse"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["control", "sugar", "starch", "foodA"]) {
    await answer(page, false, choiceLabel(false, id, "right"), true);
    await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await answer(page, false, choiceLabel(false, "foodB", "f1"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Potato: sugar test, blue (no simple sugar).");
  await answer(page, false, choiceLabel(false, "foodB", "f2"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Biomolecules Food Testing Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Name Mystery food B: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its rows", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await runRows(page, "sugar");
  await answer(page, false, choiceLabel(false, "sugar", "right"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("rojo ladrillo");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator(".zsa-bm-table")).toContainText("rojo ladrillo");
  await finish(page);
});

test("in Lab check mode there is no Try a new run, so the questions always match the run", async ({page}) => {
  await open(page, "?check=1");
  await expect(key(page, "new")).toHaveCount(0);
  await expect(key(page, "another")).toHaveCount(0);
  await expect(page).toHaveURL(/seed=2026/);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-bm-check")).toBeEmpty();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, choiceLabel(es, "control", "faster"), false);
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
