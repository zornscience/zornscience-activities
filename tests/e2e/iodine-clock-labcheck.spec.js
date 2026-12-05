"use strict";
// Iodine Clock Lab check (?check=1) in the browser: the whole check answered by running the lab at 4× speed, in English
// and Spanish; Show me, Start over, a setup during a run and the teacher checker; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../iodine-clock-lab/model.js");
const data = require("../../iodine-clock-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const Q = id => data.check.questions.find(x => x.id === id).setup;
// The right answers as the lab prints them, worked from the model for each setup.
const RIGHT = {
  dilution: M.concentration(Q("dilution").volume).toFixed(4) + " M",
  half: M.clockTime(Q("half").volume, 22).toFixed(2),
  warm: M.clockTime(4, Q("warm").temp).toFixed(2),
  ice: M.mixtureTemperature(Q("ice").temp).toFixed(1) + " °C",
  challenge: Math.abs(M.clockTime(Q("challenge").volume, 22) - 20).toFixed(2)
};

const SAME = ["mL", "KIO₃", "Na₂S₂O₅", "ZORNSCIENCE", "Find a mixture that turns blue at", "(within ±1.0 s). Try a recipe, observe, and adjust."];

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__icMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js); the lab's volumes, formulas and bench marks, which read the same in both
  // languages; and the two halves of the challenge note, which lab.js rebuilds from one Spanish template.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text, same = ${JSON.stringify(SAME)};
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && same.indexOf(text) < 0 && !/^(ZornScience$|About this activity$|Related lessons$|Mix the solutions |Factors Affecting Reaction Rate$|Chemistry$|5\\.2 Introduction to Rate Law$|AP Chemistry$|[\\d.]+ mL$)/.test(text)) window.__icMissing.push(text);
      return originalText(text, values);
    };`;
    expect(source).toContain("strings = copy.es || {};");
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced !== false) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/iodine-clock-lab/" + query);
  await expect(page.locator("#stopwatch")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__icMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  measure: "Medir KIO₃", water: "Agregar agua desionizada", condition: "Acondicionar la solución A", mix: "Agregar B e iniciar el reloj",
  again: "Preparar otro ensayo", idle: "Mide el yodato de potasio para empezar.", early: n => "Llegó " + n + " s antes", late: n => "Llegó " + n + " s tarde",
  status: n => "Llegó " + n + " s antes. Ajusta tu siguiente mezcla.", score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    measure: "Measure KIO₃", water: "Add DI water", condition: "Condition Solution A", mix: "Add B & start clock",
    again: "Prepare another trial", idle: "Measure the potassium iodate to begin.", early: n => n + " s early", late: n => n + " s late",
    status: n => n + " s early - adjust your next mixture.", score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// The lab's main button, pressed by the name the question uses once it is ready.
async function step(page, name) {
  const action = page.locator("#action");
  await expect(action).toHaveText(name, {timeout: 30000});
  await expect(action).toBeEnabled({timeout: 30000});
  await action.click();
}
// Measure, add water, (condition), add B, at 4× speed. With done, waits for the blue endpoint.
async function run(page, es, conditioned, done = true) {
  const t = T(es);
  await page.locator("#speed").selectOption("4");
  await step(page, t.measure); await step(page, t.water);
  if (conditioned) await step(page, t.condition);
  await step(page, t.mix);
  if (done) await expect(page.locator("#action")).toHaveText(t.again, {timeout: 60000});
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by running the lab (" + lang + ")", async ({page}) => {
    test.setTimeout(180000);
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    expect(await page.locator("#zsa-ic-check").count()).toBe(1);
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator("#status")).toHaveText(t.idle);
      await expect(page.locator("#stopwatch")).toHaveText("0.00");
      await expect(page.locator("#speed")).toHaveValue("1");
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The 2.0 mL preset: [KIO₃] in Solution A. One wrong try first, the stock itself.
    await setup();
    await expect(page.locator('[data-mode="concentration"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#stock-out")).toHaveText("2.0");
    await expect(page.locator("#conc-out")).toHaveText(RIGHT.dilution);
    expect(RIGHT.dilution).toBe("0.0125 M");
    await answer(page, es, "0.1000 M", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "solución concentrada" : "That is the stock");
    await answer(page, es, RIGHT.dilution, true);

    // 2. The same recipe, run to the endpoint.
    await next(); await setup();
    await expect(page.locator("#conc-out")).toHaveText(RIGHT.dilution);
    await run(page, es, false);
    await expect(page.locator("#stopwatch")).toHaveText(RIGHT.half);
    expect(RIGHT.half).toBe("64.00");
    await answer(page, es, RIGHT.half + " s", true);

    // 3. The warm bath. Two wrong tries, then Show me.
    await next(); await setup();
    await expect(page.locator('[data-mode="temperature"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-temp="45"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#stock-out")).toHaveText("4.0");
    await run(page, es, true);
    await expect(page.locator("#stopwatch")).toHaveText(RIGHT.warm);
    await expect(page.locator("#thermometer-out")).toHaveText("38.4 °C");
    expect(RIGHT.warm).toBe("12.17");
    await answer(page, es, "32.00 s", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "temperatura ambiente" : "room-temperature");
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "84.15 s", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. The ice bath: the thermometer once Solution B is in, before the endpoint.
    await next(); await setup();
    await expect(page.locator('[data-temp="5"]')).toHaveAttribute("aria-pressed", "true");
    await run(page, es, true, false);
    await expect(page.locator("#mix-volume")).toHaveText("22.4 mL", {timeout: 30000});
    await expect(page.locator("#thermometer-out")).toHaveText(RIGHT.ice);
    expect(RIGHT.ice).toBe("9.9 °C");
    await answer(page, es, RIGHT.ice, true);

    // 5. The challenge with 8.0 mL: the status line. The setup during the ice bath run starts a fresh trial.
    await next(); await setup();
    await expect(page.locator('[data-mode="challenge"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#stock-out")).toHaveText("8.0");
    await run(page, es, false);
    await expect(page.locator("#status")).toHaveText(t.status(RIGHT.challenge));
    await expect(page.locator("#stopwatch")).toHaveText("16.00");
    expect(RIGHT.challenge).toBe("4.00");
    await answer(page, es, t.late(RIGHT.challenge), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "no tarde" : "not late");
    await answer(page, es, t.early(RIGHT.challenge), true);

    // The score and the code: question 1 and 5 wrong first and question 3 shown, the other two right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(2));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^IOLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Iodine Clock");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({dilution: 0, half: 1, warm: 0, ice: 1, challenge: 0});
    expect(d.show).toBe(1);
    // The lab still runs another trial after the Lab check.
    await step(page, t.again);
    await expect(page.locator("#status")).toHaveText(t.idle);
    await finish(page);
  });
}

test("a setup during a run resets it, each wrong choice has its feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  // A run in progress with the default settings, then question 4's setup.
  await page.locator("#speed").selectOption("4");
  await step(page, t.measure); await step(page, t.water); await step(page, t.mix);
  await expect(page.locator("#clock-state")).toHaveText("Running", {timeout: 30000});
  for (let i = 0; i < 3; i++) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#clock-state")).toHaveText("Not started");
  await expect(page.locator("#stopwatch")).toHaveText("0.00");
  await expect(page.locator("#action")).toHaveText(t.measure);
  await expect(page.locator("#action")).toBeEnabled();
  await expect(page.locator("#thermometer-out")).toHaveText("22.0 °C");
  await expect(page.locator("#bath-controls")).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator("#stopwatch")).toHaveText("0.00");
  // Each wrong choice has its own feedback.
  const wrong = {"5.0 °C": "before mixing", "13.5 °C": "simple average", "17.1 °C": "wrong way"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  const other = {
    dilution: {"0.0089 M": "after Solution B", "0.0143 M": "volume of water"},
    half: {"32.00 s": "4.0 mL of stock", "16.00 s": "not a faster one", "128.00 s": "not to its square"},
    warm: {"6.50 s": "doubling rule", "84.15 s": "shorter, not longer"},
    challenge: {"16.00 s early": "stopwatch time", "12.00 s early": "32.00 s time"}
  };
  for (const [label, words] of Object.entries(other.dilution)) { await answer(page, false, label, false); await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words); }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  // All five right on the first try, then paste the code into the checker; wrong tries on other questions are checked on a second pass.
  const right = [RIGHT.dilution, RIGHT.half + " s", RIGHT.warm + " s", RIGHT.ice, t.early(RIGHT.challenge)];
  for (let i = 0; i < 5; i++) {
    await answer(page, false, right[i], true);
    if (i < 4) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  for (const id of ["dilution", "half", "warm", "ice", "challenge"]) {
    for (const [label, words] of Object.entries(other[id] || {})) { await answer(page, false, label, false); await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words); }
    if (id !== "challenge") await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Iodine Clock (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Beat the 20-second clock: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    test.setTimeout(120000);
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "", {reduced: false});
    expect(await page.locator("#zsa-ic-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default 4.0 mL trial, with the full animations, ends at the 32 s reference.
    await expect(page.locator('[data-mode="concentration"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#conc-out")).toHaveText("0.0250 M");
    await expect(page.locator("#speed")).toHaveValue("1");
    await run(page, es, false);
    await expect(page.locator("#stopwatch")).toHaveText("32.00");
    await expect(page.locator("#thermometer-out")).toHaveText("22.0 °C");
    await expect(page.locator("#mix-volume")).toHaveText("22.4 mL");
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Diluir la solución concentrada" : "Diluting the stock");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "0.1000 M", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const first = ["0.1000 M", "32.00 s", "32.00 s", "5.0 °C", T(es).late("4.00")];
      const second = ["0.0089 M", "16.00 s", "6.50 s", "13.5 °C", T(es).early("16.00")];
      for (let i = 0; i < 5; i++) {
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, first[i], false); }
        await answer(page, es, second[i], false);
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
