"use strict";
// Virtual Titration Simulator, Redox mode (?mode=redox), in English and Mexican Spanish with a fake clock: the mode's
// page (no pH curve, meter, indicator or CSV; Swirl the flask), each drop's purple fading, faster when swirled, no pink
// before equivalence, the first lasting pale pink within a drop or two of it, Record endpoint, the answers and key points, the
// default random unknown, switching modes without losing either setup, the whole redox Lab check answered by using the
// lab and read by the teacher checker, and layout, 44 px targets and axe-core. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Spanish.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../titration-lab/chem.js");
const data = require("../../titration-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__tiMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), the license, and templates with nothing to translate once their {slots} and
  // the symbols pH, pKa and mL are taken out.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      var bare = text.replace(/\\{\\w+\\}/g, "").replace(/\\b(pH|pKa|mL|mmol)\\b/g, "");
      if (/[A-Za-z]{2}/.test(bare) && !Object.hasOwn(strings, text) && !/^(ZornScience$|CC BY-NC-SA 4\\.0$|About this activity$|Related lessons$|Titrate strong and weak |Titrations$|Chemistry$|8\\.5 Acid-Base Titrations$|AP Chemistry$)/.test(text)) window.__tiMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.clock) {
    await page.clock.install({time: new Date("2026-11-30T12:00:00")});
    await page.clock.pauseAt(new Date("2026-11-30T12:00:01"));
  }
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/titration-lab/" + query);
  await expect(page.locator("#zsa-ti-color-value")).not.toBeEmpty();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__tiMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}

const T = es => es ? {q: "?mode=redox&lang=es", colorless: "incolora", yellow: "amarillo pálido", purple: "violeta", fading: "violeta que se desvanece",
  pale: "rosa pálido", drop: "Agregar una gota", swirl: "Agitar el matraz", fast: "Chorro rápido", closed: "Cerrada", restart: "Empezar de nuevo",
  endpoint: "Registrar punto final", endText: "Punto final registrado a los ", keys: "Mostrar puntos clave", checkMine: "Revisar mis respuestas",
  eq: "Punto de equivalencia", mn: "MnO₄⁻ agregado en el punto de equivalencia", fe: "Fe²⁺ en el matraz", conc: "Concentración del analito",
  check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", correct: "Correcto.", retry: "Inténtalo de nuevo.",
  mode: "Modo", redox: "Titulación redox (hierro(II) con permanganato)", acid: "Titulación ácido-base", stays: "El color se mantiene", faded: "El violeta se desvaneció",
  score: n => n + " de 5 correctas al primer intento.", unknown: "Desconocida (encuéntrala)"}
  : {q: "?mode=redox", colorless: "colorless", yellow: "pale yellow", purple: "purple", fading: "fading purple",
  pale: "pale pink", drop: "Add one drop", swirl: "Swirl the flask", fast: "Fast stream", closed: "Closed", restart: "Start over",
  endpoint: "Record endpoint", endText: "Endpoint recorded at ", keys: "Show key points", checkMine: "Check my answers",
  eq: "Equivalence point", mn: "MnO₄⁻ added at equivalence", fe: "Fe²⁺ in the flask", conc: "Analyte concentration",
  check: "Check", next: "Next", setup: "Set up the lab", correct: "Correct.", retry: "Try again.",
  mode: "Mode", redox: "Redox titration (iron(II) with permanganate)", acid: "Acid-base titration", stays: "The color stays", faded: "The purple faded",
  score: n => n + " of 5 right on the first try.", unknown: "Unknown (find it)"};
const color = page => page.locator("#zsa-ti-color-value");
const vol = async page => parseFloat(await page.locator("#zsa-ti-v-value").textContent());
const btn = (page, name) => page.getByRole("button", {name, exact: true});
const live = page => page.locator("#zsa-ti-live");
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const keyRow = (page, term) => page.locator("#zsa-ti-keypoints dt", {hasText: new RegExp("^" + escape(term) + "$")}).locator("xpath=following-sibling::dd[1]");
// A fast stream (on the fake clock) to just before the end, then closed and let the purple fade.
async function rush(page, t, to) {
  await btn(page, t.swirl).click();
  await btn(page, t.fast).click();
  await page.clock.runFor(Math.ceil(to / 2 * 1000));
  await btn(page, t.closed).click();
  await page.clock.runFor(10000);
}
// One drop at a time, waiting 8 s after each (the purple of every drop before equivalence is gone by then), until the
// flask settles on the pale pink. Returns the volume of the first drop that left it.
async function dropsToPink(page, t) {
  for (let i = 0; i < 40; i++) {
    await btn(page, t.drop).click();
    await page.clock.runFor(8000);
    if ((await color(page).textContent()) === t.pale) return vol(page);
  }
  throw new Error("never turned pale pink");
}

