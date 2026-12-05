"use strict";
// Electrochemistry Cell Builder Lab check (?check=1) in the browser: the whole check answered by reading the lab, in
// English and Spanish; Show me, Start over, a setup during a run and the teacher checker; the lab without ?check=1; and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations
// and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the lab's model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../electrochemistry-lab/model.js");
const data = require("../../electrochemistry-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const volt = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);
const ZN_AG = M.cell("Zn", "Ag", "galvanic"), CU_AG = M.cell("Cu", "Ag", "galvanic"), REVERSE = M.cell("Cu", "Ag", "electrolytic");
const ZN_CU = M.cell("Zn", "Cu", "galvanic"), SAMPLE = M.sample(ZN_AG, data.check.questions[2].steps);
// The right answers as the lab prints them, worked from the model for each setup.
const RIGHT = {
  voltage: volt(ZN_AG.e) + " V",
  anode: CU_AG.anode + ", −",
  atoms: es => es ? SAMPLE.dissolved + " átomos de Zn perdidos, " + SAMPLE.deposited + " átomos de Ag depositados" : SAMPLE.dissolved + " Zn lost, " + SAMPLE.deposited + " Ag deposited",
  reverse: es => (es ? "Más de " : "More than ") + Math.abs(REVERSE.e).toFixed(2) + " V",
  bridge: "K⁺"
};

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__ecMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), and the three pieces of the sentence with an emphasized word, which data.js
  // replaces whole with its Spanish.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|About this activity$|Related lessons$|Build galvanic and electrolytic cells from metals|AP Chemistry$|9\\.[89] |Use standard$|reduction$|potentials for both electrodes\\. Do not multiply)/.test(text)) window.__ecMissing.push(text);
      return originalText(text, values);
    };`;
    expect(source).toContain("strings = copy.es || {};");
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/electrochemistry-lab/" + query);
  await expect(page.locator("#voltage")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__ecMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  step: "Avanzar un paso", run: "Iniciar la celda", anode: "Ánodo · oxidación · ", cathode: "Cátodo · reducción · ",
  ready: "Lista. Avanza un paso para observar un evento de reacción balanceado, o inicia la muestra.",
  lost: (n, m) => n + " átomos de " + m + " perdidos", deposited: (n, m) => n + " átomos de " + m + " depositados",
  above: v => "Ajusta el voltaje aplicado por encima de " + v + " V (hasta 10 V) para impulsar la reacción inversa.",
  flow: "El K⁺ se mueve hacia el cátodo", score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    step: "Step once", run: "Run cell", anode: "Anode · oxidation · ", cathode: "Cathode · reduction · ",
    ready: "Ready. Step once to observe a balanced reaction event, or run the sample.",
    lost: (n, m) => n + " " + m + " atoms lost", deposited: (n, m) => n + " " + m + " atoms deposited",
    above: v => "Set the applied voltage above " + v + " V (up to 10 V) to drive the reverse reaction.",
    flow: "K⁺ moves toward the cathode", score: n => n + " of 5 right on the first try."};
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function choose(page, label) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: new RegExp("^" + escape(label) + "$")})}).locator("input").check();
}
async function answer(page, es, label, ok) {
  await choose(page, label);
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
const role = (page, side) => page.locator('[data-side="' + side + '"] .zsa-ec-role');

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by reading the lab (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Zinc / silver: the voltmeter. One wrong try first, the two potentials added.
    await setup();
    await expect(page.locator("#example")).toHaveValue("Zn,Ag");
    await expect(page.locator("#status")).toHaveText(t.ready);
    await expect(page.locator("#voltage")).toHaveText(RIGHT.voltage);
    expect(RIGHT.voltage).toBe("+1.56 V");
    await expect(lc(page).locator("legend")).toContainText("(Zn: −0.76 V, Ag: +0.80 V)");
    await answer(page, es, "+0.04 V", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "Sumaste los dos potenciales" : "You added the two potentials");
    await answer(page, es, RIGHT.voltage, true);

    // 2. Copper / silver: the beaker labels.
    await next(); await setup();
    await expect(page.locator("#solution-left")).toHaveValue("Cu");
    await expect(role(page, "left")).toHaveText(t.anode + "−");
    await expect(role(page, "right")).toHaveText(t.cathode + "+");
    expect(RIGHT.anode).toBe("Cu, −");
    await answer(page, es, RIGHT.anode, true);

    // 3. Zinc / silver, Step once three times: the particle counts. Two wrong tries, then Show me.
    await next(); await setup();
    await expect(page.locator("#sample-counts")).toContainText(t.lost(0, "Zn"));
    for (let i = 0; i < 3; i++) await page.getByRole("button", {name: t.step, exact: true}).click();
    await expect(page.locator("#sample-counts")).toContainText(t.lost(SAMPLE.dissolved, "Zn"));
    await expect(page.locator("#sample-counts")).toContainText(t.deposited(SAMPLE.deposited, "Ag"));
    await expect(page.locator("#sample-counts")).toContainText(SAMPLE.electrons + " e⁻");
    expect([SAMPLE.dissolved, SAMPLE.deposited, SAMPLE.electrons]).toEqual([3, 6, 6]);
    await answer(page, es, es ? "3 átomos de Zn perdidos, 3 átomos de Ag depositados" : "3 Zn lost, 3 Ag deposited", false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, es ? "6 átomos de Zn perdidos, 6 átomos de Ag depositados" : "6 Zn lost, 6 Ag deposited", false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "número de electrones transferidos" : "number of electrons transferred");
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
    await expect(lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("input:checked")})).toContainText(RIGHT.atoms(es));

    // 4. Copper / silver run in reverse at 0.3 V: the status line.
    await next(); await setup();
    await expect(page.locator("#mode")).toHaveValue("electrolytic");
    await expect(page.locator("#power")).toHaveValue("0.3");
    await expect(page.locator("#status")).toHaveText(t.above(Math.abs(REVERSE.e).toFixed(2)));
    await expect(page.locator("#voltage")).toHaveText(volt(REVERSE.e) + " V");
    await expect(page.locator("#run")).toBeDisabled();
    expect(RIGHT.reverse(false)).toBe("More than 0.46 V");
    await answer(page, es, RIGHT.reverse(es), true);

    // 5. Zinc / copper: the electron flow line. Back to galvanic.
    await next(); await setup();
    await expect(page.locator("#mode")).toHaveValue("galvanic");
    await expect(page.locator("#power")).toHaveValue("2.0");
    await expect(page.locator("#voltage")).toHaveText(volt(ZN_CU.e) + " V");
    await expect(page.locator("#flow-help")).toContainText(t.flow);
    await expect(page.locator("#flow-help")).toContainText(ZN_CU.anode + " → ");
    await answer(page, es, RIGHT.bridge, true);

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^ELLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{3}$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Electrochemistry Cell Builder");
    expect(d.version).toBe("1.5");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({voltage: 0, anode: 1, atoms: 0, reverse: 1, bridge: 1});
    expect(d.show).toBe(1);
    // The lab still works after the Lab check: a step on the last setup.
    await page.getByRole("button", {name: t.step, exact: true}).click();
    await expect(page.locator("#sample-counts")).toContainText(t.lost(1, "Zn"));
    await finish(page);
  });
}

test("a setup during a run stops it, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  // A run in progress with the default zinc / copper cell, then question 3's setup.
  await page.getByRole("button", {name: t.run, exact: true}).click();
  await expect(page.getByRole("button", {name: "Pause", exact: true})).toBeVisible();
  for (let i = 0; i < 2; i++) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#run")).toHaveText(t.run);
  await expect(page.locator("#status")).toHaveText(t.ready);
  await expect(page.locator("#sample-counts")).toContainText(t.lost(0, "Zn"));
  await page.waitForTimeout(2500);
  await expect(page.locator("#sample-counts")).toContainText(t.lost(0, "Zn"));
  // Each wrong choice has its own feedback.
  const wrong = {"3 Zn lost, 3 Ag deposited": "takes only 1", "6 Zn lost, 3 Ag deposited": "other way round", "6 Zn lost, 6 Ag deposited": "number of electrons"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // Every other wrong choice's feedback, then all five right on the first try after Start over.
  const others = [["−1.56 V", "cathode minus anode"], ["+2.36 V", "not multiplied"]];
  for (const [label, words] of others) { await answer(page, false, label, false); await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words); }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  for (const label of [RIGHT.voltage, RIGHT.anode, RIGHT.atoms(false), RIGHT.reverse(false)]) {
    await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  }
  await answer(page, false, RIGHT.bridge, true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Electrochemistry Cell Builder (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("The salt bridge: 1 / 1");
});

test("every wrong choice in questions 2, 4 and 5 has its own feedback", async ({page}) => {
  await open(page, "?check=1");
  const next = () => lc(page).getByRole("button", {name: "Next", exact: true}).click();
  const tries = [
    [1, {"Ag, −": "lower reduction potential", "Cu, +": "anode is negative", "Ag, +": "Both the metal and the sign"}],
    [3, {"More than 0.80 V": "silver alone", "More than 1.14 V": "You added the potentials", "More than 0.34 V": "copper alone"}],
    [4, {"NO₃⁻": "Negative ions", "Zn²⁺": "Zn²⁺ ions stay", "e⁻": "through the wire"}]
  ];
  let at = 0;
  for (const [index, wrong] of tries) {
    while (at < index) { await next(); at++; }
    for (const [label, words] of Object.entries(wrong)) {
      await answer(page, false, label, false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    }
  }
  await finish(page);
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-ec-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    for (const id of ["#bridge", "#voltage", "#status"]) expect(await page.locator(id).count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The default zinc / copper cell, a step, and the lab's own controls.
    await expect(page.locator("#example")).toHaveValue("Zn,Cu");
    await expect(page.locator("#voltage")).toHaveText("+1.10 V");
    await expect(page.locator("#status")).toHaveText(t.ready);
    await expect(page.locator("#bridge")).toBeChecked();
    await page.getByRole("button", {name: t.step, exact: true}).click();
    await expect(page.locator("#sample-counts")).toContainText(t.deposited(1, "Cu"));
    await page.locator("#mode").selectOption("electrolytic");
    await expect(page.locator("#voltage")).toHaveText("−1.10 V");
    await expect(page.locator("#power")).toHaveValue("2.0");
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "Voltaje de la celda" : "Cell voltage");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, "+2.36 V", false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after Show me on every question.
      const wrong = [["−1.56 V"], ["Ag, −", "Cu, +"],
        es ? ["3 átomos de Zn perdidos, 3 átomos de Ag depositados", "6 átomos de Zn perdidos, 3 átomos de Ag depositados"] : ["3 Zn lost, 3 Ag deposited", "6 Zn lost, 3 Ag deposited"],
        es ? ["Más de 0.80 V", "Más de 1.14 V"] : ["More than 0.80 V", "More than 1.14 V"], ["NO₃⁻", "e⁻"]];
      for (let i = 0; i < 5; i++) {
        if (i) await lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
        for (const label of wrong[i]) await answer(page, es, label, false);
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
