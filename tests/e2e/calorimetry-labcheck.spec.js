"use strict";
// Calorimetry & Enthalpy Lab check (?check=1) in the browser: the whole check answered by running the lab, in English
// and Spanish; Show me, Start over, a setup during a run and the teacher checker; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../calorimetry-lab/model.js");
const data = require("../../calorimetry-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const Q = id => data.check.questions.find(x => x.id === id).setup;
const metal = s => M.metal(s.mass, Number(s.metal), s.hot, s.water, s.initial);
const ACID = Q("acid"), ACID_FINAL = M.neutral(ACID.av, ACID.ac, ACID.bv, ACID.bc, ACID.initial).final;
// The right answers as the lab prints them, worked from the model for each setup.
const RIGHT = {
  balance: metal(Q("balance")).toFixed(2) + " °C",
  sign: (metal(Q("sign")) - Q("sign").hot).toFixed(3) + " °C",
  mass: (metal(Q("mass")) - Q("mass").initial).toFixed(3) + " °C",
  acid: ACID_FINAL.toFixed(2) + " °C",
  cold: metal(Q("cold")).toFixed(2) + " °C"
};

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__calMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), the formula q = mcΔT, and the placeholder time that lab.js replaces at once.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|q = mcΔT$|0\\.0 simulated s$|About this activity$|Related lessons$|Drop heated metals |Calorimetry$|Chemistry$|6\\.4 Heat Capacity and Calorimetry$|AP Chemistry$)/.test(text)) window.__calMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/calorimetry-lab/" + query);
  await expect(page.locator("#thermometer")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__calMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  metalStart: "Coloca el metal e inicia", acidStart: "Mezcla las soluciones e inicia", final: "Ir a la lectura final", water: "Agua", metal: "Metal",
  idle: "Prepara un experimento y luego inícialo.", score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    metalStart: "Place metal & start", acidStart: "Mix solutions & start", final: "Go to final reading", water: "Water", metal: "Metal",
    idle: "Set up an experiment, then start the run.", score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// The lab's own buttons, by the names the questions use.
async function run(page, es, acid) {
  await page.getByRole("button", {name: acid ? T(es).acidStart : T(es).metalStart, exact: true}).click();
  await page.getByRole("button", {name: T(es).final, exact: true}).click();
  await expect(page.locator("#cal-measurements table")).toBeVisible();
}
// The ΔT cell of a row in the Measured temperatures table.
const delta = (page, row) => page.locator("#cal-measurements tbody tr").filter({has: page.locator("th", {hasText: new RegExp("^" + row + "$")})}).locator("td").nth(2);

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by running the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator("#cal-status")).toHaveText(t.idle);
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Copper into water. One wrong try first, the midpoint of the two temperatures.
    await setup();
    await run(page, es, false);
    await expect(page.locator("#thermometer")).toHaveText(RIGHT.balance);
    expect(RIGHT.balance).toBe("24.99 °C");
    await answer(page, es, "56.00 °C", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "punto medio" : "midpoint");
    await answer(page, es, RIGHT.balance, true);

    // 2. The same run again: the setup clears the last run, then the Metal row of the table.
    await next(); await setup();
    await expect(page.locator("#cal-measurements")).toBeEmpty();
    await run(page, es, false);
    await expect(delta(page, t.metal)).toHaveText(RIGHT.sign.replace(" °C", ""));
    expect(RIGHT.sign).toBe("-65.009 °C");
    await answer(page, es, RIGHT.sign, true);

    // 3. Twice the copper: the Water row. Two wrong tries, then Show me.
    await next(); await setup();
    await expect(page.locator("#mass")).toHaveValue("100");
    await run(page, es, false);
    await expect(delta(page, t.water)).toHaveText(RIGHT.mass.replace(" °C", ""));
    expect(RIGHT.mass).toBe("5.730 °C");
    await answer(page, es, "5.982 °C", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "2.991 °C", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Acid and base: the setup switches the experiment and the start button.
    await next(); await setup();
    await expect(page.locator("#experiment")).toHaveValue("acid");
    await expect(page.locator("#acid-fields")).toBeVisible();
    await expect(page.locator("#bc")).toHaveValue("0.8");
    await run(page, es, true);
    await expect(page.locator("#thermometer")).toHaveText(RIGHT.acid);
    expect(RIGHT.acid).toBe("26.38 °C");
    await answer(page, es, RIGHT.acid, true);

    // 5. Iron colder than the water: back to the metal experiment.
    await next(); await setup();
    await expect(page.locator("#experiment")).toHaveValue("metal");
    await expect(page.locator("#metal")).toHaveValue("0.449");
    await run(page, es, false);
    await expect(page.locator("#thermometer")).toHaveText(RIGHT.cold);
    await expect(delta(page, t.water)).toHaveText("-0.611");
    expect(RIGHT.cold).toBe("21.39 °C");
    await answer(page, es, RIGHT.cold, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^CALC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Calorimetry & Enthalpy");
    expect(d.version).toBe("1.4");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({balance: 0, sign: 1, mass: 0, acid: 1, cold: 1});
    expect(d.show).toBe(1);
    // The lab's own calculation check still works after the Lab check: iron's specific heat from the last run.
    await page.fill("#cal-answer", "0.449");
    await page.locator("#check-answer").click();
    await expect(page.locator("#answer-feedback")).toContainText(es ? "Tu cálculo coincide con el balance de energía" : "Your calculation matches the energy balance");
    await finish(page);
  });
}

