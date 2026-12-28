"use strict";
// Energy Pyramid and Trophic Cascade Lab in the browser: all four parts start to finish in English and Spanish with
// surprises, the pyramid, kelp forest and rocky shore drawings and Copy my data; the key terms bar, a new run, the
// language switch, links, and layout and axe at phone and laptop sizes. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. Values come from the model for seed 1234.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../energy-pyramid-lab/model.js");
const data = require("../../energy-pyramid-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "https://zornscience.org/science/biology/unit-1-matter-and-energy-in-ecosystems/energy-pyramids/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__epMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Follow energy up a field food chain|Energy Pyramids$|Producers, Consumers, and Food Webs$|Predators, Prey, and Keystone Species$|Biology$)/.test(text)) window.__epMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/energy-pyramid-lab/" + query);
  await expect(page.locator("#zsa-ep-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__epMissing)).toEqual([]);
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
const big = (es, n) => es ? String(n) : n.toLocaleString("en-US");
const OTHER = {up: "down", down: "up", same: "up"};
const TITLES = {1: "Energy pyramid", 2: "Dry and wet years", 3: "Trophic cascade", 4: "Keystone species"};
const ORGANISMS = {grass: "Grass", grasshoppers: "Grasshoppers", mice: "Mice", snakes: "Snakes"};
const LEVELS = {1: "Producers", 2: "Primary consumers", 3: "Secondary consumers", 4: "Tertiary consumers"};
const YEARS = {normal: "Normal year", drought: "Drought year", wet: "Wet year", verydry: "Very dry year"};
const REMOVED = {none: "Nothing removed", snails: "Snails removed", seastars: "Sea stars removed", seaweed: "Seaweed removed"};
function trialName(es, n, i) {
  const tri = model.PARTS[n][i];
  if (tri.kind === "level") return t(es, "{organism} ({level})", {organism: tr(es, ORGANISMS[model.LEVELS[tri.level - 1]]), level: tr(es, LEVELS[tri.level]).toLowerCase()});
  if (tri.kind === "year") return tr(es, YEARS[tri.year]);
  if (tri.kind === "bay") return t(es, "{n} sea otters", {n: tri.otters});
  return tr(es, REMOVED[tri.removed]);
}
// The value each part compares, as it appears in the table, and its column.
const shown = (es, n, i) => { const v = model.measure(n, model.result(RUN, model.PARTS[n][i])); return n <= 2 ? big(es, v) : String(v); };
// The measured value is the second result column in every part: td 3 (after the trial, the prediction and one result).
const COLUMN = {1: 4, 2: 4, 3: 4, 4: 4};

// Run one part: the example, then each row. wrongAt: the row predicted wrong on purpose.
async function runPart(page, es, n, wrongAt) {
  await expect(key(page, "run")).toHaveCount(0);
  await key(page, "example").click();
  await expect(page.locator(".zsa-ep-example-box")).toContainText(tr(es, "Row 1: worked example"));
  for (let i = 1; i < model.PARTS[n].length; i++) {
    await expect(key(page, "run")).toBeDisabled();
    await expect(page.locator("#zsa-ep-locked")).toHaveText(tr(es, "Tap a prediction first. Then Run unlocks."));
    const dir = model.rowDirection(RUN, n, i), said = i === wrongAt ? OTHER[dir] : dir;
    await key(page, "predict:" + said).click();
    await expect(key(page, "predict:" + said)).toHaveAttribute("aria-pressed", "true");
    await expect(key(page, "run")).toHaveText(tr(es, "Run the trial"));
    await key(page, "run").click();
    const box = page.locator(".zsa-ep-observe");
    await expect(box).toContainText(t(es, "Row {n}, {trial}: {result}.", {n: i + 1, trial: trialName(es, n, i)}).split("{result}")[0]);
    if (i === wrongAt) {
      await expect(box).toHaveClass(/zsa-ep-observe--surprise/);
      await expect(box).toContainText(tr(es, "Your prediction did not match. A surprise is a chance to learn: look closely at the picture and the table."));
    } else await expect(box).toContainText(tr(es, "Your prediction matched."));
    await expect(page.locator(".zsa-ep-table tbody tr").nth(i).locator("td").nth(COLUMN[n] - 1)).toHaveText(shown(es, n, i));
  }
}

for (const lang of ["en", "es"]) {
  test("all four parts start to finish, with surprises (" + lang + ")", async ({page}) => {
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.grass, RUN.urchins, RUN.species, RUN.count.snails, RUN.count.seastars, RUN.count.seaweed]).toEqual([6000, 54, 18, 250, 2, 30]);
    await expect(page.locator("#zsa-ep-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));
    await expect(page.locator(".zsa-ep-scene title")).toHaveText(tr(es, "Energy pyramid: not run yet."));
    for (const n of [1, 2, 3, 4]) {
      await expect(key(page, "part:" + n)).toHaveAttribute("aria-current", "step");
      await expect(page.locator("#zsa-ep-task-title")).toHaveText(tr(es, TITLES[n]));
      // Part 2: predict more energy in the drought year; Part 3: predict more kelp with no otters, the common ideas.
      await runPart(page, es, n, n === 2 || n === 3 ? 1 : n === 4 ? 2 : 0);
      await expect(key(page, "part:" + n)).toContainText(tr(es, "(done)"));
      if (n < 4) await key(page, "next").click();
    }
    await expect(page.locator(".zsa-ep-scene title")).toContainText(t(es, "Rocky shore, {trial}.", {trial: tr(es, "Seaweed removed").toLowerCase()}));
    await expect(page.locator(".zsa-ep-table")).toContainText(tr(es, "Mussels covered the rocks"));
    await expect(page.locator("#zsa-ep-task")).toContainText(tr(es, "All four rows are done. Removing the many snails or the seaweed took away only that one species. Removing the few sea stars let mussels cover the rocks, and about half of the species were lost. The sea star is a keystone species: its effect is much bigger than its numbers."));

    // Copy my data: predictions pinned, results and the run link.
    const table = page.locator("#zsa-ep-datatable");
    await expect(table).toContainText(t(es, "Prediction: {arrow} {word}. Result: {result}", {arrow: "↓", word: tr(es, "Less"),
      result: t(es, "{organism}: {energy} kcal stored, {share} of the grass energy", {organism: tr(es, "Snakes"), energy: "6", share: "0.1%"})}));
    await expect(table).toContainText(t(es, "{urchins} sea urchins and {kelp} kelp plants in the study area", {urchins: 54, kelp: 7}));
    await expect(table).toContainText("energy-pyramid-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-ep-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(es ? "6000 kcal" : "6,000 kcal");
    await finish(page);
  });
}

test("the pyramid shows only the levels run, and the kelp and shore drawings follow the table", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "example").click();
  await expect(page.locator(".zsa-ep-scene title")).toHaveText("Energy pyramid. Producers, Grass: 6,000 kcal.");
  await expect(page.locator(".zsa-ep-scene rect[stroke-dasharray]")).toHaveCount(3);
  await key(page, "predict:down").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ep-scene rect[stroke-dasharray]")).toHaveCount(2);
  await expect(page.locator(".zsa-ep-scene title")).toContainText("Primary consumers, Grasshoppers: 600 kcal");
  await key(page, "part:2").click();
  await key(page, "example").click();
  await key(page, "predict:down").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ep-scene title")).toHaveText("Energy pyramid, drought year. Producers, Grass: 3,000 kcal. Primary consumers, Grasshoppers: 300 kcal. Secondary consumers, Mice: 30 kcal. Tertiary consumers, Snakes: 3 kcal.");
  await key(page, "part:3").click();
  await key(page, "example").click();
  const r1 = model.result(RUN, model.PARTS[3][0]);
  await expect(page.locator(".zsa-ep-scene path[stroke='#15803d']")).toHaveCount(r1.kelp);
  await key(page, "predict:down").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ep-scene path[stroke='#15803d']")).toHaveCount(model.result(RUN, model.PARTS[3][1]).kelp);
  await expect(page.locator(".zsa-ep-scene")).toContainText("No sea otters");
  await key(page, "part:4").click();
  await key(page, "example").click();
  await key(page, "predict:down").click(); await key(page, "run").click();
  await key(page, "predict:down").click(); await key(page, "run").click();
  await expect(page.locator(".zsa-ep-scene")).toContainText("Mussels covered the rocks.");
  await expect(page.locator(".zsa-ep-scene title")).toContainText("Rocky shore, sea stars removed. 2 removed, 9 species left after 3 years; mussels covered the rocks.");
  await finish(page);
});

test("the key terms bar opens one gloss at a time, with the other language's word tagged", async ({page}) => {
  await open(page, "?seed=1234");
  const terms = page.locator(".zsa-ep-term");
  expect(await terms.count()).toBe(6);
  await expect(page.locator("#zsa-ep-gloss")).toBeHidden();
  await key(page, "term:level").click();
  await expect(key(page, "term:level")).toHaveAttribute("aria-expanded", "true");
  await expect(key(page, "term:level")).toBeFocused();
  await expect(page.locator("#zsa-ep-gloss")).toContainText("Trophic level (in Spanish: nivel trófico). A step in a food chain, such as the producers or the primary consumers.");
  await expect(page.locator('#zsa-ep-gloss [lang="es-MX"]')).toHaveText("nivel trófico");
  await expect(page.locator("#zsa-ep-live")).toContainText("Trophic level (in Spanish: nivel trófico).");
  await key(page, "term:cascade").click();
  await expect(key(page, "term:level")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#zsa-ep-gloss")).toContainText("cascada trófica");
  await key(page, "term:cascade").click();
  await expect(page.locator("#zsa-ep-gloss")).toBeHidden();
  await page.getByRole("link", {name: /ES/}).first().click();
  await key(page, "term:keystone").click();
  await expect(page.locator("#zsa-ep-gloss")).toContainText("Especie clave (en inglés: keystone species).");
  await expect(page.locator('#zsa-ep-gloss [lang="en"]')).toHaveText("keystone species");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the rows", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "part:3").click();
  await key(page, "example").click();
  await key(page, "predict:down").click();
  await key(page, "run").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-ep-task-title")).toHaveText("Cascada trófica");
  await expect(page.locator(".zsa-ep-table tbody tr").nth(1)).not.toHaveClass(/zsa-ep-notyet/);
  await expect(page.locator(".zsa-ep-scene")).toContainText("Sin nutrias marinas");
  await expect(page.locator("#zsa-ep-back")).toHaveAttribute("href", LESSON.replace("zornscience.org/", "zornscience.org/es/"));
  await key(page, "another").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-ep-live")).toHaveText(ES["New run. The ecosystems are new, and your results are cleared."]);
  await expect(key(page, "example")).toBeVisible();
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-ep-back")).toHaveAttribute("href", LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/biology/unit-3-communities-and-biodiversity/predators-prey-and-keystone-species/"));
  await expect(page.locator("#zsa-ep-back")).toHaveAttribute("href", /keystone-species/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-ep-back")).toHaveAttribute("href", LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      await key(page, "term:pyramid").click();
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        await key(page, "example").click();
        await key(page, "predict:up").click(); await key(page, "run").click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-ep button, summary, .zsa-ep input"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30) || b.id, Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
