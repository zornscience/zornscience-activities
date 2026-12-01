"use strict";
// Molar Mass Trap Lab check (?check=1) in the browser: the whole check answered with the lab's own controls, in
// English and Spanish; Show me, Start over, a setup in the middle of a fall, a language switch and the teacher
// checker; the lab without ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console errors
// or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. The numbers and layer descriptions come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../molar-mass-trap-lab/model.js");
const data = require("../../molar-mass-trap-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;

// The right answers as the lab prints them, worked from the model.
const settled = code => M.waxGeometry(code, Object.assign(M.createWaxSample(), {drops: 3, settlesAt: 0}), M.wax.settleMs);
const W = settled("W"), OIL = settled("M");
const slowest = Object.keys(M.shot.travelMs).reduce((a, b) => M.shot.travelMs[b] > M.shot.travelMs[a] ? b : a);
const RIGHT = {
  diameter: String(2 * W.radiusMm) + " mm",
  spread: OIL.heightMm.toFixed(1) + " mm",
  race: es => slowest + " " + (es ? ES[M.liquids[slowest]] : M.liquids[slowest]) + ": " + (M.shot.travelMs[slowest] / 1000).toFixed(2) + " s",
  mix: es => es ? ES["One uniform blue-tinted layer."] : "One uniform blue-tinted layer.",
  layers: es => es ? "Una franja transparente más pequeña sobre una franja azul." : "A smaller clear band above a blue band."
};

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__mmtMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), and 1-octanol, which is the same in Spanish.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (api.lang === "es" && /[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|1-octanol$|\\d+ g\\/mol$|\\(?OH\\)?$|15 cm × 15 cm$|CC BY-NC-SA 4\\.0$|About this activity$|Related lessons$|Compare how four liquids |Properties Due to IMF$|Types of IMF$|Chemistry$)/.test(text)) window.__mmtMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  if (opts.clock !== false) await page.clock.install();
  await page.goto("/molar-mass-trap-lab/" + query);
  await expect(page.locator("#intro-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__mmtMissing)).toEqual([]);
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
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function setup(page, es) {
  await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
  await expect(lc(page).getByRole("button", {name: T(es).setup, exact: true})).toBeFocused();
  await expect(page.locator("#intro")).toBeHidden();
  await expect(page.locator("#workspace")).toBeVisible();
}
const next = (page, es) => lc(page).getByRole("button", {name: T(es).next, exact: true}).click();

// The lab's own controls, as the questions name them.
async function drops(page) {
  for (let i = 0; i < 3; i++) { await page.locator("#dispense").click(); await page.clock.fastForward(300); }
  await page.clock.fastForward(2600);
  await expect(page.locator("#settle-clock")).toHaveText("0:30");
}
async function fall(page, code) {
  await page.locator(`#shot-tubes [data-shot-tube="${code}"]`).click();
  await page.locator("#shot-operate").click();
  await page.clock.fastForward(750);
  await page.locator("#shot-operate").click();
  await page.clock.fastForward(M.shot.travelMs[code] + 600);
  await expect(page.locator("#shot-stopwatch")).toHaveAttribute("data-state", "stopped");
  return page.locator("#shot-time").textContent();
}
async function mix(page, pair) {
  for (const code of pair) {
    await page.locator("#mix-liquid").selectOption(code);
    await page.locator("#mix-action").click();
    await page.clock.fastForward(500);
  }
  await page.locator("#mix-action").click();   // Add stopper
  for (let i = 0; i < 5; i++) { await page.locator("#mix-action").click(); await page.clock.fastForward(800); }
  await page.clock.fastForward(400);
  await page.locator("#mix-advance").click();
  await expect(page.locator("#mix-elapsed")).toHaveText("1:00");
  await page.locator("#mix-read").click();
  return page.locator("#mix-observation").textContent();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered with the lab's controls (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");

    // 1. Water on wax paper. The ruler starts away from the edge; one wrong try with that reading first.
    await setup(page, es);
    await expect(page.locator('#bottles [data-bottle="W"]')).toHaveAttribute("aria-pressed", "true");
    await drops(page);
    await page.locator("#read-edges").click();
    await expect(page.locator("#edge-reading")).toContainText(es ? "Borde derecho 19 mm" : "Right edge 19 mm");
    await answer(page, es, "19 mm", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "borde izquierdo" : "left edge");
    await page.locator("#ruler-position").fill(String(-W.radiusMm));
    await page.locator("#read-edges").click();
    await expect(page.locator("#edge-reading")).toContainText(es ? "Borde izquierdo 0 mm. Borde derecho 10 mm." : "Left edge 0 mm. Right edge 10 mm.");
    expect(RIGHT.diameter).toBe("10 mm");
    await answer(page, es, RIGHT.diameter, true);

    // 2. Mineral oil: the setup clears box W and selects box M.
    await next(page, es); await setup(page, es);
    await expect(page.locator('#bottles [data-bottle="M"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#drop-count")).toContainText("0 / 3");
    await drops(page);
    await page.locator("#read-edges").click();
    await expect(page.locator("#edge-reading")).toContainText((es ? "Altura aproximada en la vista lateral " : "Side-view height about ") + RIGHT.spread);
    expect(RIGHT.spread).toBe("0.8 mm");
    await answer(page, es, RIGHT.spread, true);

    // 3. The steel shot race: one fall in each tube. Two wrong tries, then Show me.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#shot-bench")).toBeVisible();
    const readings = {};
    for (const code of ["W", "G", "O", "M"]) readings[code] = await fall(page, code);
    expect(readings).toEqual({W: "<0.5 s", G: "6.40 s", O: "0.98 s", M: "2.25 s"});
    expect(RIGHT.race(es)).toBe(es ? "G Glicerina: 6.40 s" : "G Glycerin: 6.40 s");
    await answer(page, es, es ? "M Aceite mineral: 2.25 s" : "M Mineral oil: 2.25 s", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, es ? "W Agua: <0.5 s" : "W Water: <0.5 s", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Water and glycerin in tube 1.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#mixing-bench")).toBeVisible();
    await expect(page.locator('[data-mix-tube="1"]')).toHaveAttribute("aria-pressed", "true");
    expect(await mix(page, ["W", "G"])).toBe(RIGHT.mix(es));
    await answer(page, es, RIGHT.mix(es), true);

    // 5. Water and 1-octanol: the setup empties tube 1 again.
    await next(page, es); await setup(page, es);
    await expect(page.locator("#mix-recipe")).toHaveText(es ? "Tubo 1 · Vacío" : "Tube 1 · Empty");
    expect(await mix(page, ["W", "O"])).toBe(RIGHT.layers(es));
    await answer(page, es, RIGHT.layers(es), true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^MMLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.id).toBe(42);
    expect(d.activity.name).toBe("Molar Mass Trap Lab");
    expect(d.version).toBe("1.3");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({diameter: 0, spread: 1, race: 0, mix: 1, layers: 1});
    expect(d.show).toBe(1);
    await finish(page);
  });
}

test("a setup in the middle of a fall resets it, wrong choices have their own feedback, Start over clears, and the checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  await page.locator("#intro-start").click();
  // A glycerin fall in progress, then question 3's setup.
  await page.locator('[data-station="shot"]').click();
  await page.locator('#shot-tubes [data-shot-tube="G"]').click();
  await page.locator("#shot-operate").click();
  await page.clock.fastForward(750);
  await page.locator("#shot-operate").click();
  await page.clock.fastForward(1000);
  await expect(page.locator("#shot-stopwatch")).toHaveAttribute("data-state", "running");
  for (let i = 0; i < 2; i++) await next(page, false);
  await setup(page, false);
  await expect(page.locator("#shot-stopwatch")).toHaveAttribute("data-state", "ready");
  await expect(page.locator("#shot-time")).toHaveText("0.00 s");
  await expect(page.locator('#shot-tubes [data-shot-tube="W"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#shot-operate")).toHaveText("Tilt tube");
  const wrong = {"M Mineral oil: 2.25 s": "heaviest molecules", "O 1-octanol: 0.98 s": "not the molar masses", "W Water: <0.5 s": "shortest time"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  // Question 5's wrong choices too.
  for (let i = 0; i < 2; i++) await next(page, false);
  const layers = {"One uniform blue-tinted layer.": "O-H group alone", "A blue band above a smaller clear band.": "do not make a liquid sink", "A clear band above a blue band.": "band sizes"};
  for (const [label, words] of Object.entries(layers)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["diameter", "spread", "race", "mix"]) {
    await answer(page, false, typeof RIGHT[id] === "function" ? RIGHT[id](false) : RIGHT[id], true);
    await next(page, false);
  }
  await answer(page, false, RIGHT.layers(false), true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Molar Mass Trap Lab (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Water and 1-octanol: 1 / 1");
});

test("switching the language in place rebuilds the Lab check in Spanish and keeps it open", async ({page}) => {
  await open(page, "?check=1");
  await answer(page, false, "5 mm", false);
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(lc(page)).toHaveAttribute("open", "");
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  await expect(lc(page).locator("h2")).toHaveText("Agua en papel encerado");
  // The try already made is kept: the same wrong answer is still on the question, its feedback now in Spanish.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Inténtalo de nuevo.");
  await expect(lc(page).locator(".zsa-labcheck-progress")).toHaveText("Pregunta 1 de 5");
  await next(page, true); await next(page, true);
  await expect(lc(page).locator(".zsa-labcheck-choice span", {hasText: /^G Glicerina: 6\.40 s$/})).toHaveCount(1);
  await expect(lc(page).locator("legend")).toContainText("Inclinar tubo");
  await finish(page);
});

test("switching the language in place keeps the questions answered and the one on screen", async ({page}) => {
  // Question 2 of 5 once became Pregunta 1 de 5 with every answer gone.
  await open(page, "?check=1");
  await answer(page, false, RIGHT.diameter, true);
  await next(page, false);
  const wrong = (await lc(page).locator(".zsa-labcheck-choice span").allTextContents()).find(t => t !== RIGHT.spread);
  await answer(page, false, wrong, false);
  await expect(lc(page).locator(".zsa-labcheck-progress")).toHaveText("Question 2 of 5");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(lc(page).locator(".zsa-labcheck-progress")).toHaveText("Pregunta 2 de 5");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Inténtalo de nuevo.");
  // The first question is still answered (and its right choice marked), in Spanish.
  await lc(page).getByRole("button", {name: "Anterior", exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correcto.");
  await expect(lc(page).locator("input:checked")).toHaveCount(1);
  // And back in English the same.
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(lc(page).locator(".zsa-labcheck-progress")).toHaveText("Question 1 of 5");
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Correct.");
  await finish(page);
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-mmt-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The intro shows first, then the bench works as before.
    await expect(page.locator("#intro")).toBeVisible();
    await expect(page.locator("#workspace")).toBeHidden();
    await page.locator("#intro-start").click();
    await page.locator('#bottles [data-bottle="G"]').click();
    await drops(page);
    await page.locator("#ruler-position").fill("-6");
    await page.locator("#read-edges").click();
    await expect(page.locator("#edge-reading")).toContainText(es ? "Borde derecho 12 mm" : "Right edge 12 mm");
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Agua en papel encerado" : "Water on wax paper");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""));
      await setup(page, es);
      await answer(page, es, "3.3 mm", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrong = [["3.3 mm", "5 mm"], ["1.6 mm", "22 mm"], [es ? "W Agua: <0.5 s" : "W Water: <0.5 s", es ? "O 1-octanol: 0.98 s" : "O 1-octanol: 0.98 s"],
        [es ? "Una franja azul sobre una franja transparente." : "A blue band above a clear band.", es ? "Se ven vetas en el tubo. Lee las capas después de cinco inversiones y 60 s de reposo en vertical." : "Streaks are visible in the tube. Read the settled layers after five inversions and 60 s upright."],
        [es ? "Una franja transparente sobre una franja azul." : "A clear band above a blue band.", es ? ES["One uniform blue-tinted layer."] : "One uniform blue-tinted layer."]];
      for (let i = 0; i < 5; i++) {
        if (i) { await next(page, es); await answer(page, es, wrong[i][0], false); }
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
