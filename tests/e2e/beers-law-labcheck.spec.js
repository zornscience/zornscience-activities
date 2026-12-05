"use strict";
// Beer's Law Spectrophotometer Lab check (?check=1) in the browser: the whole check answered by using the lab, in
// English and Spanish; the same readings every time after Set up the lab, and noise back on after New unknown; Show me,
// Start over, each wrong choice's feedback and the teacher checker; the lab without ?check=1; and layout and axe at
// phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text the
// page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../beers-law-lab/model.js");
const data = require("../../beers-law-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const Q = id => data.check.questions.find(x => x.id === id).setup;
const S = M.solution("cocl2");
// Readings with no noise, as the lab prints them after Set up the lab.
const R = (c, nm) => M.fmt(M.reading(S, c, nm || 510), 3);
const LINE = M.fit(Q("slope").standards.map(c => [c, M.reading(S, c, 510)]));
const RIGHT = {
  blank: "A 0.000, %T 100.0",
  standard: R(Q("standard").standards[0]),
  offpeak: R(Q("offpeak").standards[0], Q("offpeak").wavelength),
  slope: M.sig(LINE.m, 4) + " M⁻¹",
  unknown: M.fmt(M.fromLine(LINE, M.reading(S, Q("unknown").unknown, 510)), 3) + " M"
};

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__blMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js).
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|CC BY-NC-SA 4\\.0$|About this activity$|Related lessons$|Use a virtual spectrophotometer |Beer's Law$|3\\.13 Beer-Lambert Law$|Chemistry$|AP Chemistry$)/.test(text)) window.__blMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/beers-law-lab/" + query);
  await expect(page.locator("#zsa-bl-a-value")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__blMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  zero: "Colocar el blanco y ajustar a cero", measure: "Medir estándar", unknown: "Medir la muestra desconocida", mine: "Revisar mi respuesta",
  newUnknown: "Muestra desconocida nueva", unknownRow: "Muestra desconocida", zeroFirst: "Primero ajusta a cero", ok: "✓ Correcto.",
  start: "Empieza por colocar el blanco (agua destilada) y ajustar a cero el espectrofotómetro.", noData: "Todavía no hay datos. Mide un estándar para empezar.",
  score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    zero: "Insert blank and zero", measure: "Measure standard", unknown: "Measure the unknown", mine: "Check my answer",
    newUnknown: "New unknown", unknownRow: "Unknown", zeroFirst: "Zero first", ok: "✓ Correct.",
    start: "Start by inserting the blank (distilled water) and zeroing the spectrophotometer.", noData: "No data yet. Measure a standard to start.",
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
const button = (page, name) => page.locator("main").getByRole("button", {name, exact: true});
const A = page => page.locator("#zsa-bl-a-value");
// The lab's own controls, by the names the questions use.
async function zero(page, es) { await button(page, T(es).zero).click(); await expect(A(page)).toHaveText("0.000"); }
async function standard(page, es, c) {
  await page.locator("#zsa-bl-conc").fill(String(c));
  await button(page, T(es).measure).click();
}
async function setup(page, es) {
  await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
  await expect(lc(page).getByRole("button", {name: T(es).setup, exact: true})).toBeFocused();
  await expect(page.locator("#zsa-bl-status")).toHaveText(T(es).start);
  await expect(A(page)).toHaveText(T(es).zeroFirst);
  await expect(page.locator("#zsa-bl-rows")).toHaveText(T(es).noData);
}
// The absorbance column of the table, then the unknown row's absorbance.
const absorbances = page => page.locator("#zsa-bl-rows tr td:nth-child(3)").allTextContents();
const unknownRow = (page, es) => page.locator("#zsa-bl-rows tr").filter({has: page.locator("th", {hasText: new RegExp("^" + T(es).unknownRow + "$")})});

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by using the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    expect(await page.locator("#zsa-blc-check").count()).toBe(1);
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. The blank. One wrong try first.
    await setup(page, es);
    await zero(page, es);
    await expect(page.locator("#zsa-bl-t-value")).toHaveText("100.0%");
    await answer(page, es, "A 1.000, %T 10.0", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "solo pasa el 10.0%" : "only 10.0% of the light");
    await answer(page, es, RIGHT.blank, true);

    // 2. One standard at λmax.
    await next(); await setup(page, es);
    await zero(page, es);
    await standard(page, es, "0.200");
    await expect(A(page)).toHaveText(RIGHT.standard);
    expect(RIGHT.standard).toBe("0.956");
    await expect(page.locator("#zsa-bl-t-value")).toHaveText("11.1%");
    await answer(page, es, RIGHT.standard, true);

    // 3. The setup moves the wavelength to 600 nm. Two wrong tries, then Show me.
    await next(); await setup(page, es);
    await expect(page.locator("#zsa-bl-wavelength")).toHaveValue("600");
    await zero(page, es);
    await standard(page, es, "0.200");
    await expect(A(page)).toHaveText(RIGHT.offpeak);
    expect(RIGHT.offpeak).toBe("0.058");
    await expect(page.locator("#zsa-bl-t-value")).toHaveText("87.5%");
    await answer(page, es, "0.956", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "87.5", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Three standards: the setup goes back to λmax and the best-fit equation.
    await next(); await setup(page, es);
    await expect(page.locator("#zsa-bl-wavelength")).toHaveValue("510");
    await zero(page, es);
    for (const c of ["0.100", "0.200", "0.300"]) await standard(page, es, c);
    expect(await absorbances(page)).toEqual(["0.479", "0.956", "1.429"]);
    await expect(page.locator("#zsa-bl-equation")).toContainText("A = 4.750c + 0.005, R² = 1.0000");
    await answer(page, es, RIGHT.slope, true);

    // 5. The fixed unknown, and the lab's own Check my answer.
    await next(); await setup(page, es);
    await zero(page, es);
    for (const c of ["0.100", "0.200", "0.300"]) await standard(page, es, c);
    await button(page, t.unknown).click();
    await expect(unknownRow(page, es).locator("td").nth(1)).toHaveText("0.718");
    await page.locator("#zsa-bl-answer").fill("0.150");
    await page.locator("#zsa-bl-check").click();
    await expect(page.locator("#zsa-bl-feedback")).toContainText(t.ok);
    await expect(page.locator("#zsa-bl-feedback")).toContainText("(0.718 − 0.005) ÷ 4.750 = 0.150 M");
    expect(RIGHT.unknown).toBe("0.150 M");
    await answer(page, es, RIGHT.unknown, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^BLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    // Audit finding F-02: the field's description spells the code one character at a time for a screen reader.
    await expect(lc(page).locator(".zsa-labcheck-code")).toHaveAccessibleDescription(codes.spoken(code));
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.id).toBe(32);
    expect(d.activity.name).toBe("Beer's Law Spectrophotometer");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({blank: 0, standard: 1, offpeak: 0, slope: 1, unknown: 1});
    expect(d.show).toBe(1);
    await finish(page);
  });
}

