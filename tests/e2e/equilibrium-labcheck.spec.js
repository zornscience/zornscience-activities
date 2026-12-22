"use strict";
// Equilibrium Sandbox Lab check (?check=1) in the browser: the whole check answered by doing each question in the lab,
// in English and Spanish; the lab paused after Set up the lab; each wrong choice's feedback, Start over and the teacher
// checker; the lab without ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console errors
// or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../equilibrium-lab/model.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
// The right answers as the lab prints them, worked from the model at the starting equilibrium (2 mol N₂O₄ and
// 0.2 mol NO₂ in 5 L at 298 K) and the slider ends (1 L and 340 K).
const S = M.equilibrium(2, 0.2, 5, 298), K = M.K(298);
const RIGHT = {
  reactant: ((S.b / 5) ** 2 / ((S.a + 0.3) / 5)).toFixed(3),
  squeeze: ((S.a + S.b) * 0.082057 * 298 / 1).toFixed(2) + " atm",
  heat: M.K(340).toFixed(3),
  rates: M.rates({a: S.a, b: S.b, v: 5, t: 298}).reverse.toFixed(5),
  kcvol: K.toFixed(3)
};
const START = {conc: (S.a / 5).toFixed(3) + " M", kc: K.toFixed(3), qc: "Kc · Qc = " + K.toFixed(3), p: ((S.a + S.b) * 0.082057 * 298 / 5).toFixed(2) + " atm"};

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__eqMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), and the lab's formulas and button amounts, which read the same in Spanish.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|About this activity$|Related lessons$|Stress a gas reaction |Chemistry$|AP Chemistry$|Le Châtelier's Principle$|7\\.9 Introduction to Le Châtelier's Principle$|N₂O₄\\(g\\) ⇌ 2 NO₂\\(g\\)$|ΔH° = \\+57\\.2 kJ\\/mol$|[+−] 0\\.10 mol$|┅ NO₂$|Fe³⁺\\(aq\\) \\+ SCN⁻\\(aq\\) ⇌ FeSCN²⁺\\(aq\\)$|ΔH° = −6 kJ\\/mol$|\\+ 0\\.05 mmol$|\\[(Fe³⁺|SCN⁻|FeSCN²⁺)\\]$|[━┈┅] (Fe³⁺|SCN⁻|FeSCN²⁺)$)/.test(text)) window.__eqMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/equilibrium-lab/" + query);
  await expect(page.locator("#eq-metrics > div")).toHaveCount(4);
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__eqMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  pause: "Pausar", resume: "Reanudar", balanced: "En equilibrio", right: "Desplazamiento a la derecha →", left: "← Desplazamiento a la izquierda",
  score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    pause: "Pause", resume: "Resume", balanced: "At equilibrium", right: "Shifting right →", left: "← Shifting left",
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
// The four readout tiles: [N₂O₄], [NO₂], Kc (its label carries Qc) and pressure.
const tile = (page, n) => page.locator("#eq-metrics > div").nth(n - 1).locator("strong");
const tileLabel = (page, n) => page.locator("#eq-metrics > div").nth(n - 1).locator("span");
async function readouts(page) {
  return page.evaluate(() => [document.querySelector("#eq-metrics").textContent, document.querySelector("#forward-value").textContent,
    document.querySelector("#reverse-value").textContent, document.querySelector("#state").textContent]);
}
// Click a slider the way a student does (which moves it to the click point), then press one key.
async function slider(page, id, key) {
  await page.locator(id).click();
  await page.locator(id).press(key);
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by doing each question in the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator("#pause")).toHaveText(t.resume);
      await expect(page.locator("#species")).toHaveValue("a");
      await expect(tile(page, 1)).toHaveText(START.conc);
      await expect(tileLabel(page, 3)).toHaveText(START.qc);
      await expect(page.locator("#state")).toHaveText(t.balanced);
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Add N₂O₄. NO₂ is picked in the menu first, and the setup puts N₂O₄ back. One wrong try first, Qc unchanged.
    await page.locator("#species").selectOption("b");
    await setup();
    for (let i = 0; i < 3; i++) await page.locator("#add").click();
    await expect(tile(page, 1)).toHaveText(((S.a + 0.3) / 5).toFixed(3) + " M");
    await expect(tile(page, 3)).toHaveText(START.kc);
    await expect(tileLabel(page, 3)).toHaveText("Kc · Qc = " + RIGHT.reactant);
    await expect(page.locator("#state")).toHaveText(t.right);
    expect(RIGHT.reactant).toBe("0.126");
    await answer(page, es, "0.150", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "Qc solo es igual a Kc" : "Qc only equals Kc");
    await answer(page, es, RIGHT.reactant, true);

    // 2. Squeeze to 1 L: the pressure tile.
    await next(); await setup();
    await expect(tile(page, 4)).toHaveText(START.p);
    await slider(page, "#volume", "Home");
    await expect(page.locator("#volume-out")).toHaveText("1.0 L");
    await expect(tile(page, 4)).toHaveText(RIGHT.squeeze);
    await expect(page.locator("#state")).toHaveText(t.left);
    expect(RIGHT.squeeze).toBe("64.57 atm");
    await answer(page, es, RIGHT.squeeze, true);

    // 3. Heat to 340 K: Kc in the tile. Two wrong tries, then Show me.
    await next(); await setup();
    await slider(page, "#temp", "End");
    await expect(page.locator("#temp-out")).toHaveText("340 K");
    await expect(tile(page, 3)).toHaveText(RIGHT.heat);
    await expect(tileLabel(page, 3)).toHaveText(START.qc);
    expect(RIGHT.heat).toBe("2.598");
    await answer(page, es, "0.150", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, "0.014", false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. The Reverse rate number at equilibrium, equal to the Forward number.
    await next(); await setup();
    await expect(page.locator("#reverse-value")).toHaveText(RIGHT.rates);
    await expect(page.locator("#forward-value")).toHaveText(RIGHT.rates);
    expect(RIGHT.rates).toBe("0.01169");
    await answer(page, es, RIGHT.rates, true);

    // 5. Squeeze to 1 L again: Kc stays, the Qc in the label rises.
    await next(); await setup();
    await expect(page.locator("#volume")).toHaveValue("5");
    await slider(page, "#volume", "Home");
    await expect(tile(page, 3)).toHaveText(RIGHT.kcvol);
    await expect(tileLabel(page, 3)).toHaveText("Kc · Qc = " + (S.b * S.b / S.a).toFixed(3));
    expect(RIGHT.kcvol).toBe("0.150");
    await answer(page, es, RIGHT.kcvol, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^EQLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Equilibrium Sandbox");
    expect(d.version).toBe("1.5");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({reactant: 0, squeeze: 1, heat: 0, rates: 1, kcvol: 1});
    expect(d.show).toBe(1);
    // The lab still runs after the Lab check: Resume, and the squeezed system shifts left.
    await page.locator("#pause").click();
    await expect(page.locator("#pause")).toHaveText(t.pause);
    await expect(tileLabel(page, 3)).not.toHaveText("Kc · Qc = " + (S.b * S.b / S.a).toFixed(3));
    await finish(page);
  });
}

