"use strict";
// Gas Laws Sandbox Lab check (?check=1) in the browser: the whole check answered by typing in the lab's own number boxes,
// in English and Spanish; the same readouts every time; each wrong choice's feedback, Start over and the teacher checker;
// the EN / ES toggle; the lab without ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console
// errors or warnings, page errors, CSP violations and any Lab check text without Mexican Spanish. The numbers come from
// the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../gas-laws/model.js");
const data = require("../../gas-laws/data.js");
const lcjs = require("../../gas-laws/labcheck.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const FORMAT = {sig3: M.fmt};
const Q = Object.fromEntries(data.check.questions.map(q => [q.id, q]));
// The right answers as the lab prints them, worked from the model for each setup and typed value.
const RIGHT = Object.fromEntries(data.check.questions.map(q => [q.id, lcjs.resolve(q, M, FORMAT, s => s).choices.find(c => c[2] === null)[1]]));
// Every Lab check string, so the Spanish check looks at the Lab check and not at the rest of the lab.
const CHECK = new Set([].concat(Object.values(data.check.labels), ...data.check.questions.map(q => [q.title, q.question, q.explanation, ...q.choices.map(c => c[1]), ...Object.values(q.feedback)])));

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__gsMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (api.lang === "es" && /[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text)) window.__gsMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/gas-laws/" + query);
  await expect(page.locator("#readouts dd")).toHaveCount(4);
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect((await page.evaluate(() => window.__gsMissing)).filter(s => CHECK.has(s))).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document.querySelector("#zsa-gs-check"), {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  done: "El laboratorio está listo.", score: n => n + " de 5 correctas al primer intento.", law: "Ley de Charles · fija P y n"}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    done: "The lab is set up.", score: n => n + " of 5 right on the first try.", law: "Charles's law · lock P and n"};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
// A readout of the lab, by its variable: "P", "V", "T" or "n".
const readout = (page, k) => page.locator("#readouts .reading").filter({has: page.locator("dt", {hasText: new RegExp("^" + k + " \\(")})}).locator("dd");
async function readouts(page) { return page.locator("#readouts").evaluate(el => Array.from(el.querySelectorAll(".reading")).map(r => r.textContent).join(" | ")); }
// Type a value in the lab's own number box and press Enter, as the question says.
async function type(page, key, value) {
  await page.locator("#number-" + key).fill(String(value));
  await page.locator("#number-" + key).press("Enter");
}
// Move the Lab check to question index (0 to 4) with its Previous and Next buttons.
async function goTo(page, index) {
  const now = Number((await lc(page).locator(".zsa-labcheck-progress").textContent()).match(/\d+/)[0]) - 1;
  for (let i = now; i < index; i++) await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  for (let i = now; i > index; i--) await lc(page).getByRole("button", {name: "Previous", exact: true}).click();
  await expect(lc(page).locator("h2")).toHaveText(data.check.questions[index].title);
}
async function setup(page, es) {
  await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
  await expect(lc(page).getByRole("button", {name: T(es).setup, exact: true})).toBeFocused();
  await expect(lc(page).locator(".zsa-sr-only")).toHaveText(T(es).done + (es ? " Sigue la pregunta y usa los controles del laboratorio." : " Follow the question and use the lab controls."));
}
// Set up, check the starting state, type the question's value and check the readout against the right answer.
async function work(page, es, id) {
  const q = Q[id];
  await setup(page, es);
  await expect(page.locator("#law")).toHaveValue(q.setup.law);
  await expect(readout(page, "P")).toHaveText(M.fmt(q.setup.P));
  await expect(readout(page, "T")).toHaveText(M.fmt(q.setup.T));
  await expect(readout(page, "n")).toHaveText(M.fmt(q.setup.n));
  await expect(readout(page, "V")).toHaveText(M.fmt(M.solve({P: q.setup.P, T: q.setup.T, n: q.setup.n}, "V")));
  await type(page, q.step.key, lcjs.typed(q.step));
  await expect(page.locator("#error")).toHaveText("");
  await expect(readout(page, q.read)).toHaveText(RIGHT[id].split(" ")[0]);
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by typing in the lab's number boxes (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Boyle's law: P to 4 atm. The PV line stays the same.
    await expect(lc(page).locator("h2")).toHaveText(es ? "Ley de Boyle" : "Boyle's law");
    await work(page, es, "boyle");
    expect(RIGHT.boyle).toBe("5.60 L");
    await expect(page.locator("#balance")).toHaveText("PV = 22.4 L·atm | nRT = 22.4 L·atm");
    await answer(page, es, RIGHT.boyle, true);

    // 2. Charles's law and kelvin: one wrong try first, the Celsius number typed as kelvin.
    await next();
    await work(page, es, "kelvin");
    expect(RIGHT.kelvin).toBe("30.6 L");
    await expect(page.locator("#hint-T")).toContainText("99.85 °C");
    await answer(page, es, "8.21 L", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "Eso usa 100 como el valor en kelvin." : "That uses 100 as the kelvin value.");
    await answer(page, es, RIGHT.kelvin, true);

    // 3. Gay-Lussac's law: the P readout. Two wrong tries, then Show me.
    await next();
    await work(page, es, "gaylussac");
    expect(RIGHT.gaylussac).toBe("1.50 atm");
    await expect(readout(page, "V")).toHaveText("22.4");
    await answer(page, es, "0.666 atm", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "22.4 atm", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. Avogadro's law: n to 2.5 mol.
    await next();
    await work(page, es, "avogadro");
    expect(RIGHT.avogadro).toBe("56.0 L");
    await answer(page, es, RIGHT.avogadro, true);

    // 5. Two changes in a row: 2 atm, then heat to 410 K.
    await next();
    await work(page, es, "combined");
    expect(RIGHT.combined).toBe("16.8 L");
    await expect(readout(page, "P")).toHaveText("2.00");
    await expect(page.locator("#law option:checked")).toHaveText(t.law);
    await answer(page, es, RIGHT.combined, true);

    // The score and the code: question 2 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^GALC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Gas Laws Sandbox");
    expect(d.activity.id).toBe(34);
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({boyle: 1, kelvin: 0, gaylussac: 0, avogadro: 1, combined: 1});
    expect(d.show).toBe(1);
    // The lab's own Reset still works after the Lab check.
    await page.locator("#reset").click();
    await expect(page.locator("#law")).toHaveValue("boyle");
    await expect(readout(page, "V")).toHaveText("22.4");
    await finish(page);
  });
}

