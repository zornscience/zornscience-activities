"use strict";
// Biomolecules Food Testing Lab in the browser: all five parts start to finish in English and Spanish with surprises and
// mistakes, the key terms bar, a new run, the language switch, links, and layout and axe at phone and laptop sizes.
// Every test fails on console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js
// to translate that has no Mexican Spanish. The mystery foods come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../biomolecules-lab/model.js");
const data = require("../../biomolecules-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "https://zornscience.org/science/biology/unit-5-molecules-of-life/monomers-and-polymers/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__bmMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Test known samples for simple sugar|Monomers and Polymers$|Carbohydrates$|Lipids$|Proteins$|Biology$)/.test(text)) window.__bmMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/biomolecules-lab/" + query);
  await expect(page.locator("#zsa-bm-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__bmMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
const t = (es, text, values) => fill(tr(es, text), values || {});
const SAMPLE = {water: "Water", glucose05: "Glucose solution, 0.5%", glucose1: "Glucose solution, 1%", glucose2: "Glucose solution, 2%",
  starch05: "Starch solution, 0.5%", starch1: "Starch solution, 1%", starch2: "Starch solution, 2%", egg1: "Egg white solution, 1%",
  egg5: "Egg white solution, 5%", gelatin1: "Gelatin solution, 1%", oil: "Vegetable oil", butter: "Melted butter", milk: "Milk",
  applejuice: "Apple juice", potato: "Potato", yogurt: "Nonfat yogurt", avocado: "Avocado", peanuts: "Peanuts", beans: "Cooked beans",
  chips: "Tortilla chips", banana: "Banana"};
const TEST = {sugar: "Sugar test", starch: "Starch test", protein: "Protein test", fat: "Fat test"};
const result = (es, sample, test) => { const r = model.result(sample, test); return t(es, "{color} ({meaning})", {color: tr(es, r.color), meaning: tr(es, r.meaning)}); };
const OTHER = {up: "down", down: "up", same: "up"};

// Run one of parts 1 to 4: the example, then each row. wrongAt: the row (1 to 4) predicted wrong on purpose.
async function runPart(page, es, test, wrongAt) {
  await expect(key(page, "run")).toHaveCount(0);
  await key(page, "example").click();
  await expect(page.locator("#zsa-bm-live")).toContainText(tr(es, "Worked example. Row 1 is water, the negative control. Its result is {result}. Compare every other row with this one.").split("{result}")[0]);
  await expect(page.locator(".zsa-bm-example-box")).toContainText(result(es, "water", test));
  for (let i = 1; i <= 4; i++) {
    await expect(key(page, "run")).toBeDisabled();
    await expect(page.locator("#zsa-bm-locked")).toHaveText(tr(es, "Tap a prediction first. Then Run unlocks."));
    const dir = model.rowDirection(test, i), said = i === wrongAt ? OTHER[dir] : dir;
    await key(page, "predict:" + said).click();
    await expect(key(page, "predict:" + said)).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "run")).toBeEnabled();
    await key(page, "run").click();
    const sample = model.ROWS[test][i];
    const box = page.locator(".zsa-bm-observe");
    await expect(box).toContainText(t(es, "Row {n}, {sample}: {result}.", {n: i + 1, sample: tr(es, SAMPLE[sample]), result: result(es, sample, test)}));
    if (i === wrongAt) {
      await expect(box).toHaveClass(/zsa-bm-observe--surprise/);
      await expect(box).toContainText(tr(es, "Your prediction did not match. A surprise is a chance to learn: look at what is in the tube."));
    } else await expect(box).toContainText(tr(es, "Your prediction matched."));
    await expect(page.locator(".zsa-bm-table")).toContainText(tr(es, model.result(sample, test).color));
  }
  // The drawing's title tells every row in words.
  await expect(page.locator(".zsa-bm-scene title")).toContainText(t(es, "Row {n}, {sample}: {result}.", {n: 5, sample: tr(es, SAMPLE[model.ROWS[test][4]]), result: tr(es, model.result(model.ROWS[test][4], test).color)}));
}

for (const lang of ["en", "es"]) {
  test("all five parts start to finish, with surprises and mistakes (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect(RUN.foods).toEqual({a: "applejuice", b: "beans", c: "banana"});
    await expect(page.locator("#zsa-bm-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));
    await expect(page.locator(".zsa-bm-reagent")).toContainText(tr(es, "Benedict's solution"));

    for (const [n, test] of [[1, "sugar"], [2, "starch"], [3, "protein"], [4, "fat"]]) {
      await expect(key(page, "part:" + n)).toHaveAttribute("aria-current", "step");
      await runPart(page, es, test, n === 1 ? 4 : n === 2 ? 1 : 0);
      await expect(key(page, "part:" + n)).toContainText(tr(es, "(done)"));
      await key(page, "next").click();
    }

    // Part 5: milk, then the three mystery foods by the number of positive tests.
    await expect(key(page, "part:5")).toHaveAttribute("aria-current", "step");
    await key(page, "example").click();
    await expect(page.locator(".zsa-bm-example-box")).toContainText(tr(es, "Three tests are positive, so milk has simple sugar, protein and fat. It has no starch."));
    for (let i = 1; i <= 3; i++) {
      await key(page, "predict:" + model.foodDirection(RUN, i)).click();
      await key(page, "run").click();
    }
    await expect(page.locator(".zsa-bm-scene title")).toContainText(t(es, "Row {n}, {sample}: {result}.", {n: 2, sample: tr(es, "Mystery food A"),
      result: model.TESTS.map(x => tr(es, {sugar: "Sugar", starch: "Starch", protein: "Protein", fat: "Fat"}[x]) + " " + tr(es, model.result("applejuice", x).color)).join(", ")}));
    // The real food names are never shown before they are found.
    await expect(page.locator("#zsa-bm-bench")).not.toContainText(tr(es, "Apple juice"));

    // Mystery food A (apple juice: sugar only). No nutrients first, then sugar and fat, then sugar.
    await expect(key(page, "food:a")).toHaveAttribute("aria-pressed", "true");
    await key(page, "check-nut").click();
    await expect(page.locator("#zsa-bm-fb-nut")).toContainText(t(es, "Look again at the {test} for {food}: {result}.", {test: tr(es, TEST.sugar).toLowerCase(), food: tr(es, "Mystery food A"), result: result(es, "applejuice", "sugar")}));
    await key(page, "nut:sugar").click(); await key(page, "nut:fat").click();
    await key(page, "check-nut").click();
    await expect(page.locator("#zsa-bm-fb-nut")).toContainText(t(es, "Look again at the {test} for {food}: {result}.", {test: tr(es, TEST.fat).toLowerCase(), food: tr(es, "Mystery food A"), result: result(es, "applejuice", "fat")}));
    await key(page, "nut:fat").click();
    await key(page, "check-nut").click();
    await expect(page.locator("#zsa-bm-fb-nut")).toContainText(tr(es, "Correct."));
    await expect(key(page, "nut:sugar")).toBeDisabled();
    // The food's name: a wrong one first, with a test that tells them apart.
    const wrong = await page.locator('input[name="zsa-bm-name-a"]').evaluateAll(list => list.map(x => x.value).filter(v => v !== "applejuice")[0]);
    await key(page, "name:" + wrong).check();
    await key(page, "check-name").click();
    const differ = model.differs(wrong, "applejuice");
    await expect(page.locator("#zsa-bm-fb-name")).toContainText(t(es, "{name}: {test}, {result}. {food}: {mine}.", {name: tr(es, SAMPLE[wrong]),
      test: tr(es, TEST[differ]).toLowerCase(), result: result(es, wrong, differ), food: tr(es, "Mystery food A"), mine: result(es, "applejuice", differ)}));
    await key(page, "name:applejuice").check();
    await key(page, "check-name").click();
    await expect(page.locator("#zsa-bm-fb-name")).toContainText(tr(es, "Correct."));
    await expect(key(page, "food:b")).toBeFocused();

    // Mystery foods B (cooked beans) and C (banana), right the first time.
    for (const id of ["b", "c"]) {
      const food = RUN.foods[id];
      await key(page, "food:" + id).click();
      for (const n of model.nutrients(food)) await key(page, "nut:" + n).click();
      await key(page, "check-nut").click();
      await expect(page.locator("#zsa-bm-fb-nut")).toContainText(tr(es, "Correct."));
      await key(page, "name:" + food).check();
      await key(page, "check-name").click();
      await expect(page.locator("#zsa-bm-fb-name")).toContainText(tr(es, "Correct."));
    }
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));
    await expect(page.locator("#zsa-bm-task")).toContainText(tr(es, "All three mystery foods are named. Each test finds one kind of molecule, so the four results together show what a food is made of."));

    // Copy my data: predictions pinned, results, the foods and the run link.
    const table = page.locator("#zsa-bm-datatable");
    await expect(table).toContainText(t(es, "Prediction: {arrow} {word}. Result: {result}", {arrow: "↓", word: tr(es, "Less"), result: result(es, "glucose05", "sugar")}));
    await expect(table).toContainText(tr(es, "Cooked beans"));
    await expect(table).toContainText("biomolecules-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-bm-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(tr(es, "Banana"));
    await finish(page);
  });
}

test("the key terms bar opens one gloss at a time, with the other language's word tagged", async ({page}) => {
  await open(page, "?seed=1234");
  const terms = page.locator(".zsa-bm-term");
  expect(await terms.count()).toBeGreaterThanOrEqual(4);
  expect(await terms.count()).toBeLessThanOrEqual(6);
  await expect(page.locator("#zsa-bm-gloss")).toBeHidden();
  await key(page, "term:indicator").click();
  await expect(key(page, "term:indicator")).toHaveAttribute("aria-expanded", "true");
  await expect(key(page, "term:indicator")).toBeFocused();
  await expect(page.locator("#zsa-bm-gloss")).toContainText("Indicator (in Spanish: indicador). A chemical that changes color when a certain kind of molecule is there.");
  await expect(page.locator('#zsa-bm-gloss [lang="es-MX"]')).toHaveText("indicador");
  await expect(page.locator("#zsa-bm-live")).toContainText("Indicator (in Spanish: indicador).");
  await key(page, "term:lipid").click();
  await expect(key(page, "term:indicator")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#zsa-bm-gloss")).toContainText("lípido");
  await key(page, "term:lipid").click();
  await expect(page.locator("#zsa-bm-gloss")).toBeHidden();
  await page.getByRole("link", {name: /ES/}).first().click();
  await key(page, "term:control").click();
  await expect(page.locator("#zsa-bm-gloss")).toContainText("Control (en inglés: control).");
  await expect(page.locator('#zsa-bm-gloss [lang="en"]')).toHaveText("control");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the rows run", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "part:2").click();
  await key(page, "example").click();
  await key(page, "predict:same").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-bm-task-title")).toHaveText("Prueba de almidón");
  await expect(key(page, "predict:same")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".zsa-bm-table")).toContainText("café amarillento");
  await expect(page.locator("#zsa-bm-back")).toHaveAttribute("href", LESSON.replace("zornscience.org/", "zornscience.org/es/"));
  await key(page, "another").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-bm-live")).toHaveText(ES["New run. The mystery foods are new, and your results are cleared."]);
  await expect(key(page, "example")).toBeVisible();
  await finish(page);
});

test("Part 5 feedback is translated again when the language switches", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "part:5").click();
  await key(page, "example").click();
  for (let i = 1; i <= 3; i++) {
    await key(page, "predict:" + model.foodDirection(RUN, i)).click();
    await key(page, "run").click();
  }
  await key(page, "check-nut").click();
  const english = t(false, "Look again at the {test} for {food}: {result}.", {test: tr(false, TEST.sugar).toLowerCase(), food: "Mystery food A", result: result(false, "applejuice", "sugar")});
  await expect(page.locator("#zsa-bm-fb-nut")).toContainText(english);
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("#zsa-bm-fb-nut")).toContainText(t(true, "Look again at the {test} for {food}: {result}.", {test: tr(true, TEST.sugar).toLowerCase(), food: tr(true, "Mystery food A"), result: result(true, "applejuice", "sugar")}));
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-bm-back")).toHaveAttribute("href", LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/biology/unit-5-molecules-of-life/carbohydrates/"));
  await expect(page.locator("#zsa-bm-back")).toHaveAttribute("href", /carbohydrates/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-bm-back")).toHaveAttribute("href", LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      await key(page, "term:starch").click();
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        await key(page, "example").click();
        if (n === 5) for (let i = 1; i <= 3; i++) { await key(page, "predict:up").click(); await key(page, "run").click(); }
        else { await key(page, "predict:down").click(); await key(page, "run").click(); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-bm button, .zsa-bm-choice, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      // The naming step of part 5.
      await key(page, "nut:sugar").click();
      await key(page, "check-nut").click();
      await axe(page, width + " " + lang + " naming");
      await finish(page);
    });
  }
}
