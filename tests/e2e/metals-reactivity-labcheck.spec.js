"use strict";
// Metals Reactivity Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. The times come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../metals-reactivity-lab/model.js");
const data = require("../../metals-reactivity-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(data.check.seed);
const s = (metal, liquid) => model.time(RUN, metal, liquid).toFixed(1) + " s";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective)));
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/metals-reactivity-lab/" + query);
  await expect(page.locator("#zsa-mr-task-title")).toBeVisible();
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
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const RIGHT = {
  group: "Potassium, sodium, lithium",
  pink: "The reaction makes sodium hydroxide, a base, and phenolphthalein is pink in a base.",
  acid: "Magnesium ({mgAcid}) is more reactive than aluminum ({alAcid}), so reactivity decreases across period 3.",
  distance: "Its outer electron is in energy level 4, the farthest from the nucleus, so the pull on it is the weakest.",
  charge: "Its effective nuclear charge is about +3, so its nucleus pulls its outer electrons the hardest."
};
const label = (es, id) => tr(es, RIGHT[id]).replace("{mgAcid}", s("mg", "acid")).replace("{alAcid}", s("al", "acid"));

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The group 1 trials, run in the lab.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "metal:li")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-mr-bench table").first()).toContainText(tr(es, "Not done yet"));
    for (const id of ["li", "na", "k"]) { await key(page, "metal:" + id).click(); await key(page, "act").click(); }
    await expect(page.locator("#zsa-mr-bench table").first()).toContainText(s("k", "water"));
    await answer(page, es, label(es, "group"), true);

    // 2. Why the water turns pink: a wrong first try.
    await next(); await setup();
    await expect(key(page, "metal:na")).toHaveAttribute("aria-pressed", "true");
    await answer(page, es, tr(es, "The bubbles of hydrogen gas are pink."), false);
    await answer(page, es, label(es, "pink"), true);

    // 3. Magnesium and aluminum in acid.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "liquid:acid")).toHaveAttribute("aria-pressed", "true");
    await key(page, "act").click();
    await key(page, "metal:al").click(); await key(page, "act").click();
    await expect(page.locator("#zsa-mr-bench table").first()).toContainText(s("al", "acid"));
    await answer(page, es, label(es, "acid"), true);

    // 4 and 5. The atoms.
    await next(); await setup();
    await expect(key(page, "set:group")).toHaveAttribute("aria-pressed", "true");
    await answer(page, es, label(es, "distance"), true);
    await next(); await setup();
    await expect(key(page, "set:period")).toHaveAttribute("aria-pressed", "true");
    await answer(page, es, label(es, "charge"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^MRLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Metals Reactivity Lab");
    expect(d.activity.id).toBe(47);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({group: 1, pink: 0, acid: 1, distance: 1, charge: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "Lithium, sodium, potassium", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("longest time to the shortest");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "Sodium, potassium, lithium", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("potassium took 4.2 s, sodium 11.5 s and lithium 50.4 s");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["group", "pink", "acid", "distance"]) { await answer(page, false, label(false, id), true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "It is the largest atom, so its electrons are far from the nucleus.", false);
  await answer(page, false, "It has the fewest core electrons.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("All three have 10 core electrons.");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Metals Reactivity Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Why aluminum reacts slowest: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its trials", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await key(page, "act").click();
  await answer(page, false, label(false, "group"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-mr-bench table").first()).toContainText(s("li", "water"));
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-mr-check")).toBeEmpty();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, tr(es, "Lithium, sodium, potassium"), false);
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
