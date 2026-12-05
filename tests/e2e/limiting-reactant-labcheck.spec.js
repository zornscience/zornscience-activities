"use strict";
// Limiting Reactant Visualizer Lab check (?check=1) in the browser: the whole check answered by running the lab, in
// English and Spanish; every setup run twice with the same status line and table, and a setup that always starts over;
// Show me, Start over and the teacher checker; the lab without ?check=1; and layout and axe at phone and laptop sizes.
// Every test fails on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to
// translate that has no Mexican Spanish. The answers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../limiting-reactant/model.js");
const data = require("../../limiting-reactant/data.js");
const lcData = require("../../limiting-reactant/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const IDS = data.check.questions.map(q => q.id);
// Each question as the page shows it in each language, resolved from the model with the page's own formats.
const SHOWN = {};
for (const lang of ["en", "es"]) {
  const text = lang === "es" ? s => (Object.hasOwn(ES, s) ? ES[s] : s) : s => s;
  SHOWN[lang] = Object.fromEntries(data.check.questions.map(q => [q.id, lcData.resolve(q, M, {name: M.name, mol: M.mol}, text)]));
}
const label = (lang, id, key) => SHOWN[lang][id].choices.find(c => c[0] === key)[1];
const plan = id => { const s = data.check.questions.find(q => q.id === id).setup; return M.plan(M.reaction(s.rxn), s.a, s.b); };

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__lrMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), and the brand name.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|CC BY-NC-SA 4\\.0$|About this activity$|Related lessons$|Choose starting amounts of two reactants |Limiting & Excess Reactants$|4\\.5 Stoichiometry$|Chemistry$|AP Chemistry$)/.test(text)) window.__lrMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  if (opts.clock) {
    await page.clock.install({time: new Date("2026-11-30T12:00:00")});
    await page.clock.pauseAt(new Date("2026-11-30T12:00:01"));
  }
  await page.goto("/limiting-reactant/" + query);
  await expect(page.locator("#zsa-lr-status")).toHaveText(/\S/);
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__lrMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  reactAll: "Reaccionar todo", reactOnce: "Reaccionar una vez", stopped: "Reacción detenida.", ready: "Listo.", after: "Después", both: "Ambos al mismo tiempo",
  limiting: "limitante", excess: "en exceso", product: "producto", score: n => n + " de 5 correctas al primer intento.",
  made: (m, P) => "La reacción formó " + m + " de " + P + "."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    reactAll: "React all", reactOnce: "React once", stopped: "Stopped.", ready: "Ready:", after: "After", both: "Both at the same time",
    limiting: "limiting", excess: "excess", product: "product", score: n => n + " of 5 right on the first try.",
    made: (m, P) => m + " " + P + " made."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, text) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(text) + "$")})}).locator("input").check();
}
async function answer(page, es, text, ok) {
  await choose(page, text);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const status = page => page.locator("#zsa-lr-status");
const heads = page => page.locator("#zsa-lr-thead th");
const row = (page, name) => page.locator("#zsa-lr-tbody tr").filter({has: page.getByRole("rowheader", {name, exact: true})}).locator("td");
// The prediction card's radio buttons (the Lab check's choices are radio buttons too).
const pick = (page, name) => page.locator("#zsa-lr-pick").getByRole("radio", {name, exact: true});
async function react(page, es) {
  await page.getByRole("button", {name: T(es).reactAll, exact: true}).click();
  await expect(status(page)).toHaveText(new RegExp("^" + escape(T(es).stopped)), {timeout: 15000});
}
// After Set up the lab, the predictions are clear and open, and nothing has reacted yet.
async function setUp(page, es) {
  await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
  await expect(lc(page).getByRole("button", {name: T(es).setup, exact: true})).toBeFocused();
  await expect(status(page)).toHaveText(new RegExp("^" + escape(T(es).ready)));
  await expect(page.locator('input[name="zsa-lr-pick"]:checked')).toHaveCount(0);
  for (const r of await page.locator('input[name="zsa-lr-pick"]').all()) await expect(r).toBeEnabled();
  await expect(page.locator("#zsa-lr-amount")).toHaveValue("");
  await expect(page.locator("#zsa-lr-amount")).toBeEnabled();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by predicting and running the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es), right = id => label(lang, id, "right");
    await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    expect(await page.locator("#zsa-lrc-check").count()).toBe(1);
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. 2 CO + O₂, 5 mol CO and 3 mol O₂: predict CO, then the limiting tag. One wrong try first, the reactant with fewer moles.
    await page.locator("#zsa-lr-once").click();   // a dirty lab first: the setup starts over
    await setUp(page, es);
    await expect(page.locator("#zsa-lr-rxn")).toHaveValue("co2");
    await expect(page.locator("#zsa-lr-a")).toHaveValue("5");
    await expect(page.locator("#zsa-lr-b")).toHaveValue("3");
    await pick(page, "CO").check();
    await react(page, es);
    await expect(pick(page, "CO")).toBeDisabled();
    await expect(heads(page)).toHaveText(["CO" + t.limiting, "O₂" + t.excess, "CO₂" + t.product]);
    expect(right("limiting")).toBe("CO");
    await answer(page, es, "O₂", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "menos moles" : "fewer moles");
    await answer(page, es, right("limiting"), true);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "el sobrante de O₂ es 0.5 mol" : "0.5 mol O₂ is left over");

    // 2. 6 mol H₂ and 8 mol O₂: predict 6 mol, then the status line.
    await next(); await setUp(page, es);
    await expect(page.locator("#zsa-lr-rxn")).toHaveValue("water");
    await expect(page.locator("#zsa-lr-b")).toHaveValue("8");
    await page.locator("#zsa-lr-amount").fill("6");
    await react(page, es);
    expect(right("excess")).toBe("6 mol");
    await expect(status(page)).toContainText(t.made(right("excess"), "H₂O"));
    await answer(page, es, right("excess"), true);

    // 3. 4 mol N₂ and 9 mol H₂: the N₂ left in the After row. Two wrong tries, then Show me.
    await next(); await setUp(page, es);
    await expect(page.locator("#zsa-lr-rxn")).toHaveValue("ammonia");
    await react(page, es);
    await expect(row(page, t.after)).toHaveText(["1", "0", "6"]);
    expect(right("left")).toBe(es ? "Sobrante: 1 mol de N₂" : "Left over: 1 mol N₂");
    await answer(page, es, label(lang, "left", "none"), false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, label(lang, "left", "used"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "la fila Cambio" : "the Change row");
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. 2 mol N₂ and 6 mol H₂: predict both, then nothing left and both tagged limiting.
    await next(); await setUp(page, es);
    await expect(page.locator("#zsa-lr-a")).toHaveValue("2");
    await expect(page.locator("#zsa-lr-b")).toHaveValue("6");
    await pick(page, t.both).check();
    await react(page, es);
    await expect(status(page)).toContainText(es ? "Ningún reactivo está en exceso." : "Neither reactant is in excess.");
    await expect(row(page, t.after)).toHaveText(["0", "0", "4"]);
    await expect(heads(page)).toHaveText(["N₂" + t.limiting, "H₂" + t.limiting, "NH₃" + t.product]);
    await answer(page, es, right("exact"), true);

    // 5. 3 mol H₂ and 5 mol Cl₂: the mol of HCl in the status line.
    await next(); await setUp(page, es);
    await expect(page.locator("#zsa-lr-rxn")).toHaveValue("hcl");
    await react(page, es);
    expect(right("ratio")).toBe("6 mol");
    await expect(status(page)).toContainText(t.made(right("ratio"), "HCl"));
    await answer(page, es, right("ratio"), true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^LLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.id).toBe(36);
    expect(d.activity.name).toBe("Limiting Reactant Visualizer");
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({limiting: 0, excess: 1, left: 0, exact: 1, ratio: 1});
    expect(d.show).toBe(1);
    // The lab's own Check my answers still works after the Lab check.
    await page.locator('#zsa-lr-questions input[value="limiting"]').check();
    await page.locator("#zsa-lr-check").click();
    await expect(page.locator("#zsa-lr-feedback")).toBeVisible();
    await expect(page.locator("#zsa-lr-feedback")).toContainText(es ? "Tus respuestas" : "Your answers");
    await finish(page);
  });
}