for (const lang of ["en", "es"]) {
  test("Redox mode: the page, the purple fading, no pink before equivalence, and the first lasting pale pink (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, t.q + "&ca=0.1", {clock: true});
    // The page: no pH curve, meter, indicator menu or CSV, with Swirl the flask and the 5 to 1 reaction.
    await expect(page.locator("#zsa-ti-mode")).toHaveValue("redox");
    await expect(page.locator("#zsa-ti-mode option:checked")).toHaveText(t.redox);
    for (const id of ["graphcard", "ph-item", "indicator", "csv"]) await expect(page.locator("#zsa-ti-" + id)).toBeHidden();
    await expect(btn(page, t.swirl)).toBeVisible();
    await expect(page.locator("#zsa-ti-acid-note")).toBeVisible();
    await expect(page.locator("#zsa-ti-reaction")).toContainText("MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O");
    await expect(page.locator("#zsa-ti-indicator-text")).toContainText(es ? "El permanganato es su propio indicador" : "Permanganate is its own indicator");
    await expect(page.locator("#zsa-ti-analyte")).toHaveValue("fe2");
    await expect(page.locator("#zsa-ti-titrant")).toHaveValue("mno4");
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("0.1");
    await expect(page.locator("#zsa-ti-ct")).toHaveValue("0.02");
    await expect(page.locator("#zsa-ti-analysis-eyebrow")).toHaveText(es ? "3. ANÁLISIS" : "3. Analyze", {ignoreCase: true});
    await expect(color(page)).toHaveText(t.colorless);
    await expect(page.locator("#zsa-ti-v-value")).toHaveText("0.00 mL");
    await expect(page.getByRole("img", {name: /^(Burette reading|Lectura de la bureta)/}).first()).toBeVisible();

    // One drop: purple at once, gone after a few seconds of swirling (the flask is colorless, 0.05 mL is far from the end).
    await btn(page, t.swirl).click();
    await expect(btn(page, t.swirl)).toHaveAttribute("aria-pressed", "true");
    await btn(page, t.drop).click();
    await expect(color(page)).toHaveText(t.purple);
    expect(await vol(page)).toBeCloseTo(0.05, 5);
    await page.clock.runFor(8000);
    await expect(color(page)).toHaveText(t.colorless);
    await expect(live(page)).toContainText(es ? t.faded : t.faded);

    // Swirling fades a drop sooner: after 1.5 s a swirled drop is gone and a drop in a flask left alone is still purple.
    await btn(page, t.restart).click();
    await btn(page, t.swirl).click();
    await btn(page, t.drop).click();
    await page.clock.runFor(1500);
    await expect(color(page)).toHaveText(t.colorless);
    await btn(page, t.swirl).click();
    await expect(btn(page, t.swirl)).toHaveAttribute("aria-pressed", "false");
    await btn(page, t.drop).click();
    await page.clock.runFor(1500);
    await expect(color(page)).toHaveText(t.fading);
    await page.clock.runFor(20000);
    await expect(color(page)).toHaveText(t.colorless);

    // To 24.5 mL: pale yellow, never pale pink, and each drop's purple takes longer near the end.
    await btn(page, t.restart).click();
    await rush(page, t, 24.5);
    expect(await vol(page)).toBeGreaterThan(24.3);
    expect(await vol(page)).toBeLessThan(24.7);
    await expect(color(page)).toHaveText(t.yellow);
    const first = await dropsToPink(page, t);
    // 25.00 mL is the equivalence volume (2.50 mmol Fe²⁺, 0.500 mmol MnO₄⁻, 0.0200 M); the pink comes with the first drop past it.
    expect(first).toBeGreaterThan(25.0);
    expect(first).toBeLessThan(25.0 + 2 * M.DROP + 1e-9);
    await expect(live(page)).toContainText(t.stays);
    // It lasts. Stop swirling first so nothing is animating, then jump the idle clock a minute in one step instead of
    // running every animation frame of it (2J-01: the frame-by-frame minute timed out on a loaded runner).
    await btn(page, t.swirl).click();
    await expect(btn(page, t.swirl)).toHaveAttribute("aria-pressed", "false");
    await page.clock.fastForward(60000);
    await expect(color(page)).toHaveText(t.pale);

    // Record the endpoint, answer from the data, check, show the key points.
    await btn(page, t.endpoint).click();
    await expect(page.locator("#zsa-ti-endpoint-text")).toContainText(t.endText + M.fmt(first) + " mL (" + t.pale + ")");
    const n = first * 0.02;
    await page.locator("[data-question='veq']").fill(String(first));
    await page.locator("[data-question='nmn']").fill(n.toFixed(3));
    await page.locator("[data-question='nfe']").fill((5 * n).toFixed(3));
    await expect(page.locator("[data-question='conc']")).toHaveCount(0);
    await btn(page, t.checkMine).click();
    await expect(page.locator("#zsa-ti-feedback .zsa-ti-ok")).toHaveCount(3);
    await page.locator("[data-question='nfe']").fill(n.toFixed(3));
    await btn(page, t.checkMine).click();
    await expect(page.locator("#zsa-ti-feedback .zsa-ti-notyet")).toHaveCount(1);
    await expect(page.locator("#zsa-ti-feedback .zsa-ti-notyet")).toContainText(es ? "5 Fe²⁺ por cada 1 MnO₄⁻" : "5 Fe²⁺ for every 1 MnO₄⁻");
    await btn(page, t.keys).click();
    await expect(keyRow(page, t.eq)).toHaveText("25.00 mL");
    await expect(keyRow(page, t.mn)).toHaveText("0.500 mmol");
    await expect(keyRow(page, t.fe)).toContainText("2.500 mmol");
    await expect(page.locator("#zsa-ti-keypoints")).toContainText(es ? "El permanganato es su propio indicador" : "Permanganate is its own indicator");
    await expect(page.locator("#zsa-ti-graph-desc")).toBeAttached();
    await finish(page);
  });

  test("Redox mode: the unknown is random, found from the volume, and Fe²⁺ never shows pink early (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await page.addInitScript(() => { Math.random = () => 0.5; });
    await open(page, t.q, {clock: true});
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("unknown");
    await expect(page.locator("#zsa-ti-ca option:checked")).toHaveText(t.unknown);
    await expect(page.locator("[data-question='conc']")).toBeVisible();
    // Math.random fixed at 0.5 puts the hidden unknown at the middle of its range, 0.070 M.
    const ca = Math.round((M.REDOX.UNKNOWN.min + 0.5 * (M.REDOX.UNKNOWN.max - M.REDOX.UNKNOWN.min)) * 1000) / 1000;
    const veq = M.redoxEquivalence({ca, va: 25, ct: 0.02});
    await rush(page, t, veq - 0.2);
    expect(await vol(page)).toBeLessThan(veq);
    const end = await dropsToPink(page, t);
    expect(end - veq).toBeGreaterThan(0);
    expect(end - veq).toBeLessThan(2 * M.DROP + 1e-9);
    await btn(page, t.endpoint).click();
    // The student's calculation from the buret volume.
    await page.locator("[data-question='veq']").fill(String(end));
    await page.locator("[data-question='nmn']").fill((0.02 * end).toFixed(4));
    await page.locator("[data-question='nfe']").fill((5 * 0.02 * end).toFixed(4));
    await page.locator("[data-question='conc']").fill((5 * 0.02 * end / 25).toFixed(4));
    await btn(page, t.checkMine).click();
    await expect(page.locator("#zsa-ti-feedback .zsa-ti-ok")).toHaveCount(4);
    await page.locator("[data-question='conc']").fill((0.02 * end / 25).toFixed(4));
    await btn(page, t.checkMine).click();
    await expect(page.locator("#zsa-ti-feedback .zsa-ti-notyet")).toHaveCount(1);
    await finish(page);
  });

  test("the Mode menu switches between the two titrations and keeps each setup (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es&analyte=hcl" : "?analyte=hcl");
    await expect(page.locator("#zsa-ti-mode")).toHaveValue("acidbase");
    await expect(page.locator("#zsa-ti-mode option:checked")).toHaveText(t.acid);
    await expect(btn(page, t.swirl)).toBeHidden();
    await expect(page.locator("#zsa-ti-graphcard")).toBeVisible();
    await expect(page.locator("#zsa-trlc-check")).toBeHidden();
    await expect(page.locator("#zsa-tlc-check")).toBeVisible();
    await page.locator("#zsa-ti-ca").selectOption("0.2");
    await page.locator("#zsa-ti-mode").selectOption("redox");
    await expect(page.locator("#zsa-ti-analyte")).toHaveValue("fe2");
    await expect(page.locator("#zsa-ti-analyte option")).toHaveCount(1);
    await expect(page.locator("#zsa-ti-ca option")).toHaveCount(3);
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("unknown");
    await expect(page.locator("#zsa-ti-graphcard")).toBeHidden();
    await expect(page.locator("#zsa-ti-ph-item")).toBeHidden();
    await expect(page.locator("#zsa-tlc-check")).toBeHidden();
    await expect(page.locator("#zsa-trlc-check")).toBeVisible();
    await expect(page.locator("#zsa-trlc-check .zsa-labcheck")).toBeVisible();
    await expect(live(page)).toContainText(es ? "Cambiaste de modo" : "Mode changed");
    await page.locator("#zsa-ti-va").selectOption("10");
    await page.locator("#zsa-ti-mode").selectOption("acidbase");
    // The acid-base setup is as it was left: HCl at 0.200 M, with its pH curve, meter and indicator back.
    await expect(page.locator("#zsa-ti-analyte")).toHaveValue("hcl");
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("0.2");
    await expect(page.locator("#zsa-ti-va")).toHaveValue("25");
    await expect(page.locator("#zsa-ti-indicator")).toBeVisible();
    await expect(page.locator("#zsa-ti-ph-value")).toHaveText("0.70");
    await expect(page.locator("#zsa-ti-graphcard")).toBeVisible();
    await expect(page.locator("#zsa-ti-csv")).toBeVisible();
    await expect(page.locator("#zsa-ti-questions input")).toHaveCount(2);
    await expect(page.locator("#zsa-ti-analysis-eyebrow")).toHaveText(es ? "4. ANÁLISIS" : "4. Analyze", {ignoreCase: true});
    await page.locator("#zsa-ti-mode").selectOption("redox");
    await expect(page.locator("#zsa-ti-va")).toHaveValue("10");
    await finish(page);
  });
}

