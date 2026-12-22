"use strict";
// Nuclear Stability Model Lab check (?check=1) in the browser: the whole check answered with the lab's own + and -
// buttons, in English and Spanish; every wrong move shows the label its choice gives; each wrong choice's feedback,
// Start over and the teacher checker; Set up the lab leaves the challenges alone; the lab without ?check=1; and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// Lab check text without Mexican Spanish. The numbers and names come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../nuclear-stability/model.js");
const data = require("../../nuclear-stability/data.js");
const lcjs = require("../../nuclear-stability/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const check = data.copy.check;
const Q = Object.fromEntries(check.questions.map(q => [q.id, q]));
const tr = es => s => es && Object.hasOwn(data.es, s) ? data.es[s] : s;
// The lab's own formats (lab.js), for the page language.
function format(es) {
  const t = tr(es), nm = z => es ? M.element(z).es : M.element(z).en, lower = (z, n) => nm(z) + "-" + (z + n);
  const word = {stable: "Stable", radioactive: "Radioactive", none: "No element"};
  return {lower, element: nm, name: (z, n) => { const s = lower(z, n); return s.charAt(0).toUpperCase() + s.slice(1); },
    status: (z, n) => t(word[M.classify(z, n).status]), ratio: (z, n) => (n / z).toFixed(2)};
}
const resolved = (id, es) => lcjs.resolve(Q[id], M, format(es), tr(es));
const label = (id, key, es) => resolved(id, es).choices.find(c => c[0] === key)[1];
// Every Lab check string, so the Spanish check looks at the Lab check and not at the rest of the lab.
const CHECK = new Set([].concat(Object.values(check.labels), ...check.questions.map(q => [q.title, q.question, q.explanation, ...q.choices.map(c => c[1]), ...Object.values(q.feedback)])));

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__nsMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (api.lang === "es" && /[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text)) window.__nsMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/nuclear-stability/" + query);
  await expect(page.locator("#zsa-ns-name")).not.toBeEmpty();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect((await page.evaluate(() => window.__nsMissing)).filter(s => CHECK.has(s))).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document.querySelector("#zsa-nslc-check"), {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  done: "El laboratorio está listo. Sigue la pregunta y usa los controles del laboratorio.", score: n => n + " de 5 correctas al primer intento.",
  stable: "Estable", radioactive: "Radiactivo"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    done: "The lab is set up. Follow the question and use the lab controls.", score: n => n + " of 5 right on the first try.",
    stable: "Stable", radioactive: "Radioactive"};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, text) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(text) + "$")})}).locator("input").check();
}
async function answer(page, es, text, ok) {
  await choose(page, text);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function setup(page, es, id) {
  await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
  await expect(lc(page).getByRole("button", {name: T(es).setup, exact: true})).toBeFocused();
  await expect(lc(page).locator(".zsa-sr-only")).toHaveText(T(es).done);
  const {z, n} = Q[id].setup, f = format(es);
  await expect(page.locator("#zsa-ns-protons")).toHaveValue(String(z));
  await expect(page.locator("#zsa-ns-neutrons")).toHaveValue(String(n));
  await expect(page.locator("#zsa-ns-name")).toHaveText(f.name(z, n));
  await expect(page.locator("#zsa-ns-badge")).toHaveText(f.status(z, n));
  await expect(page.locator("#zsa-ns-message")).not.toContainText(es ? "Elemento nuevo" : "New element");
}
// The lab's own buttons: +p, -p, +n, -n, k times.
const press = async (page, id, k = 1) => { for (let i = 0; i < k; i++) await page.locator("#zsa-ns-" + id).click(); };
const BETA = [["n-minus"], ["p-plus"]], POSITRON = [["p-minus"], ["n-plus"]];
async function moves(page, list) { for (const [id, k] of list) await press(page, id, k || 1); }
// What the name and label show, as a choice label prints it.
async function shown(page) { return (await page.locator("#zsa-ns-name").textContent()) + " (" + (await page.locator("#zsa-ns-badge").textContent()) + ")"; }
const ratio = page => page.locator("#zsa-ns-ratio-out");
async function goTo(page, es, index) {
  const now = Number((await lc(page).locator(".zsa-labcheck-progress").textContent()).match(/\d+/)[0]) - 1;
  for (let i = now; i < index; i++) await lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
  await expect(lc(page).locator("h2")).toHaveText(tr(es)(check.questions[index].title));
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered with the lab's own buttons (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Lithium-6, one neutron: Neutrons per proton 1.33.
    await expect(lc(page).locator("h2")).toHaveText(es ? "Neutrones por protón" : "Neutrons per proton");
    await setup(page, es, "ratio");
    await expect(ratio(page)).toHaveText(label("ratio", "before", es));
    await press(page, "n-plus");
    await expect(page.locator("#zsa-ns-name")).toHaveText(es ? "Litio-7" : "Lithium-7");
    await expect(ratio(page)).toHaveText(label("ratio", "right", es));
    expect(label("ratio", "right", es)).toBe("1.33");
    await answer(page, es, "1.33", true);

    // 2. Potassium-36: add neutrons until the label says Stable. One wrong try first (potassium-38, 1.00).
    await next();
    await setup(page, es, "band");
    await expect(ratio(page)).toHaveText("0.89");
    for (const [name, status, value] of [["37", t.radioactive, "0.95"], ["38", t.radioactive, "1.00"], ["39", t.stable, "1.05"]]) {
      await press(page, "n-plus");
      await expect(page.locator("#zsa-ns-name")).toHaveText((es ? "Potasio-" : "Potassium-") + name);
      await expect(page.locator("#zsa-ns-badge")).toHaveText(status);
      await expect(ratio(page)).toHaveText(value);
    }
    expect(label("band", "right", es)).toBe("1.05");
    await answer(page, es, "1.00", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "potasio-38" : "potassium-38");
    await answer(page, es, "1.05", true);

    // 3. Magnesium-27, beta decay: Aluminum-27 (Stable). Two wrong tries, then Show me.
    await next();
    await setup(page, es, "beta");
    await moves(page, BETA);
    expect(await shown(page)).toBe(label("beta", "right", es));
    expect(label("beta", "right", es)).toBe(es ? "Aluminio-27 (Estable)" : "Aluminum-27 (Stable)");
    await expect(page.locator("#zsa-ns-message")).toContainText(es ? "Elemento nuevo: aluminio." : "New element: aluminum.");
    await answer(page, es, label("beta", "neutron", es), false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, label("beta", "reverse", es), false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Oxygen-15, too few neutrons: only a proton changing into a neutron gives a stable nucleus.
    await next();
    await setup(page, es, "positron");
    await expect(page.locator("#zsa-ns-message")).toContainText(es ? "muy pocos neutrones" : "too few neutrons");
    const f = format(es), z = Q.positron.setup.z, n = Q.positron.setup.n;
    for (const [list, zz, nn] of [[POSITRON, z - 1, n + 1], [BETA, z + 1, n - 1], [[["n-minus"]], z, n - 1], [[["p-minus", 2], ["n-minus", 2]], z - 2, n - 2]]) {
      await setup(page, es, "positron");
      await moves(page, list);
      await expect(page.locator("#zsa-ns-name")).toHaveText(f.name(zz, nn));
      await expect(page.locator("#zsa-ns-badge")).toHaveText(list === POSITRON ? t.stable : t.radioactive);
    }
    await answer(page, es, label("positron", "right", es), true);

    // 5. Silicon-32: beta decays until the label says Stable, Sulfur-32 after two.
    await next();
    await setup(page, es, "chain");
    await moves(page, BETA);
    expect(await shown(page)).toBe(label("chain", "one", es));
    await moves(page, BETA);
    expect(await shown(page)).toBe(label("chain", "right", es));
    expect(label("chain", "right", es)).toBe(es ? "Azufre-32 (Estable)" : "Sulfur-32 (Stable)");
    await answer(page, es, label("chain", "right", es), true);

    // The score and the code: question 2 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^NSLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Nuclear Stability Model");
    expect(d.activity.id).toBe(43);
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({ratio: 1, band: 0, beta: 0, positron: 1, chain: 1});
    expect(d.show).toBe(1);
    // The lab's own Start over still works after the Lab check.
    await page.locator("#zsa-ns-reset").click();
    await expect(page.locator("#zsa-ns-name")).toHaveText(es ? "Hidrógeno-1" : "Hydrogen-1");
    await finish(page);
  });
}

