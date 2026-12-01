"use strict";
// Net Ionic Reactions Lab check (?check=1) in the browser: the whole check answered by running the lab, in English and
// Spanish; Show me, Start over, a setup during a mix and the teacher checker; the lab without ?check=1 (all ten
// mixtures still mix and show their observation and equation); and layout and axe at phone and laptop sizes. Every
// test fails on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to
// translate that has no Mexican Spanish. The right answers come from the lab's model (model.js).
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../net-ionic-lab/model.js");
const data = require("../../net-ionic-lab/data.js");
const lc = require("../../net-ionic-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const tx = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
// The five questions as the page shows them, in each language (the lab prints model texts through the same lookup).
const QS = es => data.check.questions.map(q => lc.resolve(q, M, tx(es), tx(es)));
const choice = (es, id, value) => QS(es).find(q => q.id === id).choices.find(c => c[0] === value)[1];

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__niMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: formulas and equations (no word of three lowercase
  // letters: they are the same in Spanish), the About this activity section, which carries its own Spanish
  // (tools/build-about.js), the brand name, and the pieces of the three instruction steps around a bold control
  // name (data.js rebuilds each of those steps from one full Spanish template).
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[a-z]{3}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|About this activity$|Related lessons$|Mix pairs of solutions |Net Ionic Equations|Chemistry$|Physical Labs$|Choose a reaction under$|Inspect the starting solutions, then choose$|\\. The beaker starts empty\\. |Reset to replay, or select another mixture\\. Open$|after making your own observations\\.$)/.test(text)) window.__niMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  if (opts.clock) await page.clock.install();
  await page.goto("/net-ionic-lab/" + query);
  await expect(page.locator("#apparatus")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__niMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc$ = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  mix: "Mezclar reactivos", ready: "Listo para mezclar", mixed: "Mezclado", score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    mix: "Mix reagents", ready: "Ready to mix", mixed: "Mixed", score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc$(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc$(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// The lab's own controls, by the names the questions use: Mix reagents, wait for Mixed, open Reveal the chemistry.
async function mix(page, es) {
  await page.getByRole("button", {name: T(es).mix, exact: true}).click();
  await page.clock.runFor(7600);
  await expect(page.locator("#phase")).toHaveText(T(es).mixed);
  await page.locator("#chemistry summary").click();
  await expect(page.locator("#chemistry")).toHaveAttribute("open", "");
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by running the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), tr = tx(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""), {clock: true});
    await expect(lc$(page)).toHaveAttribute("open", "");
    await expect(lc$(page).locator("summary")).toContainText(t.title);
    await expect(lc$(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    expect(await page.locator("#zsa-ni-check").count()).toBe(1);
    const setup = async trial => {
      await lc$(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc$(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator("#phase")).toHaveText(t.ready);
      await expect(page.locator("#mixture-title")).toHaveText(tr(M.reagents[M.trials[trial][0]][0]) + " + " + tr(M.reagents[M.trials[trial][1]][0]));
      await expect(page.locator('[data-trial="' + trial + '"]')).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#apparatus")).toHaveAttribute("data-volume", "0.000");
      await expect(page.locator("#mix")).toBeEnabled();
    };
    const next = () => lc$(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Silver nitrate + sodium chloride. One wrong try first, the molecular equation.
    await setup(2);
    await mix(page, es);
    await expect(page.locator("#observation-text")).toHaveText(tr(M.observation(2)));
    await expect(page.locator("#equation")).toHaveText(choice(es, "silver", "right"));
    expect(choice(es, "silver", "right")).toBe("Ag⁺(aq) + Cl⁻(aq) → AgCl(s)");
    await answer(page, es, choice(es, "silver", "molecular"), false);
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "ecuación molecular" : "molecular equation");
    await answer(page, es, choice(es, "silver", "right"), true);

    // 2. Copper(II) sulfate + iron(III) nitrate: no reaction, in the lab's own words.
    await next(); await setup(6);
    await expect(page.locator("#chemistry")).not.toHaveAttribute("open", "");
    await mix(page, es);
    await expect(page.locator("#equation")).toHaveText(choice(es, "none", "right"));
    expect(choice(es, "none", "right")).toBe(es ? "No hay reacción iónica neta." : "No net ionic reaction.");
    await answer(page, es, choice(es, "none", "right"), true);

    // 3. Zinc + lead(II) nitrate. Two wrong tries, then Show me.
    await next(); await setup(1);
    await mix(page, es);
    await expect(page.locator("#equation")).toHaveText(choice(es, "single", "right"));
    await answer(page, es, choice(es, "single", "reverse"), false);
    await expect(lc$(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, choice(es, "single", "charge"), false);
    await lc$(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Iron(III) nitrate + sodium hydroxide.
    await next(); await setup(4);
    await mix(page, es);
    await expect(page.locator("#equation")).toHaveText(choice(es, "balance", "right"));
    expect(choice(es, "balance", "right")).toBe("Fe³⁺(aq) + 3 OH⁻(aq) → Fe(OH)₃(s)");
    await answer(page, es, choice(es, "balance", "right"), true);

    // 5. Lead(II) nitrate + copper(II) sulfate: the explanation names the blue ion.
    await next(); await setup(7);
    await mix(page, es);
    await expect(page.locator("#explanation")).toHaveText(tr(M.explanation(7)));
    await expect(page.locator("#explanation")).toContainText(es ? "Los iones de cobre(II) permanecen disueltos" : "Copper(II) ions remain dissolved");
    await answer(page, es, "Cu²⁺(aq)", true);
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(tr(M.explanation(7)));

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc$(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc$(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^NLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Net Ionic Reactions");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({silver: 0, none: 1, single: 0, balance: 1, spectator: 1});
    expect(d.show).toBe(1);
    // The lab still works after the Lab check: the precipitate settles.
    await page.clock.runFor(9000);
    await expect(page.locator("#phase")).toHaveText(es ? "Asentado" : "Settled");
    await finish(page);
  });
}

test("a setup during a mix resets it, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1", {clock: true});
  const t = T(false);
  // A mix in progress with the first mixture, then question 4's setup.
  await page.getByRole("button", {name: t.mix, exact: true}).click();
  await page.clock.runFor(2000);
  await expect(page.locator("#phase")).toHaveText("Adding Sodium chloride");
  for (let i = 0; i < 3; i++) await lc$(page).getByRole("button", {name: t.next, exact: true}).click();
  await lc$(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#phase")).toHaveText(t.ready);
  await expect(page.locator("#mixture-title")).toHaveText(M.names(4));
  await expect(page.locator("#mix")).toBeEnabled();
  await expect(page.locator("#apparatus")).toHaveAttribute("data-volume", "0.000");
  await page.clock.runFor(8000);
  await expect(page.locator("#phase")).toHaveText(t.ready);
  // Each wrong choice has its own feedback.
  const wrong = {unbalanced: "Count the atoms and charges", state: "so the product is (s), not (aq)", spectators: "Na⁺ is on both sides"};
  for (const [value, words] of Object.entries(wrong)) {
    await answer(page, false, choice(false, "balance", value), false);
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc$(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc$(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc$(page).locator("summary")).toContainText("Question 1 of 5");
  // Each wrong choice of question 1 has its own feedback too.
  const wrong1 = {molecular: "That is the molecular equation", spectator: "They are spectators", none: "Look at the beaker"};
  for (const [value, words] of Object.entries(wrong1)) {
    await answer(page, false, choice(false, "silver", value), false);
    await expect(lc$(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc$(page).getByRole("button", {name: t.restart, exact: true}).click();
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["silver", "none", "single", "balance"]) { await answer(page, false, choice(false, id, "right"), true); await lc$(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, "Cu²⁺(aq)", true);
  await expect(lc$(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc$(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Net Ionic Reactions (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Spectator ions: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and all ten mixtures work as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), tr = tx(es);
    await open(page, es ? "?lang=es" : "", {clock: true});
    expect(await page.locator("#zsa-ni-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc$(page)).not.toHaveAttribute("open", "");
    await expect(lc$(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc$(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The first mixture is selected, as before.
    await expect(page.locator('[data-trial="0"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#mixture-title")).toHaveText(tr(M.reagents.nacl[0]) + " + " + tr(M.reagents.cu[0]));
    await expect(page.locator("#reactions button")).toHaveCount(10);
    for (let i = 0; i < 10; i++) {
      await page.locator('[data-trial="' + i + '"]').click();
      await expect(page.locator("#phase")).toHaveText(t.ready);
      await mix(page, es);
      await expect(page.locator("#observation-text")).toHaveText(tr(M.observation(i)));
      await expect(page.locator("#equation")).toHaveText(tr(M.equation(i)));
      await expect(page.locator("#explanation")).toHaveText(tr(M.explanation(i)));
    }
    // Opening it shows the first question.
    await lc$(page).locator("summary").click();
    await expect(lc$(page).locator("h2")).toHaveText(es ? "Se forma un precipitado" : "A precipitate forms");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, choice(es, "silver", "none"), false);
      await lc$(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrongs = [["silver", "molecular", "spectator"], ["none", "iron", "join"], ["single", "reverse", "molecular"], ["balance", "state", "unbalanced"], ["spectator", "nitrate", "lead"]];
      for (let i = 0; i < 5; i++) {
        const [id, a, b] = wrongs[i];
        if (i) { await lc$(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, choice(es, id, a), false); }
        await answer(page, es, choice(es, id, b), false);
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
