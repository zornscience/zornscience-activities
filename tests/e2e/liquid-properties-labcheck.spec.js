"use strict";
// Properties of Liquids Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English
// and Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and
// layout and axe at phone and laptop sizes. The numbers come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const model = require("../../liquid-properties-lab/model.js");
const data = require("../../liquid-properties-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(data.check.seed);
const deg = id => RUN.dt[id].toFixed(1) + " °C";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective)));
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/liquid-properties-lab/" + query);
  await expect(page.locator("#zsa-lq-task-title")).toBeVisible();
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
const fill = s => s.replace("{waterDrops}", String(RUN.drops.water)).replace("{acetoneDrops}", String(RUN.drops.acetone)).replace("{acetone}", deg("acetone"));
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const RIGHT = {
  penny: "Water held more drops ({waterDrops} to {acetoneDrops}), because hydrogen bonds give water more cohesion.",
  evap: "Acetone (a drop of {acetone}), because its strongest IMF is dipole-dipole, weaker than the hydrogen bonding in water.",
  mix: "Acetone and isopropyl alcohol mix with water because they are polar, like water. Nonpolar mineral oil does not mix.",
  series: "Methanol, ethanol, 1-propanol, 1-butanol",
  size: "It has the most electrons (42), so its London dispersion forces are the strongest."
};
const label = (es, id) => fill(tr(es, RIGHT[id]));
async function run(page, ids) { for (const id of ids) { await key(page, "liquid:" + id).click(); await key(page, "act").click(); } }

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Water and acetone on the penny, run in the lab.
    await key(page, "part:4").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "liquid:water")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-lq-bench table").first()).toContainText(tr(es, "Not done yet"));
    await run(page, ["water", "acetone"]);
    await expect(page.locator("#zsa-lq-bench table").first()).toContainText(String(RUN.drops.acetone));
    await answer(page, es, label(es, "penny"), true);

    // 2. Evaporation of water and acetone.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "liquid:acetone")).toHaveAttribute("aria-pressed", "true");
    await run(page, ["acetone", "water"]);
    await expect(page.locator("#zsa-lq-bench table").first()).toContainText(RUN.dt.acetone.toFixed(1));
    await answer(page, es, label(es, "evap"), true);

    // 3. Like dissolves like: a wrong first try.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "liquid:oil")).toHaveAttribute("aria-pressed", "true");
    await run(page, ["acetone", "ipa", "oil"]);
    await answer(page, es, tr(es, "All three mix, because all three are liquids."), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(tr(es, "Mineral oil made two layers. Look at the tube again."));
    await answer(page, es, label(es, "mix"), true);

    // 4 and 5. The alcohol series.
    await next(); await setup();
    await expect(key(page, "part:4")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "liquid:methanol")).toHaveAttribute("aria-pressed", "true");
    await run(page, model.ALCOHOLS);
    await expect(page.locator("#zsa-lq-bench table").first()).toContainText(RUN.dt.butanol.toFixed(1));
    await answer(page, es, label(es, "series"), true);
    await next(); await setup();
    await expect(key(page, "liquid:butanol")).toHaveAttribute("aria-pressed", "true");
    await answer(page, es, label(es, "size"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^LPLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Properties of Liquids Lab");
    expect(d.activity.id).toBe(49);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({penny: 1, evap: 1, mix: 0, series: 1, size: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "Acetone held more drops, because its molecules are heavier than water molecules.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("water held " + RUN.drops.water + " drops and acetone " + RUN.drops.acetone);
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "Both held about the same number of drops, because both liquids are polar.", false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["penny", "evap", "mix", "series"]) { await answer(page, false, label(false, id), true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "It has the most O-H groups.", false);
  await answer(page, false, "It has the lightest molecules.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("42 electrons and 74.1 g/mol");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Properties of Liquids Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Why 1-butanol is slowest: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its trials", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await run(page, ["water", "acetone"]);
  await answer(page, false, label(false, "penny"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-lq-bench table").first()).toContainText(String(RUN.drops.water));
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-lq-check")).toBeEmpty();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, tr(es, "Both held about the same number of drops, because both liquids are polar."), false);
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
