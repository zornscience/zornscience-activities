"use strict";
// Solutions Lab check (?check=1) in the browser: the whole check answered by using the lab, in English and Spanish;
// Show me, Start over, setups that clear a finished solution or a beaker, and the teacher checker; the lab without
// ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors,
// CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from
// the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../solutions-lab/chem.js");
const data = require("../../solutions-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const Q = id => data.check.questions.find(x => x.id === id);
// The right answers as the lab prints them, worked from the model for each setup and its steps.
function curve(id) {
  const s = Q(id).setup, steps = Q(id).steps;
  let b = M.newBeaker(s.solute, s.temp);
  while (b.added < steps.add) b = M.beaker(b, "add", 10, false);
  return M.beaker(b, "temp", steps.temp, false);
}
const RIGHT = {
  molarity: M.make("kcl", 5, 250, false).displayed + " M",
  water: M.make("nacl", 58.44, 1000, true).displayed + " M",
  dilute: M.dilute({id: "nacl", molarity: 4, digits: 3}, 25, 250, 4, 4).displayed + " M",
  cooling: curve("cooling").crystals.toFixed(1) + " g",
  gas: curve("gas").escaped.toFixed(1) + " g"
};
// The About this activity section carries its own Spanish (tools/build-about.js), so its strings are not in data.js.
const about = require("../../tools/about-data.js").about("solutions-lab", "en");
const ABOUT = [about.heading, about.intro, about.lessonsHeading].concat(about.lessons.flatMap(l => [l.title, l.course]));
const NOT_WORDS = ["ZornScience", "CC BY-NC-SA 4.0", "2.00 M NaCl", "1.00 M CuSO₄", "4.00 M NaCl"];

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__solMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish, except the About section, the brand, the license and the preset
  // stock names (formulas and numbers only), as in tests/e2e/solutions-lab.spec.js.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text, skip = ${JSON.stringify(NOT_WORDS.concat(ABOUT))};
    api.text = function (text, values) {
      if (/[A-Za-z]{3}/.test(text) && !Object.hasOwn(strings, text) && skip.indexOf(text) < 0) window.__solMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/solutions-lab/" + query);
  await expect(page.locator("#balance")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__solMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    score: n => n + " of 5 right on the first try."};
// The lab's own words in the page language.
const L = (es, english) => es ? ES[english] : english;
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// A lab button by the name the questions use, pressed n times.
async function press(page, es, english, n = 1) {
  const b = page.getByRole("button", {name: L(es, english), exact: true});
  for (let i = 0; i < n; i++) await b.click();
}
// One row of a readout list, by its label.
const row = (page, list, es, english) => page.locator("#" + list + " div").filter({has: page.locator("dt", {hasText: new RegExp("^" + escape(L(es, english)) + "$")})}).locator("dd");
// Make a Solution after the setup: tare, Set mass, transfer, swirl, fill to the line (unless the water demo), mix.
async function make(page, es, water) {
  await press(page, es, "Place weigh boat and tare");
  await press(page, es, "Set mass");
  await press(page, es, "Transfer solute to flask");
  await press(page, es, "Add water partway and swirl");
  if (!water) {
    await press(page, es, "Big squirt", 3);
    await press(page, es, "Single drop", 20);
    await expect(page.locator("#make-meniscus")).toHaveAttribute("aria-label", L(es, "Bottom of the meniscus is on the fill line."));
  }
  await press(page, es, "Stopper and invert to mix");
}
// Solubility Curves after the setup: Add 10 g presses, then the Temperature slider (filled, or with the arrow keys).
async function solubility(page, id, keys) {
  const s = Q(id).setup, steps = Q(id).steps;
  for (let i = 0; i < steps.add / 10; i++) await page.locator("#add-ten").click();
  if (keys) {
    await page.locator("#temperature").focus();
    const key = steps.temp > s.temp ? "ArrowRight" : "ArrowLeft";
    for (let i = 0; i < Math.abs(steps.temp - s.temp); i++) await page.keyboard.press(key);
  } else await page.locator("#temperature").fill(String(steps.temp));
  await expect(page.locator("#temperature-value")).toHaveText(steps.temp + " °C");
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by using the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. KCl in the 250.0 mL flask. One wrong try first, the moles.
    await setup();
    await expect(page.locator("#panel-make")).toBeVisible();
    await expect(page.locator("#make-solute")).toHaveValue("kcl");
    await expect(page.locator("#make-flask")).toHaveValue("250");
    await expect(page.locator("#typed-mass")).toHaveValue("5.00");
    await make(page, es, false);
    await expect(page.locator("#balance")).toHaveText("5.00 g");
    await expect(row(page, "make-readouts", es, "Molarity (M)")).toHaveText(RIGHT.molarity.replace(" M", ""));
    await expect(row(page, "make-readouts", es, "Moles of solute (mol)")).toHaveText("0.0671");
    expect(RIGHT.molarity).toBe("0.268 M");
    await answer(page, es, "0.0671 M", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "Esos son los moles de KCl" : "That is the moles of KCl");
    await answer(page, es, RIGHT.molarity, true);

    // 2. The water demonstration: the setup clears the finished solution and checks Measure 1.00 L of water instead.
    await next(); await setup();
    await expect(page.locator("#make-results")).toBeHidden();
    await expect(page.locator("#balance")).toHaveText("0.00 g");
    await expect(page.locator("#make-flask")).toHaveValue("1000");
    await expect(page.locator("#water-demo")).toBeChecked();
    await make(page, es, true);
    await expect(row(page, "make-readouts", es, "Volume (L)")).toHaveText("1.0200");
    await expect(row(page, "make-readouts", es, "Molarity (M)")).toHaveText(RIGHT.water.replace(" M", ""));
    expect(RIGHT.water).toBe("0.9804 M");
    await answer(page, es, RIGHT.water, true);

    // 3. Dilute 25.00 mL of 4.00 M NaCl to 250.0 mL. Two wrong tries, then Show me.
    await next(); await setup();
    await expect(page.locator("#panel-dilute")).toBeVisible();
    await expect(page.locator("#stock")).toHaveValue("nacl-4");
    await expect(page.locator("#pipet")).toHaveValue("25");
    await expect(page.locator("#dilute-flask")).toHaveValue("250");
    await press(page, es, "Measure and transfer V₁");
    await press(page, es, "Big squirt", 15);
    await press(page, es, "Stopper and invert to mix");
    await expect(page.locator("#dilute-equation")).toHaveText("4.00 M × 25.00 mL = M₂ × 250.0 mL → M₂ = 0.400 M");
    await expect(row(page, "dilute-readouts", es, "Molarity (M)")).toHaveText(RIGHT.dilute.replace(" M", ""));
    await expect(row(page, "dilute-readouts", es, "Moles before (mol)")).toHaveText("0.100");
    await expect(row(page, "dilute-readouts", es, "Water added (mL)")).toHaveText("225.0");
    expect(RIGHT.dilute).toBe("0.400 M");
    await answer(page, es, "0.444 M", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "40.0 M", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. NaNO₃ cooled from 60 °C to 20 °C.
    await next(); await setup();
    await expect(page.locator("#panel-solubility")).toBeVisible();
    await expect(page.locator("#curve-solute")).toHaveValue("nano3");
    await expect(page.locator("#temperature-value")).toHaveText("60 °C");
    await expect(page.locator("#gentle")).not.toBeChecked();
    await solubility(page, "cooling", es);
    await expect(row(page, "curve-readouts", es, "Mass added (g)")).toHaveText("100.0");
    await expect(row(page, "curve-readouts", es, "Crystals formed (g)")).toHaveText(RIGHT.cooling.replace(" g", ""));
    await expect(row(page, "curve-readouts", es, "Solution state")).toHaveText(L(es, "saturated"));
    expect(RIGHT.cooling).toBe("12.0 g");
    await answer(page, es, RIGHT.cooling, true);

    // 5. NH₃ (gas) warmed from 20 °C to 40 °C: the setup starts a fresh beaker.
    await next(); await setup();
    await expect(page.locator("#curve-solute")).toHaveValue("nh3");
    await expect(row(page, "curve-readouts", es, "Mass added (g)")).toHaveText("0.0");
    await solubility(page, "gas", !es);
    await expect(row(page, "curve-readouts", es, "Gas escaped (g)")).toHaveText(RIGHT.gas.replace(" g", ""));
    await expect(row(page, "curve-readouts", es, "Dissolved (g)")).toHaveText("34.0");
    expect(RIGHT.gas).toBe("16.0 g");
    await answer(page, es, RIGHT.gas, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^SOLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.id).toBe(37);
    expect(d.activity.name).toBe("Solutions Lab");
    expect(d.version).toBe("1.1");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({molarity: 0, water: 1, dilute: 0, cooling: 1, gas: 1});
    expect(d.show).toBe(1);
    // The lab's own Challenges still work after the Lab check.
    await page.locator("#tab-challenge").click();
    await page.locator("#challenge-answer-5").fill("54");
    await page.locator("#check-challenge-5").click();
    await expect(page.locator("#challenge-feedback-5")).toContainText(es ? "Correcto." : "Correct.");
    await finish(page);
  });
}

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  // A finished solution, then question 1's setup starts Make a Solution over.
  await page.locator("#tare").click(); await page.locator("#set-mass").click(); await page.locator("#transfer").click();
  await expect(page.locator("#dissolve")).toBeEnabled();
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#tare")).toBeEnabled();
  await expect(page.locator("#dissolve")).toBeDisabled();
  await expect(page.locator("#make-solute")).toBeEnabled();
  const wrong = {"0.0671 M": "moles of KCl", "0.000268 M": "divides by 250.0 mL", "20.0 M": "molar mass, 74.55 g/mol"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  // Question 5's wrong choices.
  for (let i = 0; i < 4; i++) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  const gas = {"0.0 g": "less soluble in warm water", "34.0 g": "still dissolved at 40 °C", "50.0 g": "all of the NH₃ you added"};
  for (const [label, words] of Object.entries(gas)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["molarity", "water", "dilute", "cooling"]) { await answer(page, false, RIGHT[id], true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, RIGHT.gas, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const result = page.locator("#zsa-chk-body tr");
  await expect(result).toContainText("Valid");
  await expect(result).toContainText("Solutions Lab (Lab check)");
  await expect(result).toContainText("5 of 5 right on the first try.");
  await expect(result).toContainText("Gas solubility and temperature: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-sol-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default setup, a finished solution and the lab's own Start over, which keeps its own words.
    await expect(page.locator("#make-solute")).toHaveValue("nacl");
    await expect(page.locator("#make-flask")).toHaveValue("250");
    await expect(page.locator("#typed-mass")).toHaveValue("1.46");
    await make(page, es, false);
    await expect(row(page, "make-readouts", es, "Molarity (M)")).toHaveText("0.0999");
    await expect(page.locator("#make-reset")).toHaveText(es ? "Volver a empezar" : "Start over");
    await expect(page.locator("#data-body tr")).toHaveCount(1);
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Molaridad de una solución" : "Molarity of a solution");
    await expect(lc(page).getByRole("button", {name: t.restart, exact: true})).toBeVisible();
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, "20.0 M", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrong = [["0.0671 M", "0.000268 M"], ["1.000 M", "1.0200 M"], ["0.100 M", "0.444 M"], ["36.0 g", "88.0 g"], ["0.0 g", "34.0 g"]];
      for (let i = 0; i < 5; i++) {
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, wrong[i][0], false); }
        await answer(page, es, wrong[i][1], false);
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
