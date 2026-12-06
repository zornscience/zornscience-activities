"use strict";
// Homeostasis Feedback Loop Lab check (?check=1) in the browser: the whole check answered while doing the lab, in
// English and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1;
// and layout and axe at phone and laptop sizes. The values come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const model = require("../../homeostasis-lab/model.js");
const data = require("../../homeostasis-lab/data.js");
const lcData = require("../../homeostasis-lab/labcheck.js");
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
  await page.goto("/homeostasis-lab/" + query);
  await expect(page.locator("#zsa-hm-task-title")).toBeVisible();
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
  return lcData.resolve(q, lcData.values(model, data.check.seed), text).choices.find(c => c[0] === value)[1];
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
  for (let i = 1; i <= 3; i++) {
    await key(page, "predict:" + model.rowDirection(RUN, n, i)).click();
    await key(page, "run").click();
  }
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    expect([RUN.sugar, RUN.temp]).toEqual([90, 367]);
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Insulin, from part 3: Set up the lab opens part 1 and runs nothing.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "example")).toBeVisible();
    await runRows(page, 1);
    await answer(page, es, choiceLabel(es, "insulin", "right"), true);

    // 2. Glucagon, after running part 2: the question's number is in the table.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await runRows(page, 2);
    await expect(page.locator(".zsa-hm-table tbody tr").nth(3).locator(".zsa-hm-num")).toHaveText("77");
    await answer(page, es, choiceLabel(es, "glucagon", "right"), true);

    // 3. The cold room.
    await next(); await setup();
    await runRows(page, 3);
    await expect(page.locator(".zsa-hm-table")).toContainText(tr(es, "Strong shivering"));
    await answer(page, es, choiceLabel(es, "cold", "right"), true);

    // 4. Sensor off: the difference of the highest values first, and the feedback points at the 3-hour column.
    await next(); await setup();
    await expect(key(page, "part:4")).toHaveAttribute("aria-current", "step");
    await runRows(page, 4);
    await answer(page, es, choiceLabel(es, "sugarOff", "peak"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("99");
    await answer(page, es, "106 mg/dL", true);

    // 5. The hot room with the sensor off.
    await next(); await setup();
    await runRows(page, 5);
    await expect(page.locator(".zsa-hm-table tbody tr").nth(3).locator(".zsa-hm-num")).toHaveText("39.2");
    await answer(page, es, choiceLabel(es, "tempOff", "right"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^HFLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Homeostasis Feedback Loop Lab");
    expect(d.activity.id).toBe(54);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({insulin: 1, glucagon: 1, cold: 1, sugarOff: 0, tempOff: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, choiceLabel(false, "insulin", "glucagon"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Glucagon raises blood sugar.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, choiceLabel(false, "insulin", "sweat"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["insulin", "glucagon", "cold", "sugarOff"]) {
    await answer(page, false, choiceLabel(false, id, "right"), true);
    await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await answer(page, false, choiceLabel(false, "tempOff", "fell"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("34.7 °C is Row 2, the 10 °C room.");
  await answer(page, false, choiceLabel(false, "tempOff", "shiver"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Homeostasis Feedback Loop Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Temperature sensor off: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its rows", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await runRows(page, 2);
  await answer(page, false, choiceLabel(false, "glucagon", "right"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("glucagón");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator(".zsa-hm-table")).toContainText("90 minutos de ejercicio");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-hm-check")).toBeEmpty();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, choiceLabel(es, "insulin", "nothing"), false);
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

test("in Lab check mode there is no Try a new run, so the questions always match the run", async ({page}) => {
  await open(page, "?check=1");
  await expect(key(page, "new")).toHaveCount(0);
  await expect(key(page, "another")).toHaveCount(0);
  await expect(page).toHaveURL(/seed=2026/);
  await finish(page);
});
