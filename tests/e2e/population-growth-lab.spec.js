"use strict";
// Population Growth Lab in the browser: all five parts start to finish in English and Spanish with mistakes, the pond,
// the flasks, the island and the winter with motion on, slow motion, a new run, the language switch, links, and layout
// and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any
// text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The values come from the model for seed
// 1234: duckweed doubling every 3 days (48 to 60 fronds from day 6 to 7), yeast K of 180 and 360 million cells per mL,
// an island K of 450 with hard winters in years 26 and 34, and islands of 5, 14 and 30 deer per km².
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../population-growth-lab/model.js");
const data = require("../../population-growth-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/college-biology/unit-8-ecology/8-4-effect-of-density-on-populations/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__popMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Grow duckweed on a pond|8\\.[34] |Exponential and Logistic Growth|Limiting Factors|AP® Biology|Biology$)/.test(text)) window.__popMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/population-growth-lab/" + query);
  await expect(page.locator("#zsa-pop-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__popMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ") + " " + (n.any[0] && n.any[0].message || "")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tr = (es, text) => es ? ES[text] : text;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] === undefined ? m : values[k]);
const t = (es, text, values) => fill(tr(es, text), values || {});
const plain = s => s.replace(/r_max/g, "rmax");
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
const fb = (page, id) => page.locator("#zsa-pop-fb-" + id);

