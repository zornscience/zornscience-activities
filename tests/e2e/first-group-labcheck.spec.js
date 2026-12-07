"use strict";
// The four first-group Lab checks built Dec 6, 2026 (?check=1): Physics Graphing (PHLC), Circuit Builder (CILC),
// Equipotential (ELC) and Faraday (FLC). For each lab, in English and Spanish: Set up the lab, do what the question
// says with the lab's own controls, see the right value on the lab's own readout, answer, and decode the completion
// code. Also: a wrong answer, Show me and the teacher checker; no Lab check without ?check=1; layout, 44 px targets and
// axe with the check open.
const {test, expect} = require("./fixtures");
const fs = require("node:fs");
const codes = require("../../shared/zsa-codes.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const T = es => es ? {setup: "Preparar el laboratorio", check: "Comprobar", next: "Siguiente", show: "Muéstrame",
  correct: "Correcto.", retry: "Inténtalo de nuevo.", shown: "Respuesta mostrada.", score: "5 de 5 correctas al primer intento."}
  : {setup: "Set up the lab", check: "Check", next: "Next", show: "Show me",
    correct: "Correct.", retry: "Try again.", shown: "Answer shown.", score: "5 of 5 right on the first try."};

const LABS = [
  {slug: "physics-graphing-lab", prefix: "PHLC", id: 16, version: "1.2", model: require("../../physics-graphing-lab/physics.js"),
    // Drag the Time slider to the question's time and read the named readout.
    act: {steady: ["x", 4], speedup: ["v", 5], turn: ["t", 5], stop: ["v", 10], left: ["x", 6]},
    async doIt(page, id, right) {
      const [readout, time] = this.act[id];
      await page.locator("#zsa-pg-time").fill(String(time));
      if (id === "turn") await expect(page.locator("#zsa-pg-v-value")).toHaveText("0.00 m/s");
      await expect(page.locator("#zsa-pg-" + readout + "-value")).toHaveText(right);
    }},
  {slug: "circuit-builder", prefix: "CILC", id: 17, version: "1.2", model: require("../../circuit-builder/model.js"),
    // The meter is already where the question puts it: nothing to do but read it.
    async doIt(page, id, right) { await expect(page.locator("#zsa-cb-meter-value")).toHaveText(right); }},
  {slug: "equipotential-lab", prefix: "ELC", id: 18, version: "1.3", model: require("../../equipotential-lab/model.js"),
    keys: {closer: [["Shift+ArrowLeft", 5]], field: [["Shift+ArrowRight", 5]], dipole: [["Shift+ArrowUp", 4]],
      like: [["Shift+ArrowUp", 4]], around: [["Shift+ArrowLeft", 7], ["Shift+ArrowUp", 7]]},
    async doIt(page, id, right) {
      await page.locator("#probe").focus();
      for (const [key, n] of this.keys[id]) for (let i = 0; i < n; i++) await page.keyboard.press(key);
      if (/V\/m$/.test(right)) await expect(page.locator("#field-value")).toContainText(right);
      else await expect(page.locator("#voltage")).toHaveText(right.replace(/ V$/, ""));
    }},
  {slug: "faraday-lab", prefix: "FLC", id: 19, version: "1.3", model: require("../../faraday-lab/physics.js"),
    async doIt(page, id, right) {
      await page.locator("#release").click();
      await expect(page.locator("#replay-time")).toContainText("/ " + right);
    }}
];
for (const L of LABS) {
  L.data = require("../../" + L.slug + "/data.js");
  L.lc = require("../../" + L.slug + "/labcheck.js");
  L.ES = L.data.copy.es;
}

