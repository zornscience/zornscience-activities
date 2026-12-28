"use strict";
// Virtual Microscope and Cell Structure Lab in the browser: all four parts start to finish in English and Spanish with
// surprises, placing slides and turning the focus knob, the cell model and Copy my data; the key terms bar, a new run,
// the language switch, links, and layout and axe at phone and laptop sizes. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. Values come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../microscope-lab/model.js");
const data = require("../../microscope-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/prokaryotic-and-eukaryotic-cells/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__vmMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Focus a virtual light microscope|Cell Theory$|Prokaryotic and Eukaryotic Cells$|Organelles$|Biology$)/.test(text)) window.__vmMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/microscope-lab/" + query);
  await expect(page.locator("#zsa-vm-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__vmMissing)).toEqual([]);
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
const OTHER = {up: "down", down: "up", same: "up"};
const TITLES = {1: "Magnification", 2: "Cell size", 3: "Cell parts", 4: "Broken organelle"};
const SLIDES = {onion: "Onion skin", cheek: "Cheek cells", elodea: "Elodea leaf", bacteria: "Yogurt bacteria"};
const STOPPED = {none: "Nothing stopped", lysosomes: "Lysosomes stopped", mitochondria: "Mitochondria stopped", golgi: "Golgi apparatus stopped"};
function trialName(es, n, i) {
  const tri = model.PARTS[n][i];
  if (tri.kind === "cell") return tr(es, STOPPED[tri.broken]);
  return n === 1 ? t(es, "{slide} at {mag}x", {slide: tr(es, SLIDES[tri.slide]), mag: tri.mag}) : tr(es, SLIDES[tri.slide]);
}
// The value each part compares, as it appears in the table, and its column.
const shown = (n, i) => String(model.measure(n, model.result(RUN, model.PARTS[n][i])));
const COLUMN = {1: 4, 2: 3, 3: 6, 4: 4};

// Focus the slide on the stage: first a turn that is still blurry, then the knob to the target.
async function focus(page, es, n, i) {
  const knob = page.locator("#zsa-vm-focusknob");
  await expect(knob).toBeEnabled();
  await expect(page.locator("#zsa-vm-focusstate")).toHaveText(tr(es, "Out of focus. Turn the focus knob until the cells are sharp."));
  await expect(page.locator("#zsa-vm-blur")).toHaveCount(1);
  const target = RUN.focus[n][i];
  await knob.fill(String(target > 50 ? target - 20 : target + 20));
  await expect(page.locator(".zsa-vm-table tbody tr").nth(i)).toHaveClass(/zsa-vm-notyet/);
  await knob.fill(String(target));
  await expect(page.locator("#zsa-vm-blur")).toHaveCount(0);
  await expect(knob).toBeDisabled();
}
// Run one part: the example, then each row. wrongAt: the row predicted wrong on purpose.
async function runPart(page, es, n, wrongAt) {
  await expect(key(page, "run")).toHaveCount(0);
  await key(page, "example").click();
  await expect(page.locator(".zsa-vm-example-box")).toContainText(tr(es, "Row 1: worked example"));
  for (let i = 1; i < model.PARTS[n].length; i++) {
    await expect(key(page, "run")).toBeDisabled();
    await expect(page.locator("#zsa-vm-locked")).toHaveText(tr(es, "Tap a prediction first. Then Run unlocks."));
    const dir = model.rowDirection(RUN, n, i), said = i === wrongAt ? OTHER[dir] : dir;
    await key(page, "predict:" + said).click();
    await expect(key(page, "predict:" + said)).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "run")).toHaveText(tr(es, n === 4 ? "Run the trial" : "Place the slide"));
    await key(page, "run").click();
    if (n !== 4) {
      await expect(page.locator("#zsa-vm-focusknob")).toBeFocused();
      await expect(page.locator(".zsa-vm-scene title")).toContainText(t(es, "Microscope view: {slide} at {mag}x.", {slide: tr(es, SLIDES[model.PARTS[n][i].slide]), mag: model.PARTS[n][i].mag}));
      await focus(page, es, n, i);
    }
    const box = page.locator(".zsa-vm-observe");
    await expect(box).toContainText(t(es, "Row {n}, {trial}: {result}.", {n: i + 1, trial: trialName(es, n, i)}).split("{result}")[0]);
    if (i === wrongAt) {
      await expect(box).toHaveClass(/zsa-vm-observe--surprise/);
      await expect(box).toContainText(tr(es, "Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table."));
    } else await expect(box).toContainText(tr(es, "Your prediction matched."));
    await expect(page.locator(".zsa-vm-table tbody tr").nth(i).locator("td").nth(COLUMN[n] - 1)).toHaveText(shown(n, i));
  }
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with surprises (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.size.onion, RUN.size.cheek, RUN.size.elodea, RUN.size.bacteria, RUN.protein]).toEqual([200, 65, 110, 4, 40]);
    await expect(page.locator("#zsa-vm-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));
    await expect(page.locator(".zsa-vm-scene title")).toHaveText(tr(es, "Microscope view: no slide yet."));
    for (const n of [1, 2, 3, 4]) {
      await expect(key(page, "part:" + n)).toHaveAttribute("aria-current", "step");
      await expect(page.locator("#zsa-vm-task-title")).toHaveText(tr(es, TITLES[n]));
      // Part 1: predict more cells at higher power, the common idea the part is built to surprise.
      await runPart(page, es, n, n === 1 ? 1 : n === 4 ? 1 : 0);
      await expect(key(page, "part:" + n)).toContainText(tr(es, "(done)"));
      if (n === 3) await expect(page.locator(".zsa-vm-table tbody tr").nth(3)).toContainText(tr(es, "Yogurt bacteria"));
      if (n < 4) await key(page, "next").click();
    }
    await expect(page.locator(".zsa-vm-scene title")).toContainText(t(es, "Cell model: {trial}.", {trial: tr(es, "Golgi apparatus stopped")}));
    await expect(page.locator(".zsa-vm-table")).toContainText(tr(es, "Protein stuck in the ER"));
    await expect(page.locator("#zsa-vm-task")).toContainText(tr(es, "All four rows are tested. With the lysosomes stopped, the same protein went out, but wastes built up. With the mitochondria stopped, ATP ran low, so very little protein went out. With the Golgi apparatus stopped, no protein went out. Organelles depend on one another."));

    // Copy my data: predictions pinned, results and the run link.
    const table = page.locator("#zsa-vm-datatable");
    await expect(table).toContainText(t(es, "Prediction: {arrow} {word}. Result: {result}", {arrow: "↓", word: tr(es, "Fewer"),
      result: t(es, "Field width {field} µm, about {across} onion cells across", {field: "450", across: 2})}));
    await expect(table).toContainText(t(es, "One cell is {size} µm long, about {across} fit across the field", {size: 4, across: 113}));
    await expect(table).toContainText("microscope-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-vm-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(es ? "4500" : "4,500");
    await finish(page);
  });
}