test("a setup during a run resets it, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  // A run in progress with the default settings, then question 4's setup.
  await page.getByRole("button", {name: t.metalStart, exact: true}).click();
  await expect(page.locator("#cal-finish")).toBeEnabled();
  for (let i = 0; i < 3; i++) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#cal-finish")).toBeDisabled();
  await expect(page.locator("#start-cal")).toBeEnabled();
  await expect(page.locator("#start-cal")).toHaveText(t.acidStart);
  await expect(page.locator("#av")).toBeEnabled();
  await expect(page.locator("#thermometer")).toHaveText("22.00 °C");
  await expect(page.locator("#cal-status")).toHaveText(t.idle);
  // Each wrong choice has its own feedback.
  const wrong = {"30.22 °C": "in excess", "34.60 °C": "adds the moles", "17.62 °C": "does not cool"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["balance", "sign", "mass", "acid"]) { await answer(page, false, RIGHT[id], true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, RIGHT.cold, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Calorimetry & Enthalpy (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("A metal colder than the water: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-cal-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default setup, a run and the lab's own calculation check.
    await expect(page.locator("#experiment")).toHaveValue("metal");
    await expect(page.locator("#mass")).toHaveValue("50");
    await expect(page.locator("#thermometer")).toHaveText("22.00 °C");
    await run(page, es, false);
    await expect(page.locator("#thermometer")).toHaveText(RIGHT.balance);
    await page.fill("#cal-answer", "0.385");
    await page.locator("#check-answer").click();
    await expect(page.locator("#answer-feedback")).toContainText(es ? "Tu cálculo coincide con el balance de energía" : "Your calculation matches the energy balance");
    await expect(page.locator("#comparison-body tr")).toHaveCount(1);
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Cobre caliente en agua" : "Heated copper in water");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, "90.00 °C", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      for (let i = 0; i < 5; i++) {
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, "-2.991 °C|5.982 °C|30.22 °C|22.61 °C".split("|")[i - 1], false); }
        await answer(page, es, ["56.00 °C", "65.009 °C", "2.991 °C", "17.62 °C", "16.00 °C"][i], false);
        await lc(page).getByRole("button", {name: T(es).show, exact: true}).click();
      }
      await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(T(es).score(0));
      const box = await lc(page).locator(".zsa-labcheck-code").boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways with the code").toBe(true);
      await axe(page, width + " " + lang + " code");
      await finish(page);
    });
  }
}