test("every wrong move gives the name and label its choice shows, and each setup is the same every time", async ({page}) => {
  await open(page, "?check=1");
  const wrong = {
    beta: {neutron: [["n-minus"]], proton: [["p-plus"]], reverse: POSITRON},
    chain: {one: BETA, neutrons: [["n-minus", 2]], protons: [["p-plus", 2]]}
  };
  for (let round = 0; round < 2; round++) {
    for (const [index, id] of [[2, "beta"], [4, "chain"]]) {
      await goTo(page, false, index);
      for (const [key, list] of Object.entries(wrong[id])) {
        await setup(page, false, id);
        await moves(page, list);
        expect(await shown(page), id + " " + key).toBe(label(id, key));
      }
    }
    // Back to question 1 for the second round, with Start over.
    await lc(page).getByRole("button", {name: "Start over", exact: true}).click();
    await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  }
  // Questions 1 and 2: the wrong values are readings the lab shows on the way, or the ratio worked the wrong way.
  await setup(page, false, "ratio");
  await expect(ratio(page)).toHaveText(label("ratio", "before"));
  await finish(page);
});

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  const wrong = {
    ratio: {flipped: "protons per neutron", before: "lithium-6", mass: "mass number divided by the protons, 7 ÷ 3"},
    band: {equal: "potassium-38", before: "potassium-36", mass: "39 ÷ 19"},
    beta: {neutron: "still magnesium", proton: "keeps every neutron", reverse: "opposite of beta decay"},
    positron: {beta: "fluorine-15", neutron: "oxygen-14", alpha: "carbon-11"},
    chain: {one: "after one beta decay", neutrons: "adds no protons", protons: "keeps every neutron"}
  };
  for (const [i, id] of ["ratio", "band", "beta", "positron", "chain"].entries()) {
    if (i) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
    for (const [key, words] of Object.entries(wrong[id])) {
      await answer(page, false, label(id, key), false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    }
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  for (const id of ["ratio", "band", "beta", "positron"]) { await answer(page, false, label(id, "right"), true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, label("chain", "right"), true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Nuclear Stability Model (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Decay until stable: 1 / 1");
});

test("Set up the lab leaves the challenges, their progress and their feedback alone", async ({page}) => {
  await open(page, "?check=1&mode=challenges");
  // Challenge 1 done, and one wrong check on challenge 2.
  await page.locator("#zsa-ns-protons").fill("6"); await page.locator("#zsa-ns-protons").dispatchEvent("change");
  await page.locator("#zsa-ns-neutrons").fill("6"); await page.locator("#zsa-ns-neutrons").dispatchEvent("change");
  await page.getByRole("button", {name: "Check my nucleus", exact: true}).click();
  await expect(page.locator("#zsa-ns-count")).toHaveText("Challenge 2 of 6");
  await page.getByRole("button", {name: "Check my nucleus", exact: true}).click();
  await expect(page.locator("#zsa-ns-feedback")).toContainText("Not yet.");
  await setup(page, false, "ratio");
  await expect(page.locator("#zsa-ns-count")).toHaveText("Challenge 2 of 6");
  await expect(page.locator("#zsa-ns-progress")).toHaveJSProperty("value", 1);
  await expect(page.locator("#zsa-ns-feedback")).toContainText("Not yet.");
  await expect(page.locator("#zsa-ns-trail li")).toHaveCount(1);
  // The challenge still checks the nucleus the student builds.
  await page.locator("#zsa-ns-protons").fill("6"); await page.locator("#zsa-ns-protons").dispatchEvent("change");
  await page.locator("#zsa-ns-neutrons").fill("8"); await page.locator("#zsa-ns-neutrons").dispatchEvent("change");
  await page.getByRole("button", {name: "Check my nucleus", exact: true}).click();
  await expect(page.locator("#zsa-ns-count")).toHaveText("Challenge 3 of 6");
  await finish(page);
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-nslc-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The lab's own start: hydrogen-1, stable, and challenge 1.
    await expect(page.locator("#zsa-ns-name")).toHaveText(es ? "Hidrógeno-1" : "Hydrogen-1");
    await expect(page.locator("#zsa-ns-badge")).toHaveText(t.stable);
    await expect(page.locator("#zsa-ns-count")).toHaveText(es ? "Reto 1 de 6" : "Challenge 1 of 6");
    await press(page, "n-plus", 2);
    await expect(page.locator("#zsa-ns-badge")).toHaveText(t.radioactive);
    await press(page, "p-plus");
    await expect(page.locator("#zsa-ns-name")).toHaveText(es ? "Helio-4" : "Helium-4");
    await expect(page.locator("#zsa-ns-live")).toContainText(es ? "Elemento nuevo: helio." : "New element: helium.");
    await page.locator("#zsa-ns-reset").click();
    await expect(page.locator("#zsa-ns-name")).toHaveText(es ? "Hidrógeno-1" : "Hydrogen-1");
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Neutrones por protón" : "Neutrons per proton");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, label("ratio", "flipped", es), false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrongs = {ratio: ["flipped", "mass"], band: ["equal", "before"], beta: ["neutron", "proton"], positron: ["beta", "alpha"], chain: ["one", "neutrons"]};
      for (const [i, id] of ["ratio", "band", "beta", "positron", "chain"].entries()) {
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, label(id, wrongs[id][0], es), false); }
        await answer(page, es, label(id, wrongs[id][1], es), false);
        await lc(page).getByRole("button", {name: T(es).show, exact: true}).click();
      }
      await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(T(es).score(0));
      const box = await lc(page).locator(".zsa-labcheck-code").boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways with the code").toBe(true);
      await axe(page, width + " " + lang + " code");
      // The whole page passes axe too, with the Lab check open.
      await page.evaluate(AXE);
      const whole = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]}}));
      expect(whole.violations.map(v => v.id + " " + v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(", "))).toEqual([]);
      await finish(page);
    });
  }
}