test("Set up the lab resets a disturbed, running lab and leaves it paused with nothing changing", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  // A running lab after a disturbance: NO₂ added, the volume and temperature moved.
  await page.locator("#species").selectOption("b");
  await page.locator("#add").click();
  await page.locator("#temp").focus(); await page.keyboard.press("End");
  await page.locator("#volume").focus(); await page.keyboard.press("Home");
  await expect(page.locator("#pause")).toHaveText(t.pause);
  const moving = await readouts(page);
  await expect.poll(() => readouts(page)).not.toEqual(moving);
  // Set up the lab: the default start, N₂O₄ chosen, paused.
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#pause")).toHaveText(t.resume);
  await expect(page.locator("main.thermo")).toHaveClass(/is-paused/);
  await expect(page.locator("#species")).toHaveValue("a");
  await expect(page.locator("#temp")).toHaveValue("298");
  await expect(page.locator("#volume")).toHaveValue("5");
  await expect(tile(page, 3)).toHaveText(START.kc);
  await expect(tileLabel(page, 3)).toHaveText(START.qc);
  await expect(tile(page, 4)).toHaveText(START.p);
  await expect(page.locator("#reverse-value")).toHaveText(RIGHT.rates);
  const still = await readouts(page);
  await page.waitForTimeout(800);
  expect(await readouts(page)).toEqual(still);
  // A disturbance while paused shows at once and then holds still too.
  await page.locator("#add").click();
  await expect(tileLabel(page, 3)).toHaveText("Kc · Qc = " + ((S.b / 5) ** 2 / ((S.a + 0.1) / 5)).toFixed(3));
  const held = await readouts(page);
  await page.waitForTimeout(800);
  expect(await readouts(page)).toEqual(held);
  // Set up the lab again while paused keeps it paused.
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#pause")).toHaveText(t.resume);
  await expect(tileLabel(page, 3)).toHaveText(START.qc);
  // The lab hands the check one hook on its root and no globals.
  expect(await page.evaluate(() => {
    let lab; document.querySelector(".thermo").dispatchEvent(new CustomEvent("zsa-eq2:request-lab", {detail: {receive: api => { lab = api; }}}));
    return [Object.keys(lab).sort(), lab.limits, lab.start, lab.format.rate(0.0000012), typeof window.M, typeof window.F, typeof window.START];
  })).toEqual([["dose", "format", "limits", "model", "pressure", "setup", "start"], {v: [1, 10], t: [270, 340]}, {a: 2, b: 0.2, v: 5, t: 298}, "1.20e-6", "undefined", "undefined", "undefined"]);
  await finish(page);
});

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  const wrong = {
    reactant: {"0.150": "only equals Kc", "0.245": "adds the 0.30 mol to NO₂", "1.192": "products over reactants"},
    squeeze: {"12.91 atm": "the reading at 5 L", "2.58 atm": "higher pressure, not a lower one", "322.87 atm": "not 1 / V². Cutting the volume to one fifth makes the pressure 5 times larger"},
    heat: {"0.150": "Kc at 298 K", "0.014": "cooler system", "0.385": "1 / Kc"},
    rates: {"0.00000": "do not stop", "0.07796": "Compare it with the Forward number", "0.05407": "not [NO₂]"},
    kcvol: {"0.750": "the Qc in the tile label", "0.030": "does not follow the volume", "3.750": "squeeze the gas"}
  };
  for (const [id, choices] of Object.entries(wrong)) {
    for (const [label, words] of Object.entries(choices)) {
      await answer(page, false, label, false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    }
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    if (id !== "kcvol") await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(0));
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  for (const id of ["reactant", "squeeze", "heat", "rates"]) { await answer(page, false, RIGHT[id], true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, RIGHT.kcvol, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Equilibrium Sandbox (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Constant or quotient: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-eqs-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default start, running, with the readouts as before.
    await expect(page.locator("#pause")).toHaveText(t.pause);
    await expect(page.locator("#state")).toHaveText(t.balanced);
    await expect(tile(page, 1)).toHaveText(START.conc);
    await expect(tile(page, 3)).toHaveText(START.kc);
    await expect(tile(page, 4)).toHaveText(START.p);
    await expect(page.locator("#forward-value")).toHaveText(RIGHT.rates);
    // A disturbance shifts the running system, and Pause stops it.
    await page.locator("#add").click();
    await expect(page.locator("#state")).toHaveText(t.right);
    const after = await readouts(page);
    await expect.poll(() => readouts(page)).not.toEqual(after);
    await page.locator("#pause").click();
    await expect(page.locator("#pause")).toHaveText(t.resume);
    await page.locator("#reset-eq").click();
    await expect(page.locator("#pause")).toHaveText(t.pause);
    await expect(tileLabel(page, 3)).toHaveText(START.qc);
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Agrega reactivo" : "Add reactant");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await lc(page).getByRole("button", {name: T(es).setup, exact: true}).click();
      await answer(page, es, "1.192", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const tries = [["0.150", "0.245"], ["12.91 atm", "2.58 atm"], ["0.014", "0.385"], ["0.00000", "0.05407"], ["0.030", "3.750"]];
      for (let i = 0; i < 5; i++) {
        if (i) await lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
        for (const label of tries[i]) await answer(page, es, label, false);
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
