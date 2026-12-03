"use strict";
// Virtual Titration Simulator Lab check (?check=1) in the browser: the whole check answered by using the lab (stopcock,
// drops, Record endpoint, Show key points, the Indicator menu), in English and Spanish; Show me, Start over, a setup
// while the stopcock is open, the fixed unknown and the teacher checker; the lab without ?check=1; and layout and axe at
// phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text the
// page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../titration-lab/chem.js");
const data = require("../../titration-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const Q = id => data.check.questions.find(x => x.id === id).setup;
// The right answers as the lab prints them, worked from the model for each setup.
const RIGHT = {
  volume: M.fmt(M.equivalence(Q("volume"))) + " mL",
  weak: "pH " + M.fmt(M.pH(Q("weak"), 0)),
  eqph: "pH " + M.fmt(M.keyPoints(Q("eqph")).pHeq),
  unknown: M.fmt(Q("unknown").ca, 3) + " M"
};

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
      var bare = text.replace(/\\{\\w+\\}/g, "").replace(/\\b(pH|pKa|mL)\\b/g, "");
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
  await expect(page.locator("#zsa-ti-ph-value")).not.toBeEmpty();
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
const lc = page => page.locator("#zsa-tlc-check .zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  fast: "Chorro rápido", closed: "Cerrada", drop: "Agregar una gota", endpoint: "Registrar punto final", keys: "Mostrar puntos clave",
  pink: ["rosa pálido", "rosa"], red: ["roja"], eq: "Punto de equivalencia", verdict: "Es una buena elección.", endText: "Punto final registrado a los ",
  checkMine: "Revisar mis respuestas", unknownOption: "Desconocida (encuéntrala)", score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    fast: "Fast stream", closed: "Closed", drop: "Add one drop", endpoint: "Record endpoint", keys: "Show key points",
    pink: ["pale pink", "pink"], red: ["red"], eq: "Equivalence point", verdict: "A good choice.", endText: "Endpoint recorded at ",
    checkMine: "Check my answers", unknownOption: "Unknown (find it)", score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function labels(page) { return lc(page).locator(".zsa-labcheck-choice span").allTextContents(); }
const added = async page => parseFloat(await page.locator("#zsa-ti-v-value").textContent());
// The lab's own controls, by the names the questions use: a fast stream to just before the end (on the fake clock),
// then one drop at a time until the Solution color readout shows an endpoint color (one drop can take a strong acid
// from colorless straight to pink, past pale pink).
async function titrate(page, es, before, colors) {
  await page.getByRole("button", {name: T(es).fast, exact: true}).click();
  await page.clock.runFor(Math.ceil(before / 2 * 1000));
  await page.getByRole("button", {name: T(es).closed, exact: true}).click();
  expect(await added(page)).toBeLessThan(before + 0.3);
  for (let i = 0; i < 80 && !colors.includes(await page.locator("#zsa-ti-color-value").textContent()); i++) {
    await page.getByRole("button", {name: T(es).drop, exact: true}).click();
  }
  expect(colors).toContain(await page.locator("#zsa-ti-color-value").textContent());
  return added(page);
}
const keyRow = (page, term) => page.locator("#zsa-ti-keypoints dt", {hasText: new RegExp("^" + escape(term) + "$")}).locator("xpath=following-sibling::dd[1]");

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by using the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""), {clock: true});
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator("#zsa-ti-v-value")).toHaveText("0.00 mL");
      await expect(page.locator("#zsa-ti-keypoints")).toBeHidden();
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. 20.00 mL of 0.100 M HCl with 0.200 M NaOH. One wrong try first (equal volumes), then the endpoint.
    await setup();
    await expect(page.locator("#zsa-ti-analyte")).toHaveValue("hcl");
    await expect(page.locator("#zsa-ti-va")).toHaveValue("20");
    await expect(page.locator("#zsa-ti-ct")).toHaveValue("0.2");
    expect(RIGHT.volume).toBe("10.00 mL");
    const v1 = await titrate(page, es, 9.5, t.pink);
    expect(Math.abs(v1 - 10)).toBeLessThan(0.2);
    await page.getByRole("button", {name: t.endpoint, exact: true}).click();
    await expect(page.locator("#zsa-ti-endpoint-text")).toContainText(t.endText + M.fmt(v1) + " mL");
    expect(await labels(page)).toEqual(expect.arrayContaining(["10.00 mL", "20.00 mL", "40.00 mL", "2.00 mL"]));
    await answer(page, es, "20.00 mL", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "más concentrado" : "more concentrated");
    await answer(page, es, RIGHT.volume, true);

    // 2. The default acetic acid: the pH readout before anything is added.
    await next(); await setup();
    await expect(page.locator("#zsa-ti-analyte")).toHaveValue("acetic");
    await expect(page.locator("#zsa-ti-ph-value")).toHaveText(RIGHT.weak.replace("pH ", ""));
    expect(RIGHT.weak).toBe("pH 2.88");
    await answer(page, es, RIGHT.weak, true);

    // 3. Ammonia with HCl and methyl red: titrate until red, then the Equivalence point row. Two wrong tries, Show me.
    await next(); await setup();
    await expect(page.locator("#zsa-ti-titrant")).toHaveValue("hcl");
    await expect(page.locator("#zsa-ti-indicator")).toHaveValue("methylred");
    await titrate(page, es, 24, t.red);
    await page.getByRole("button", {name: t.keys, exact: true}).click();
    await expect(keyRow(page, t.eq)).toHaveText("25.00 mL, pH 5.28");
    expect(RIGHT.eqph).toBe("pH 5.28");
    await answer(page, es, "pH 7.00", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "pH 11.12", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Methyl orange chosen: Show key points, then each indicator. Only phenolphthalein is a good choice.
    await next(); await setup();
    await expect(page.locator("#zsa-ti-indicator")).toHaveValue("methylorange");
    await page.getByRole("button", {name: t.keys, exact: true}).click();
    const good = [];
    for (const id of ["methylorange", "methylred", "bromothymol", "phenolphthalein"]) {
      await page.locator("#zsa-ti-indicator").selectOption(id);
      const sentence = await page.locator("#zsa-ti-keypoints p").first().textContent();
      if (sentence.includes(t.verdict)) good.push(await page.locator("#zsa-ti-indicator option:checked").textContent());
    }
    expect(good).toEqual([es ? "Fenolftaleína (pH 8.2 a 10.0)" : "Phenolphthalein (pH 8.2 to 10.0)"]);
    expect((await labels(page)).sort()).toEqual((await page.locator("#zsa-ti-indicator option").allTextContents()).slice(0, 4).sort());
    await answer(page, es, good[0], true);

    // 5. The fixed unknown: the menu says Unknown (find it), the endpoint gives 0.136 M.
    await next(); await setup();
    await expect(page.locator("#zsa-ti-ca")).toHaveValue("unknown");
    await expect(page.locator("#zsa-ti-ca option:checked")).toHaveText(t.unknownOption);
    const v5 = await titrate(page, es, 33.5, t.pink);
    await page.getByRole("button", {name: t.endpoint, exact: true}).click();
    expect((0.1 * v5 / 25).toFixed(3)).toBe("0.136");
    expect(RIGHT.unknown).toBe("0.136 M");
    await answer(page, es, RIGHT.unknown, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^TLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Virtual Titration Simulator");
    expect(d.activity.id).toBe(38);
    expect(d.version).toBe("1.3");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({volume: 0, weak: 1, eqph: 0, indicator: 1, unknown: 1});
    expect(d.show).toBe(1);
    // The lab's own Check my answers still works on the Lab check's sample, and its key points confirm the unknown.
    await page.locator("[data-question='veq']").fill("34.00");
    await page.locator("[data-question='pheq']").fill("7.00");
    await page.locator("[data-question='conc']").fill("0.136");
    await page.getByRole("button", {name: t.checkMine, exact: true}).click();
    await expect(page.locator("#zsa-ti-feedback .zsa-ti-ok")).toHaveCount(3);
    await finish(page);
  });
}

