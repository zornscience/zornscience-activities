"use strict";
const fs = require("node:fs");
const {test, expect, seedRandom} = require("./fixtures");
const bank = require("../../apchem-unit3-practice/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const slug = "/apchem-unit3-practice/";
const el = (page, name) => page.locator("#zsa-u3-" + name);

async function question(page) {
  const id = await el(page, "play").getAttribute("data-question-id");
  return bank.questions.find(q => q.id === id);
}
async function answer(page, q, correct = true) {
  if (q.type === "mc") await page.locator('input[name="answer"][value="' + (correct ? q.answer : (q.answer + 1) % 4) + '"]').check();
  else {
    await el(page, "value").fill(correct ? q.display : "999999");
    await el(page, "unit").selectOption(q.unit);
  }
  await el(page, "check").click();
  // The reason step (engine 1.3): the first Check locks the answer, the second checks the answer and the reason together.
  if (q.reasons) {
    await expect(el(page, "reason")).toBeVisible();
    await el(page, "reason").locator('input[value="' + (correct ? q.reasons.answer : (q.reasons.answer + 1) % 4) + '"]').check();
    await el(page, "check").click();
  }
}
async function start(page, topic) {
  await el(page, "topic").locator('input[value="' + topic + '"]').check();
  await el(page, "start").click();
}
async function audit(page) {
  await page.evaluate(AXE);
  const result = await page.evaluate(() => window.axe.run(document, {runOnly:{type:"tag", values:["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(result.violations.map(v => ({id:v.id, targets:v.nodes.map(n => n.target)}))).toEqual([]);
}
async function noOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const lang of ["en", "es"]) {
  test("complete all 78 questions in " + lang + ", score, retry, and switch topics", async ({page, problems}) => {
    void problems;
    await page.addInitScript(seedRandom, 202602);
    await page.setViewportSize({width:390, height:844});
    await page.goto(slug + (lang === "es" ? "?lang=es" : ""));
    await expect(page.locator("html")).toHaveAttribute("lang", lang === "es" ? "es-MX" : "en");
    await start(page, "mixed");
    const order = [], choices = {};
    for (let i = 0; i < 78; i++) {
      const q = await question(page); order.push(q.id);
      await expect(el(page, "question")).toHaveText(q.prompt[lang].replace(/<\/?su[bp]>/g, ""));
      if (q.curve) {
        await expect(el(page, "curve")).toBeVisible();
        await expect(el(page, "curve").locator("svg")).toHaveAccessibleName(lang === "es" ? "Distribuciones modelo de Maxwell-Boltzmann de rapidez" : "Model Maxwell-Boltzmann speed distributions");
        await expect(el(page, "curve").locator("svg")).toHaveAccessibleDescription(lang === "es" ? bank.copy.es["Schematic model for equal numbers of particles of the same gas. The warmer curve has a lower, broader peak at greater speed. Both curves represent the same total area. No numerical scale is implied."] : "Schematic model for equal numbers of particles of the same gas. The warmer curve has a lower, broader peak at greater speed. Both curves represent the same total area. No numerical scale is implied.");
        await audit(page);
      } else await expect(el(page, "curve")).toBeHidden();
      if (q.type === "mc") choices[q.id] = await page.locator('input[name="answer"]').evaluateAll(nodes => nodes.map(n => n.value));
      await answer(page, q);
      await expect(el(page, "feedback")).toContainText(lang === "es" ? "Correcto." : "Correct.");
      await expect(el(page, "feedback")).toContainText(q.explanation[lang].replace(/<\/?su[bp]>/g, ""));
      await expect(el(page, "next")).toBeFocused();
      await noOverflow(page);
      await el(page, "next").click();
    }
    expect(new Set(order).size).toBe(78);
    await expect(el(page, "total")).toHaveText(lang === "es" ? "78 de 78 correctas (100%)." : "78 of 78 correct (100%).");
    await expect(el(page, "breakdown").locator("li")).toHaveCount(13);
    await expect(el(page, "results-title")).toBeFocused();
    await el(page, "retry").click();
    const newOrder = [], newChoices = {};
    for (let i = 0; i < 78; i++) {
      const q = await question(page); newOrder.push(q.id);
      if (q.type === "mc") newChoices[q.id] = await page.locator('input[name="answer"]').evaluateAll(nodes => nodes.map(n => n.value));
      await answer(page, q, false);
      if (q.type === "mc") await expect(el(page, "feedback")).toContainText(q.choices[(q.answer + 1) % 4].why[lang].replace(/<\/?su[bp]>/g, ""));
      await el(page, "next").click();
    }
    expect(newOrder).not.toEqual(order);
    expect(Object.keys(choices).some(id => JSON.stringify(choices[id]) !== JSON.stringify(newChoices[id]))).toBe(true);
    await expect(el(page, "total")).toContainText(lang === "es" ? "0 de 78" : "0 of 78");
    await expect(el(page, "review").locator("details")).toHaveCount(78);
    await el(page, "review").locator("summary").first().click();
    await expect(el(page, "review").locator("details").first().locator("p").last()).toBeVisible();
    await el(page, "choose").click();
    await expect(el(page, "topic").locator("input:checked")).toBeFocused();
    await start(page, "3.12");
    expect((await question(page)).topic).toBe("3.12");
    await expect(el(page, "position")).toHaveText(lang === "es" ? "Pregunta 1 de 6" : "Question 1 of 6");
  });
}

test("numeric errors, units, significant figures, and first-submission scoring", async ({page, problems}) => {
  void problems;
  await page.goto(slug);
  await start(page, "3.4");
  let validated = false, units = false, precision = false;
  for (let i = 0; i < 6; i++) {
    const q = await question(page);
    if (q.type === "mc") await answer(page, q);
    else if (!validated) {
      await el(page, "check").click();
      await expect(el(page, "error")).toContainText("Enter a number");
      await expect(el(page, "next")).toBeHidden();
      await el(page, "value").fill("11,0"); await el(page, "check").click();
      await expect(el(page, "error")).toContainText("Enter a number");
      await el(page, "value").fill(q.display); await el(page, "check").click();
      await expect(el(page, "error")).toHaveText("Choose a unit first.");
      await el(page, "unit").selectOption(q.unit); await el(page, "check").click(); validated = true;
    } else if (!units) {
      await el(page, "value").fill(q.display);
      await el(page, "unit").selectOption(q.unit === "kJ" ? "kJ/mol" : "kJ");
      await el(page, "check").click();
      await expect(el(page, "feedback")).toContainText("Your value is within tolerance, but the unit is incorrect."); units = true;
    } else {
      await el(page, "value").fill(Number(q.display).toExponential(8));
      await el(page, "unit").selectOption(q.unit); await el(page, "check").click();
      await expect(el(page, "feedback")).toContainText("Correct value; check significant figures."); precision = true;
    }
    await expect(el(page, "check")).toBeDisabled();
    await el(page, "next").click();
  }
  expect(validated && units && precision).toBe(true);
  await expect(el(page, "total")).toHaveText("5 of 6 correct (83%).");
  await page.reload();
  await expect(el(page, "setup")).toBeVisible();
  await expect(el(page, "results")).toBeHidden();
});

for (const lang of ["en", "es"]) {
  test("accessible phone states and keyboard flow in " + lang, async ({page, problems}) => {
    void problems;
    await page.setViewportSize({width:320, height:740});
    await page.goto(slug + (lang === "es" ? "?lang=es" : ""));
    await audit(page); await noOverflow(page);
    await page.getByRole("button", {name:lang === "es" ? "Instrucciones" : "Instructions", exact:true}).click();
    await expect(page.locator("#zsa-header-instructions")).toBeVisible(); await audit(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", {name:lang === "es" ? "Instrucciones" : "Instructions", exact:true})).toBeFocused();
    await start(page, "3.13");
    for (let i = 0; i < 6; i++) {
      const q = await question(page);
      if (i === 0) { await audit(page); await noOverflow(page); }
      await answer(page, q, false);
      if (i === 0) { await audit(page); await noOverflow(page); }
      await page.keyboard.press("Enter");
    }
    await audit(page); await noOverflow(page);
  });
}

test("Spanish header, share URL, language links, and validated lesson backlink", async ({page, problems}) => {
  void problems;
  const from = "https://zornscience.org/science/ap-chemistry/unit-3/#practice";
  await page.goto(slug + "?lang=es&from=" + encodeURIComponent(from));
  await expect(el(page, "back")).toHaveAttribute("href", "https://zornscience.org/es/science/ap-chemistry/unit-3/#practice");
  await expect(page.locator('[data-zsa-header-brand]')).toHaveAttribute("href", "https://zornscience.org/es/");
  const english = page.getByRole("link", {name:"EN English"});
  const enURL = new URL(await english.getAttribute("href"));
  expect(enURL.searchParams.get("from")).toBe(from); expect(enURL.searchParams.has("lang")).toBe(false);
  await page.getByRole("button", {name:"Compartir actividad"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/apchem-unit3-practice/?lang=es");
  await audit(page);
  await page.keyboard.press("Escape");
  await english.click();
  await expect(page.locator("h1")).toHaveText("AP Chemistry Unit 3 Practice");
  await expect(el(page, "back")).toHaveAttribute("href", from);
  await page.goto(slug + "?lang=es&from=" + encodeURIComponent("https://zornscience.org.evil.example/"));
  await expect(el(page, "back")).toHaveAttribute("href", "https://zornscience.org/es/science/ap-chemistry/");
});

test("works with storage denied and makes no outside requests", async ({page, problems}) => {
  void problems;
  const external = [];
  page.on("request", request => { if (!new URL(request.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/)) external.push(request.url()); });
  await page.addInitScript(() => {
    for (const key of ["localStorage", "sessionStorage", "indexedDB"]) Object.defineProperty(window, key, {get() { throw new Error("Storage blocked"); }});
  });
  await page.goto(slug + "?lang=es");
  await start(page, "3.4");
  await answer(page, await question(page));
  await expect(el(page, "feedback")).toBeVisible();
  expect(external).toEqual([]);
});

test("directory lists and translates the new activity", async ({page, problems}) => {
  void problems;
  await page.goto("/?lang=es");
  const link = page.getByRole("link", {name:"Práctica de la unidad 3 de Química AP", exact:true});
  expect(new URL(await link.getAttribute("href"), page.url()).searchParams.get("lang")).toBe("es");
  await expect(page.locator('a[href="#test-prep"] .zsa-home-count')).toHaveText("16");
  await link.click();
  await expect(page.locator("h1")).toHaveText("Práctica de la unidad 3 de Química AP");
});

for (const lang of ["en", "es"]) {
  test("reference, tiny photon values, translated units and double-digit topic IDs in " + lang, async ({page, problems}) => {
    void problems;
    await page.setViewportSize({width:320, height:740});
    await page.goto(slug + (lang === "es" ? "?lang=es" : ""));
    await el(page, "reference").locator("summary").click();
    await expect(el(page, "reference")).toContainText("0.08206 L·atm/(mol·K) = 8.314 J/(mol·K)");
    await expect(el(page, "reference")).toContainText("1 atm = 760 mmHg = 101.3 kPa");
    await expect(el(page, "reference")).toContainText(lang === "es" ? "Constante de Planck" : "Planck constant");
    await expect(el(page, "reference")).toContainText(lang === "es" ? "Masas atómicas" : "Atomic masses");
    await noOverflow(page); await audit(page);
    await start(page, "3.12");
    for (let i = 0; i < 6; i++) {
      const q = await question(page);
      expect(q.topic).toBe("3.12");
      if (q.id === "3.12-1") {
        await el(page, "value").fill("0"); await el(page, "unit").selectOption("J");
        await el(page, "check").click();
        await expect(el(page, "feedback")).toContainText(lang === "es" ? "Incorrecto." : "Incorrect.");
        await expect(el(page, "feedback").locator("sup").first()).toHaveText("-19");
        await noOverflow(page);
      } else await answer(page, q);
      await el(page, "next").click();
    }
    await expect(el(page, "total")).toHaveText(lang === "es" ? "5 de 6 correctas (83%)." : "5 of 6 correct (83%).");
    await expect(el(page, "breakdown").locator("li")).toHaveCount(1);
    await expect(el(page, "breakdown")).toContainText(bank.topics.find(t => t.id === "3.12").title[lang]);
    await el(page, "choose").click(); await start(page, "3.7");
    for (let i = 0; i < 6; i++) {
      const q = await question(page);
      if (q.type === "numeric") {
        await el(page, "value").fill(q.display + " mol/L"); await el(page, "unit").selectOption("M");
        await el(page, "check").click();
        await expect(el(page, "feedback")).toContainText(lang === "es" ? "Correcto." : "Correct.");
      } else await answer(page, q);
      await el(page, "next").click();
    }
    await expect(el(page, "total")).toHaveText(lang === "es" ? "6 de 6 correctas (100%)." : "6 of 6 correct (100%).");
    await el(page, "choose").click(); await start(page, "3.5");
    for (let i = 0; i < 6; i++) {
      const q = await question(page);
      if (q.curve) {
        await expect(el(page, "curve").locator("svg")).toHaveAccessibleName(lang === "es" ? "Distribuciones modelo de Maxwell-Boltzmann de rapidez" : "Model Maxwell-Boltzmann speed distributions");
        await expect(el(page, "curve").locator("figcaption")).toContainText(lang === "es" ? "Modelo" : "Model");
        await noOverflow(page); await audit(page);
      }
      await answer(page, q); await el(page, "next").click();
    }
  });
}


// The reason step (engine 1.3): on a question with q.reasons the first Check locks the answer and shows the reasons
// with no verdict; the second Check scores the answer (the point is the answer's alone) and gives the reason its own
// feedback. The results add "Answer and reason", and a right answer given for a wrong reason is reviewed and practiced
// again with a "Wrong reason" badge. Nothing is stored.
const reasonWords = {
  en:{legend:"Why? Pick the reason for your answer.", hint:"Your answer is locked in. Now pick the reason.", pick:"Pick a reason first.",
    lucky:"Right answer, but not the right reason.", recheck:"Your reason is right, so use it to check the answer choices again.",
    too:"Your reason is right too.", correct:"Correct reason: ", incorrect:"Incorrect.", title:"Answer and reason", name:"Right answer and right reason",
    callout:"Right answer, wrong reason: 1. A right answer for a wrong reason can fail on the next question, so review these too. They are marked below.",
    good:"Every right answer also had the right reason.", badge:"Wrong reason", total:"5 of 6 correct (83%).", allTotal:"2 of 2 correct (100%)."},
  es:{legend:"¿Por qué? Elige la razón de tu respuesta.", hint:"Tu respuesta ya quedó fijada. Ahora elige la razón.", pick:"Primero elige una razón.",
    lucky:"La respuesta es correcta, pero la razón no.", recheck:"Tu razón es correcta, así que úsala para revisar otra vez las opciones de respuesta.",
    too:"Tu razón también es correcta.", correct:"Razón correcta: ", incorrect:"Incorrecto.", title:"Respuesta y razón", name:"Respuesta y razón correctas",
    callout:"Respuesta correcta con razón incorrecta: 1. Una respuesta correcta con una razón incorrecta puede fallar en la siguiente pregunta, así que repasa estas también. Están marcadas abajo.",
    good:"Todas tus respuestas correctas también tuvieron la razón correcta.", badge:"Razón incorrecta", total:"5 de 6 correctas (83%).", allTotal:"2 de 2 correctas (100%)."}
};
const strip = text => text.replace(/<\/?su[bp]>/g, "");

for (const lang of ["en", "es"]) {
  test("reason step: locks the answer, asks why, scores the answer, and reviews a right answer with a wrong reason in " + lang, async ({page, problems}) => {
    void problems;
    const w = reasonWords[lang];
    await page.setViewportSize({width:320, height:740});
    await page.goto(slug + (lang === "es" ? "?lang=es" : ""));
    await start(page, "3.5");
    const seen = [];
    for (let i = 0; i < 6; i++) {
      const q = await question(page); seen.push(q.id);
      await expect(el(page, "reason")).toBeHidden();
      if (!q.reasons) { await answer(page, q); await el(page, "next").click(); continue; }
      const lucky = q.id === "3.5-1";
      // 3.5-1: right answer, wrong reason. 3.5-2: wrong answer, right reason.
      await page.locator('input[name="answer"][value="' + (lucky ? q.answer : (q.answer + 1) % 4) + '"]').check();
      await el(page, "check").click();
      await expect(el(page, "reason")).toBeVisible();
      await expect(el(page, "reason").locator("legend")).toHaveText(w.legend);
      await expect(el(page, "reason")).toHaveAccessibleDescription(w.hint);
      for (const input of await el(page, "options").locator("input").all()) await expect(input).toBeDisabled();
      await expect(el(page, "feedback")).toBeHidden();
      await expect(el(page, "next")).toBeHidden();
      await expect(el(page, "check")).toBeEnabled();
      const radios = el(page, "reason").locator('input[type="radio"]');
      await expect(radios).toHaveCount(4);
      await expect(radios.first()).toBeFocused();
      for (let r = 0; r < 4; r++) await expect(el(page, "reason").locator('input[value="' + r + '"]')).toHaveAccessibleName(strip(q.reasons.choices[r].text[lang]));
      // No verdict yet: the pip for this question is still current.
      expect(await el(page, "progress").locator(":scope > *").nth(i).getAttribute("data-state")).toBe("current");
      await el(page, "check").click();
      await expect(el(page, "error")).toHaveText(w.pick);
      await expect(radios.first()).toBeFocused();
      await audit(page); await noOverflow(page);
      const picked = lucky ? (q.reasons.answer + 1) % 4 : q.reasons.answer;
      await el(page, "reason").locator('input[value="' + picked + '"]').check();
      await el(page, "check").click();
      const feedback = el(page, "feedback");
      await expect(feedback).toBeVisible();
      for (const input of await el(page, "reason").locator("input").all()) await expect(input).toBeDisabled();
      await expect(feedback.locator(".zsa-practice-verdict")).toHaveText(lucky ? w.lucky : w.incorrect);
      await expect(feedback.locator(".zsa-practice-reason-note")).toHaveText(lucky ? strip(q.reasons.choices[picked].why[lang]) : w.recheck);
      await expect(feedback.locator(".zsa-practice-reason-answer")).toHaveText(w.correct + strip(q.reasons.choices[q.reasons.answer].text[lang]));
      await expect(feedback.locator("details.zsa-practice-steps")).toHaveAttribute("open", "");
      await expect(el(page, "reason").locator('input[value="' + q.reasons.answer + '"]').locator("..")).toHaveClass(/is-correct/);
      if (lucky) await expect(el(page, "reason").locator('input[value="' + picked + '"]').locator("..")).toHaveClass(/is-wrong/);
      // The point is the answer's: right answer, wrong reason still scores and fills the pip as correct.
      expect(await el(page, "progress").locator(":scope > *").nth(i).getAttribute("data-state")).toBe(lucky ? "correct" : "missed");
      await expect(el(page, "next")).toBeFocused();
      await audit(page); await noOverflow(page);
      await el(page, "next").click();
    }
    expect(seen).toEqual(expect.arrayContaining(["3.5-1", "3.5-2"]));
    await expect(el(page, "total")).toHaveText(w.total);
    const summary = el(page, "reason-summary");
    await expect(summary).toBeVisible();
    await expect(summary.locator("h3")).toHaveText(w.title);
    await expect(summary).toHaveAccessibleName(w.title);
    await expect(summary.locator("li .zsa-practice-breakdown-name")).toHaveText(w.name);
    await expect(summary.locator("li .zsa-practice-breakdown-score")).toHaveText("0/2");
    await expect(summary.locator(".zsa-practice-reason-callout")).toHaveText(w.callout);
    // The wrong answer comes first, then the right answer with the wrong reason, marked.
    const items = el(page, "review").locator("details");
    await expect(items).toHaveCount(2);
    await expect(items.nth(0).locator(".zsa-practice-reason-badge")).toHaveCount(0);
    await expect(items.nth(1).locator(".zsa-practice-reason-badge")).toHaveText(w.badge);
    await items.nth(1).locator("summary").click();
    await expect(items.nth(1).locator(".zsa-practice-reason-answer")).toHaveText(w.correct + strip(bank.questions.find(q => q.id === "3.5-1").reasons.choices[0].text[lang]));
    await audit(page); await noOverflow(page);
    // Practice my misses asks both again. The keyboard alone answers the reason step.
    await el(page, "misses").click();
    for (let i = 0; i < 2; i++) {
      const q = await question(page);
      expect(["3.5-1", "3.5-2"]).toContain(q.id);
      await page.locator('input[name="answer"][value="' + q.answer + '"]').check();
      await el(page, "check").click();
      const radios = el(page, "reason").locator('input[type="radio"]');
      await expect(radios.first()).toBeFocused();
      const position = await radios.evaluateAll((nodes, key) => nodes.findIndex(n => n.value === String(key)), q.reasons.answer);
      for (let k = 0; k < position; k++) await page.keyboard.press("ArrowDown");
      if (!position) await page.keyboard.press("Space");
      await expect(el(page, "reason").locator('input[value="' + q.reasons.answer + '"]')).toBeChecked();
      await page.keyboard.press("Enter");
      await expect(el(page, "feedback").locator(".zsa-practice-reason-note")).toHaveText(w.too);
      await expect(el(page, "feedback").locator("details.zsa-practice-steps")).not.toHaveAttribute("open", "");
      await page.keyboard.press("Enter");
    }
    await expect(el(page, "total")).toHaveText(w.allTotal);
    await expect(summary.locator("li .zsa-practice-breakdown-score")).toHaveText("2/2");
    await expect(summary.locator(".zsa-practice-reason-good")).toHaveText(w.good);
    await expect(el(page, "misses")).toBeHidden();
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  });
}

test("reason step: a set with no reason questions shows no reason summary", async ({page, problems}) => {
  void problems;
  await page.goto(slug);
  await start(page, "3.13");
  for (let i = 0; i < 6; i++) { const q = await question(page); expect(q.reasons).toBeUndefined(); await answer(page, q); await el(page, "next").click(); }
  await expect(el(page, "reason-summary")).toBeHidden();
  await expect(el(page, "review").locator(".zsa-practice-reason-badge")).toHaveCount(0);
});