for (const lang of ["en", "es"]) {
  test("all five parts on seed 1234 with mistakes (" + lang + ")", async ({page}) => {
    test.setTimeout(120000);
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.pond.T, RUN.yeast.K, RUN.island.K, RUN.island.winters]).toEqual([3, {low: 180, high: 360}, 450, [26, 34]]);
    await expect(page.locator("#zsa-pop-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: grow the pond, then the shape (straight line first), the rate (the ratio first) and the line.
    await key(page, "grow12").click();
    await expect(page.locator("#zsa-pop-read-pond")).toHaveText(t(es, "Day {d}: {n} fronds. Yesterday there were {p}, so {g} new fronds grew in one day.", {d: 12, n: 188, p: 148, g: 40}));
    await expect(page.locator("#zsa-pop-bench table").first()).toContainText("117");
    await check(page, "shape", "line");
    await expect(fb(page, "shape")).toContainText(tr(es, "A straight line would add the same number of fronds each day. In the table, the new fronds each day keep rising."));
    await check(page, "shape", "j");
    await check(page, "rate", "ratio");
    await expect(fb(page, "rate")).toContainText(t(es, "That is how many times larger the count got ({b} ÷ {a}). The per capita rate is the growth for each frond: ({b} − {a}) ÷ {a}.", {a: 48, b: 60}));
    await check(page, "rate", "right");
    await expect(fb(page, "rate")).toContainText("0.25");
    await key(page, "paxis:gain").click();
    await expect(key(page, "paxis:gain")).toHaveAttribute("aria-pressed", "true");
    await check(page, "line", "same");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: the yeast, half of K first, then doubling the sugar and the fastest growth (the start first).
    await key(page, "grow24").click();
    await expect(page.locator("#zsa-pop-read-yeast")).toHaveText(plain(t(es, "{flask}, hour {h}: {c} cells in the 5 squares, diluted 1 in {d}. ({c} ÷ 5) × {d} × 0.25 = {n} million cells per mL.",
      {flask: tr(es, "1% sugar"), h: 24, c: 35, d: 100, n: 175})));
    await check(page, "cap", "half");
    await expect(fb(page, "cap")).toContainText(tr(es, "That is about half of K, where the yeast grew fastest. K is where the count levels off."));
    await check(page, "cap", "right");
    await check(page, "sugar", "k");
    await check(page, "fastest", "start");
    await expect(fb(page, "fastest")).toContainText(plain(tr(es, "At the start there were few cells, so even at r_max few new cells were added.")));
    await check(page, "fastest", "right");
    await expect(fb(page, "fastest")).toContainText("150");
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: the island, K, dN/dt without (K − N)/K first, and the growth after the winter.
    await key(page, "year40").click();
    await expect(page.locator("#zsa-pop-read-island")).toHaveText(t(es, "Year {y}: {n} deer, {c} since last year.", {y: 40, n: 408, c: "+16"}));
    await check(page, "k", "right");
    await check(page, "dndt", "expo");
    await expect(fb(page, "dndt")).toContainText(plain(t(es, "That is r_max N, exponential growth. Multiply by (K − N)/K = {f} too.", {f: "0.80"})));
    await check(page, "dndt", "right");
    await expect(fb(page, "dndt")).toContainText("25");
    await expect(page.locator("#zsa-pop-task sub").first()).toHaveText("max");
    await check(page, "after", "faster");
    await expect(fb(page, "after")).toContainText("36");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the winter on three islands, then the flood as density-dependent first.
    await key(page, "winter").click();
    await expect(page.locator("#zsa-pop-bench")).toContainText(t(es, "After the winter, Island A lost {a}, Island B {b} and Island C {c} deer.", {a: 14, b: 41, c: 138}));
    await expect(page.locator("#zsa-pop-bench")).toContainText(t(es, "Lost {n} of {m}", {n: 138, m: 300}));
    // Each percent is its count out of the island's deer: 2 of 50 is 4%.
    const deer = page.locator(".zsa-pop-table tbody tr");
    for (const [i, cells] of [["2 (4%)", "1 (2%)", "8 (16%)", "3 (6%)"], ["10 (7%)", "4 (3%)", "20 (14%)", "7 (5%)"], ["39 (13%)", "39 (13%)", "42 (14%)", "18 (6%)"]].entries()) {
      for (const [j, cell] of cells.entries()) await expect(deer.nth(i).locator("td").nth(j + 2)).toHaveText(cell);
    }
    await check(page, "which", "dep");
    await check(page, "flood", "dep");
    await expect(fb(page, "flood")).toContainText(tr(es, "It killed more deer on Island C, but as a share it was about the same everywhere. Compare percents, not numbers."));
    await check(page, "flood", "indep");
    await check(page, "hold", "feedback");
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 5: the builder. A wrong resources blank first, then all right.
    const pick = (name, value) => key(page, "zsa-pop-cer-" + name + ":" + value).check();
    await pick("kind", "logistic"); await pick("k", "right"); await pick("half", "right"); await pick("pc", "right");
    await pick("factors", "dep"); await pick("share", "larger"); await pick("res", "none"); await pick("speed", "faster");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-pop-cer-note")).toHaveText(tr(es, "The duckweed's pond was large, with plenty of light and nutrients."));
    await pick("res", "plenty");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-pop-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-pop-datatable");
    await expect(table).toContainText("12, 15, 19, 24");
    await expect(table).toContainText(t(es, "{v} per day", {v: "0.25"}));
    await expect(table).toContainText(t(es, "{v} deer per year", {v: 25}));
    await expect(table).toContainText("population-growth-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-pop-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("12, 15, 19, 24");
    expect(copied).toContain(tr(es, "Population Growth Lab"));
    expect(copied).not.toContain("_");
    await finish(page);
  });
}

test("with motion on, the pond, the flasks, the island and the winter run to the end, and slow motion slows them", async ({page}) => {
  test.setTimeout(120000);
  await open(page, "?seed=1234", true);
  await key(page, "grow12").click();
  await expect(page.locator("#zsa-pop-read-pond")).toHaveText("Day 12: 188 fronds. Yesterday there were 148, so 40 new fronds grew in one day.", {timeout: 30000});
  await expect(page.locator(".zsa-pop-scene title").first()).toContainText("Day 12: 188 fronds, up from 12 on day 0.");
  await key(page, "part:2").click();
  await key(page, "grow24").click();
  await expect(page.locator(".zsa-pop-scene title").first()).toContainText("Hour 24", {timeout: 30000});
  await key(page, "part:3").click();
  await key(page, "year40").click();
  await expect(page.locator("#zsa-pop-read-island")).toHaveText("Year 40: 408 deer, +16 since last year.", {timeout: 30000});
  await key(page, "part:4").click();
  await key(page, "slow").click();
  await expect(key(page, "slow")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-pop-live")).toHaveText("Slow motion is on: the pond, the flasks and the islands change at one fifth of their speed.");
  const t0 = Date.now();
  await key(page, "winter").click();
  await expect(page.locator("#zsa-pop-bench")).toContainText("Island A lost 14, Island B 41 and Island C 138 deer.", {timeout: 90000});
  expect(Date.now() - t0).toBeGreaterThan(3000);
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the results", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await key(page, "grow12").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-pop-task-title")).toHaveText(ES["Duckweed"]);
  await expect(page.locator("#zsa-pop-bench table").first()).toContainText(String(run.pond.counts[12]));
  await expect(page.locator("#zsa-pop-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-pop-live")).toHaveText(ES["New run. The pond, the flasks and the islands are new, and your results and answers are cleared."]);
  await expect(key(page, "grow12")).toHaveText(ES["Grow to day 12"]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-pop-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/college-biology/unit-8-ecology/8-3-population-ecology/"));
  await expect(page.locator("#zsa-pop-back")).toHaveAttribute("href", /8-3-population-ecology/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-pop-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      test.setTimeout(120000);
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        if (n === 1) { await key(page, "grow12").click(); await check(page, "shape", "j"); }
        if (n === 2) { await key(page, "grow24").click(); await check(page, "cap", "right"); }
        if (n === 3) { await key(page, "year40").click(); await check(page, "k", "right"); }
        if (n === 4) { await key(page, "winter").click(); await check(page, "which", "dep"); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-pop button, .zsa-pop-choice, .zsa-pop-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
