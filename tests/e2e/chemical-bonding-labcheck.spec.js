"use strict";
// Chemical Bonding Lab check (?check=1) in the browser: the whole check answered while using the lab, in English and
// Spanish; every wrong choice's feedback, Show me, Start over and the teacher checker; the lab without ?check=1; and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations
// and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The answers come from model.js.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../chemical-bonding-lab/model.js");
const adapter = require("../../chemical-bonding-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const {loadData} = require("../support/load-data");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const DATA = loadData("chemical-bonding-lab/data.js").check; // English
const SLOTS = adapter.values(model, s => s, DATA.water);
const Q = DATA.questions.map(q => adapter.resolve(q, SLOTS));

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__bdMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish, except the shared About section, which carries its own Spanish,
  // and the volume labels on the glassware (a number and mL, the same in both languages).
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !/^[\\d.]+ mL$/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Test five unknown solids|Properties of Ionic Compounds$|Bond Properties$|2\\.1 Types of Chemical Bonds$|Chemistry$|AP Chemistry$|CC BY-NC-SA)/.test(text)) window.__bdMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/chemical-bonding-lab/" + query);
  await expect(page.locator("#station-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__bdMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const lcd = page => page.locator("#scene-content text.lcd");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de",
  b: {touch: "Toca el sólido con las puntas", water: ["Pesa 0.10 g", "Mide 50.0 mL de agua", "Pasa al vaso de precipitados", "Agita con la varilla de vidrio", "Sumerge la sonda de conductividad"],
    load: "Coloca las cinco porciones", on: "Enciende la parrilla", readMp: "Lee los puntos de fusión", cyclo: ["Mide 5.0 mL de ciclohexano", "Agrega el disolvente y una punta de espátula de sólido", "Agita e inicia la observación", "Adelanta a 5:00"],
    pestle: "Presiona con el pistilo"},
  words: {open: "ABIERTO", none: "NULA"}, station: {solid: "Conductividad del sólido"}, badge2: "MUESTRA DESCONOCIDA 2",
  dissolved: "Los gránulos pálidos se disuelven por completo", stillSolid: "Las muestras desconocidas 2 y 5 siguen sólidas hasta 300 °C", mpTable: "Puntos de fusión de las cinco muestras desconocidas", decomposes: "se descompone",
  violet: "se disuelven y forman una solución violeta", flat: "El sólido se aplana en una pieza delgada",
  labels: {water2: "Se disuelve por completo y la conductividad es ALTA", water3: "Se disuelve por completo y la conductividad es NULA", still: "Muestra desconocida 5",
    violet: "Los cristales se disuelven y el líquido se pone violeta", flat: "Se aplana en una pieza delgada"},
  score: "4 de 5 correctas al primer intento.", ionsFeedback: "Disolverse no siempre significa conducir."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of",
    b: {touch: "Touch probes to solid", water: ["Weigh 0.10 g", "Measure 50.0 mL water", "Transfer to beaker", "Stir with glass rod", "Immerse conductivity probe"],
      load: "Load all five portions", on: "Switch on hot plate", readMp: "Read melting points", cyclo: ["Measure 5.0 mL cyclohexane", "Add solvent & spatula-tip solid", "Stir & start observation", "Advance to 5:00"],
      pestle: "Press with pestle"},
    words: {open: "OPEN", none: "NONE"}, station: {solid: "Solid conductivity"}, badge2: "UNKNOWN 2",
    dissolved: "The pale granules dissolve completely", stillSolid: "Unknowns 2 and 5 remain solid up to 300 °C", mpTable: "Melting points of the five unknowns", decomposes: "decomposes",
    violet: "dissolve, producing a violet solution", flat: "The solid flattens into a thin piece",
    labels: {water2: Q[1].choices[1][1], water3: Q[1].choices[0][1], still: Q[2].choices[0][1], violet: Q[3].choices[0][1], flat: Q[4].choices[0][1]},
    score: "4 of 5 right on the first try.", ionsFeedback: "Dissolving does not always mean conducting."};
const exact = s => new RegExp("^" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: exact(label)})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const bench = (page, name) => page.locator("#interaction").getByRole("button", {name, exact: true});

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while using the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    expect(await page.locator("#zsa-bd-check").count()).toBe(1);
    const setup = async () => {
      const b = lc(page).getByRole("button", {name: t.setup, exact: true});
      await b.click();
      await expect(b).toBeFocused(); // focus stays in the Lab check
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Unknown 2 at the solid conductivity tester: OPEN before the probes touch, then NONE.
    await setup();
    await expect(page.locator("#station-title")).toHaveText(t.station.solid);
    await expect(page.locator("#sample-badge")).toHaveText(t.badge2);
    await expect(lcd(page)).toHaveText(t.words.open);
    await bench(page, t.b.touch).click();
    await expect(lcd(page)).toHaveText(t.words.none);
    await answer(page, es, await lcd(page).textContent(), true);

    // 2. Unknown 3 in water: it dissolves, and the meter reads NONE. One wrong try first.
    await next(); await setup();
    await expect(page.locator('[data-station="water"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-sample="3"]')).toHaveAttribute("aria-pressed", "true");
    for (const name of t.b.water) await bench(page, name).click();
    await expect(page.locator("#observation")).toContainText(t.dissolved);
    await expect(lcd(page)).toHaveCount(2); // the balance display (0.00 g) and the conductivity meter
    await expect(lcd(page).last()).toHaveText(t.words.none);
    await answer(page, es, t.labels.water2, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.ionsFeedback);
    await answer(page, es, t.labels.water3, true);

    // 3. All five on the hot plate up to 300 °C: Unknowns 2 and 5 are still solid. Read melting points: Unknown 5 is highest.
    await next(); await setup();
    await expect(page.locator('[data-station="melting"]')).toHaveAttribute("aria-pressed", "true");
    await bench(page, t.b.load).click();
    await bench(page, t.b.on).click();
    await expect(page.locator("#scene-detail")).toHaveText("300 °C", {timeout: 25000});
    await expect(page.locator("#observation")).toContainText(t.stillSolid);
    await bench(page, t.b.readMp).click();
    const table = page.locator("#interaction table");
    await expect(table.locator("caption")).toHaveText(t.mpTable);
    await expect(table.locator("tbody tr")).toHaveCount(5);
    for (const n of [1, 2, 3, 4, 5]) {
      const row = table.locator("tbody tr").nth(n - 1);
      await expect(row.locator("th")).toHaveText(String(n));
      await expect(row.locator("td")).toHaveText(model.points[n].mp + " °C" + (model.points[n].decomposes ? " (" + t.decomposes + ")" : ""));
    }
    await answer(page, es, t.labels.still, true);

    // 4. Unknown 4 in cyclohexane, advanced to 5:00: a violet solution.
    await next(); await setup();
    await expect(page.locator('[data-sample="4"]')).toHaveAttribute("aria-pressed", "true");
    for (const name of t.b.cyclo) await bench(page, name).click();
    await expect(page.locator("#observation")).toContainText(t.violet);
    await answer(page, es, t.labels.violet, true);

    // 5. Unknown 1 under the pestle: it flattens.
    await next(); await setup();
    await expect(page.locator('[data-station="malleability"]')).toHaveAttribute("aria-pressed", "true");
    await bench(page, t.b.pestle).click();
    await expect(page.locator("#observation")).toContainText(t.flat, {timeout: 5000});
    await answer(page, es, t.labels.flat, true);

    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score);
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^CHLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Chemical Bonding Lab");
    expect(d.activity.id).toBe(23);
    expect(d.version).toBe("1.3");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({solid: 1, water: 0, melt: 1, solvent: 1, press: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("every wrong choice gives its own feedback, Show me after two tries, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  for (let i = 0; i < Q.length; i++) {
    const q = Q[i];
    await expect(lc(page).locator("legend")).toHaveText(q.question);
    let tries = 0;
    for (const c of q.choices.filter(x => x[2] !== null)) {
      await answer(page, false, c[1], false);
      tries++;
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText(q.feedback[c[2]] + " Try again.");
      await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeVisible({visible: tries >= 2});
    }
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("Answer shown. " + q.explanation);
    await expect(lc(page).locator(".zsa-labcheck-choice").filter({hasText: "Correct answer"})).toContainText(q.choices.find(x => x[2] === null)[1]);
    if (i < Q.length - 1) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("0 of 5 right on the first try.");
  const shown = codes.decode(await lc(page).locator(".zsa-labcheck-code").inputValue(), 8191);
  expect(shown.status).toBe("valid"); expect(shown.show).toBe(5);
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try except the last, then the code in the checker.
  for (const q of Q.slice(0, 4)) { await answer(page, false, q.choices[0][1], true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, Q[4].choices[1][1], false);
  await answer(page, false, Q[4].choices[0][1], true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Chemical Bonding Lab (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Malleable or brittle: 0 / 1");
});

test("without ?check=1 the Lab check is closed and the lab works as before", async ({page}) => {
  await open(page, "");
  expect(await page.locator("#zsa-bd-check").count()).toBe(1);
  await expect(lc(page)).toHaveCount(1);
  await expect(lc(page)).not.toHaveAttribute("open", "");
  await expect(lc(page).locator("summary")).toContainText("Lab check");
  await expect(page.locator(".zsa-labcheck input, .zsa-labcheck-body button")).toHaveCount(0);
  await expect(page.locator("textarea,input:not([readonly]):not([type=range])")).toHaveCount(0);
  // The lab opens on Unknown 1, Appearance, as before, and its tests still read from the model.
  await expect(page.locator("#station-title")).toHaveText("Appearance");
  await expect(page.locator("#sample-badge")).toHaveText("UNKNOWN 1");
  await page.locator('[data-station="solid"]').click();
  await expect(lcd(page)).toHaveText("OPEN");
  await bench(page, "Touch probes to solid").click();
  await expect(lcd(page)).toHaveText(model.samples[1].solid);
  await expect(page.locator("#observation")).toHaveText("Solid conductivity: very high. Both probes are touching the solid.");
  await page.locator('[data-station="melting"]').click();
  await bench(page, "Load all five portions").click();
  await bench(page, "Switch on hot plate").click();
  await expect(page.locator("#observation")).toContainText("Unknown 4 gives off faint violet vapor", {timeout: 6000});
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
      await answer(page, es, T(es).labels.water2, false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice, .zsa-labcheck-code"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      await finish(page);
    });
  }
}
