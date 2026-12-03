"use strict";
// Gas Discharge Tube Lab check (?check=1) in the browser: the whole check answered while doing the lab, in English and
// Spanish; Show me and Start over with the teacher checker; the language switch; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. The unknown tubes and the energy come from the model for run 2026.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const model = require("../../gas-discharge-lab/model.js");
const data = require("../../gas-discharge-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(data.check.seed);
const LIGHT = model.light(model.brightest(RUN.a));

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective)));
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/gas-discharge-lab/" + query);
  await expect(page.locator("#zsa-gd-task-title")).toBeVisible();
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
  neon: () => "Most of its bright lines are orange and red, so together they look red-orange.",
  unknownA: es => tr(es, "Neon"),
  unknownB: es => tr(es, "{p0a} and {p0b}").replace("{p0a}", tr(es, "Hydrogen")).replace("{p0b}", tr(es, "mercury")),
  energy: () => LIGHT.energy.right,
  drop: () => "410 nm, violet, from n = 6"
};
const label = (es, id) => id === "unknownA" || id === "unknownB" || id === "energy" ? RIGHT[id](es) : tr(es, RIGHT[id]());
// Turn on a tube and record every line with Next line and Record this line.
async function recordAll(page, which) {
  if (/zsa-btn--primary/.test(await key(page, "power").getAttribute("class"))) await key(page, "power").click();
  await page.locator("#zsa-gd-marker").fill("400");
  for (const nm of model.wavelengths(RUN, which)) {
    await key(page, "next-line").click();
    await expect(page.locator("#zsa-gd-readout")).toContainText(nm + " nm");
    await key(page, "record").click();
  }
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    expect(RUN).toEqual({seed: 2026, a: "ne", b: ["h", "hg"]});
    await open(page, "?check=1&seed=1234" + (es ? "&lang=es" : ""));
    await expect(page).toHaveURL(/seed=2026/);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + (es ? "de" : "of") + " 5");
    const setup = () => lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Neon, from part 3: Set up the lab opens part 1 with neon chosen and the power off.
    await key(page, "part:3").click();
    await setup();
    await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    await expect(key(page, "part:1")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "gas:ne")).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "power")).toHaveClass(/zsa-btn--primary/);
    await key(page, "power").click();
    await expect(page.locator("#zsa-gd-bench table").first()).toContainText("540, 585, 594");
    await answer(page, es, label(es, "neon"), true);

    // 2. Unknown A, recorded line by line.
    await next(); await setup();
    await expect(key(page, "part:2")).toHaveAttribute("aria-current", "step");
    await expect(key(page, "tube:a")).toHaveAttribute("aria-pressed", "true");
    await recordAll(page, "a");
    await answer(page, es, label(es, "unknownA"), true);

    // 3. Unknown B: a wrong first try names a line the tube does not have.
    await next(); await setup();
    await expect(key(page, "tube:b")).toHaveAttribute("aria-pressed", "true");
    await recordAll(page, "b");
    await answer(page, es, tr(es, "{p1a} and {p1b}").replace("{p1a}", tr(es, "Hydrogen")).replace("{p1b}", tr(es, "helium")), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("447 nm");
    await answer(page, es, label(es, "unknownB"), true);

    // 4 and 5. The energy of 640 nm and hydrogen's biggest drop, with part 3 open.
    await next(); await setup();
    await expect(key(page, "part:3")).toHaveAttribute("aria-current", "step");
    await expect(page.locator("#zsa-gd-task")).toContainText("640 nm");
    await answer(page, es, label(es, "energy"), true);
    await next(); await setup();
    await answer(page, es, label(es, "drop"), true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "4 de 5 correctas al primer intento." : "4 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^GDLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Gas Discharge Tube Lab");
    expect(d.activity.id).toBe(48);
    expect(d.version).toBe("1.0");
    expect(Object.fromEntries(d.stats.map(st => [st.key, st.correct]))).toEqual({neon: 1, unknownA: 1, unknownB: 0, energy: 1, drop: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("Show me after two wrong tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await answer(page, false, "The glass glows red because the tube is hot.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("continuous spectrum");
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, "It gives off only one line, at 640 nm.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("neon has 9 bright lines");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  for (const id of ["neon", "unknownA", "unknownB", "energy"]) { await answer(page, false, label(false, id), true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "656 nm, red, from n = 3", false);
  await answer(page, false, "All four drops are the same size, because they all end on n = 2.", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("they start on different levels");
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Gas Discharge Tube Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("The biggest drop: 0 / 1");
});

test("the language switch rebuilds the Lab check in place and the lab keeps its recorded lines", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await recordAll(page, "a");
  await answer(page, false, label(false, "unknownA"), true);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(/seed=2026/);
  await expect(page).toHaveURL(/check=1/);
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("neón");
  expect(await page.locator(".zsa-labcheck").count()).toBe(1);
  await expect(page.locator("#zsa-gd-bench")).toContainText("693");
  await finish(page);
});

test("without ?check=1 there is no Lab check and the run is the student's own", async ({page}) => {
  await open(page, "?seed=1234");
  await expect(page).toHaveURL(/seed=1234/);
  expect(await page.locator(".zsa-labcheck").count()).toBe(0);
  await expect(page.locator("#zsa-gd-check")).toBeEmpty();
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, tr(es, "The power supply gives off red light."), false);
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
