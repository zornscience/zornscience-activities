"use strict";
// Metals, Nonmetals & Metalloids Lab check (?check=1) in the browser: the whole check answered while doing the lab, in
// English and Spanish, with every right choice equal to what the bench shows after the student's own button presses;
// Show me, Start over and the teacher checker; the closed Lab check and the unchanged lab without ?check=1; and layout,
// 44 px targets and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP
// violations and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../metals-lab/model.js");
const data = require("../../metals-lab/data.js");
const lcx = require("../../metals-lab/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => v[k] === undefined ? m : v[k]);
const TEXT = {en: (s, v) => fill(s, v || {}), es: (s, v) => fill(Object.hasOwn(data.copy.es, s) ? data.copy.es[s] : s, v || {})};
// The questions as the page shows them, worked out here from the same model and data.
const Q = lang => Object.fromEntries(data.check.questions.map(q => {
  const r = lcx.resolve(q, lcx.values(model, data.check, TEXT[lang], {temperature: model.formatTemperature}), TEXT[lang]);
  return [q.id, Object.assign(r, {labels: Object.fromEntries(r.choices.map(c => [c[0], c[1]]))})];
}));
const tr = (lang, s, v) => TEXT[lang](s, v);

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__mtMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Metals, Nonmetals & Metalloids$|Chemistry$|HCl$|3 mL$|Test three unknown solids)/.test(text)) window.__mtMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/metals-lab/" + query);
  await expect(page.locator("#observation")).not.toBeEmpty();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__mtMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", title: "Comprobación del laboratorio", q: "Pregunta 1 de 5"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", title: "Lab check", q: "Question 1 of 5"};
