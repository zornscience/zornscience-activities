"use strict";
// Stoichiometry Yield Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../stoichiometry-yield-lab/model.js");
const data = require("../../stoichiometry-yield-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const labcheck = require("../../stoichiometry-yield-lab/labcheck.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const AL = model.generate(SEED, {metal: "al"});
const FE = model.generate(SEED, {metal: "fe"});
const AL_RIGHT = "Aluminum. It can make only 0.0123 mol of copper, less than the 0.0172 mol the copper(II) chloride can make.";
const AL_MASS = "Aluminum, because its mass (0.221 g) is smaller than the mass of the copper(II) chloride (2.308 g).";
const FE_RIGHT = "Gray iron is left and the solution is pale green, so the copper(II) chloride ran out first. It is the limiting reactant, and the iron is in excess.";
const FE_LEFT = "Iron is left over, so the iron is the limiting reactant.";
const WET_RIGHT = "The copper was still wet, so the water in it was weighed as copper.";
const WET_LOST = "Some copper was lost on the glassware and through the filter paper.";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__syMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|React copper\\(II\\) chloride with aluminum foil or iron filings\\. Find the limiting reactant and the theoretical yield, then|Limiting & Excess Reactants$|4\\.5 Stoichiometry$|Chemistry$|AP Chemistry$)/.test(text)) window.__syMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/stoichiometry-yield-lab/" + query);
  await expect(page.locator("#zsa-sy-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__syMissing)).toEqual([]);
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
// A string in the page language; a Lab check choice is translated as a template, then its slots are filled.
const SLOTS = labcheck.values(model, SEED);
const tr = (es, s) => {
  if (!es) return s;
  for (const q of data.check.questions) {
    const i = q.choices.findIndex(c => labcheck.resolve(q, SLOTS, x => x).choices[q.choices.indexOf(c)][1] === s);
    if (i >= 0) return labcheck.resolve(q, SLOTS, x => Object.hasOwn(ES, x) ? ES[x] : x).choices[i][1];
  }
  return ES[s];
};
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function act(page, n) {
  for (let i = 0; i < n; i++) await key(page, "act").click();
}
async function pick(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
// Part 3 to constant mass, then stop.
async function toConstant(page, run) {
  await act(page, (run.metalLeft ? 1 : 0) + 2 + 2);
  for (let i = 2; i <= model.constantAt(run); i++) { await key(page, "again").click(); await act(page, 1); }
  await key(page, "stop").click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234&metal=fe" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Aluminum: mix, and the lab's own check agrees on the limiting reactant.
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(page).toHaveURL(/metal=al/);
    await expect(key(page, "metal:al")).toHaveAttribute("aria-pressed", "true");
    await act(page, 4);
    await expect(page.locator("#zsa-sy-bench table")).toContainText("2.308");
    await expect(page.locator("#zsa-sy-bench table")).toContainText("0.221");
    await pick(page, "limiting", "right");
    await expect(page.locator("#zsa-sy-fb-limiting")).toHaveClass(/good/);
    await answer(page, es, tr(es, AL_RIGHT), true);

    // 2. The theoretical yield, checked by the lab too.
    await next(); await setup();
    await pick(page, "theory", "right");
    await expect(page.locator("#zsa-sy-theorydone")).toContainText("0.781 g");
    await answer(page, es, "0.781 g", true);

    // 3. Iron: the beaker is the evidence. The leftover iron is a wrong first try.
    await next(); await setup();
    await expect(page).toHaveURL(/metal=fe/);
    await expect(page.locator("#zsa-sy-bench table")).toContainText(es ? "Todavía no hay lecturas." : "No readings yet.");
    await act(page, 4);
    await expect(page.locator(".zsa-sy-observe")).toContainText(tr(es, "Some gray iron filings are left."));
    await expect(page.locator(".zsa-sy-observe")).toContainText(tr(es, "The blue-green color is gone. The solution is pale green."));
    await answer(page, es, tr(es, FE_LEFT), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr(es, "The reactant that is left over is the excess reactant. The limiting reactant is the one that runs out."));
    await answer(page, es, tr(es, FE_RIGHT), true);

    // 4. Iron to constant mass: the lab's percent yield is the one in the check.
    await next(); await setup();
    await pick(page, "limiting", "right");
    await pick(page, "theory", "right");
    await toConstant(page, FE);
    await expect(page.locator("#zsa-sy-stopdone")).toContainText("2.063 g");
    await pick(page, "percent", "right");
    await expect(page.locator("#zsa-sy-fb-percent")).toContainText("91.5%");
    await answer(page, es, "91.5%", true);

    // 5. Aluminum with the drying error: the lab's percent yield is the one in the question.
    await next(); await setup();
    await expect(page).toHaveURL(/metal=al/); await expect(page).toHaveURL(/error=wet/);
    await expect(key(page, "error")).toBeChecked();
    await act(page, 4);
    await pick(page, "limiting", "right");
    await pick(page, "theory", "right");
    await act(page, 4);
    await pick(page, "percent", "right");
    await expect(page.locator("#zsa-sy-fb-percent")).toContainText("110.4%");
    await expect(lc(page).locator("legend")).toContainText("110.4%");
    await answer(page, es, tr(es, WET_RIGHT), true);

    // The score and the code: question 3 was wrong first, the other four right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^SYLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Stoichiometry Yield Lab");
    expect(d.activity.id).toBe(50);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({limiting: 1, theoretical: 1, evidence: 0, percent: 1, wet: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, AL_MASS, false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Right reactant, wrong reason.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "Copper(II) chloride, because the equation needs 3 mol of it for every 2 mol of aluminum.", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("0.221 g ÷ 26.98 g/mol × 3/2 = 0.0123 mol of copper");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the last, then the code into the checker.
  for (const label of [AL_RIGHT, "0.781 g", FE_RIGHT, "91.5%"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, WET_LOST, false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("lower, not higher");
  await answer(page, false, "The excess reactant made extra copper.", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Stoichiometry Yield Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Over 100%: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await act(page, 4);
  await answer(page, false, AL_RIGHT, true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("legend")).toContainText(ES["Use aluminum foil. Weigh both reactants and mix them. Which reactant is the limiting reactant, and why?"]);
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-sy-task-title")).toHaveText(ES["Limiting reactant"]);
  await expect(page.locator("#zsa-sy-bench table")).toContainText("2.308");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-sy-check")).toBeEmpty();
  await expect(page.locator("#zsa-sy-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, tr(es, AL_MASS), false);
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