// ---------- The redox Lab check ----------
const lc = page => page.locator("#zsa-trlc-check .zsa-labcheck");
const Q = id => data.redoxCheck.questions.find(x => x.id === id).setup;
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, t, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: t.check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? t.correct : t.retry);
}
const labels = page => lc(page).locator(".zsa-labcheck-choice span").allTextContents();

for (const lang of ["en", "es"]) {
  test("the whole redox Lab check, answered by using the lab, and the teacher checker reads the TRLC code (" + lang + ")", async ({page}) => {
    test.setTimeout(300000);
    const es = lang === "es", t = T(es);
    await open(page, t.q + "&check=1", {clock: true});
    await expect(page.locator("#zsa-trlc-check")).toBeVisible();
    await expect(page.locator("#zsa-tlc-check")).toBeHidden();
    await expect(lc(page)).toHaveAttribute("open", "");
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator("#zsa-ti-v-value")).toHaveText("0.00 mL");
      await expect(page.locator("#zsa-ti-keypoints")).toBeHidden();
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. 20.00 mL of 0.0500 M Fe²⁺ with 0.0200 M KMnO₄: 10.00 mL. A wrong try (1 to 1) first.
    await setup();
    await expect(page.locator("#zsa-ti-mode")).toHaveValue("redox");
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("0.05");
    await expect(page.locator("#zsa-ti-va")).toHaveValue("20");
    expect(await labels(page)).toEqual(expect.arrayContaining(["10.00 mL", "50.00 mL", "20.00 mL", "250.00 mL"]));
    await rush(page, t, 9.8);
    const v1 = await dropsToPink(page, t);
    expect(Math.abs(v1 - 10)).toBeLessThan(0.2);
    await btn(page, t.endpoint).click();
    await answer(page, t, "50.00 mL", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "1 a 1" : "1 to 1");
    await answer(page, t, "10.00 mL", true);

    // 2. Why the purple fades: add a drop and watch it go. The right answer is the reaction.
    await next(); await setup();
    await btn(page, t.swirl).click();
    await btn(page, t.drop).click();
    await expect(color(page)).toHaveText(t.purple);
    await page.clock.runFor(8000);
    await expect(color(page)).toHaveText(t.colorless);
    const right2 = es ? "El MnO₄⁻ violeta reacciona con Fe²⁺ y se convierte en Mn²⁺, casi incoloro, mientras quede Fe²⁺." : "The purple MnO₄⁻ reacts with Fe²⁺ and becomes nearly colorless Mn²⁺, as long as Fe²⁺ remains.";
    await answer(page, t, es ? "Un indicador en el matraz cambia de color." : "An indicator in the flask changes color.", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "no hay indicador" : "no indicator");
    await answer(page, t, right2, true);

    // 3. The first lasting pale pink.
    await next(); await setup();
    await rush(page, t, 24.8);
    await dropsToPink(page, t);
    await answer(page, t, es ? "El primer rosa pálido que se mantiene después de agitar." : "The first pale pink that lasts after swirling.", true);

    // 4 and 5. The fixed unknown, 0.0720 M: 18.00 mL, 0.360 mmol MnO₄⁻, 1.800 mmol Fe²⁺, 0.072 M.
    await next(); await setup();
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("unknown");
    expect(Q("moles").ca).toBe(0.072);
    await rush(page, t, 17.8);
    const v4 = await dropsToPink(page, t);
    await btn(page, t.endpoint).click();
    expect((5 * 0.02 * v4).toFixed(1)).toBe("1.8");
    await answer(page, t, "0.360 mmol", false);
    await answer(page, t, "1.800 mmol", true);
    await next();
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("unknown");
    await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    await rush(page, t, 17.8);
    const v5 = await dropsToPink(page, t);
    await btn(page, t.endpoint).click();
    expect((5 * 0.02 * v5 / 25).toFixed(3)).toBe("0.072");
    await answer(page, t, "0.072 M", true);

    // First-try score 2: questions 1, 2 and 4 were missed once, 3 and 5 were right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(2));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^TRLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Virtual Titration Simulator");
    expect(d.activity.id).toBe(45);
    expect(d.version).toBe("1.3");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({volume: 0, fade: 0, endpoint: 1, moles: 0, unknown: 1});
    // Copying only part of the code does not make it safe: the language link still warns that the code would be lost.
    // Start over first, so the only thing at risk is the completion code.
    await page.locator("#zsa-ti-restart").click();
    await lc(page).locator(".zsa-labcheck-code").evaluate(input => { input.focus(); input.setSelectionRange(0, 4); input.dispatchEvent(new ClipboardEvent("copy", {bubbles: true})); });
    await page.locator("nav.zsa-languages a[lang='" + (es ? "en" : "es-MX") + "']").click();
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await finish(page);
  });
}

