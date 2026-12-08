"use strict";
// Photoelectric Effect Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English
// and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from
// the model for run 2026: Metal X is sodium (threshold 525 nm), part 3 uses 340 nm and the long wavelength is 610 nm.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../photoelectric-lab/model.js");
const data = require("../../photoelectric-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const Q = id => data.check.questions.find(q => q.id === id);
const RIGHT = id => Q(id).choices[0][1];

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__peMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Shine light of any color|Photoelectric Effect$|The Photoelectric Effect$|3\\.12 Properties of Photons$|Chemistry$|Physics$|AP Chemistry$)/.test(text)) window.__peMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/photoelectric-lab/" + query);
  await expect(page.locator("#zsa-pe-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__peMissing)).toEqual([]);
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
async function labCheck(page, id, value) {
  await key(page, id + ":" + (value || "right")).check();
  await key(page, "check-" + id).click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), tr = tx(es);
    // ?check=1 always opens run 2026, whatever seed is in the address.
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    expect(model.generate(SEED)).toEqual({seed: 2026, metal: "na", test: 340, long: 610});
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. A brighter lamp: violet light on potassium at brightness 1, then 5.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await key(page, "preset:dim").click();
    await expect(page.locator("#zsa-pe-counter")).toContainText("200");
    await key(page, "level:5").click();
    await expect(page.locator("#zsa-pe-counter")).toContainText("1000");
    await answer(page, es, tr(Q("bright").choices[1][1]), false);
    await answer(page, es, tr(RIGHT("bright")), true);

    // 2. The threshold frequency of Metal X: electrons at 525 nm, none at 526 nm.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await key(page, "lamp").click();
    await page.locator("#zsa-pe-wave").fill("525");
    await key(page, "record-threshold").click();
    await expect(page.locator("#zsa-pe-fb-threshold")).toContainText("525");
    await labCheck(page, "meters0"); await labCheck(page, "freq0");
    await expect(page.locator("#zsa-pe-fb-freq0")).toContainText("5.71 × 10¹⁴ s⁻¹");
    await answer(page, es, "5.71 × 10¹⁴ s⁻¹", true);

    // 3. Identify Metal X: sodium. Cesium is a wrong first try.
    await next(); await setup();
    await answer(page, es, tr("Cesium"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("5.18 × 10¹⁴ s⁻¹");
    await answer(page, es, tr("Sodium"), true);

    // 4. The kinetic energy at 340 nm, after the lab's own steps.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    for (const id of ["meters", "frequency", "energy", "ke"]) await labCheck(page, id);
    await expect(page.locator("#zsa-pe-fb-ke")).toContainText("2.06 × 10⁻¹⁹ J");
    await answer(page, es, "2.06 × 10⁻¹⁹ J", true);

    // 5. Bright light at 610 nm: no electrons.
    await next(); await setup();
    await key(page, "preset:long").click();
    await expect(page.locator("#zsa-pe-counter")).toHaveText(tr("Electron counter: 0 electrons per second. No electrons come out."));
    await answer(page, es, tr(RIGHT("below")), true);

    // The score and the code: questions 1 and 3 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^PELC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Photoelectric Effect Lab");
    expect(d.activity.id).toBe(59);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({bright: 0, threshold: 1, metal: 0, kinetic: 1, below: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, RIGHT("bright"), true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "5.71 × 10⁵ s⁻¹", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Convert 525 nm to meters first: 5.25 × 10⁻⁷ m.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "1.75 × 10⁻¹⁵ s⁻¹", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Electrons come out at 525 nm but not at 526 nm, so λ = 5.25 × 10⁻⁷ m and ν₀ = c ÷ λ = 5.71 × 10¹⁴ s⁻¹.");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // All five, with Show me on the kinetic energy, then the code into the checker.
  for (const label of [RIGHT("bright"), "5.71 × 10¹⁴ s⁻¹", "Sodium"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "−2.06 × 10⁻¹⁹ J", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Kinetic energy cannot be negative.");
  await answer(page, false, "5.84 × 10⁻¹⁹ J", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("That is hν, the energy of the whole photon.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("ν = c ÷ λ = 8.82 × 10¹⁴ s⁻¹, ν − ν₀ = 3.11 × 10¹⁴ s⁻¹ and KE = h(ν − ν₀) = 2.06 × 10⁻¹⁹ J.");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "Electrons come out, but very slowly.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("not even a slow one");
  await answer(page, false, RIGHT("below"), true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Photoelectric Effect Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("Kinetic energy of an electron: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "preset:dim").click();
  await key(page, "record").click();
  await answer(page, false, RIGHT("bright"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("legend")).toContainText(ES[Q("bright").question]);
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-pe-task-title")).toHaveText(ES["Brightness and color"]);
  await expect(page.locator("#zsa-pe-bench table").first().locator("tbody tr")).toHaveCount(1);
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-pe-check")).toBeEmpty();
  await expect(page.locator("#zsa-pe-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, tx(es)(Q("bright").choices[3][1]), false);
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
