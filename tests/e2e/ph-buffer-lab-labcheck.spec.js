"use strict";
// pH & Buffer Lab check (?check=1) in the browser: the whole check answered by using the lab, in English and Spanish;
// each wrong choice's feedback, Show me, Start over and the teacher checker; the setups leaving no stale additions or
// indicator feedback; the lab's own Challenges after the check; the lab without ?check=1; and layout and axe at phone
// and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text the page
// asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../ph-buffer-lab/chem.js");
const data = require("../../ph-buffer-lab/data.js");
const lc = require("../../ph-buffer-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es, es = s => Object.hasOwn(ES, s) ? ES[s] : s;
const FORMAT = {ph: v => v.toFixed(2)};
const Q = id => data.check.questions.find(x => x.id === id);
const S = id => Q(id).setup;
// The right answers as the lab prints them, worked from the model for each setup.
const RIGHT = {
  weak: M.explore(S("weak").solute, S("weak").conc).pH.toFixed(2),
  base: M.explore(S("base").solute, S("base").conc).pH.toFixed(2),
  hh: M.hh(S("hh").pair, S("hh").ha, S("hh").a).toFixed(2),
  stress: M.stress(S("stress").pair, S("stress").capacity, Q("stress").added, 0).buffer.pH.toFixed(2),
  indicator: M.bestIndicator(Number(S("indicator").equivalence))
};
const resolved = (id, lang) => lc.resolve(Q(id), M, FORMAT, lang === "es" ? es : s => s);
const label = (id, key, lang) => resolved(id, lang).choices.find(c => c[0] === key)[1];

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__pbMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), and the lab's symbols, formulas and names that read the same in Spanish.
  const same = JSON.stringify(["pH", "pOH", "[OH⁻]", "[HA]", "[HA] (M)", "[A⁻]/[HA]", "[HCO₃⁻]/[H₂CO₃]", "HCl / NaCl", "HNO₃ / KNO₃", "NaOH / NaCl",
    "Henderson-Hasselbalch", "pH = pKa + log", "pH = {pKa} + log({a} / {ha}) = {pH}","pH = −log[H₃O⁺]; pOH = −log[OH⁻]; pH + pOH = 14.00.", "CC BY-NC-SA 4.0"]);
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text, same = ${same};
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && same.indexOf(text) < 0 && !/^(ZornScience$|About this activity$|Related lessons$|Measure the pH of acids |pH Calculations$|Buffers$|Chemistry$|8\\.8 Properties of Buffers$|AP Chemistry$)/.test(text)) window.__pbMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/ph-buffer-lab/" + query);
  await expect(page.locator("#explore-ph")).not.toBeEmpty();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__pbMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc$ = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  add: "Agregar 5.0 mL de HCl", labCorrect: "Correcto", labRetry: "Inténtalo de nuevo", score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    add: "Add 5.0 mL HCl", labCorrect: "Correct", labRetry: "Try again", score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, text) {
  await lc$(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(text) + "$")})}).locator("input").check();
}
async function answer(page, es, text, ok) {
  await choose(page, text);
  await lc$(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function setup(page, es) {
  await lc$(page).getByRole("button", {name: T(es).setup, exact: true}).click();
  await expect(lc$(page).getByRole("button", {name: T(es).setup, exact: true})).toBeFocused();
}
const next = (page, es) => lc$(page).getByRole("button", {name: T(es).next, exact: true}).click();

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by using the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc$(page)).toHaveAttribute("open", "");
    await expect(lc$(page).locator("summary")).toContainText(t.title);
    await expect(lc$(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");

    // 1. Acetic acid in the pH Explorer. Start on another tab and solute; one wrong try first, the strong acid pH.
    await page.locator("#tab-stress").click();
    await setup(page, es);
    await expect(page.locator("#panel-explore")).toBeVisible();
    await expect(page.locator("#solute")).toHaveValue("acetic");
    await expect(page.locator("#concentration-value")).toHaveText("1.0 × 10⁻¹ M");
    await expect(page.locator("#explore-ph")).toHaveText(RIGHT.weak);
    expect(RIGHT.weak).toBe("2.88");
    await expect(page.locator("#ionized")).toContainText("1.33%");
    await answer(page, es, "1.00", false);
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "ácido fuerte" : "strong acid");
    await answer(page, es, RIGHT.weak, true);

    // 2. Barium hydroxide.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#solute")).toHaveValue("baoh2");
    await expect(page.locator("#explore-ph")).toHaveText(RIGHT.base);
    await expect(page.locator("#explore-poh")).toHaveText("1.70");
    expect(RIGHT.base).toBe("12.30");
    await answer(page, es, RIGHT.base, true);

    // 3. The NH4+ / NH3 buffer in the Buffer Builder. Two wrong tries, then Show me.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#panel-buffer")).toBeVisible();
    await expect(page.locator("#builder-pair")).toHaveValue("ammonium");
    await expect(page.locator("#builder-hh")).toHaveText(RIGHT.hh);
    await expect(page.locator("#hh-substitution")).toHaveText("pH = 9.25 + log(1.0 × 10⁻² / 1.0 × 10⁻¹) = 8.25");
    expect(RIGHT.hh).toBe("8.25");
    await answer(page, es, "9.25", false);
    await expect(lc$(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "10.25", false);
    await lc$(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Stress Test: additions made before the setup are cleared, then the student presses Add 5.0 mL HCl once.
    await next(page, es);
    await page.locator("#tab-stress").click();
    await page.locator("#base-large").click();
    await page.locator("#acid-small").click();
    await expect(page.locator("#data-body tr")).toHaveCount(3);
    await setup(page, es);
    await expect(page.locator("#panel-stress")).toBeVisible();
    await expect(page.locator("#data-body tr")).toHaveCount(1);
    await expect(page.locator("#buffer-ph")).toHaveText("pH 4.74");
    await expect(page.locator("#water-ph")).toHaveText("pH 7.00");
    await page.getByRole("button", {name: t.add, exact: true}).click();
    await expect(page.locator("#buffer-ph")).toHaveText("pH " + RIGHT.stress);
    await expect(page.locator("#water-ph")).toHaveText("pH " + label("stress", "water"));
    await expect(page.locator("#moles-values")).toContainText("1.5 × 10⁻³");
    await expect(page.locator("#data-body tr")).toHaveCount(2);
    expect(RIGHT.stress).toBe("4.27");
    await answer(page, es, RIGHT.stress, true);

    // 5. Pick the indicator: feedback picked before the setup is cleared; then each indicator in turn.
    await next(page, es);
    await page.locator("#tab-challenge").click();
    await page.locator("#equivalence-ph").selectOption("4.50");
    await page.locator("#indicator").selectOption("alizarin");
    await expect(page.locator("#indicator-feedback")).not.toBeEmpty();
    await setup(page, es);
    await expect(page.locator("#panel-challenge")).toBeVisible();
    await expect(page.locator("#equivalence-ph")).toHaveValue("9.20");
    await expect(page.locator("#indicator-feedback")).toHaveText("");
    for (const ind of M.INDICATORS) {
      await page.locator("#indicator").selectOption(ind.id);
      const feedback = await page.locator("#indicator-feedback").textContent();
      expect(feedback.startsWith(ind.id === RIGHT.indicator.id ? t.labCorrect : t.labRetry), ind.id + ": " + feedback).toBe(true);
    }
    expect(RIGHT.indicator.id).toBe("phenolphthalein");
    await answer(page, es, es ? ES[RIGHT.indicator.name] : RIGHT.indicator.name, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc$(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc$(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^PBLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("pH & Buffer Lab");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({weak: 0, base: 1, hh: 0, stress: 1, indicator: 1});
    expect(d.show).toBe(1);
    // The lab's own Challenges still work after the Lab check.
    await page.locator("#indicator").selectOption("phenolphthalein");
    await page.locator("#indicator-feedback").evaluate(el => { el.textContent = ""; });
    await page.locator("#check-indicator").click();
    await expect(page.locator("#indicator-feedback")).toContainText(es ? "Correcto." : "Correct.");
    await page.locator("#challenge-ratio").fill("0.57544");
    await page.locator("#check-design").click();
    await expect(page.locator("#design-feedback")).toContainText(es ? "Correcto." : "Correct.");
    await finish(page);
  });
}

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  for (const [i, x] of data.check.questions.entries()) {
    if (i) await next(page, false);
    const r = resolved(x.id);
    for (const c of r.choices.filter(c => c[2] !== null)) {
      await answer(page, false, c[1], false);
      await expect(lc$(page).locator(".zsa-labcheck-feedback")).toHaveText(r.feedback[c[2]] + " Try again.");
    }
  }
  await lc$(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc$(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc$(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["weak", "base", "hh", "stress"]) { await answer(page, false, RIGHT[id], true); await next(page, false); }
  await answer(page, false, RIGHT.indicator.name, true);
  await expect(lc$(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc$(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("pH & Buffer Lab (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Pick the indicator: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-pb-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc$(page)).not.toHaveAttribute("open", "");
    await expect(lc$(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc$(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default lab: 0.10 M HCl in the Explorer, the acetate Stress Test and the Challenges.
    await expect(page.locator("#panel-explore")).toBeVisible();
    await expect(page.locator("#solute")).toHaveValue("hcl");
    await expect(page.locator("#explore-ph")).toHaveText("1.00");
    await page.locator("#tab-stress").click();
    await expect(page.locator("#buffer-ph")).toHaveText("pH 4.74");
    await page.locator("#acid-large").click();
    await expect(page.locator("#water-ph")).toHaveText("pH 3.00");
    await expect(page.locator("#data-body tr")).toHaveCount(2);
    await page.locator("#tab-challenge").click();
    await expect(page.locator("#indicator-feedback")).toHaveText("");
    await page.locator("#indicator").selectOption("phenolphthalein");
    await expect(page.locator("#indicator-feedback")).toContainText(es ? "Correcto." : "Correct.");
    await page.locator("#check-indicator").click();
    await expect(page.locator("#indicator-feedback")).toContainText(es ? "Correcto." : "Correct.");
    expect(new URL(page.url()).searchParams.get("check")).toBe(null);
    // Opening it shows the first question.
    await lc$(page).locator("summary").click();
    await expect(lc$(page).locator("h2")).toHaveText(es ? "Un ácido débil" : "A weak acid");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, "11.12", false);
      await lc$(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      // The choices are rows (the lab's own label rule does not stack them).
      const radio = await lc$(page).locator(".zsa-labcheck-choice input").first().boundingBox();
      const text = await lc$(page).locator(".zsa-labcheck-choice span").first().boundingBox();
      expect(text.x).toBeGreaterThan(radio.x + radio.width);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrong = [["1.00", "11.12"], ["12.00", "1.70"], ["9.25", "10.25"], ["2.32", "4.74"], [label("indicator", "acidic", lang), label("indicator", "high", lang)]];
      for (let i = 0; i < 5; i++) {
        if (i) { await next(page, es); await answer(page, es, wrong[i][1], false); }
        await answer(page, es, wrong[i][0], false);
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