test("Set up the lab gives the same readings every time, and New unknown turns the noise back on", async ({page}) => {
  await open(page, "?check=1");
  for (let i = 0; i < 4; i++) await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  const run = async () => {
    await setup(page, false);
    await zero(page, false);
    for (const c of ["0.100", "0.200", "0.300"]) await standard(page, false, c);
    await button(page, "Measure the unknown").click();
    return {table: await absorbances(page), equation: await page.locator("#zsa-bl-equation").textContent()};
  };
  const first = await run(), second = await run();
  expect(first).toEqual({table: ["0.479", "0.956", "1.429", "0.718"], equation: "A = 4.750c + 0.005, R² = 1.0000 (c in M)"});
  expect(second).toEqual(first);
  // The same standard measured again reads the same while quiet.
  await standard(page, false, "0.200");
  await expect(A(page)).toHaveText("0.956");
  // New unknown: back in the normal noisy lab. Ten readings of one standard are not all the same.
  await button(page, "New unknown").click();
  await button(page, "Clear standards").click();
  await page.locator("#zsa-bl-conc").fill("0.200");
  const seen = new Set();
  for (let i = 0; i < 10; i++) {
    await button(page, "Measure standard").click();
    await expect(page.locator("#zsa-bl-rows tr")).toHaveCount(i + 1);
    seen.add(await A(page).textContent());
  }
  expect(seen.size).toBeGreaterThan(1);
  for (const v of seen) expect(Math.abs(Number(v) - 0.956)).toBeLessThan(0.05);
  await finish(page);
});

test("Start over clears the answers, each wrong choice has its own feedback, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  const wrong = {
    blank: {"A 0.000, %T 0.0": "all of the light gets through", "A 1.000, %T 10.0": "only 10.0% of the light", "A 100.0, %T 0.0": "wrong way round"},
    standard: {"0.200": "concentration you entered", "4.800": "molar absorptivity, 4.800", "11.1": "transmittance (percent), not the absorbance"},
    offpeak: {"0.956": "reading at the peak, 510 nm", "0.000": "still absorbs a little at 600 nm", "87.5": "That is the transmittance (percent). Read"},
    slope: {"0.2105 M⁻¹": "1 divided by the slope", "0.005 M⁻¹": "intercept b", "1.429 M⁻¹": "highest absorbance, the 0.300 M standard"},
    unknown: {"0.718 M": "unknown's absorbance. Convert", "3.411 M": "multiplied by the slope", "0.200 M": "lower than that standard's 0.956"}
  };
  for (const [id, choices] of Object.entries(wrong)) {
    for (const [label, words] of Object.entries(choices)) {
      await answer(page, false, label, false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    }
    if (id !== "unknown") await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["blank", "standard", "offpeak", "slope"]) { await answer(page, false, RIGHT[id], true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, RIGHT.unknown, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Beer's Law Spectrophotometer (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Find the unknown: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-blc-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    expect(await page.locator("#zsa-bl-check").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default setup, the lab's own Check my answer before measuring, a noisy standard and the unknown.
    await expect(page.locator("#zsa-bl-solution")).toHaveValue("cocl2");
    await expect(page.locator("#zsa-bl-wavelength")).toHaveValue("510");
    await expect(A(page)).toHaveText(t.zeroFirst);
    await page.locator("#zsa-bl-check").click();
    await expect(page.locator("#zsa-bl-feedback")).toHaveText(es ? "Primero mide la muestra desconocida y luego usa su absorbancia." : "Measure the unknown first, then use its absorbance.");
    await zero(page, es);
    await standard(page, es, "0.200");
    expect(Math.abs(Number(await A(page).textContent()) - 0.956)).toBeLessThan(0.05);
    await standard(page, es, "0.300");
    await button(page, t.unknown).click();
    await expect(unknownRow(page, es)).toHaveCount(1);
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Ajuste a cero con el blanco" : "Zero with the blank");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, "A 100.0, %T 0.0", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrongs = [["A 0.000, %T 0.0", "A 1.000, %T 10.0"], ["0.200", "4.800"], ["0.956", "0.000"], ["0.2105 M⁻¹", "0.005 M⁻¹"], ["0.718 M", "3.411 M"]];
      for (let i = 0; i < 5; i++) {
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, wrongs[i][1], false); }
        await answer(page, es, wrongs[i][0], false);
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