test("a setup while the stopcock is open starts the flask over, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1", {clock: true});
  const t = T(false);
  // A titration in progress with the default setup, then question 5's setup.
  await page.getByRole("button", {name: t.fast, exact: true}).click();
  await page.clock.runFor(1500);
  expect(await added(page)).toBeGreaterThan(1);
  await page.getByRole("button", {name: t.endpoint, exact: true}).click();
  for (let i = 0; i < 4; i++) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.getByRole("button", {name: t.closed, exact: true})).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(1000);
  await expect(page.locator("#zsa-ti-v-value")).toHaveText("0.00 mL");
  await expect(page.locator("#zsa-ti-endpoint-text")).toHaveText("No endpoint recorded yet.");
  await expect(page.locator("#zsa-ti-ca")).toHaveValue("unknown");
  await expect(page.locator("#zsa-ti-ph-value")).toHaveText(M.fmt(M.pH(Q("unknown"), 0)));
  await expect(page.locator("[data-question='conc']")).toBeVisible();
  // The fixed unknown: Show key points gives the same sample every time, and the lab's own Start over keeps it.
  await page.getByRole("button", {name: t.keys, exact: true}).click();
  await expect(keyRow(page, "Analyte concentration")).toHaveText("0.136 M");
  await page.locator("#zsa-ti-restart").click();
  await page.getByRole("button", {name: t.keys, exact: true}).click();
  await expect(keyRow(page, "Analyte concentration")).toHaveText("0.136 M");
  // Each wrong choice has its own feedback.
  const wrong = {"0.074 M": "wrong volume", "3.400 M": "amount of NaOH", "0.100 M": "NaOH concentration"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  const right = [RIGHT.volume, RIGHT.weak, RIGHT.eqph, "Phenolphthalein (pH 8.2 to 10.0)", RIGHT.unknown];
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
  await expect(row).toContainText("Virtual Titration Simulator (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Finding an unknown concentration: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "", {clock: true});
    expect(await page.locator("#zsa-tlc-check").count()).toBe(1);
    expect(await page.locator("#zsa-tlc-check .zsa-labcheck").count()).toBe(1);
    expect(await page.locator("#zsa-ti-check").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default setup, a titration past the endpoint and the lab's own Check my answers.
    await expect(page.locator("#zsa-ti-analyte")).toHaveValue("acetic");
    await expect(page.locator("#zsa-ti-ph-value")).toHaveText("2.88");
    await titrate(page, es, 24.5, t.pink);
    await page.getByRole("button", {name: t.endpoint, exact: true}).click();
    await page.locator("[data-question='veq']").fill("25.00");
    await page.locator("[data-question='pka']").fill("4.74");
    await page.getByRole("button", {name: t.checkMine, exact: true}).click();
    await expect(page.locator("#zsa-ti-feedback .zsa-ti-ok")).toHaveCount(2);
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Volumen en el punto final" : "Volume at the endpoint");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, "40.00 mL", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrong = [["40.00 mL", "2.00 mL"], ["pH 1.00", "pH 7.00"], ["pH 7.00", "pH 8.72"], null, ["0.074 M", "0.100 M"]];
      const ind = es ? ["Naranja de metilo (pH 3.1 a 4.4)", "Rojo de metilo (pH 4.4 a 6.2)"] : ["Methyl orange (pH 3.1 to 4.4)", "Methyl red (pH 4.4 to 6.2)"];
      wrong[3] = ind;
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