test("the key terms bar opens one gloss at a time, with the other language's word tagged", async ({page}) => {
  await open(page, "?seed=1234");
  const terms = page.locator(".zsa-vm-term");
  expect(await terms.count()).toBe(6);
  await expect(page.locator("#zsa-vm-gloss")).toBeHidden();
  await key(page, "term:field").click();
  await expect(key(page, "term:field")).toHaveAttribute("aria-expanded", "true");
  await expect(key(page, "term:field")).toBeFocused();
  await expect(page.locator("#zsa-vm-gloss")).toContainText("Field of view (in Spanish: campo visual). The bright circle you see through the microscope.");
  await expect(page.locator('#zsa-vm-gloss [lang="es-MX"]')).toHaveText("campo visual");
  await expect(page.locator("#zsa-vm-live")).toContainText("Field of view (in Spanish: campo visual).");
  await key(page, "term:wall").click();
  await expect(key(page, "term:field")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#zsa-vm-gloss")).toContainText("pared celular");
  await key(page, "term:wall").click();
  await expect(page.locator("#zsa-vm-gloss")).toBeHidden();
  await page.getByRole("link", {name: /ES/}).first().click();
  await key(page, "term:prokaryotic").click();
  await expect(page.locator("#zsa-vm-gloss")).toContainText("Procariota (en inglés: prokaryotic).");
  await expect(page.locator('#zsa-vm-gloss [lang="en"]')).toHaveText("prokaryotic");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the slide on the stage", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "part:2").click();
  await key(page, "example").click();
  await key(page, "predict:down").click();
  await key(page, "run").click();
  await expect(page.locator("#zsa-vm-focusknob")).toBeEnabled();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-vm-task-title")).toHaveText("Tamaño de la célula");
  await expect(page.locator("#zsa-vm-task")).toContainText("Ahora enfoca");
  await expect(page.locator("#zsa-vm-focusknob")).toBeEnabled();
  await expect(page.locator(".zsa-vm-table")).toContainText("Epidermis de cebolla");
  await expect(page.locator("#zsa-vm-back")).toHaveAttribute("href", LESSON.replace("zornscience.org/", "zornscience.org/es/"));
  await key(page, "tofocus").click();
  await expect(page.locator("#zsa-vm-focusknob")).toBeFocused();
  await key(page, "another").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-vm-live")).toHaveText(ES["New run. The slides are new, and your results are cleared."]);
  await expect(key(page, "example")).toBeVisible();
  await expect(page.locator("#zsa-vm-focusknob")).toBeDisabled();
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-vm-back")).toHaveAttribute("href", LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/biology/unit-6-cells-and-homeostasis/organelles/"));
  await expect(page.locator("#zsa-vm-back")).toHaveAttribute("href", /organelles/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-vm-back")).toHaveAttribute("href", LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      await key(page, "term:nucleus").click();
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        await key(page, "example").click();
        await key(page, "predict:up").click(); await key(page, "run").click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-vm button, summary, .zsa-vm input"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30) || b.id, Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