const lc = page => page.locator(".zsa-labcheck");
const text = (L, es) => s => (es && Object.hasOwn(L.ES, s) ? L.ES[s] : s);
const resolved = (L, es, id) => L.lc.resolve(L.data.check.questions.find(q => q.id === id), L.model, text(L, es));
const label = (L, es, id, value) => resolved(L, es, id).choices.find(c => c[0] === value)[1];
const exact = s => new RegExp("^" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
async function answer(page, es, choice, ok) {
  await lc(page).locator(".zsa-labcheck-choice").filter({has: page.locator("span", {hasText: exact(choice)})}).locator("input").check();
  await lc(page).getByRole("button", {name: T(es).check, exact: true}).click();
  await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(ok ? T(es).correct : T(es).retry);
}
async function audit(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}

for (const L of LABS) {
  test.describe(L.prefix + " " + L.slug, () => {
    for (const lang of ["en", "es"]) {
      test("the whole Lab check, each value read on the lab's own readout (" + lang + ")", async ({page, problems}) => {
        void problems;
        test.setTimeout(90000);
        const es = lang === "es", t = T(es);
        await page.goto("/" + L.slug + "/?check=1" + (es ? "&lang=es" : ""));
        await expect(lc(page)).toHaveAttribute("open", "");
        const ids = L.data.check.questions.map(q => q.id);
        for (let i = 0; i < ids.length; i++) {
          const r = resolved(L, es, ids[i]), right = label(L, es, ids[i], "right");
          await expect(lc(page)).toContainText(r.question);
          await lc(page).getByRole("button", {name: t.setup, exact: true}).click();
          await L.doIt(page, ids[i], right);
          await answer(page, es, right, true);
          if (i < ids.length - 1) await lc(page).getByRole("button", {name: t.next, exact: true}).click();
        }
        await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText(t.score);
        const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
        const d = codes.decode(code, 8191);
        expect(d.status).toBe("valid");
        expect(d.activity.id).toBe(L.id);
        expect(d.activity.prefix).toBe(L.prefix);
        expect(d.version).toBe(L.version);
        expect(Object.fromEntries(d.stats.map(s => [s.key, s.correct]))).toEqual(Object.fromEntries(ids.map(id => [id, 1])));
        expect(d.show).toBe(0);
      });
    }

    test("a wrong answer, Show me, and the teacher checker reads the code", async ({page, problems}) => {
      void problems;
      const t = T(false), first = L.data.check.questions[0], wrong = first.choices.filter(c => c[2] !== null);
      await page.goto("/" + L.slug + "/?check=1");
      await answer(page, false, label(L, false, first.id, wrong[0][0]), false);
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(resolved(L, false, first.id).feedback[wrong[0][2]]);
      await answer(page, false, label(L, false, first.id, wrong[1][0]), false);
      await lc(page).getByRole("button", {name: t.show, exact: true}).click();
      await expect(lc(page).locator(".zsa-labcheck-feedback")).toContainText(t.shown);
      for (const q of L.data.check.questions.slice(1)) {
        await lc(page).getByRole("button", {name: t.next, exact: true}).click();
        await answer(page, false, label(L, false, q.id, "right"), true);
      }
      await expect(lc(page).locator(".zsa-labcheck-completion")).toContainText("4 of 5 right on the first try.");
      const code = await lc(page).locator(".zsa-labcheck-code").inputValue();
      await page.goto("/check/");
      await page.fill("#zsa-chk-input", "Test Student\t" + code);
      await page.click("#zsa-chk-check");
      const row = page.locator("#zsa-chk-body tr");
      await expect(row).toContainText("Valid");
      await expect(row).toContainText(codes.activity(L.prefix).name + " (Lab check)");
      await expect(row).toContainText("4 of 5 right on the first try.");
    });

    test("without ?check=1 there is no Lab check", async ({page, problems}) => {
      void problems;
      await page.goto("/" + L.slug + "/");
      await page.waitForLoadState("load");
      expect(await page.locator(".zsa-labcheck").count()).toBe(0);
    });

    for (const [width, height] of [[360, 640], [1366, 768]]) {
      for (const lang of ["en", "es"]) {
        test("layout, 44 px targets and axe at " + width + " px (" + lang + ")", async ({page, problems}) => {
          void problems;
          const es = lang === "es", first = L.data.check.questions[0];
          await page.setViewportSize({width, height});
          await page.goto("/" + L.slug + "/?check=1" + (es ? "&lang=es" : ""));
          await expect(lc(page)).toBeVisible();
          await answer(page, es, label(L, es, first.id, first.choices.find(c => c[2] !== null)[0]), false);
          await lc(page).scrollIntoViewIfNeeded();
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways").toBe(true);
          const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-labcheck button, .zsa-labcheck summary, .zsa-labcheck-choice"))
            .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
            .filter(([, w, h]) => w < 44 || h < 44));
          expect(small).toEqual([]);
          await audit(page, L.slug + " " + width + " " + lang);
        });
      }
    }
  });
}
