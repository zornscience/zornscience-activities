"use strict";
// Population Growth Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for run
// 2026: duckweed doubling every 4 days from 24 fronds, the 2% sugar flask at 120 cells (1 in 10) at hour 8, an island
// K of 500 with rmax 0.45, and wolves taking 4%, 8% and 14%.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../population-growth-lab/model.js");
const data = require("../../population-growth-lab/data.js");
const adapter = require("../../population-growth-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const SLOTS = adapter.values(model, SEED);
// A choice's label as the page shows it, in either language.
const label = (es, id, choice) => {
  const q = data.check.questions.find(x => x.id === id);
  return adapter.resolve(q, SLOTS, s => (es && has(ES, s) ? ES[s] : s)).choices.find(c => c[0] === choice)[1];
};

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__popMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Grow duckweed on a pond|8\\.[34] |Exponential and Logistic Growth|Limiting Factors|AP® Biology|Biology$)/.test(text)) window.__popMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/population-growth-lab/" + query);
  await expect(page.locator("#zsa-pop-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__popMissing)).toEqual([]);
}
async function axe(page, name) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => name + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ") + " " + (n.any[0] && n.any[0].message || "")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question"};
const tx = es => (s, values) => (es && has(ES, s) ? ES[s] : s).replace(/\{(\w+)\}/g, (m, k) => values && values[k] !== undefined ? values[k] : m);
async function choose(page, text) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, text, ok) {
  await choose(page, text);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), tr = tx(es), L = (id, c) => label(es, id, c);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    const run = model.generate(SEED);
    expect([run.pond.T, run.pond.counts[0], run.island.K, run.island.r]).toEqual([4, 24, 500, 0.45]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The doubling time. Set up the lab opens part 1; 3 days is a wrong first try.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await key(page, "grow12").click();
    await expect(page.locator("#zsa-pop-bench table").first()).toContainText("48");
    await answer(page, es, L("double", "b"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr("Find the day when the count is about twice the {a} fronds of day 0. Then check that it doubles again after the same number of days.", {a: 24}));
    await answer(page, es, L("double", "right"), true);

    // 2. New fronds per day at 500 fronds.
    await next(); await setup();
    await answer(page, es, L("perday", "right"), true);

    // 3. The hemocytometer count, read from the table at hour 8.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await key(page, "grow24").click();
    await expect(page.locator("#zsa-pop-bench table").first()).toContainText(tr("{c} (1 in {d})", {c: 120, d: 10}));
    await answer(page, es, L("hemo", "right"), true);

    // 4. Above carrying capacity. The positive value is a wrong first try.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await answer(page, es, L("over", "positive"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr("Check the sign: when N is above K, K − N is negative."));
    await answer(page, es, L("over", "right"), true);

    // 5. Wolves.
    await next(); await setup();
    await expect(key(page, "part:4")).toHaveAttribute("aria-current", "step");
    await answer(page, es, L("wolves", "right"), true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^PGLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Population Growth Lab");
    expect(d.activity.id).toBe(68);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({double: 0, perday: 1, hemo: 1, over: 0, wolves: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false), L = (id, c) => label(false, id, c);
  await answer(page, false, L("double", "right"), true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, L("perday", "total"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is the whole count on the next day. dN/dt is only the new fronds: rmax × N.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, L("perday", "divide"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Multiply rmax by N. Do not divide.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("dN/dt = rmax × N = 0.19 × 500 ≈ 95 new fronds a day.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the wolves, then the code into the checker.
  for (const id of ["double", "perday", "hemo", "over"]) { await answer(page, false, L(id, "right"), true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, L("wolves", "abiotic"), false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Wolves are living things, a biotic factor, and their share rises with crowding.");
  await answer(page, false, L("wolves", "indep"), false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The wolves' share rises from 4% to 14% as the deer get more crowded.");
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  expect(codes.decode(code, 8191).show).toBe(1);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Population Growth Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Wolves: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "grow12").click();
  await answer(page, false, label(false, "double", "right"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText(ES["Lab check"]);
  await expect(lc(page).locator("legend")).toContainText("frondas");
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-pop-task-title")).toHaveText(ES["Duckweed"]);
  await expect(page.locator("#zsa-pop-read-pond")).toContainText("199");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-pop-check")).toBeEmpty();
  await expect(page.locator("#zsa-pop-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, label(es, "double", "a"), false);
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
