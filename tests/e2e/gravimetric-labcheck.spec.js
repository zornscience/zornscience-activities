"use strict";
// Gravimetric Analysis Lab check (GRLC) in the browser: the whole check answered while doing the lab, in English and
// Mexican Spanish, with the balance reading after each press compared with the right choice; every wrong choice and its
// feedback, Show me, Start over and the teacher checker; the lab without ?check=1 (closed section, the procedure and
// its readings unchanged); and layout, 44 px targets and axe at phone and laptop sizes. Every test fails on console
// errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no
// Mexican Spanish. The numbers come from the lab's model (model.js) through labcheck.js, as on the page.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../gravimetric-lab/model.js");
const adapter = require("../../gravimetric-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {loadData} = require("../support/load-data");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const FORMAT = {g3: v => v.toFixed(3), mol5: v => v.toFixed(5), mm2: v => v.toFixed(2)};
const QUESTIONS = loadData("gravimetric-lab/data.js").check.questions;
// The choice labels for each question, by choice value, from the model (the same in both languages: numbers and units).
const LABELS = QUESTIONS.map(q => Object.fromEntries(adapter.resolve(q, model, FORMAT).choices.map(c => [c[0], c[1]])));
const NA = adapter.values(model, FORMAT, "Na"), K = adapter.values(model, FORMAT, "K");
// Static text in index.html that zsa-i18n.js looks up and leaves as it is, from before the Lab check: formulas, the
// license, two readouts lab.js rewrites with a template at once, and the About intro, which carries its own Spanish.
const UNCHANGED = new Set(["Unknown A", "M₂CO₃", "CaCl₂", "125 mL", "STEP 01 / 23", "Ca²⁺(aq) + CO₃²⁻(aq)", "→ CaCO₃(s)", "CC BY-NC-SA 4.0",
  "Dissolve an unknown metal carbonate, form a precipitate, then filter, dry and weigh it. Use the mass of the precipitate to identify the metal."]);

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__gvMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Chemistry$)/.test(text)) window.__gvMissing.push(text);
      return originalText(text, values);
    };`;
    expect(source).toContain("strings = copy.es || {};");
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  if (opts.clock !== false) await page.clock.install();
  await page.goto("/gravimetric-lab/" + query);
  await expect(page.locator("#zsa-gv-check summary")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect((await page.evaluate(() => window.__gvMissing)).filter(text => !UNCHANGED.has(text))).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator("#zsa-gv-check");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  unknownA: "Muestra desconocida A", unknownB: "Muestra desconocida B", score: n => n + " de 5 correctas al primer intento.", step20: "PASO 20 / 23", step1: "PASO 01 / 23",
  cool: "Enfría y pesa papel + sólido", dry: "Seca, enfría y vuelve a pesar"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    unknownA: "Unknown A", unknownB: "Unknown B", score: n => n + " of 5 right on the first try.", step20: "STEP 20 / 23", step1: "STEP 01 / 23",
    cool: "Cool & weigh paper + solid", dry: "Dry, cool & reweigh"};
async function answer(page, es, label, ok) {
  await lc(page).getByRole("radio", {name: label, exact: true}).check();
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// One press of the lab's action button: wait for it to be ready, press it, let the step finish (at most 1.8 s).
async function press(page) {
  const action = page.locator("#action");
  await expect(action).toBeEnabled();
  await action.click();
  await expect(action).toBeDisabled();
  await page.clock.fastForward(2000);
  await expect(action).toBeEnabled();
  return page.locator("#balance-display").textContent();
}
async function setup(page, es) {
  const button = lc(page).getByRole("button", {name: T(es).setup, exact: true});
  await button.click();
  await expect(button).toBeFocused();
}
const next = (page, es) => lc(page).getByRole("button", {name: T(es).next, exact: true}).click();

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab, gives a valid GRLC code (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    if (es) await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
    await expect(lc(page).locator("details")).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    // ?check=1 alone changes nothing in the lab.
    await expect(page.locator("#sample")).toHaveText(t.unknownA);
    await expect(page.locator("#step-counter")).toHaveText(t.step1);

    // 1. Mass by difference: the 3rd press weighs the empty crucible, the 7th the crucible + carbonate. One wrong try first.
    await setup(page, es);
    await expect(page.locator("#sample")).toHaveText(t.unknownA);
    const q1 = [];
    for (let i = 0; i < 7; i++) q1.push(await press(page));
    expect(q1).toEqual(["0.000 g", "0.000 g", "18.642 g", "0.000 g", "0.000 g", "0.000 g", "20.642 g"]);
    expect(q1[2]).toBe(LABELS[0].empty); expect(q1[6]).toBe(LABELS[0].total);
    await answer(page, es, LABELS[0].total, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "Esa es la lectura del crisol y el carbonato juntos." : "That is the reading for the crucible and the carbonate together.");
    await answer(page, es, LABELS[0].right, true);
    expect(LABELS[0].right).toBe("2.000 g");
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "El carbonato es la diferencia: 20.642 - 18.642 = 2.000 g." : "The carbonate is the difference: 20.642 - 18.642 = 2.000 g.");

    // 2. Constant mass: the setup leaves 19 steps done; the question names the two buttons the student presses.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#step-counter")).toHaveText(t.step20);
    await expect(page.locator("#action")).toHaveText(t.cool);
    await expect(lc(page).locator("legend")).toContainText(t.cool);
    const first = await press(page);
    await expect(page.locator("#action")).toHaveText(t.dry);
    const second = await press(page);
    expect([first, second]).toEqual([NA.first + " g", NA.constant + " g"]);
    expect((parseFloat(first) - parseFloat(second)).toFixed(3) + " g").toBe(LABELS[1].right);
    await answer(page, es, LABELS[1].right, true);

    // 3. Mass of the precipitate: 3 presses, the last two readings match.
    await next(page, es); await setup(page, es);
    await expect(lc(page).locator("legend")).toContainText("0.598 g");
    const q3 = [await press(page), await press(page), await press(page)];
    expect(q3).toEqual(["2.519 g", "2.487 g", "2.487 g"]);
    expect((parseFloat(q3[2]) - 0.598).toFixed(3) + " g").toBe(LABELS[2].right);
    await answer(page, es, LABELS[2].right, true);

    // 4. Moles from the 1 to 1 mole ratio.
    await next(page, es); await setup(page, es);
    const q4 = [await press(page), await press(page), await press(page)];
    expect(q4[2]).toBe(NA.constant + " g");
    expect(((parseFloat(q4[2]) - 0.598) / 100.09).toFixed(5) + " mol").toBe(LABELS[3].right);
    await answer(page, es, LABELS[3].right, true);

    // 5. Identify the unknown: Unknown B (potassium carbonate). Reveal the unknown is not pressed.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#sample")).toHaveText(t.unknownB);
    const q5 = [await press(page), await press(page), await press(page)];
    expect(q5).toEqual([K.first + " g", K.constant + " g", K.constant + " g"]);
    expect(q5).toEqual(["2.078 g", "2.046 g", "2.046 g"]);
    expect((2 / ((parseFloat(q5[2]) - 0.598) / 100.09)).toFixed(2) + " g/mol").toBe(LABELS[4].right);
    await expect(page.locator("#identity")).toHaveText("");
    await answer(page, es, LABELS[4].right, true);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "la muestra desconocida B es carbonato de potasio." : "Unknown B is potassium carbonate.");

    // The score and the code: question 1 was wrong first, the other four right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(4));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^GRLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Gravimetric Analysis");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({mass: 0, constant: 1, precip: 1, moles: 1, identify: 1});
    expect(d.show).toBe(0);
    expect(await page.evaluate(() => document.querySelectorAll("#zsa-gv-check").length)).toBe(1);
    await finish(page);
  });
}

test("every wrong choice gives its own feedback, Show me after two misses, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  for (let i = 0; i < QUESTIONS.length; i++) {
    const q = QUESTIONS[i], resolved = adapter.resolve(q, model, FORMAT);
    await expect(lc(page).locator("legend")).toHaveText(resolved.question);
    const wrong = resolved.choices.filter(c => c[2]);
    for (let w = 0; w < wrong.length; w++) {
      await answer(page, false, wrong[w][1], false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText(resolved.feedback[wrong[w][2]] + " Try again.");
      await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeVisible({visible: w > 0});
    }
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("Answer shown. " + resolved.explanation);
    await expect(lc(page).locator(".zsa-labcheck-choice").filter({hasText: "Correct answer"})).toContainText(LABELS[i].right);
    if (i < QUESTIONS.length - 1) await next(page, false);
  }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(0));
  const shown = codes.decode(await lc(page).locator(".zsa-labcheck-code").inputValue(), 8191);
  expect(shown.status).toBe("valid"); expect(shown.show).toBe(5);
  // Start over clears every answer; then a run with Show me on the last question only.
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator(".zsa-labcheck-completion")).toHaveCount(0);
  for (let i = 0; i < 4; i++) { await answer(page, false, LABELS[i].right, true); await next(page, false); }
  await answer(page, false, LABELS[4].noPaper, false);
  await answer(page, false, LABELS[4].half, false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(4));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Gravimetric Analysis (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Identify the unknown: 0 / 1");
  await expect(row).toContainText("Mass by difference: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is a closed section and the lab runs as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    await expect(lc(page).locator("details")).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("fieldset")).toHaveCount(0);
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    expect(await page.evaluate(() => {
      const mount = document.getElementById("zsa-gv-check");
      return [mount.previousElementSibling.className, mount.nextElementSibling.className, document.querySelectorAll("#zsa-gv-check").length];
    })).toEqual(["workspace", "model-note", 1]);
    // The lab as before: Unknown A, step 1, the balance at zero and no answer fields.
    await expect(page.locator("#sample")).toHaveText(t.unknownA);
    await expect(page.locator("#step-counter")).toHaveText(t.step1);
    await expect(page.locator("#balance-display")).toHaveText("0.000 g");
    await expect(page.locator("input:not([readonly]),textarea")).toHaveCount(0);
    const readings = [];
    for (let step = 0; step < 22; step++) {
      const r = await press(page);
      if ([2, 6, 10, 19, 20, 21].includes(step)) readings.push(r);
    }
    expect(readings).toEqual(["18.642 g", "20.642 g", "0.598 g", "2.519 g", "2.487 g", "2.487 g"]);
    await page.locator("#action").click();
    await page.clock.fastForward(500);
    await expect(page.locator("#action")).toBeHidden();
    await page.locator("#reveal").click();
    await expect(page.locator("#identity")).toHaveText(es
      ? "Carbonato de sodio (Na₂CO₃). El modelo produce 1.889 g de CaCO₃; la masa molar deducida es aproximadamente 105.99 g/mol."
      : "Sodium carbonate (Na₂CO₃). The model yields 1.889 g CaCO₃; the inferred molar mass is approximately 105.99 g/mol.");
    // Opening the section shows question 1 and changes nothing in the lab.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("legend")).toBeVisible();
    await expect(page.locator("#identity")).not.toHaveText("");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout, 44 px targets and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, LABELS[0].sum, false);
      await answer(page, es, LABELS[0].empty, false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-gv-check button, #zsa-gv-check summary, #zsa-gv-check .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code fits too.
      await lc(page).getByRole("button", {name: T(es).show, exact: true}).click();
      for (let i = 1; i < 5; i++) { await next(page, es); await answer(page, es, LABELS[i].right, true); }
      await expect(lc(page).locator(".zsa-labcheck-code")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways with the code").toBe(true);
      const code = await lc(page).locator(".zsa-labcheck-code").boundingBox();
      expect(code.height).toBeGreaterThanOrEqual(44);
      await axe(page, width + " " + lang + " code");
      await finish(page);
    });
  }
}
