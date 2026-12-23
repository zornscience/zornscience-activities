"use strict";
// Building Elements Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and
// any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. Run 2026: nitrogen-14, phosphorus-31
// and gallium-69.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../building-elements-lab/model.js");
const data = require("../../building-elements-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = data.check.seed;
const Q1 = data.check.questions[0].question;
const CR = data.check.questions[4].choices[0][1];

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__beMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Build atoms from hydrogen to krypton with protons|Orbital Filling Diagrams$|Models of the Atom$|Shorthand Notation$|Noble Gas Notation$|Ions and Exceptions$|Chemistry$)/.test(text)) window.__beMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/building-elements-lab/" + query);
  await expect(page.locator("#zsa-be-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__beMissing)).toEqual([]);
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
async function clicks(page, k, n) { for (let i = 0; i < n; i++) await key(page, k).click(); }
async function fillDiagram(page, z, from) {
  const target = model.diagramOf(model.ground(z));
  for (let i = from; i < target.length; i++) await clicks(page, "box:" + i, target[i]);
  await key(page, "check-diagram").click();
  await key(page, "next").click();
}
async function labCheck(page, id, value) {
  await key(page, id + ":" + (value || "right")).check();
  await key(page, "check-" + id).click();
  await key(page, "next").click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), tr = tx(es);
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    const run = model.generate(SEED);
    expect([run.first.symbol, run.second.symbol, run.third.symbol]).toEqual(["N", "P", "Ga"]);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. One more neutron, after building nitrogen-14 on the bench.
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await clicks(page, "p-more", 7);
    await clicks(page, "n-more", 7);
    await key(page, "check-nucleus").click();
    await key(page, "next").click();
    await labCheck(page, "isotope");
    await answer(page, es, es ? "Nitrógeno-15, un isótopo del nitrógeno" : "Nitrogen-15, an isotope of nitrogen", true);

    // 2. Which rule is broken. Pauli is a wrong first try.
    await next(); await setup();
    await labCheck(page, "proton");
    await fillDiagram(page, 7, 0);
    await labCheck(page, "unpaired", "3");
    await answer(page, es, tr("The Pauli exclusion principle"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr("The pair in 2p has opposite spins, and no box holds more than 2 electrons, so the Pauli exclusion principle is followed."));
    await answer(page, es, tr("Hund's rule"), true);

    // 3. Phosphorus's configuration, after filling its diagram on the [Ne] core.
    await next(); await setup();
    await fillDiagram(page, 15, 5);
    await expect(key(page, "config")).toHaveText("1s² 2s² 2p⁶ 3s² 3p³");
    await labCheck(page, "config2");
    await answer(page, es, "1s² 2s² 2p⁶ 3s² 3p³", true);

    // 4. Gallium's noble gas notation.
    await next(); await setup();
    await fillDiagram(page, 31, 9);
    await labCheck(page, "config3");
    await labCheck(page, "noble");
    await answer(page, es, "[Ar] 4s² 3d¹⁰ 4p¹", true);

    // 5. Chromium.
    await next(); await setup();
    await expect(key(page, "config")).toHaveText("1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵");
    await labCheck(page, "exception");
    await answer(page, es, tr(CR), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^BELC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Building Elements Lab");
    expect(d.activity.id).toBe(60);
    expect(d.version).toBe("2.0");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({isotope: 1, hund: 0, config: 1, noble: 1, exception: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "Oxygen-15, a different element", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("It is still nitrogen, with 7 protons.");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "A nitrogen ion with a 1− charge", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("nitrogen-15 is an isotope of nitrogen");
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const label of ["Nitrogen-15, an isotope of nitrogen", "Hund's rule"]) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "1s² 2s² 2p⁶ 3p⁵", false);
  await answer(page, false, "1s² 2s² 2p⁸ 3p³", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("The superscripts must add up to 15, the electrons in phosphorus: 1s² 2s² 2p⁶ 3s² 3p³.");
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, "[Kr] 4s² 3d¹⁰ 4p¹", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Krypton comes after gallium");
  await answer(page, false, "[Ar] 4s² 3d¹⁰ 4p¹", true);
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await answer(page, false, CR, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("3 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Building Elements Lab (Lab check)");
  await expect(row).toContainText("3 of 5 right on the first try.");
  await expect(row).toContainText("The full configuration: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await clicks(page, "p-more", 7);
  await clicks(page, "n-more", 7);
  await key(page, "check-nucleus").click();
  await answer(page, false, "Nitrogen-15, an isotope of nitrogen", true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("legend")).toContainText(ES[Q1].replace("{iso}", "nitrógeno-14"));
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-be-task-title")).toHaveText(ES["Build the nucleus"]);
  await expect(key(page, "tile")).toContainText("Nitrógeno");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-be-check")).toBeEmpty();
  await expect(page.locator("#zsa-be-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, es ? "Oxígeno-15, otro elemento" : "Oxygen-15, a different element", false);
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
