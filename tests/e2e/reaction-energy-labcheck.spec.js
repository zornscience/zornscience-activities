"use strict";
// Reaction Energy Lab check (?check=1) in the browser: the whole check answered by using the lab, in English and
// Spanish; each wrong choice's feedback, Show me, Start over and the teacher checker; the setup forcing the Chemistry
// course on a page opened in the AP course; the lab's own Check buttons after a setup; the lab without ?check=1; and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations
// and any Lab check text that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../reaction-energy-lab/chem.js");
const data = require("../../reaction-energy-lab/data.js");
const lcModel = require("../../reaction-energy-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const exact = n => n.toFixed(1).replace(/^-/, "−");
const FORMAT = {sig: (n, d) => M.format(n, d || 3), kJ: n => M.format(n / 1000), one: exact};
// Every choice, feedback and title as the page shows it, in each language, worked from the model.
const Q = {};
for (const lang of ["en", "es"]) {
  const text = lang === "es" ? s => Object.hasOwn(ES, s) ? ES[s] : s : s => s;
  Q[lang] = Object.fromEntries(data.check.questions.map(q => {
    const r = lcModel.resolve(q, M, FORMAT, text);
    return [q.id, {title: r.title, choices: Object.fromEntries(r.choices.map(c => [c[0], c[1]])), feedback: r.feedback}];
  }));
}
// The English strings the Lab check asks zsa-i18n.js to translate: none may be missing Spanish.
const CHECK_STRINGS = new Set([].concat(Object.values(data.check.labels),
  ...data.check.questions.map(x => [x.title, x.question, x.explanation, ...x.choices.map(c => c[1]), ...Object.values(x.feedback)])).filter(lcModel.words));

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__reMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text)) window.__reMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/reaction-energy-lab/" + query);
  await expect(page.locator("#zsa-re-check .zsa-labcheck summary")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  const missing = await page.evaluate(() => window.__reMissing);
  expect(missing.filter(s => CHECK_STRINGS.has(s))).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
// The page has two Lab checks (RLC and, for the Cooling curve mode, CCLC); these tests use the RLC one.
const lc = page => page.locator("#zsa-re-check .zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  total: v => "q total = " + v + " kJ", calculator: "Calculadora de tramos", rightHess: "La reacción objetivo y ΔH son correctos.", score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    total: v => "Total q = " + v + " kJ", calculator: "Segment calculator", rightHess: "Target reaction and ΔH are correct.", score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// Σ ΔH on a fresh Hess set: every step at Multiplier 1, none reversed.
const FRESH_HESS = exact(M.combine(M.HESS.c2h2.steps, [1, 1, 1]).dh) + " kJ";
const kJ = label => label.replace(/ kJ$/, "");
const calculator = page => page.locator("#panel-heating > section").filter({has: page.locator("h2", {hasText: /^(Segment calculator|Calculadora de tramos)$/})});

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by using the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), C = id => Q[lang][id].choices;
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Ice warmed through melting: Total q and the Segment calculator. One wrong try first, the melting step only.
    await setup();
    await expect(page.locator("#panel-heating")).toBeVisible();
    await expect(page.locator("#mass")).toHaveValue("15");
    await expect(page.locator("#start")).toHaveValue("-10");
    await expect(page.locator("#heat-total")).toHaveText(t.total(kJ(C("warm").right)));
    expect(C("warm").right).toBe("7.83 kJ");
    await expect(calculator(page)).toContainText("15.0 g × 334 J/g = 5.01 × 10³ J");
    expect(new URL(page.url()).searchParams.get("check")).toBe("1");
    await answer(page, es, C("warm").meltOnly, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(Q[lang].warm.feedback.meltOnly);
    await answer(page, es, C("warm").right, true);
    // The lab's own heating Check still works after the setup.
    await page.fill("#melt-answer", "0"); await page.fill("#boil-answer", "100");
    await page.locator("#phase-answer").selectOption("BD"); await page.locator("#ke-answer").selectOption("BD");
    await page.locator("#check-heating").click();
    await expect(page.locator("#heating-feedback")).toHaveText(t.correct);

    // 2. Steam condensing: the phase selects and Total q.
    await next(); await setup();
    await expect(page.locator("#start-phase")).toHaveValue("steam");
    await expect(page.locator("#end-phase")).toHaveValue("liquid");
    await expect(page.locator("#mass")).toHaveValue("25");
    await expect(page.locator("#heat-total")).toHaveText(t.total(kJ(C("steam").right)));
    expect(C("steam").right).toBe("−56.5 kJ");
    await expect(page.locator("#data-table")).toContainText(kJ(C("steam").unit));
    await answer(page, es, C("steam").right, true);

    // 3. Hess's law: Reverse step 1, Multiplier 2 on step 2. Two wrong tries, then Show me.
    await next(); await setup();
    await expect(page.locator("#panel-hess")).toBeVisible();
    await expect(page.locator("#reaction")).toHaveValue("c2h2");
    await expect(page.locator("#reverse-0")).not.toBeChecked();
    await expect(page.locator("#scale-1")).toHaveValue("1");
    await expect(page.locator("#panel-hess .zsa-re-result")).toHaveText("Σ ΔH = " + FRESH_HESS);
    await page.locator("#reverse-0").check();
    await page.locator("#scale-1").fill("2"); await page.locator("#scale-1").press("Tab");
    await expect(page.locator("#panel-hess .zsa-re-result")).toHaveText("Σ ΔH = " + C("hess").right);
    expect(C("hess").right).toBe("226.8 kJ");
    const target = M.equation(M.HESS.c2h2.target);
    await expect(page.locator("#panel-hess .zsa-re-equation").filter({hasText: new RegExp("^" + escape(target) + "$")})).toHaveCount(2);
    await answer(page, es, C("hess").noRev, false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, C("hess").noMult, false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
    // The lab's own Hess Check still works.
    await page.fill("#hess-answer", "226.8");
    await page.locator("#check-hess").click();
    await expect(page.locator("#hess-feedback")).toHaveText(t.rightHess);

    // 4. Bond enthalpies: the student's tallies, then the lab's Check, then the ΔH line.
    await next(); await setup();
    await expect(page.locator("#reaction")).toHaveValue("ch4");
    for (const id of ["broken-0", "broken-1", "broken-2", "broken-3", "formed-0", "formed-1", "formed-2", "formed-3"]) await expect(page.locator("#" + id)).toHaveValue("0");
    for (const [id, n] of [["broken-0", 4], ["broken-1", 2], ["formed-2", 2], ["formed-3", 4]]) await page.locator("#" + id).fill(String(n));
    await page.locator("#check-bonds").click();
    await expect(page.locator("#bonds-feedback")).toHaveText(t.correct);
    await expect(page.locator("#panel-bonds .zsa-re-result")).toHaveText("ΔH = 2.642 × 10³ − 3.450 × 10³ = " + C("bonds").right);
    expect(C("bonds").right).toBe("−808 kJ");
    await expect(page.locator("#panel-bonds")).toContainText(kJ(C("bonds").measured) + " kJ");
    await answer(page, es, C("bonds").right, true);

    // 5. Dissolving KOH: a prediction, Start process, then the Data table.
    await next(); await setup();
    await expect(page.locator("#start-process")).toBeDisabled();
    await expect(page.locator("#panel-process")).not.toContainText("34.5");
    await page.locator("#process-prediction").selectOption("exothermic");
    await page.locator("#start-process").click();
    await expect(page.locator("#data-table")).toContainText(exact(M.PROCESSES.koh.start) + " °C → " + exact(M.PROCESSES.koh.end) + " °C");
    await expect(page.locator("#panel-process .zsa-re-result")).toHaveText(es ? "exotérmico" : "exothermic");
    await answer(page, es, C("koh").right, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^RLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Reaction Energy");
    expect(d.activity.id).toBe(28);
    expect(d.version).toBe("1.3");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({warm: 0, steam: 1, hess: 0, bonds: 1, koh: 1});
    expect(d.show).toBe(1);
    expect(await page.locator("#zsa-re-check").count()).toBe(1);
    await finish(page, es);
  });
}

test("on a page opened in the AP course, the setup switches to Chemistry numbers and kJ", async ({page}) => {
  await open(page, "?check=1");
  await expect(page.locator("#tab-diagram")).toHaveText("Energy diagram");
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await expect(page.locator("#heat-total")).toHaveText("Total q = 7.83 kJ");
  await expect(calculator(page)).toContainText("15.0 g × 334 J/g");
  await expect(calculator(page)).not.toContainText("18.02 g/mol");
  await expect(page.locator("#tab-diagram")).toHaveText("PE diagram");
  await expect(page.locator("#tab-heating")).toHaveAttribute("aria-selected", "true");
  const url = new URL(page.url());
  expect(url.searchParams.get("mode")).toBe("heating");
  expect(url.searchParams.get("check")).toBe("1");
  // Hess in Chemistry prints kJ, not kJ/mol rxn.
  for (let i = 0; i < 2; i++) await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await expect(page.locator("#panel-hess .zsa-re-result")).toHaveText("Σ ΔH = " + FRESH_HESS);
  expect(FRESH_HESS).toBe("−1978.9 kJ");
  // A setup during a running process stops it: the pending result never appears.
  await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await page.locator("#process-prediction").selectOption("endothermic");
  await page.locator("#start-process").click();
  await lc(page).getByRole("button", {name: "Set up the lab", exact: true}).click();
  await page.waitForTimeout(1000);
  await expect(page.locator("#panel-process .zsa-re-result")).toHaveText("Before the process");
  await expect(page.locator("#process-prediction")).toHaveValue("");
  await finish(page, false);
});

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false), ids = data.check.questions.map(x => x.id);
  for (const [i, id] of ids.entries()) {
    if (i) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
    for (const key of Object.keys(Q.en[id].feedback)) {
      await answer(page, false, Q.en[id].choices[key], false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText(Q.en[id].feedback[key] + " Try again.");
    }
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  for (const [i, id] of ids.entries()) {
    if (i) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
    await answer(page, false, Q.en[id].choices.right, true);
  }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page, false);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Reaction Energy (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Dissolving KOH: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-re-check").count()).toBe(1);
    expect(await page.locator("#zsa-re-check .zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default mode and course, and the lab's own Check before and after opening the Lab check.
    await expect(page.locator("#tab-diagram")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#tab-diagram")).toHaveText(es ? "Diagrama de energía" : "Energy diagram");
    await expect(page.locator("#diagram-readout")).toBeHidden();
    await page.locator("#check-diagram").click();
    await expect(page.locator("#diagram-readout")).toContainText("ΔH = 60.0");
    await expect(page.locator("#diagram-readout")).toContainText("kJ/mol");
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(Q[lang].warm.title);
    await expect(page.locator("#tab-diagram")).toHaveAttribute("aria-selected", "true");
    expect(new URL(page.url()).searchParams.get("check")).toBeNull();
    await finish(page, es);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es", ids = data.check.questions.map(x => x.id);
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, Q[lang].warm.choices.noMelt, false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      // The choices keep the shared layout: radio and text on one row, not the lab's stacked label style.
      expect(await lc(page).locator(".zsa-labcheck-choice").first().evaluate(n => getComputedStyle(n).display)).toBe("flex");
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      for (let i = 0; i < 5; i++) {
        const c = Q[lang][ids[i]].choices, wrong = Object.keys(c).filter(k => k !== "right");
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, c[wrong[0]], false); }
        await answer(page, es, c[wrong[1]], false);
        await lc(page).getByRole("button", {name: T(es).show, exact: true}).click();
      }
      await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(T(es).score(0));
      const box = await lc(page).locator(".zsa-labcheck-code").boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways with the code").toBe(true);
      await axe(page, width + " " + lang + " code");
      await finish(page, es);
    });
  }
}
