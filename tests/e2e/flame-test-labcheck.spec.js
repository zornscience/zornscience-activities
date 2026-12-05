"use strict";
// Virtual Flame Test Lab check (?check=1) in the browser: the whole check answered by clicking the lab's bottles, in
// English and Spanish; Show me, Start over, the fixed unknown over many setups, New investigation still random, and the
// teacher checker; the lab without ?check=1; and layout and axe at phone and laptop sizes. Every test fails on console
// errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no
// Mexican Spanish. The choices come from the lab's model and its own readout text.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const M = require("../../flame-test-lab/model.js");
const data = require("../../flame-test-lab/data.js");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const tr = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
// The readouts as the lab prints them, in a page language (lab.js test() and the zsa-ft:request-lab formats).
const flame = (es, id) => tr(es)(M.byId(id).observation + " flame");
const sample = (es, id) => tr(es)(M.byId(id).name) + " " + M.byId(id).formula;
const progress = (es, n) => tr(es)("{count} / 8 tested").replace("{count}", n);
const UNKNOWN = data.check.questions.find(x => x.id === "unknown").setup.unknown;

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__ftMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  // Every text the page looks up must have Spanish. Not counted: the About this activity section, which
  // carries its own Spanish (tools/build-about.js), the brand name, and the tray counter in the page markup, which lab.js
  // replaces at once.
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience$|About this activity$|Related lessons$|Hold eight metal salts |Emission Spectra$|Flame Test Forensics$|Chemistry$|Physical Labs$|0 \\/ 8 tested$)/.test(text)) window.__ftMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/flame-test-lab/" + query);
  await expect(page.locator("#observation")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__ftMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const lc = page => page.locator(".zsa-labcheck");
const T = es => es ? {check: "Comprobar", next: "Siguiente", setup: "Preparar el laboratorio", show: "Muéstrame", restart: "Empezar de nuevo",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", q: "Pregunta", of: "de", title: "Comprobación del laboratorio",
  ready: "MECHERO BUNSEN · LISTO", unknownLabel: "MUESTRA DESCONOCIDA · EN OBSERVACIÓN", newInvestigation: "↻ Nueva investigación",
  score: n => n + " de 5 correctas al primer intento."}
  : {check: "Check", next: "Next", setup: "Set up the lab", show: "Show me", restart: "Start over",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", q: "Question", of: "of", title: "Lab check",
    ready: "BUNSEN BURNER · READY", unknownLabel: "UNKNOWN SAMPLE · OBSERVING", newInvestigation: "↻ New investigation",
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
// The lab's own bottles, clicked by their accessible names (the text they show), as a student would.
async function bottle(page, es, id) {
  const name = id === "unknown" ? tr(es)("Unknown sample") + " " + tr(es)("One of the eight known salts") : sample(es, id);
  await page.getByRole("button", {name: tr(es)("Test") + " " + name, exact: true}).click();
}

for (const lang of ["en", "es"]) {
  test("the whole Lab check, answered by clicking the lab's bottles (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, "?check=1" + (es ? "&lang=es" : ""));
    await expect(lc(page)).toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toContainText(t.title);
    await expect(lc(page).locator("summary")).toContainText(t.q + " 1 " + t.of + " 5");
    expect(await page.evaluate(() => document.querySelectorAll("#zsa-ft-check").length)).toBe(1);
    const setup = async () => {
      await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
      await expect(lc(page).getByRole("button", {name: t.setup, exact: true})).toBeFocused();
      await expect(page.locator("#sample-label")).toHaveText(t.ready);
      await expect(page.locator("#progress")).toHaveText(progress(es, 0));
      await expect(page.locator(".sample.tested")).toHaveCount(0);
    };
    const next = () => lc(page).getByRole("button", {name: t.next, exact: true}).click();

    // 1. Lithium's flame. One wrong try first, strontium's scarlet red.
    await setup();
    await bottle(page, es, "li");
    await expect(page.locator("#sample-label")).toHaveText(tr(es)("LITHIUM CHLORIDE · {formula}").replace("{formula}", "LiCl"));
    await expect(page.locator("#observation")).toHaveText(flame(es, "li"));
    expect(flame(false, "li")).toBe("Crimson red flame");
    await answer(page, es, flame(es, "sr"), false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "estroncio" : "Strontium");
    await answer(page, es, flame(es, "li"), true);

    // 2. Copper, then barium: the setup clears question 1's test.
    await next(); await setup();
    await bottle(page, es, "cu");
    await expect(page.locator("#observation")).toHaveText(flame(es, "cu"));
    await bottle(page, es, "ba");
    await expect(page.locator("#observation")).toHaveText(flame(es, "ba"));
    expect(flame(false, "ba")).toBe("Apple green flame");
    await expect(page.locator("#progress")).toHaveText(progress(es, 2));
    await answer(page, es, sample(es, "ba"), true);

    // 3. The four Group 1 chlorides. Two wrong tries, then Show me.
    await next(); await setup();
    for (const id of ["li", "na", "k", "cs"]) {
      await bottle(page, es, id);
      await expect(page.locator("#observation")).toHaveText(flame(es, id));
    }
    expect(flame(false, "cs")).toBe("Blue-violet flame");
    await answer(page, es, sample(es, "k"), false);
    await expect(lc(page).getByRole("button", {name: t.show, exact: true})).toBeHidden();
    await answer(page, es, sample(es, "na"), false);
    await lc(page).getByRole("button", {name: t.show, exact: true}).click();
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);

    // 4. The tray counter after Lithium, Sodium, Lithium again, the Unknown sample, then Potassium.
    await next(); await setup();
    await expect(page.locator("#progress")).toHaveText(progress(es, 0));
    for (const id of ["li", "na", "li", "unknown", "k"]) await bottle(page, es, id);
    await expect(page.locator("#progress")).toHaveText(progress(es, 3));
    expect(progress(false, 3)).toBe("3 / 8 tested");
    await answer(page, es, progress(es, 3), true);

    // 5. The unknown: its flame matches only the known calcium chloride.
    await next(); await setup();
    await bottle(page, es, "unknown");
    await expect(page.locator("#sample-label")).toHaveText(t.unknownLabel);
    await expect(page.locator("#observation")).toHaveText(flame(es, "ca"));
    await expect(page.locator("#progress")).toHaveText(progress(es, 0));
    await bottle(page, es, "sr");
    await expect(page.locator("#observation")).toHaveText(flame(es, "sr"));
    await bottle(page, es, "ca");
    await expect(page.locator("#observation")).toHaveText(flame(es, "ca"));
    // Before the answer, the question and the title do not name the unknown (calcium is only one of the choices).
    await expect(lc(page).locator("legend")).not.toContainText(/calci|CaCl/i);
    await expect(lc(page).locator("h2")).not.toContainText(/calci|CaCl/i);
    await answer(page, es, sample(es, "ca"), true);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(es ? "cloruro de calcio" : "calcium chloride");

    // The score and the code: question 1 wrong first and question 3 shown, the other three right.
    await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(3));
    const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
    expect(code).toMatch(/^FLLC-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]$/);
    const d = codes.decode(code, 8191);
    expect(d.status).toBe("valid");
    expect(d.activity.name).toBe("Virtual Flame Test Lab");
    expect(d.activity.id).toBe(33);
    expect(d.version).toBe("1.2");
    expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual({lithium: 0, green: 1, group1: 0, tray: 1, unknown: 1});
    expect(d.show).toBe(1);
    // The lab still works after the Lab check: Clear flame.
    await page.getByRole("button", {name: tr(es)("↺ Clear flame"), exact: true}).click();
    await expect(page.locator("#sample-label")).toHaveText(t.ready);
    await finish(page);
  });
}