test("the redox Lab check is closed without ?check=1, the acid-base one opens as before, and the checker reads a TRLC code", async ({page}) => {
  await open(page, "?mode=redox", {clock: true});
  await expect(lc(page)).not.toHaveAttribute("open", "");
  await expect(lc(page).locator("summary")).toContainText("Lab check");
  await page.goto("/titration-lab/?check=1");
  await expect(page.locator("#zsa-tlc-check .zsa-labcheck")).toHaveAttribute("open", "");
  await expect(page.locator("#zsa-trlc-check")).toBeHidden();
  await page.goto("/check/");
  await page.locator("textarea").first().fill("Student\tTRLC-01SP-SG02-2K8S-0D0E-Y");
  await page.getByRole("button", {name: /Check codes/}).click();
  await expect(page.locator("body")).toContainText("Virtual Titration Simulator (Redox Lab check)");
  await expect(page.locator("body")).toContainText("Why the purple fades: 1 / 1");
  await expect(page.locator("body")).toContainText("Finding an unknown iron(II) concentration: 0 / 1");
});

for (const [lang, width, height] of [["en", 1366, 657], ["es", 390, 664]]) {
  test("Redox mode layout, 44 px targets and axe-core (" + lang + ", " + width + " px)", async ({page}) => {
    const es = lang === "es", t = T(es);
    await page.setViewportSize({width, height});
    await open(page, t.q + "&ca=0.1&check=1", {clock: true});
    await rush(page, t, 24.5);
    await dropsToPink(page, t);
    await btn(page, t.endpoint).click();
    await btn(page, t.keys).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const small = await page.evaluate(() => [...document.querySelectorAll("main button, main select, main input:not([type=radio]):not([type=checkbox]), main textarea, main summary")]
      .filter(e => e.offsetParent !== null && !e.closest("dialog") && !e.closest("[hidden]"))
      .map(e => [e.id || e.textContent.trim().slice(0, 20), e.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([n, r]) => n + " " + Math.round(r.width) + "x" + Math.round(r.height)));
    expect(small).toEqual([]);
    await page.clock.resume();   // axe-core waits on timers, which the paused fake clock never fires
    await axe(page, "redox " + lang);
    await finish(page);
  });
}

// ---------- Codex review 2: a mode round trip, the reflection per mode, and the language link ----------
for (const lang of ["en", "es"]) {
  test("a mode round trip keeps the same redox unknown and each mode's reflection (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    // Every draw is different, so a redraw on re-entry shows up as a changed concentration.
    await page.addInitScript(() => { let n = 0; Math.random = () => { n += 0.137; return n % 1; }; });
    await open(page, t.q);
    await btn(page, t.keys).click();
    const before = await page.locator("#zsa-ti-keypoints").textContent();
    await page.locator("#zsa-ti-reflection").fill("redox notes");
    await page.locator("#zsa-ti-mode").selectOption("acidbase");
    await expect(page.locator("#zsa-ti-reflection")).toHaveValue("");
    await page.locator("#zsa-ti-reflection").fill("acid-base notes");
    await page.locator("#zsa-ti-mode").selectOption("redox");
    await expect(page.locator("#zsa-ti-reflection")).toHaveValue("redox notes");
    await expect(page.locator("#zsa-ti-print-reflection")).toHaveText("redox notes");
    await btn(page, t.keys).click();
    expect(await page.locator("#zsa-ti-keypoints").textContent()).toBe(before);
    await page.locator("#zsa-ti-mode").selectOption("acidbase");
    await expect(page.locator("#zsa-ti-reflection")).toHaveValue("acid-base notes");
    await finish(page);
  });

  test("the language link keeps the mode and asks before it drops a titration (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, es ? "?lang=es" : "");
    await page.locator("#zsa-ti-mode").selectOption("redox");
    expect(new URL(page.url()).searchParams.get("mode")).toBe("redox");
    await page.locator("#zsa-ti-drop").click();
    const link = page.locator("nav.zsa-languages a[lang='" + (es ? "en" : "es-MX") + "']");
    await link.click();
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    expect(new URL(page.url()).searchParams.get("mode")).toBe("redox");
    await finish(page);
  });

  test("the language link also asks after a setup-only change (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, es ? "?lang=es" : "");
    await page.locator("#zsa-ti-mode").selectOption("redox");
    const link = page.locator("nav.zsa-languages a[lang='" + (es ? "en" : "es-MX") + "']");
    await page.locator("#zsa-ti-va").selectOption("10");
    await link.click();
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await finish(page);
  });
}