test("the readouts are the same every time: each setup twice, 20 setups in a row, paused and moving, and with other random numbers", async ({page}) => {
  // Math.random is used only for the decorative particles. Run once with the browser's own and once with a fixed
  // sequence: every readout must match.
  const runs = [];
  for (const fixed of [false, true]) {
    if (fixed) await page.addInitScript(() => { let i = 0; Math.random = () => ((i++ * 7919) % 1000) / 1000; });
    await open(page, "?check=1");
    const seen = {};
    for (const paused of [false, true]) {
      if (paused) await page.locator("#pause").click();
      await expect(page.locator("#pause")).toHaveAttribute("aria-pressed", String(paused));
      for (let round = 0; round < 20; round++) {
        const index = round % 5, q = data.check.questions[index];
        // Go to the question, set up and type its value.
        await goTo(page, index);
        await work(page, false, q.id);
        const text = await readouts(page) + " | " + await page.locator("#balance").textContent();
        if (seen[q.id]) expect(text, q.id + " round " + round).toBe(seen[q.id]);
        seen[q.id] = text;
      }
      // The pause button does not change the readouts.
      await expect(page.locator("#pause")).toHaveAttribute("aria-pressed", String(paused));
    }
    runs.push(seen);
    await finish(page);
  }
  expect(runs[1]).toEqual(runs[0]);
});

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  const wrong = {
    boyle: {"89.7 L": "multiplies V by 4", "18.4 L": "does not drop by 4 L", "22.4 L": "starting volume"},
    kelvin: {"8.21 L": "uses 100 as the kelvin value", "22.4 L": "starting volume", "16.4 L": "V shrink"},
    gaylussac: {"0.666 atm": "upside-down ratio, 273 / 410", "1.00 atm": "starting pressure", "22.4 atm": "V readout"},
    avogadro: {"8.97 L": "divides V by 2.5", "22.4 L": "starting volume", "24.9 L": "adds 2.5"},
    combined: {"11.2 L": "starting volume", "7.46 L": "V shrink", "33.7 L": "V at 1 atm"}
  };
  for (const [i, id] of ["boyle", "kelvin", "gaylussac", "avogadro", "combined"].entries()) {
    if (i) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
    for (const [label, words] of Object.entries(wrong[id])) {
      await answer(page, false, label, false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    }
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["boyle", "kelvin", "gaylussac", "avogadro"]) { await answer(page, false, RIGHT[id], true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, RIGHT.combined, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Gas Laws Sandbox (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Two changes in a row: 1 / 1");
});

test("the EN / ES toggle rebuilds the Lab check in the new language and keeps the lab's state", async ({page}) => {
  await open(page, "?check=1");
  await lc(page).getByRole("button", {name: "Next", exact: true}).click();
  await work(page, false, "kelvin");
  await page.getByRole("link", {name: "ES Español", exact: true}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator(".zsa-labcheck")).toHaveCount(1);
  await expect(lc(page)).toHaveAttribute("open", "");
  await expect(lc(page).locator("summary")).toContainText("Comprobación del laboratorio");
  // The check stays on the question the student was on (the second), not back at the first.
  await expect(lc(page).locator(".zsa-labcheck-progress")).toHaveText("Pregunta 2 de 5");
  await expect(lc(page).locator("h2")).toHaveText("Ley de Charles y kelvin");
  await lc(page).getByRole("button", {name: "Anterior", exact: true}).click();
  await expect(lc(page).locator("h2")).toHaveText("Ley de Boyle");
  await expect(lc(page).locator("legend")).toHaveText("Escribe 4 en la casilla Presión P y presiona Enter. ¿Qué muestra la lectura de V, en L?");
  // The lab keeps the law and the values the student typed.
  await expect(page.locator("#law")).toHaveValue("charles");
  await expect(readout(page, "V")).toHaveText("30.6");
  await answer(page, true, "89.7 L", false);
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("Eso multiplica V por 4. En la ley de Boyle, la presión y el volumen son inversamente proporcionales, así que una presión mayor da un volumen menor. Revisa que P por V sea igual que antes. Inténtalo de nuevo.");
  await page.getByRole("link", {name: "EN English", exact: true}).click();
  await expect(page.locator(".zsa-labcheck")).toHaveCount(1);
  await expect(lc(page).locator("summary")).toContainText("Lab check");
  await expect(lc(page).locator("h2")).toHaveText("Boyle's law");
  // The wrong answer already tried is still there, with its feedback now in English.
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText("Try again.");
  await expect(lc(page).locator(".zsa-labcheck-progress")).toHaveText("Question 1 of 5");
  await expect(page.locator("#law")).toHaveValue("charles");
  await finish(page);
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-gs-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The lab's own start: Boyle's law at 1 atm, 273 K and 1 mol.
    await expect(page.locator("#law")).toHaveValue("boyle");
    expect(await readouts(page)).toBe("P (atm)1.00 | V (L)22.4 | T (K)273 | n (mol)1.00");
    await type(page, "V", 11.2066);
    await expect(readout(page, "P")).toHaveText("2.00");
    await page.locator("#law").selectOption("avogadro");
    await type(page, "n", 2);
    await expect(readout(page, "V")).toHaveText("22.4");
    await type(page, "n", 99);
    await expect(page.locator("#error")).toHaveText(es ? "Ingresa un valor finito dentro del intervalo indicado. La temperatura debe ser mayor que 0 K." : "Enter a finite value within the displayed range. Temperature must be above 0 K.");
    await page.locator("#reset").click();
    await expect(page.locator("#status")).toHaveText(es ? "Se restablecieron las condiciones estándar." : "Standard conditions restored.");
    expect(await readouts(page)).toBe("P (atm)1.00 | V (L)22.4 | T (K)273 | n (mol)1.00");
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Ley de Boyle" : "Boyle's law");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, "89.7 L", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrongs = [["89.7 L", "18.4 L"], ["8.21 L", "16.4 L"], ["0.666 atm", "22.4 atm"], ["8.97 L", "24.9 L"], ["11.2 L", "7.46 L"]];
      for (let i = 0; i < 5; i++) {
        if (i) { await lc(page).getByRole("button", {name: T(es).next, exact: true}).click(); await answer(page, es, wrongs[i][0], false); }
        await answer(page, es, wrongs[i][1], false);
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
