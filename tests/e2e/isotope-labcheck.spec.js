"use strict";
// Isotope Sorting Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over; the language switch; the lab without ?check=1; and layout and axe at phone and laptop
// sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text the page asks
// zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model for the Lab check sample.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../isotope-lab/model.js");
const data = require("../../isotope-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SEED = data.check.seed;
const S = model.generate(SEED);

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__isoMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Weigh about 100 atoms|Average Atomic Mass$|Mass Spectroscopy$|Chemistry$)/.test(text)) window.__isoMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/isotope-lab/" + query);
  await expect(page.locator("#zsa-iso-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__isoMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", finish1: "Primero termina el paso 1.", q: "Pregunta"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", finish1: "Finish step 1 first.", q: "Question"};
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const r = (v, p) => Number(v.toFixed(p));
const PCT = S.counts.map(c => r(c / S.size * 100, 2));
const DEC = PCT.map(p => r(p / 100, 4));
const PROD = S.isotopes.map((iso, i) => r(iso.mass * DEC[i], 4));
const SUM = PROD.reduce((a, b) => a + b, 0);
const iso = i => "Vx-" + S.isotopes[i].massNumber;
// Weigh the first atom in the tray and put it in the bin whose mass matches the balance.
async function sortOne(page) {
  const atom = page.locator(".zsa-iso-traygrid .zsa-iso-atom").first();
  await atom.click();
  await expect(page.locator("#zsa-iso-reading")).toHaveAttribute("data-settled", "true");
  const reading = await page.locator("#zsa-iso-reading").textContent();
  await key(page, "bin:" + S.isotopes.findIndex(x => x.mass.toFixed(3) === reading)).click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    // ?check=1 always opens the Lab check sample, whatever seed is in the address.
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Put atom 1 on the balance and read it. One wrong try first.
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await key(page, "atom:0").click();
    await expect(page.locator("#zsa-iso-reading")).toHaveAttribute("data-settled", "true");
    await expect(page.locator("#zsa-iso-reading")).toHaveText(S.isotopes[1].mass.toFixed(3));
    await answer(page, es, iso(0), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "Los átomos de Vx-64 marcan 63.951 amu" : "Vx-64 atoms read 63.951 amu");
    await answer(page, es, iso(1), true);
    await key(page, "bin:1").click();

    // 2. Setting up before step 1 is done stays on step 1 and says so. Sort 30 by hand, let the lab sort the rest, count.
    await next(); await setup();
    await expect(page.locator("#zsa-iso-live")).toHaveText(t.finish1);
    await expect(page.locator('[aria-current="step"]')).toContainText("1");
    for (let i = 1; i < model.HAND_SORTS; i++) await sortOne(page);
    await key(page, "sort-rest").click();
    await key(page, "next:2").click();
    const common = S.counts.indexOf(Math.max(...S.counts));
    await expect(page.locator(".zsa-iso-bin").nth(common).locator(".zsa-iso-dot")).toHaveCount(S.counts[common]);
    await answer(page, es, String(S.counts[common]), true);
    for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-count-" + i, String(S.counts[i]));
    await page.fill("#zsa-iso-total", String(S.size));
    await key(page, "check-counts").click();

    // 3. Percent abundance of the rarest isotope, checked by the lab's own step 3 too.
    await next(); await setup();
    await expect(page.locator('[aria-current="step"]')).toContainText("3");
    for (let i = 0; i < 3; i++) await page.fill("#zsa-iso-pct-" + i, PCT[i].toFixed(2));
    await key(page, "check-percents").click();
    await expect(page.locator("#zsa-iso-pct-0-fb")).toContainText("✓");
    await answer(page, es, "8.16%", true);

    // 4. The average atomic mass, accepted by step 4.
    await next(); await setup();
    await expect(page.locator('[aria-current="step"]')).toContainText("4");
    for (let i = 0; i < 3; i++) { await page.fill("#zsa-iso-dec-" + i, DEC[i].toFixed(4)); await page.fill("#zsa-iso-prod-" + i, PROD[i].toFixed(4)); }
    await page.fill("#zsa-iso-sum", SUM.toFixed(2));
    await key(page, "check-average").click();
    expect(SUM.toFixed(2)).toBe("65.53");
    await answer(page, es, "65.53 amu", true);

    // 5. The robot's 10,000 atom sample.
    await next(); await setup();
    await expect(page.locator('[aria-current="step"]')).toContainText("5");
    await key(page, "big:10000").click();
    await expect(page.locator("#zsa-iso-task")).toContainText(model.bigSample(S, 10000).average.toFixed(2));
    await answer(page, es, es ? "En una muestra al azar más grande, la proporción de cada isótopo se acerca más a su abundancia natural."
      : "In a bigger random sample, the share of each isotope comes closer to its natural abundance.", true);

    // The score and the code: question 1 was wrong first, the other four right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^ISLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Isotope Sorting Lab");
    expect(d.version).toBe("1.1");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({isotope: 0, count: 1, percent: 1, average: 1, sample: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, iso(2), false);
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "A different element, not vexium", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("same number of protons");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  // Answer all five with Show me on the last, then paste the code into the checker.
  const rights = [iso(1), "65", "8.16%", "65.53 amu"];
  for (const label of rights) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "The robot's balance measures each atom more precisely.", false);
  await answer(page, false, "Bigger samples have more of the heavier isotopes.", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Isotope Sorting Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Why bigger samples land closer: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its work", async ({page}) => {
  await open(page, "?check=1");
  await key(page, "atom:0").click();
  await key(page, "bin:1").click();
  await answer(page, false, iso(1), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("legend")).toContainText("Pon el átomo 1 en la balanza.");
  // The answer already given is kept, with its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto. El átomo 1 marca");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-iso-task")).toContainText("1 de " + S.size + " átomos clasificados");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the sample is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-iso-check")).toBeEmpty();
  await expect(page.locator("#zsa-iso-check")).toBeHidden();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, iso(0), false);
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