test("an unsubmitted Lab check choice survives a rebuild of the panel and counts as work at risk", async ({page}) => {
  const t = T(false);
  await open(page, t.q + "&check=1");
  const radios = lc(page).locator(".zsa-labcheck-choice input");
  await radios.nth(1).check();
  const picked = await lc(page).locator(".zsa-labcheck-choice").nth(1).locator("span").textContent();
  // Close and reopen the panel: it is rebuilt, and the choice is still there with Check enabled.
  await lc(page).locator("summary").click();
  await lc(page).locator("summary").click();
  await expect(lc(page).locator(".zsa-labcheck-choice input:checked")).toHaveCount(1);
  await expect(lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("input:checked")}).locator("span")).toHaveText(picked);
  await expect(lc(page).getByRole("button", {name: t.check, exact: true})).toBeEnabled();
  // A language link now asks before it reloads.
  await page.locator("nav.zsa-languages a[lang='es-MX']").click();
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  await finish(page);
});

for (const mode of ["acid-base", "redox"]) {
  test("with reduced motion one drop leaves no animation frames running once the apparatus settles (" + mode + ")", async ({page}) => {
    await page.addInitScript(() => {
      window.__frames = 0;
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = fn => raf(t => { window.__frames++; fn(t); });
    });
    await open(page, mode === "redox" ? "?mode=redox" : "", {reduced: true});
    await page.locator("#zsa-ti-drop").click();
    await page.waitForTimeout(12000);
    const before = await page.evaluate(() => window.__frames);
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => window.__frames) - before).toBeLessThanOrEqual(1);
    await finish(page);
  });
}