const exact = s => new RegExp("^" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: exact(label)})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered while doing the lab (" + lang + ")", async ({page}) => {
    test.setTimeout(150000);
    const es = lang === "es", t = T(es), q = Q(lang), S = model.SAMPLES;
    // Spanish runs with reduced motion (the press finishes in 0.1 s); English with the full animation.
    await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: es});
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q);
    expect(await page.locator("#zsa-mt-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    };
    const next = () => lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
    const badge = s => tr(lang, "UNKNOWN {sample}", {sample: s});

    // 1. Start somewhere else, then Set up the lab: Unknown C at the Appearance station. Move the light both ways.
    await page.locator("[data-sample=B]").click();
    await page.locator("[data-station=conductivity]").click();
    await expect(lc(page).locator("legend")).toHaveText(q.luster.question);
    await setup();
    await expect(page.locator("#sample-badge")).toHaveText(badge("C"));
    await expect(page.locator("#station-title")).toHaveText(tr(lang, "Appearance"));
    await expect(page.locator("[data-sample=C]")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#light-angle")).toHaveValue("50");
    await page.locator("#light-angle").focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowLeft");
    for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
    const note = await page.locator("#observation").textContent();
    // The bench note starts with the color word and calls the faces shiny: the right choice's two words.
    expect(note.startsWith(tr(lang, S.C.color))).toBe(true);
    expect(note.toLowerCase()).toContain(tr(lang, S.C.luster).slice(0, 6));
    expect(q.luster.labels.right).toBe(tr(lang, "{color} and {luster}", {color: tr(lang, S.C.color), luster: tr(lang, S.C.luster)}));
    await answer(page, es, q.luster.labels.silver, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(q.luster.feedback.silver);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(badge("C"));
    await answer(page, es, q.luster.labels.right, true);

    // 2. Unknown C at the Conductivity station, probes lifted. Touch the probes and read the tester.
    await next(); await setup();
    await expect(page.locator("#sample-badge")).toHaveText(badge("C"));
    await expect(page.locator("#meter-value")).toHaveText(q.conduct.labels.open);
    await page.getByRole("button", {name: tr(lang, "Touch probes to solid"), exact: true}).click();
    await expect(page.locator("#meter-value")).toHaveText(q.conduct.labels.right);
    await answer(page, es, q.conduct.labels.right, true);

    // 3. Unknown C in the mortar: the status line before, during and after the press.
    await next(); await setup();
    await expect(page.locator("#station-title")).toHaveText(tr(lang, "Malleability"));
    await expect(page.locator("#scene-state")).toHaveText(q.press.labels.fresh);
    await page.getByRole("button", {name: tr(lang, "Press with pestle"), exact: true}).click();
    if (!es) await expect(page.locator("#scene-state")).toHaveText(q.press.labels.mid);
    await expect(page.locator("#scene-state")).toHaveText(q.press.labels.right);
    expect(q.press.labels.right).toBe(tr(lang, S.C.press));
    await answer(page, es, q.press.labels.right, true);

    // 4. Unknown A in the acid: pipette, add the solid and wait out the five simulated minutes (about 15 s).
    await next(); await setup();
    await expect(page.locator("#station-title")).toHaveText(tr(lang, "Reaction with HCl"));
    await expect(page.locator("#sample-badge")).toHaveText(badge("A"));
    await expect(page.locator("#temperature")).toHaveText(q.acid.labels.same);
    await page.getByRole("button", {name: tr(lang, "1. Pipette 3 mL HCl"), exact: true}).click();
    await expect(page.locator("#add-solid")).toBeEnabled();
    const started = Date.now();
    await page.getByRole("button", {name: tr(lang, "2. Add solid"), exact: true}).click();
    await expect(page.locator("#dispose")).toBeEnabled({timeout: 40000});
    expect(Date.now() - started).toBeGreaterThan(10000);
    await expect(page.locator("#clock")).toContainText(lcx.values(model, data.check, TEXT[lang], {temperature: model.formatTemperature}).endClock);
    await expect(page.locator("#temperature")).toHaveText(q.acid.labels.right);
    await expect(page.locator("#scene-state")).toHaveText(tr(lang, "OBSERVATION COMPLETE"));
    await answer(page, es, q.acid.labels.change, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(q.acid.feedback.change);
    await answer(page, es, q.acid.labels.right, true);

    // 5. The acid mixture is still in the tube (sample buttons locked); Set up the lab starts Unknown A fresh at the
    // Conductivity station. Touch, then lift the probes.
    await expect(page.locator("[data-sample=B]")).toBeDisabled();
    await next(); await setup();
    await expect(page.locator("[data-sample=B]")).toBeEnabled();
    await expect(page.locator("#sample-badge")).toHaveText(badge("A"));
    await page.getByRole("button", {name: tr(lang, "Touch probes to solid"), exact: true}).click();
    await expect(page.locator("#meter-value")).toHaveText(q.open.labels.strong);
    await page.getByRole("button", {name: tr(lang, "Lift probes"), exact: true}).click();
    await expect(page.locator("#meter-value")).toHaveText(q.open.labels.right);
    await answer(page, es, q.open.labels.right, true);

    // The score and the code: questions 1 and 4 were wrong first, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(es ? "3 de 5 correctas al primer intento." : "3 of 5 right on the first try.");
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^MLC-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Metals, Nonmetals & Metalloids");
    expect(d.activity.id).toBe(22);
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({luster: 0, conduct: 1, press: 1, acid: 0, open: 1});
    expect(d.show).toBe(0);
    await finish(page);
  });
}

test("every wrong choice gives its own feedback, Show me after two, Start over, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1", {reduced: true});
  const t = T(false), q = Q("en");
  // Every wrong choice of every question shows its own feedback and never marks the answer.
  for (const id of ["luster", "conduct", "press", "acid", "open"]) {
    for (const c of q[id].choices.filter(c => c[2] !== null)) {
      await answer(page, false, c[1], false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText(q[id].feedback[c[2]] + " Try again.");
    }
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeVisible();
    if (id !== "open") await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // Right on the first try for 1 to 4, then two misses and Show me on 5.
  for (const id of ["luster", "conduct", "press", "acid"]) {
    await answer(page, false, q[id].labels.right, true);
    await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await answer(page, false, q.open.labels.strong, false);
  await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
  await answer(page, false, q.open.labels.none, false);
  await lc(page).getByRole("button", {name: t.show, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Metals, Nonmetals & Metalloids (Lab check)");
  await expect(row).toContainText("4 of 5 right on the first try.");
  await expect(row).toContainText("Open circuit or no current: 0 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab starts as before (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-mt-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    await expect(lc(page).locator("summary")).toContainText(T(es).title);
    // The Lab check sits below the bench and above About this simulation.
    expect(await page.evaluate(() => {
      const mount = document.querySelector("#zsa-mt-check");
      return mount.previousElementSibling.classList.contains("workspace") && mount.nextElementSibling.classList.contains("model-note");
    })).toBe(true);
    // The lab's own start: Unknown A at the Appearance station, the tester open, the tube at room temperature.
    await expect(page.locator("#sample-badge")).toHaveText(tr(lang, "UNKNOWN {sample}", {sample: "A"}));
    await expect(page.locator("#station-title")).toHaveText(tr(lang, "Appearance"));
    await expect(page.locator("#observation")).toHaveText(tr(lang, "Silvery gray with a bright metallic reflection as the light moves across the surface."));
    await expect(page.locator("#scene-state")).toHaveText(tr(lang, "READY TO INSPECT"));
    await expect(page.locator("#meter-value")).toHaveText(tr(lang, "OPEN"));
    await expect(page.locator("#temperature")).toHaveText("22.0 °C");
    // Opening it later builds the first question without touching the lab.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("legend")).toHaveText(Q(lang).luster.question);
    await expect(page.locator("#sample-badge")).toHaveText(tr(lang, "UNKNOWN {sample}", {sample: "A"}));
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es", q = Q(lang);
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      for (const id of ["luster", "conduct", "press", "acid", "open"]) {
        await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
        await answer(page, es, q[id].choices.find(c => c[2] !== null)[1], false);
        expect(await sideways(page), id + " sideways").toBe(true);
        if (id !== "open") await lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
      }
      await lc(page).scrollIntoViewIfNeeded();
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      await finish(page);
    });
  }
}