test("the setup fixes the unknown every time, New investigation is still random, and the hook gives the same readouts", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  for (let i = 0; i < 4; i++) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  // Twenty setups from the button, each after a New investigation that picked a random unknown.
  for (let i = 0; i < 20; i++) {
    await page.getByRole("button", {name: t.newInvestigation, exact: true}).click();
    await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
    await bottle(page, false, "unknown");
    await expect(page.locator("#observation")).toHaveText(flame(false, UNKNOWN));
  }
  expect(flame(false, UNKNOWN)).toBe("Orange-red / brick red flame");
  // The hook itself, twice: setup and the formats give the same readouts each time.
  const runs = await page.evaluate(() => {
    const root = document.querySelector('[data-zsa-activity="flame-test-lab"]'), out = [];
    let lab;
    root.dispatchEvent(new CustomEvent("zsa-ft:request-lab", {detail: {receive: api => { lab = api; }}}));
    for (let i = 0; i < 2; i++) {
      lab.setup({unknown: "ca"});
      const before = [document.querySelector("#progress").textContent, document.querySelector("#observation").textContent];
      document.querySelector('button[data-sample="unknown"]').click();
      out.push(before.concat([document.querySelector("#observation").textContent, lab.format.flame("ca"), lab.format.sample("ca"), lab.format.progress(3), lab.model.salts.length]));
    }
    return out;
  });
  expect(runs[0]).toEqual(["0 / 8 tested", "A clean blue flame. Ready to explore?", "Orange-red / brick red flame", "Orange-red / brick red flame", "Calcium CaCl₂", "3 / 8 tested", 8]);
  expect(runs[1]).toEqual(runs[0]);
  // New investigation still picks the unknown at random: over 40 presses at least two different flames.
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    await page.getByRole("button", {name: t.newInvestigation, exact: true}).click();
    await bottle(page, false, "unknown");
    seen.add(await page.locator("#observation").textContent());
  }
  expect(seen.size).toBeGreaterThanOrEqual(2);
  for (const f of seen) expect(M.salts.map(s => s.observation + " flame")).toContain(f);
  await finish(page);
});

