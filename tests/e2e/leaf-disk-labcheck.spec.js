"use strict";
// Leaf Disk Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and Spanish;
// Show me, Start over and the teacher checker; every trial using run 2026; the lab without ?check=1; layout and axe.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../leaf-disk-lab/model.js");
const data = require("../../leaf-disk-lab/data.js");
const lcData = require("../../leaf-disk-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.es;

test.beforeEach(async ({page}) => {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__leafMissing = [];
    document.addEventListener("securitypolicyviolation", e => window.__leafMissing.push("CSP: " + e.violatedDirective));
  });
  // Observe missing dictionary entries while the Lab check and the lab are used.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function(text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) &&
          !/^(ZornScience|About this activity|Related lessons|Measure photosynthesis with|Rates of Photosynthesis|Biology)/.test(text)) window.__leafMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  page.__problems = problems;
});
test.afterEach(async ({page}) => {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__leafMissing || [])).toEqual([]);
});

const $ = (page, id) => page.locator("#zsa-ld-" + id);
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of"};
const tr = (es, text) => es ? ES[text] : text;
const textOf = es => s => (es && Object.hasOwn(ES, s) ? ES[s] : s);
// The label of a choice in the page language, with its slots filled from run 2026.
const choiceLabel = (es, id, value) => {
  const q = data.check.questions.find(x => x.id === id), text = textOf(es);
  return lcData.resolve(q, lcData.values(model, data.check.seed, text), text).choices.find(c => c[0] === value)[1];
};
const minutes = (es, conditions) => {
  const t = model.trial(Object.assign({}, model.defaults, conditions), data.check.seed).fiveTime;
  return t === null ? tr(es, "none by 45 min") : t.toFixed(1) + " min";
};
async function open(page, query) {
  await page.goto("/leaf-disk-lab/" + query);
  await expect($(page, "mode-title")).toBeVisible();
}
async function audit(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function run(page) { await $(page, "run").click(); await $(page, "skip").click(); }
// Predict (the first option after the prompt) and run one condition of a guided investigation.
async function guided(page, value) {
  if (await $(page, "prediction").locator("select").isEnabled()) await $(page, "prediction").locator("select").selectOption({index: 1});
  await $(page, "condition").selectOption(value);
  await run(page);
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), titleOf = {why: "Why bicarbonate", color: "1. Light color", distance: "2. Light brightness", temperature: "3. Temperature", own: "Design your own test"};
    await open(page, "?check=1&seed=7" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();
    const table = () => $(page, "table").locator("tbody");

    // 1. Water or bicarbonate: Set up the lab opens the investigation and runs nothing, and focus stays on the button.
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect($(page, "mode-title")).toHaveText(tr(es, titleOf.why));
    await expect($(page, "table").locator("tbody tr")).toHaveCount(0);
    await guided(page, "0"); await guided(page, "1");
    await expect(table()).toContainText(minutes(es, {bicarbonate: 0}));
    await expect(table()).toContainText(minutes(es, {bicarbonate: 1}));
    await answer(page, es, choiceLabel(es, "bicarb", "right"), true);

    // 2. Green light: the trial uses run 2026 whatever ?seed= says.
    await next(); await setup();
    await expect($(page, "mode-title")).toHaveText(tr(es, titleOf.color));
    await guided(page, "green");
    await expect(table()).toContainText(minutes(es, {color: "green"}));
    await answer(page, es, choiceLabel(es, "green", "cannot"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(minutes(es, {color: "green"}));
    await answer(page, es, choiceLabel(es, "green", "right"), true);

    // 3. Lamp distance.
    await next(); await setup();
    await expect($(page, "mode-title")).toHaveText(tr(es, titleOf.distance));
    await guided(page, "10");
    await expect(table()).toContainText(minutes(es, {distance: 10}));
    await answer(page, es, choiceLabel(es, "distance", "right"), true);

    // 4. The best temperature: a wrong choice first, then Show me is not offered until the second try.
    await next(); await setup();
    await expect($(page, "mode-title")).toHaveText(tr(es, titleOf.temperature));
    await guided(page, "25");
    await expect(table()).toContainText(minutes(es, {temperature: 25}));
    await answer(page, es, choiceLabel(es, "temp", "w3"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr(es, "none by 45 min"));
    await answer(page, es, choiceLabel(es, "temp", "right"), true);

    // 5. A fair test: the custom controls, blue light and 35 °C, give the time the question quotes.
    await next(); await setup();
    await expect($(page, "mode-title")).toHaveText(tr(es, titleOf.own));
    await $(page, "color").selectOption("blue");
    await $(page, "temperature").selectOption("35");
    await run(page);
    await expect(table()).toContainText(minutes(es, {color: "blue", temperature: 35}));
    await answer(page, es, choiceLabel(es, "fair", "right"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^LDLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Leaf Disk Lab");
    expect(d.activity.id).toBe(39);
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({bicarb: 1, green: 0, distance: 1, temp: 0, fair: 1});
    expect(d.show).toBe(0);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, choiceLabel(false, "bicarb", "oxygen"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The leaf makes the oxygen by photosynthesis.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, choiceLabel(false, "bicarb", "light"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["bicarb", "green", "distance", "temp"]) {
    await answer(page, false, choiceLabel(false, id, "right"), true);
    await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await answer(page, false, choiceLabel(false, "fair", "never"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Blue light at 25 °C took 9.7 min, close to white at 8.2 min.");
  await answer(page, false, choiceLabel(false, "fair", "ten"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Leaf Disk Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("A fair test: 0 / 1");
});

test("without ?check=1 there is no Lab check and the trials keep their own seed", async ({page}) => {
  await open(page, "?seed=42");
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect($(page, "labcheck")).toBeEmpty();
  for (let step = 0; step < 3; step++) await $(page, "preparation").locator("button").click();
  await run(page);
  await expect($(page, "result")).toContainText(model.trial({}, 42).fiveTime.toFixed(1));
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, choiceLabel(es, "bicarb", "heat"), false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await audit(page, width + " " + lang);
    });
  }
}
