"use strict";
// Virtual Titration Simulator, Redox mode: Record endpoint keeps the reading and says which of four things the student
// saw (Codex review 2, 2A-03): a drop still fading, no lasting pink yet, the first lasting pale pink, or a pink or purple
// that is past the endpoint. English and Mexican Spanish, on a fake clock.
const {test, expect} = require("@playwright/test");

const T = es => es ? {q: "?mode=redox&ca=0.1&lang=es", swirl: "Agitar el matraz", fast: "Chorro rápido", closed: "Cerrada",
  drop: "Agregar una gota", endpoint: "Registrar punto final", fading: "todavía se está desvaneciendo", early: "El punto final es el primer rosa pálido",
  past: "Eso ya pasó el punto final", pale: "rosa pálido"}
  : {q: "?mode=redox&ca=0.1", swirl: "Swirl the flask", fast: "Fast stream", closed: "Closed", drop: "Add one drop",
  endpoint: "Record endpoint", fading: "A drop is still fading", early: "The endpoint is the first pale pink", past: "That is past the endpoint", pale: "pale pink"};
const btn = (page, name) => page.getByRole("button", {name, exact: true});
const note = page => page.locator("#zsa-ti-endpoint-text");

for (const lang of ["en", "es"]) {
  test("Redox Record endpoint: fading drop, too early, the endpoint and past it (" + lang + ")", async ({page}) => {
    const t = T(lang === "es"), problems = [];
    page.on("pageerror", e => problems.push(e.message));
    await page.clock.install({time: new Date("2026-11-30T12:00:00")});
    await page.clock.pauseAt(new Date("2026-11-30T12:00:01"));
    await page.goto("/titration-lab/" + t.q);
    await expect(page.locator("#zsa-ti-color-value")).not.toBeEmpty();
    // Equivalence is 25.00 mL. A fast stream to about 24.8 mL, closed, settled: no pink yet.
    await btn(page, t.swirl).click();
    await btn(page, t.fast).click();
    await page.clock.runFor(12400);
    await btn(page, t.closed).click();
    await page.clock.runFor(10000);
    await btn(page, t.endpoint).click();
    await expect(note(page)).toContainText(t.early);
    // A fresh drop is still purple: wait for it.
    await btn(page, t.drop).click();
    await btn(page, t.endpoint).click();
    await expect(note(page)).toContainText(t.fading);
    // Drops to the first lasting pale pink: a plain note.
    for (let i = 0; i < 60; i++) {
      await page.clock.runFor(8000);
      if ((await page.locator("#zsa-ti-color-value").textContent()) === t.pale) break;
      await btn(page, t.drop).click();
    }
    await expect(page.locator("#zsa-ti-color-value")).toHaveText(t.pale);
    await btn(page, t.endpoint).click();
    await expect(note(page)).toHaveText(new RegExp("\\(" + t.pale + "\\)\\.$"));
    // A second of fast stream past it, settled: pink or purple, past the endpoint.
    await btn(page, t.fast).click();
    await page.clock.runFor(1000);
    await btn(page, t.closed).click();
    await page.clock.runFor(10000);
    await btn(page, t.endpoint).click();
    await expect(note(page)).toContainText(t.past);
    expect(problems).toEqual([]);
  });
}
