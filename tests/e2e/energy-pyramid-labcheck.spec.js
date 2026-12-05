"use strict";
// Energy Pyramid and Trophic Cascade Lab check (?check=1) in the browser: the whole check answered while doing the
// lab, in English and Spanish with axe; Show me and Start over with the teacher checker; the language switch; the lab
// without ?check=1. The values come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const model = require("../../energy-pyramid-lab/model.js");
const data = require("../../energy-pyramid-lab/data.js");
const lcData = require("../../energy-pyramid-lab/labcheck.js");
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
  await page.goto("/energy-pyramid-lab/" + query);
  await expect(page.locator("#zsa-ep-task-title")).toBeVisible();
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
const choiceLabel = (es, id, value) => {
  const q = data.check.questions.find(x => x.id === id);
  const text = es ? (s => Object.hasOwn(ES, s) ? ES[s] : s) : (s => s);
  return lcData.resolve(q, lcData.values(model, data.check.seed, es ? "es" : "en"), text).choices.find(c => c[0] === value)[1];
};
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// Run a whole part with the right predictions.
async function runRows(page, n) {
  await key(page, "example").click();
  for (let i = 1; i < model.PARTS[n].length; i++) {
    await key(page, "predict:" + model.rowDirection(RUN, n, i)).click();
    await key(page, "run").click();
  }
}
// The measured value (the second result column) of a row of the open part's table.
const cell = (page, row) => page.locator(".zsa-ep-table tbody tr").nth(row).locator("td").nth(3);

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    expect([RUN.grass, RUN.urchins, RUN.species]).toEqual([10000, 46, 17]);
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The 10 percent rule, from part 3: Set up the lab opens part 1 and runs nothing.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "example")).toBeVisible();
    await runRows(page, 1);
    await expect(cell(page, 0)).toHaveText(es ? "10000" : "10,000");
    await expect(cell(page, 2)).toHaveText("100");
    await answer(page, es, choiceLabel(es, "tenpct", "right"), true);
    await next();

    // 2. Where the energy goes: the same part.
    await answer(page, es, choiceLabel(es, "heat", "right"), true);
    await next();

    // 3. A drought year: the mice get half, wrong on the first try.
    await setup();
    await runRows(page, 2);
    await expect(cell(page, 0)).toHaveText("100");
    await expect(cell(page, 1)).toHaveText("50");
    await answer(page, es, choiceLabel(es, "drought", "same"), false);
    await answer(page, es, choiceLabel(es, "drought", "right"), true);
    await next();

    // 4. Trophic cascade: no otters, more urchins, less kelp.
    await setup();
    await runRows(page, 3);
    await expect(page.locator(".zsa-ep-table tbody tr").nth(1).locator("td").nth(2)).toHaveText("46");
    await expect(cell(page, 1)).toHaveText("8");
    await answer(page, es, choiceLabel(es, "cascade", "right"), true);
    await next();

    // 5. Keystone species: removing the sea stars leaves 9 species.
    await setup();
    await runRows(page, 4);
    await expect(cell(page, 2)).toHaveText("9");
    await answer(page, es, choiceLabel(es, "keystone", "right"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^EPLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Energy Pyramid and Trophic Cascade Lab");
    expect(d.activity.id).toBe(56);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({tenpct: 1, heat: 1, drought: 0, cascade: 1, keystone: 1});
    expect(d.show).toBe(0);
    await axe(page, lang + " lab check");
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, choiceLabel(false, "tenpct", "onestep"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is the energy in the grasshoppers, one level up.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, choiceLabel(false, "tenpct", "lost"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["tenpct", "heat", "drought", "cascade"]) {
    await answer(page, false, choiceLabel(false, id, "right"), true);
    await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await answer(page, false, choiceLabel(false, "keystone", "snails"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("There were 210 snails, but removing them took away only one species.");
  await answer(page, false, choiceLabel(false, "keystone", "mussels"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Energy Pyramid and Trophic Cascade Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Keystone species: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its rows", async ({page}) => {
  await open(page, "?check=1");
  for (let i = 0; i < 3; i++) await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await runRows(page, 3);
  await answer(page, false, choiceLabel(false, "cascade", "right"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("cascada trófica");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator(".zsa-ep-table")).toContainText("Erizos de mar");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-ep-check")).toBeEmpty();
  await finish(page);
});

test("in Lab check mode there is no Try a new run, so the questions always match the run", async ({page}) => {
  await open(page, "?check=1");
  await expect(key(page, "new")).toHaveCount(0);
  await expect(key(page, "another")).toHaveCount(0);
  await expect(page).toHaveURL(/seed=2026/);
  await finish(page);
});
