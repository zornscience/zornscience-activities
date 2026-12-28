"use strict";
// Meiosis and Crossing Over Lab in the browser: all four parts start to finish in English and Spanish with surprises,
// the meiosis tracker, gamete, chromosome pair and nondisjunction drawings and Copy my data; the key terms bar, a new
// run, the language switch, links, and layout and axe at phone and laptop sizes. Every test fails on console errors
// or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. Values come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../meiosis-lab/model.js");
const data = require("../../meiosis-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "https://zornscience.org/science/biology/unit-10-heredity/meiosis/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__msMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Follow one model cell through meiosis|Meiosis$|Chromosomal Disorders and Karyotypes$|Mitosis$|Biology$)/.test(text)) window.__msMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/meiosis-lab/" + query);
  await expect(page.locator("#zsa-ms-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__msMissing)).toEqual([]);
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
const TITLES = {1: "Halving the chromosomes", 2: "Independent assortment", 3: "Crossing over", 4: "Nondisjunction"};
const STAGES = {start: "Before copying", copied: "After copying", meiosis1: "After meiosis I", meiosis2: "After meiosis II"};
const ERRORS = {none: "Normal meiosis", meiosis2: "Error in meiosis II", meiosis1: "Error in meiosis I"};
function trialName(es, n, i) {
  const tri = model.PARTS[n][i];
  if (tri.kind === "stage") return tr(es, STAGES[tri.stage]);
  if (tri.kind === "pairs") return tri.pairs === 1 ? tr(es, "1 pair of chromosomes") : t(es, "{n} pairs of chromosomes", {n: tri.pairs});
  if (tri.kind === "genes") return t(es, "Genes {d} squares apart", {d: tri.distance});
  return tr(es, ERRORS[tri.error]);
}
// The value each part compares, as it appears in the table.
const shown = (n, i) => String(model.measure(n, model.result(RUN, model.PARTS[n][i])));
// The measured value is the last result column in every part: td 3 (after the trial, the prediction and one result;
// Part 1 shows the cells first, then the chromosomes).
const CELL = 3;

// Run one part: the example, then each row. wrongAt: the row predicted wrong on purpose.
async function runPart(page, es, n, wrongAt) {
  await expect(key(page, "run")).toHaveCount(0);
  await key(page, "example").click();
  await expect(page.locator(".zsa-ms-example-box")).toContainText(tr(es, "Row 1: worked example"));
  for (let i = 1; i < model.PARTS[n].length; i++) {
    await expect(key(page, "run")).toBeDisabled();
    await expect(page.locator("#zsa-ms-locked")).toHaveText(tr(es, "Tap a prediction first. Then Run unlocks."));
    const dir = model.rowDirection(RUN, n, i), said = i === wrongAt ? OTHER[dir] : dir;
    await key(page, "predict:" + said).click();
    await expect(key(page, "predict:" + said)).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "run")).toHaveText(tr(es, "Run the trial"));
    await key(page, "run").click();
    const box = page.locator(".zsa-ms-observe");
    await expect(box).toContainText(t(es, "Row {n}, {trial}: {result}.", {n: i + 1, trial: trialName(es, n, i)}).split("{result}")[0]);
    if (i === wrongAt) {
      await expect(box).toHaveClass(/zsa-ms-observe--surprise/);
      await expect(box).toContainText(tr(es, "Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table."));
    } else await expect(box).toContainText(tr(es, "Your prediction matched."));
    await expect(page.locator(".zsa-ms-table tbody tr").nth(i).locator("td").nth(CELL)).toHaveText(shown(n, i));
  }
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with surprises (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.pairs, RUN.offsets, RUN.stuck]).toEqual([2, [2, 2, 2, -2], 1]);
    await expect(page.locator("#zsa-ms-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));
    await expect(page.locator("#zsa-ms-runbar")).toContainText(t(es, "Model cell ready: {pairs} pairs of chromosomes (2n = {diploid}).", {pairs: 2, diploid: 4}));
    await expect(page.locator(".zsa-ms-scene title")).toHaveText(tr(es, "Meiosis tracker: not run yet."));
    for (const n of [1, 2, 3, 4]) {
      await expect(key(page, "part:" + n)).toHaveAttribute("aria-current", "step");
      await expect(page.locator("#zsa-ms-task-title")).toHaveText(tr(es, TITLES[n]));
      // Part 1: predict more chromosomes after copying, the common idea; Part 3: predict more new combinations for
      // genes 4 squares apart; Part 4: predict fewer wrong gametes for an error in meiosis I.
      await runPart(page, es, n, n === 1 ? 1 : n === 3 ? 3 : n === 4 ? 2 : 0);
      await expect(key(page, "part:" + n)).toContainText(tr(es, "(done)"));
      if (n < 4) await key(page, "next").click();
    }
    await expect(page.locator(".zsa-ms-scene title")).toHaveText(t(es, "Four gametes, {trial}.", {trial: tr(es, "Normal meiosis").replace(/^./, c => c.toLowerCase())}) + " " + t(es, "All 4 gametes have {c} chromosomes", {c: 2}) + ".");
    await expect(page.locator("#zsa-ms-task")).toContainText(tr(es, "All four rows are done. When a pair does not separate in meiosis I, all four gametes get the wrong number of chromosomes. When the copies of a chromosome do not separate in meiosis II, two of the four do. This error is nondisjunction. A zygote made from one of these gametes has one chromosome too many or too few, as in trisomy 21."));

    // Copy my data: predictions pinned, results and the run link.
    const table = page.locator("#zsa-ms-datatable");
    await expect(table).toContainText(t(es, "Prediction: {arrow} {word}. Result: {result}", {arrow: "↑", word: tr(es, "More"),
      result: t(es, "{kinds} kinds of gametes ({math})", {kinds: 16, math: "2 × 2 × 2 × 2"})}));
    await expect(table).toContainText(t(es, "Gametes with {list} chromosomes; {wrong} of 4 have the wrong number", {list: "3, 3, 1, 1", wrong: 4}));
    await expect(table).toContainText("meiosis-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-ms-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(t(es, "{recombinant} of 100 gametes have a new combination (Ab or aB)", {recombinant: 42}));
    await finish(page);
  });
}

test("the tracker shows only the stages run, and the gamete, crossover and nondisjunction drawings follow the table", async ({page}) => {
  await open(page, "?seed=4321");
  const run = model.generate(4321), P = run.pairs, D = 2 * P;
  await key(page, "example").click();
  await expect(page.locator(".zsa-ms-scene title")).toHaveText("Meiosis tracker. Before copying: 1 cell with " + D + " chromosomes; 2 units of DNA in each cell.");
  await expect(page.locator(".zsa-ms-scene rect[stroke-dasharray]")).toHaveCount(3);
  await key(page, "predict:same").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ms-scene rect[stroke-dasharray]")).toHaveCount(2);
  await expect(page.locator(".zsa-ms-scene title")).toContainText("After copying: 1 cell with " + D + " chromosomes; 4 units of DNA in each cell");
  await key(page, "predict:down").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ms-scene title")).toContainText("After meiosis I: 2 cells, each with " + P + " chromosomes");
  await key(page, "part:2").click();
  await key(page, "example").click();
  await expect(page.locator(".zsa-ms-scene circle[r='23']")).toHaveCount(2);
  await key(page, "predict:up").click(); await key(page, "run").click();
  await key(page, "predict:up").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ms-scene circle[r='23']")).toHaveCount(8);
  await expect(page.locator(".zsa-ms-scene title")).toHaveText("Kinds of gametes, 3 pairs of chromosomes. 8 kinds of gametes (2 × 2 × 2).");
  await key(page, "part:3").click();
  await key(page, "example").click();
  const r1 = model.result(run, model.PARTS[3][0]);
  await expect(page.locator(".zsa-ms-scene title")).toHaveText("A chromosome pair, genes 10 squares apart. " + r1.recombinant + " of 100 gametes have a new combination (Ab or aB).");
  await expect(page.locator(".zsa-ms-scene")).toContainText("10 squares");
  await key(page, "part:4").click();
  await key(page, "example").click();
  await expect(page.locator(".zsa-ms-scene circle[stroke='#b91c1c']")).toHaveCount(0);
  await key(page, "predict:up").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ms-scene circle[stroke='#b91c1c']")).toHaveCount(2);
  await key(page, "predict:up").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ms-scene circle[stroke='#b91c1c']")).toHaveCount(4);
  await expect(page.locator(".zsa-ms-scene title")).toHaveText("Four gametes, error in meiosis I. Gametes with " + [P + 1, P + 1, P - 1, P - 1].join(", ") + " chromosomes; 4 of 4 have the wrong number.");
  await finish(page);
});

test("the key terms bar opens one gloss at a time, with the other language's word tagged", async ({page}) => {
  await open(page, "?seed=1234");
  const terms = page.locator(".zsa-ms-term");
  expect(await terms.count()).toBe(6);
  await expect(page.locator("#zsa-ms-gloss")).toBeHidden();
  await key(page, "term:homologous").click();
  await expect(key(page, "term:homologous")).toHaveAttribute("aria-expanded", "true");
  await expect(key(page, "term:homologous")).toBeFocused();
  await expect(page.locator("#zsa-ms-gloss")).toContainText("Homologous chromosomes (in Spanish: cromosomas homólogos). A matching pair of chromosomes, one from each parent. They carry the same genes.");
  await expect(page.locator('#zsa-ms-gloss [lang="es-MX"]')).toHaveText("cromosomas homólogos");
  await expect(page.locator("#zsa-ms-live")).toContainText("Homologous chromosomes (in Spanish: cromosomas homólogos).");
  await key(page, "term:crossing").click();
  await expect(key(page, "term:homologous")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#zsa-ms-gloss")).toContainText("entrecruzamiento");
  await key(page, "term:crossing").click();
  await expect(page.locator("#zsa-ms-gloss")).toBeHidden();
  await page.getByRole("link", {name: /ES/}).first().click();
  await key(page, "term:nondisjunction").click();
  await expect(page.locator("#zsa-ms-gloss")).toContainText("No disyunción (en inglés: nondisjunction).");
  await expect(page.locator('#zsa-ms-gloss [lang="en"]')).toHaveText("nondisjunction");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the rows", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "part:3").click();
  await key(page, "example").click();
  await key(page, "predict:up").click();
  await key(page, "run").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-ms-task-title")).toHaveText("Entrecruzamiento");
  await expect(page.locator(".zsa-ms-table tbody tr").nth(1)).not.toHaveClass(/zsa-ms-notyet/);
  await expect(page.locator(".zsa-ms-table")).toContainText("Combinaciones nuevas");
  await expect(page.locator("#zsa-ms-back")).toHaveAttribute("href", LESSON.replace("zornscience.org/", "zornscience.org/es/"));
  await key(page, "another").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-ms-live")).toHaveText(ES["New run. The model cell is new, and your results are cleared."]);
  await expect(key(page, "example")).toBeVisible();
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-ms-back")).toHaveAttribute("href", LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/biology/unit-10-heredity/chromosomal-disorders-and-karyotypes/"));
  await expect(page.locator("#zsa-ms-back")).toHaveAttribute("href", /chromosomal-disorders/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-ms-back")).toHaveAttribute("href", LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      await key(page, "term:diploid").click();
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        await key(page, "example").click();
        await key(page, "predict:up").click(); await key(page, "run").click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-ms button, summary, .zsa-ms input"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30) || b.id, Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
