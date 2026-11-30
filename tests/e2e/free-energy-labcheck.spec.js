"use strict";
// Free Energy Lab check (?check=1) in the browser: the whole check answered by driving the lab's own controls, in
// English, Spanish and Chemistry (with ?dh=, ?ds= and ?t= in the link, which the setups must override); Show me,
// Start over and the teacher checker; the lab without ?check=1; and layout and axe at phone and laptop sizes. Every
// test fails on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to
// translate that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../free-energy-lab/chem.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const f = (n, d) => M.format(n, d || 3).replace(/\.0+(?= |$)/, "").replace(/(\.\d*?[1-9])0+(?= |$)/, "$1");
// The right answers as the lab prints them, worked from the model.
const cross = M.crossover(178, 161);
const RIGHT = {
  entropy: f(M.entropy("ch4", false).ds, 4),
  gibbs: M.gibbsDisplay(-57.2, -175.9, 298),
  cross: f(cross / 1000) + " × 10³",
  catalyst: f(M.control("hcl", true, false, false).ea, 2),
  k: f(M.toK(M.KCASES.n2o4.dg, 298).k, 2)
};

// Text with no run of two lowercase letters, once units and functions (mol, molrxn, exp, log) and slots are left out,
// reads the same in both languages (formulas, symbols, numbers and readout templates such as "{g} = {value} {unit};
// Ea = {ea} kJ/mol"), and so do chemical equations (with →). Only other text must have Spanish.
const WORDS = /[a-z]{2}/;

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__feMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), the name Haber, and formulas, symbols and equations (see WORDS).
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (api.lang === "es" && ${WORDS}.test(text.replace(/molrxn|mol|exp|log|\\{\\w+\\}/g, "")) && !Object.hasOwn(strings, text) && !/→/.test(text) && !/^(ZornScience$|About this activity$|Related lessons$|Explore how enthalpy|Entropy, Enthalpy & Gibbs Energy$|Chemistry$|AP Chemistry$|Haber$|9\\.[35] )/.test(text)) window.__feMissing.push(text);
      return originalText(text, values);
    };`;
    expect(source).toContain("strings = copy.es || {};");
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.goto("/free-energy-lab/" + query);
  await expect(page.locator("#data-table table")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__feMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  labCheck: "Verificar", products: "Verificar productos", reactants: "Verificar reactivos", solution: "Mostrar solución", catalyst: "Agregar un catalizador",
  score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    labCheck: "Check", products: "Check products", reactants: "Check reactants", solution: "Show solution", catalyst: "Add a catalyst",
    score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const feedback = page => lc(page).locator(".zsa-labcheck-feedback");
// Type 0 in the answer box, press the Check button under it, then Show solution (named as the question names them).
async function zeroThenShow(page, es, id) {
  await page.locator("#" + id + "-answer").fill("0");
  await expect(page.locator("#check-" + id)).toHaveText(T(es).labCheck);
  await page.locator("#check-" + id).click();
  await expect(page.locator("#show-" + id)).toHaveText(T(es).solution);
  await page.locator("#show-" + id).click();
}

const RUNS = [["en", "?check=1"], ["es", "?check=1&lang=es"], ["chem", "?check=1&course=chem&mode=dg&rxn=so3&dh=20&ds=100&t=600"]];
for (const [name, query] of RUNS) {
  test("the whole Lab check, answered by driving the lab (" + name + ")", async ({page}) => {
    const es = name === "es", chem = name === "chem", t = T(es);
    await open(page, query);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    expect(await page.locator("#zsa-fe-check").count()).toBe(1);
    expect(await page.evaluate(() => document.querySelector("#zsa-fe-check").closest('[id^="panel-"]'))).toBeNull();
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator('[id^="show-"]:visible')).toHaveCount(0);
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. ΔS° Calculator, CH₄ combustion: the two sums from the question, then the two Checks. One wrong try first.
    await setup();
    await expect(page.locator("#tab-ds")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#ds-rxn")).toHaveValue("ch4");
    await expect(page.locator("#panel-ds")).not.toContainText(RIGHT.entropy);
    const legend = await lc(page).locator("legend").textContent();
    expect(legend).toContain("213.7 + 2 × 69.9");
    expect(legend).toContain("186.3 + 2 × 205.0");
    await page.locator("#sum-products").fill("213.7 + 2 × 69.9");
    await page.locator("#panel-ds").getByRole("button", {name: t.products, exact: true}).click();
    await page.locator("#sum-reactants").fill("186.3 + 2 × 205.0");
    await page.locator("#panel-ds").getByRole("button", {name: t.reactants, exact: true}).click();
    await expect(page.locator("#panel-ds")).toContainText((chem ? "ΔS" : "ΔS°") + " = 353.5 − 596.3 = " + RIGHT.entropy + (chem ? " J/K" : " J/(molrxn·K)"));
    expect(RIGHT.entropy).toBe("−242.8");
    await answer(page, es, "242.8", false);
    await expect(feedback(page)).toContainText(es ? "productos menos reactivos" : "products minus reactants");
    await answer(page, es, RIGHT.entropy, true);

    // 2. ΔG and Temperature, 2NO₂ → N₂O₄ at 298 K: 0, Check, Show solution.
    await next(); await setup();
    await expect(page.locator("#tab-dg")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#dg-rxn")).toHaveValue("n2o4");
    await expect(page.locator("#dh")).toHaveValue("−57.2");
    await expect(page.locator("#ds")).toHaveValue("−175.9");
    await expect(page.locator("#temperature-number")).toHaveValue("298");
    await expect(page.locator("#panel-dg")).not.toContainText("(298 K)");
    await zeroThenShow(page, es, "dg");
    await expect(page.locator("#panel-dg")).toContainText(" = −57.2 − (298 K)(−0.1759) = " + RIGHT.gibbs + " kJ");
    expect(RIGHT.gibbs).toBe("−4.8");
    await answer(page, es, RIGHT.gibbs, true);

    // 3. The same panel with ΔH 178 and ΔS 161 typed by the setup. Two wrong tries, then Show me.
    await next(); await setup();
    await expect(page.locator("#dh")).toHaveValue("178");
    await expect(page.locator("#ds")).toHaveValue("161");
    await expect(page.locator("#temperature-number")).toHaveValue("298");
    await expect(page.locator("#dg-answer")).toHaveValue("");
    await zeroThenShow(page, es, "dg");
    await expect(page.locator("#panel-dg")).toContainText("T = ΔH ÷ (ΔS ÷ 1000) = " + RIGHT.cross + " K");
    expect(RIGHT.cross).toBe("1.11 × 10³");
    await answer(page, es, "1.11 K", false);
    await expect(feedback(page)).toContainText(es ? "Primero divide ΔS entre 1000" : "Divide ΔS by 1000 first");
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "904 K", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(feedback(page)).toContainText(t.shown);

    // 4. Kinetic vs Thermodynamic Control, H₂ + Cl₂ in the dark: Add a catalyst.
    await next(); await setup();
    await expect(page.locator("#tab-control")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#control-case")).toHaveValue("hcl");
    await expect(page.locator("#catalyst")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#panel-control")).toContainText(" = −190.6 " + (chem ? "kJ" : "kJ/molrxn") + "; Ea = 180 kJ/mol");
    await page.locator("#panel-control").getByRole("button", {name: t.catalyst, exact: true}).click();
    await expect(page.locator("#panel-control")).toContainText(" = −190.6 " + (chem ? "kJ" : "kJ/molrxn") + "; Ea = " + RIGHT.catalyst + " kJ/mol");
    expect(RIGHT.catalyst).toBe("54");
    await answer(page, es, RIGHT.catalyst, true);

    // 5. ΔG° and K, N₂O₄, ΔG to K at 298 K: 0, Check, Show solution, then the K readout and the Data table.
    await next(); await setup();
    await expect(page.locator("#tab-k")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#k-case")).toHaveValue("n2o4");
    await expect(page.locator("#k-direction")).toHaveValue("forward");
    await expect(page.locator("#k-temperature")).toHaveValue("298");
    await zeroThenShow(page, es, "k");
    await expect(page.locator("#panel-k")).toContainText("K = exp[−(−4800) ÷ (8.314 × 298)] = exp(1.9374) = " + RIGHT.k);
    await expect(page.locator("#data-table tr", {has: page.locator("td:first-child", {hasText: /^K$/})})).toContainText(RIGHT.k);
    expect(RIGHT.k).toBe("6.9");
    await answer(page, es, "1", false);
    await expect(feedback(page)).toContainText(es ? "debe estar en joules" : "must be in joules");
    await answer(page, es, RIGHT.k, true);

    // The score and the code: questions 1, 3 and 5 not right first (3 shown), 2 and 4 right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(2));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^FRLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Free Energy Lab");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({entropy: 0, gibbs: 1, cross: 0, catalyst: 1, k: 0});
    expect(d.show).toBe(1);
    // The lab still works after the Lab check: another mode and the Data table.
    await page.locator("#tab-entropy").click();
    await expect(page.locator("#panel-entropy")).toBeVisible();
    await finish(page);
  });
}

test("each wrong choice has its feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  const wrong = {
    entropy: {"242.8": "products minus reactants", "−312.7": "2 mol of H₂O(l)", "−37.8": "2 mol of O₂(g)"},
    gibbs: {"5.24 × 10⁴": "Divide ΔS by 1000 before", "−52.8": "25 °C = 298 K", "−110": "−TΔS is positive"},
    cross: {"1.11 K": "Divide ΔS by 1000 first", "904 K": "with ΔH on top", "1.11 × 10⁶ K": "Convert only one number"},
    catalyst: {"180": "A catalyst lowers Ea", "190.6": "the size of ΔG", "126": "how much Ea dropped"},
    k: {"1": "must be in joules", "0.14": "the exponent is positive", "1.1 × 10¹⁰": "The Temperature (K) box shows 298 K"}
  };
  const ids = Object.keys(wrong);
  for (const id of ids) {
    for (const [label, words] of Object.entries(wrong[id])) {
      await answer(page, false, label, false);
      await expect(feedback(page)).toContainText(words);
    }
    if (id !== "k") await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(feedback(page)).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  const right = [RIGHT.entropy, RIGHT.gibbs, RIGHT.cross + " K", RIGHT.catalyst, RIGHT.k];
  for (let i = 0; i < 5; i++) {
    await answer(page, false, right[i], true);
    if (i < 4) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Free Energy Lab (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("From Gibbs energy to K: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?mode=ds&rxn=ch4" + (es ? "&lang=es" : ""));
    expect(await page.locator("#zsa-fe-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The URL's mode and reaction still open, and the sums still check.
    await expect(page.locator("#tab-ds")).toHaveAttribute("aria-selected", "true");
    await page.locator("#sum-products").fill("213.7 + 2 × 69.9");
    await page.locator("#check-products").click();
    await page.locator("#sum-reactants").fill("186.3 + 2*205.0");
    await page.locator("#check-reactants").click();
    await expect(page.locator("#panel-ds")).toContainText("−242.8");
    // Changing modes rebuilds the panels and leaves the Lab check alone.
    for (const m of ["dg", "control", "k", "coupled", "entropy"]) {
      await page.locator("#tab-" + m).click();
      await expect(page.locator("#panel-" + m)).toBeVisible();
    }
    expect(await page.locator("#zsa-fe-check .zsa-labcheck").count()).toBe(1);
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Cambio de entropía con tablas" : "Entropy change from tables");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await answer(page, es, "242.8", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const first = ["242.8", "5.24 × 10⁴", "1.11 K", "180", "1"];
      const second = ["−37.8", "−110", "904 K", "126", "0.14"];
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
