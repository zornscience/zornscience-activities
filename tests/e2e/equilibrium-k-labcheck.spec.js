"use strict";
// Equilibrium Constant Lab check (?check=1) in the browser: the whole check answered with the lab's own controls, in
// English and Spanish; Show me, Start over, a setup after a run and the teacher checker; the lab's own check buttons;
// the lab without ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. The numbers come from the lab's model (chem.js).
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../equilibrium-k-lab/chem.js");
const data = require("../../equilibrium-k-lab/data.js");
const lc = require("../../equilibrium-k-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const f = v => M.format(v, 3);
const Q = id => data.check.questions.find(x => x.id === id);
// Every choice label, worked from the model for each setup, as the lab prints it.
const L = Object.fromEntries(data.check.questions.map(q => [q.id, Object.fromEntries(lc.resolve(q, M, f, s => s).choices.map(c => [c[0], c[1]]))]));
const RIGHT = Object.fromEntries(Object.keys(L).map(id => [id, L[id].right]));
const R = M.REACTIONS;

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__ekMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: formulas and symbols with no lowercase word (the lab
  // passes equations, species and column units through text()), K Rules' step labels (text("Step") + " 1" is looked
  // up again, already translated), and the About this activity section, which
  // carries its own Spanish (tools/build-about.js).
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[a-z]{2}/.test(text.replace(/\\((aq|g|s|l)\\)/g, "")) && !Object.hasOwn(strings, text) && !/^(ZornScience$|Step \\d$|Paso \\d$|About this activity$|Related lessons$|Write equilibrium expressions, compare Q with K|Equilibrium$|RICE Tables$|Chemistry$|AP Chemistry$|7\\.\\d+ )/.test(text)) window.__ekMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/equilibrium-k-lab/" + query);
  await expect(page.locator("#data-table")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__ekMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc$ = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", previous: "Anterior", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  add: "Agregar 0.050 M", run: "Iniciar", heat: "Calentar +25 K", equilibrium: "Equilibrio", qk: "Q contra K", explore: "Exploración de K",
  score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", previous: "Previous", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    add: "Add 0.050 M", run: "Run", heat: "Heat +25 K", equilibrium: "Equilibrium", qk: "Q vs K", explore: "Explore K",
    score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc$(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc$(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function setup(page, es) {
  await lc$(page).getByRole("button", {name: T(es).setup, exact: true}).click();
  await expect(lc$(page).getByRole("button", {name: T(es).setup, exact: true})).toBeFocused();
}
const next = (page, es) => lc$(page).getByRole("button", {name: T(es).next, exact: true}).click();
const lastRow = page => page.locator("#data-table tbody tr").last();

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered with the lab's controls (" + lang + ")", async ({page}) => {
    test.setTimeout(60000);
    const es = lang === "es", t = T(es);
    // Start somewhere else, so every setup has to change the tab, the reaction and the mixture.
    await open(page, "?check=1&mode=rules" + (es ? "&lang=es" : ""));
    await expect(lc$(page)).toHaveAttribute("open", "");
    await expect(lc$(page).locator("summary")).toContainText(t.title);
    await expect(lc$(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");

    // 1. Q for N₂O₄ and NO₂, read from the readout. One wrong try first (no exponent).
    await setup(page, es);
    await expect(page.locator("#tab-qk")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#reaction")).toHaveValue("n2o4");
    await expect(page.locator("#initial-0")).toHaveValue("0.200");
    await expect(page.locator("#initial-1")).toHaveValue("0.0500");
    await expect(page.locator("#readout")).toContainText("Q = " + RIGHT.quotient + "; K = " + f(R.n2o4.k));
    expect(RIGHT.quotient).toBe("0.0125");
    await answer(page, es, L.quotient.noSquare, false);
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "exponente" : "exponent");
    await answer(page, es, RIGHT.quotient, true);

    // 2. PCl₅: choose Cl₂ in Species and press Add 0.050 M.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#reaction")).toHaveValue("pcl5");
    await expect(page.locator("#readout")).toContainText("Q = " + f(R.pcl5.k) + "; K = " + f(R.pcl5.k));
    await page.locator("#stress-species").selectOption("2");
    await page.getByRole("button", {name: t.add, exact: true}).click();
    await expect(page.locator("#readout")).toContainText("Q = " + RIGHT.stress + ";");
    await expect(page.locator("#initial-2")).toHaveValue("0.0700");
    expect(RIGHT.stress).toBe("0.0156");
    await answer(page, es, RIGHT.stress, true);

    // 3. H₂ and I₂: Run, wait for time 80, read HI in the last row. Two wrong tries, then Show me.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#tab-explore")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#reaction")).toHaveValue("hi");
    await expect(page.locator("#data-table tbody tr")).toHaveCount(1);
    await page.getByRole("button", {name: t.run, exact: true}).click();
    await expect(page.locator("#data-table tbody tr")).toHaveCount(81, {timeout: 20000});
    await expect(lastRow(page).locator("th")).toHaveText("80");
    await expect(lastRow(page).locator("td").nth(2)).toHaveText(RIGHT.equilibrium.replace(" M", ""));
    expect(RIGHT.equilibrium).toBe("0.311 M");
    await answer(page, es, L.equilibrium.half, false);
    await expect(lc$(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, L.equilibrium.initial, false);
    await lc$(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. N₂O₄ again: Heat +25 K, then read K.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#reaction")).toHaveValue("n2o4");
    await page.getByRole("button", {name: t.heat, exact: true}).click();
    await expect(page.locator("#readout")).toContainText("Q = " + L.heat.q + "; K = " + RIGHT.heat);
    await expect(page.locator("#readout")).toContainText("323.15 K");
    expect(RIGHT.heat).toBe("0.0274");
    await answer(page, es, RIGHT.heat, true);

    // 5. A ⇌ B with K = 0.0100 in the K magnitude view: the Equilibrium line.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#reaction")).toHaveValue("ab");
    await expect(page.locator("#view")).toHaveValue("k");
    await expect(page.locator("#k-value")).toHaveValue("0.0100");
    await expect(page.locator("#readout")).toContainText(t.equilibrium + ": A = " + L.small.a + "; B = " + RIGHT.small);
    expect(RIGHT.small).toBe("0.00990 M");
    await answer(page, es, RIGHT.small, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc$(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc$(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^EKLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Equilibrium Constant");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({quotient: 0, stress: 1, equilibrium: 0, heat: 1, small: 1});
    expect(d.show).toBe(1);
    await finish(page);
  });
}

test("a setup after a run leaves no old rows or Q, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1", {reduced: true});
  const t = T(false);
  // Question 3's run, then back to question 1's setup.
  await lc$(page).getByRole("button", {name: t.next, exact: true}).click();
  await lc$(page).getByRole("button", {name: t.next, exact: true}).click();
  await setup(page, false);
  await page.locator("#run").click();
  await expect(page.locator("#data-table tbody tr")).toHaveCount(81);
  await expect(page.locator("#readout")).toContainText("Q = " + f(R.hi.k));
  for (let i = 0; i < 2; i++) await lc$(page).getByRole("button", {name: t.previous, exact: true}).click();
  await setup(page, false);
  await expect(page.locator("#data-table tbody tr")).toHaveCount(1);
  await expect(page.locator("#readout")).toContainText("Q = " + RIGHT.quotient + "; K = " + f(R.n2o4.k));
  await expect(page.locator("#readout")).not.toContainText(f(R.hi.k));
  await expect(page.locator("#readout")).toContainText("298.15 K");
  // Heat, then the same setup again: K is back to its value at 298.15 K.
  await page.getByRole("button", {name: t.heat, exact: true}).click();
  await expect(page.locator("#readout")).toContainText("K = " + RIGHT.heat);
  await setup(page, false);
  await expect(page.locator("#readout")).toContainText("Q = " + RIGHT.quotient + "; K = " + f(R.n2o4.k));
  await expect(page.locator("#k-value")).toHaveValue(f(R.n2o4.k));
  // Each wrong choice has its own feedback.
  const wrong = {[L.quotient.noSquare]: "leaves out the exponent", [L.quotient.flipped]: "reactants over products", [L.quotient.coefficient]: "not a multiplier"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc$(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc$(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc$(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["quotient", "stress", "equilibrium", "heat"]) { await answer(page, false, RIGHT[id], true); await lc$(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, RIGHT.small, true);
  await expect(lc$(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc$(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Equilibrium Constant (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("A very small K: 1 / 1");
});

test("the Lab check mount clashes with none of the lab's ids, and the lab's own check buttons still work", async ({page}) => {
  await open(page, "?check=1&rxn=hi&course=chem", {reduced: true});
  expect(await page.evaluate(() => document.querySelectorAll("#zsa-ek-check").length)).toBe(1);
  // A Lab check setup first, then the lab's RICE table tab: Check row, Check x and Check answer.
  await setup(page, false);
  await page.locator("#tab-ice").click();
  const rows = [[".200", ".200", "0"], ["-x", "-x", "+2x"], [".200-x", ".200-x", "2x"]];
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3; i++) await page.locator("#ice-" + j + "-" + i).fill(rows[j][i]);
    await page.locator("#check-row").click();
  }
  await expect(page.locator("#solve-step")).toBeVisible();
  await page.locator("#solve-x").fill(".156");
  await page.locator("#check-x").click();
  await expect(page.locator("#numeric-step")).toBeVisible();
  await page.locator("#check-answer").click();
  await expect(page.locator("#ice-feedback")).toHaveText("Correct answer.");
  // K Rules: Check target and K.
  await page.locator("#tab-rules").click();
  await page.locator("#step-0").selectOption("2");
  await page.locator("#step-1").selectOption("-1");
  await page.locator("#combined-answer").fill(".12");
  await page.locator("#check-target").click();
  await expect(page.locator("#panel-rules")).toContainText("Correct combined K.");
  expect(await page.evaluate(() => ["check-row", "check-answer", "check-target", "check-x"].map(id => document.querySelectorAll("#" + id).length))).toEqual([0, 0, 1, 0]);
  await finish(page);
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "", {reduced: true});
    expect(await page.locator("#zsa-ek-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc$(page)).not.toHaveAttribute("open", "");
    await expect(lc$(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc$(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default lab: Explore K with H₂ and I₂ in the AP wording, and a run to time 80.
    await expect(page.locator("#tab-explore")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#reaction")).toHaveValue("hi");
    await expect(page.locator("#panel-explore .zsa-ek-equation").last()).toHaveText("Kc = [HI]² / [H₂][I₂]");
    await page.locator("#run").click();
    await expect(page.locator("#data-table tbody tr")).toHaveCount(81);
    await expect(lastRow(page).locator("td").nth(2)).toHaveText("0.311");
    // Q vs K still predicts and reveals.
    await page.locator("#tab-qk").click();
    await page.locator("#prediction").selectOption("right");
    await page.locator("#reveal").click();
    await expect(page.locator("#readout")).toContainText(es ? "desplazamiento a la derecha" : "shift right");
    // Opening it shows the first question.
    await lc$(page).locator("summary").click();
    await expect(lc$(page).locator("h2")).toHaveText(es ? "El cociente de reacción Q" : "The reaction quotient Q");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await setup(page, es);
      await answer(page, es, L.quotient.flipped, false);
      await lc$(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const ids = ["quotient", "stress", "equilibrium", "heat", "small"];
      for (let i = 0; i < 5; i++) {
        const wrong = Object.keys(L[ids[i]]).filter(k => k !== "right");
        if (i) { await next(page, es); await answer(page, es, L[ids[i]][wrong[1]], false); }
        await answer(page, es, L[ids[i]][wrong[0]], false);
        await lc$(page).getByRole("button", {name: T(es).show, exact: true}).click();
      }
      await expect(lc$(page).locator(".zsa-labcheck-completion")).toContainText(T(es).score(0));
      const box = await lc$(page).locator(".zsa-labcheck-code").boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways with the code").toBe(true);
      await axe(page, width + " " + lang + " code");
      await finish(page);
    });
  }
}