test("every setup gives the same status line and table twice, and a setup always starts over", async ({page}) => {
  await open(page, "?check=1", {clock: true});
  const t = T(false), seen = {};
  const read = async () => [await status(page).textContent(), await heads(page).allTextContents(), await page.locator("#zsa-lr-tbody").innerText()];
  for (const [i, id] of IDS.entries()) {
    if (i) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
    const runs = [];
    for (let k = 0; k < 2; k++) {
      // Dirty the lab first: a prediction and a React once (the molecules' places are random every time).
      await setUp(page, false);
      await pick(page, M.name(plan(id).rxn.reactants[1][0])).check();
      await page.getByRole("button", {name: t.reactOnce, exact: true}).click();
      await page.clock.runFor(800);
      await expect(page.locator('input[name="zsa-lr-pick"]').first()).toBeDisabled();
      await setUp(page, false);
      await page.getByRole("button", {name: t.reactAll, exact: true}).click();
      await page.clock.runFor(8000);
      await expect(status(page)).toHaveText(/^Stopped\./);
      runs.push(await read());
    }
    expect(runs[1]).toEqual(runs[0]);
    expect(runs[0][0]).toBe("Stopped. " + M.resultText(plan(id)));
    seen[id] = runs[0][0];
  }
  expect(seen).toEqual({
    limiting: "Stopped. 5 mol CO₂ made. CO is the limiting reactant; 0.5 mol O₂ is in excess.",
    excess: "Stopped. 6 mol H₂O made. H₂ is the limiting reactant; 5 mol O₂ is in excess.",
    left: "Stopped. 6 mol NH₃ made. H₂ is the limiting reactant; 1 mol N₂ is in excess.",
    exact: "Stopped. 4 mol NH₃ made. Neither reactant is in excess.",
    ratio: "Stopped. 6 mol HCl made. H₂ is the limiting reactant; 2 mol Cl₂ is in excess."
  });
  // A setup during React all stops the run.
  await page.getByRole("button", {name: t.setup, exact: true}).click();
  await page.getByRole("button", {name: t.reactAll, exact: true}).click();
  await page.clock.runFor(700);
  await expect(page.getByRole("button", {name: "Pause", exact: true})).toBeVisible();
  await setUp(page, false);
  await expect(page.getByRole("button", {name: t.reactAll, exact: true})).toHaveAttribute("aria-disabled", "false");
  await expect(row(page, t.after)).toHaveText(["3", "5", "0"]);
  await page.clock.runFor(3000);
  await expect(status(page)).toHaveText(/^Ready:/);
  await finish(page);
});

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1", {reduced: true});
  const t = T(false);
  const wrong = {
    limiting: {fewer: "fewer moles", product: "is the product", both: "Both run out together only"},
    excess: {excess: "uses all the O₂", o2: "mole ratio", sum: "adding reactant moles"},
    left: {none: "Zero is the After amount", used: "the Change row", subtract: "not used 1 to 1"},
    exact: {h2: "as 1 to 1", n2: "N₂ has fewer moles", product: "not a leftover"},
    ratio: {ratio: "coefficient on HCl", excess: "excess reactant, Cl₂", sum: "not found by adding"}
  };
  for (const [i, id] of IDS.entries()) {
    if (i) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
    for (const [key, words] of Object.entries(wrong[id])) {
      await answer(page, false, label("en", id, key), false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    }
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const [i, id] of IDS.entries()) {
    if (i) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
    await answer(page, false, label("en", id, "right"), true);
  }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const checked = page.locator("#zsa-chk-body tr");
  await expect(checked).toContainText("Valid");
  await expect(checked).toContainText("Limiting Reactant Visualizer (Lab check)");
  await expect(checked).toContainText("5 of 5 right on the first try.");
  await expect(checked).toContainText("The mole ratio in the equation: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "", {reduced: true});
    expect(await page.locator("#zsa-lrc-check").count()).toBe(1);
    expect(await page.locator("#zsa-lr-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default box, a run and the lab's own questions.
    await expect(page.locator("#zsa-lr-rxn")).toHaveValue("water");
    await expect(page.locator("#zsa-lr-a")).toHaveValue("6");
    await expect(page.locator("#zsa-lr-b")).toHaveValue("5");
    await expect(status(page)).toHaveText(es ? "Listo. Moléculas: 12 de H₂ y 10 de O₂. Predice y luego presiona Reaccionar todo o Reaccionar una vez."
      : "Ready: 12 H₂ and 10 O₂ molecules. Predict, then press React all or React once.");
    await react(page, es);
    await expect(status(page)).toHaveText(es ? "Reacción detenida. La reacción formó 6 mol de H₂O. H₂ es el reactivo limitante y hay 2 mol de O₂ en exceso."
      : "Stopped. 6 mol H₂O made. H₂ is the limiting reactant; 2 mol O₂ is in excess.");
    await page.locator('#zsa-lr-questions input[value="limiting"]').check();
    await page.locator("#zsa-lr-check").click();
    await expect(page.locator("#zsa-lr-feedback p")).toHaveCount(4);
    await expect(page.locator("#zsa-lr-feedback p").first()).toContainText(es ? "Sí. Cuando un reactivo se acaba" : "Yes. Once one reactant is gone");
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "El reactivo limitante" : "The limiting reactant");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, label(lang, "limiting", "product"), false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after two wrong tries and Show me on every question.
      for (const [i, id] of IDS.entries()) {
        if (i) await lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
        const wrongs = SHOWN[lang][id].choices.filter(c => c[2] !== null).map(c => c[1]);
        if (i) await answer(page, es, wrongs[1], false);
        await answer(page, es, wrongs[0], false);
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