test("each wrong choice has its own feedback, Start over clears the answers, and the teacher checker reads the code", async ({page}) => {
  await open(page, "?check=1");
  const t = T(false);
  for (let i = 0; i < 3; i++) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  // A setup after earlier tests clears the tray.
  await bottle(page, false, "ba"); await bottle(page, false, "cu");
  await expect(page.locator("#progress")).toHaveText("2 / 8 tested");
  await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
  await expect(page.locator("#progress")).toHaveText("0 / 8 tested");
  await expect(page.locator(".sample.tested")).toHaveCount(0);
  await expect(page.locator("#observation")).toHaveText("A clean blue flame. Ready to explore?");
  const wrong = {"5 / 8 tested": "counts every click", "4 / 8 tested": "does not add to the count", "1 / 8 tested": "not just the last one"};
  for (const [label, words] of Object.entries(wrong)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
  }
  await lc(page).getByRole("button", {name: t.next, exact: true}).click();
  const wrong5 = {"Strontium SrCl₂": "Scarlet red", "Lithium LiCl": "crimson red", "Sodium NaCl": "golden yellow"};
  for (const [label, words] of Object.entries(wrong5)) {
    await answer(page, false, label, false);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(words);
    await expect(lc(page).locator(".zsa-labcheck-feedback")).not.toContainText(/calcium|CaCl/i);
  }
  await lc(page).getByRole("button", {name: t.restart, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toHaveText("");
  await expect(lc(page).locator("summary")).toContainText("Question 1 of 5");
  // All five right on the first try, then paste the code into the checker.
  const right = [flame(false, "li"), sample(false, "ba"), sample(false, "cs"), progress(false, 3)];
  for (const label of right) { await answer(page, false, label, true); await lc(page).getByRole("button", {name: t.next, exact: true}).click(); }
  await answer(page, false, sample(false, UNKNOWN), true);
  await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score(5));
  const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
  await finish(page);
  await page.goto("/check/");
  await page.fill("#zsa-chk-input", "Ana López\t" + code);
  await page.click("#zsa-chk-check");
  const row = page.locator("#zsa-chk-body tr");
  await expect(row).toContainText("Valid");
  await expect(row).toContainText("Virtual Flame Test Lab (Lab check)");
  await expect(row).toContainText("5 of 5 right on the first try.");
  await expect(row).toContainText("Identify the unknown: 1 / 1");
});

for (const lang of ["en", "es"]) {
  test("without ?check=1 the Lab check is closed and the lab works as before (" + lang + ")", async ({page}) => {
    const es = lang === "es", t = T(es);
    await open(page, es ? "?lang=es" : "");
    expect(await page.locator("#zsa-ft-check").count()).toBe(1);
    expect(await page.locator(".zsa-labcheck").count()).toBe(1);
    await expect(lc(page)).not.toHaveAttribute("open", "");
    await expect(lc(page).locator("summary")).toHaveText(t.title + t.q + " 1 " + t.of + " 5");
    await expect(lc(page).locator(".zsa-labcheck-body")).toBeEmpty();
    // The eight bottles and the unknown, a test, the counter and Clear flame, as before.
    await expect(page.locator("#samples .sample")).toHaveCount(8);
    await expect(page.locator("#progress")).toHaveText(progress(es, 0));
    await bottle(page, es, "k");
    await expect(page.locator("#observation")).toHaveText(flame(es, "k"));
    await bottle(page, es, "unknown");
    await expect(page.locator("#sample-label")).toHaveText(t.unknownLabel);
    await expect(page.locator("#progress")).toHaveText(progress(es, 1));
    await page.getByRole("button", {name: t.newInvestigation, exact: true}).click();
    await expect(page.locator("#progress")).toHaveText(progress(es, 0));
    await expect(page.locator("#sample-label")).toHaveText(t.ready);
    // Opening it shows the first question.
    await lc(page).locator("summary").click();
    await expect(lc(page).locator("h2")).toHaveText(es ? "La llama del litio" : "Lithium's flame");
    await finish(page);
  });
}

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("Lab check layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?check=1" + (es ? "&lang=es" : ""), {reduced: true});
      await answer(page, es, flame(es, "na"), false);
      await lc(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
      const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      expect(small).toEqual([]);
      await axe(page, width + " " + lang);
      // The completion code box, after two wrong tries and Show me on every question.
      const wrongs = [[flame(es, "ca")], [sample(es, "cu"), sample(es, "cs")], [sample(es, "k"), sample(es, "na")],
        [progress(es, 5), progress(es, 4)], [sample(es, "sr"), sample(es, "li")]];
      for (let i = 0; i < 5; i++) {
        if (i) await lc(page).getByRole("button", {name: T(es).next, exact: true}).click();
        for (const label of wrongs[i]) await answer(page, es, label, false);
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
