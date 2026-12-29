"use strict";
// Hardy-Weinberg Lab in the browser: all five parts start to finish in English and Spanish with mistakes, the quadrat
// count, a garden generation, a simulation and a field count with motion on, slow motion, the scene titles, a new run,
// the language switch, links, and layout and axe at phone and laptop sizes. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. The counts come from the model for seed 1234: Meadow X p = 0.35, packet p = 0.70.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../hardy-weinberg-lab/model.js");
const data = require("../../hardy-weinberg-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/college-biology/unit-7-natural-selection/7-5-hardy-weinberg-equilibrium/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__hwMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Count red, pink and white flowers in a meadow|7\\.[245] |Null Hypothesis|AP® Biology|Quantitative Skills)/.test(text)) window.__hwMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/hardy-weinberg-lab/" + query);
  await expect(page.locator("#zsa-hw-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__hwMissing)).toEqual([]);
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
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
async function simulate(page, condition, size) {
  await key(page, "cond:" + condition).click();
  if (size) await key(page, "size:" + size).click();
  await key(page, "simulate").click();
}

for (const lang of ["en", "es"]) {
  test("all five parts on seed 1234 with mistakes (" + lang + ")", async ({page}) => {
    test.setTimeout(120000);
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.meadowP, RUN.packet]).toEqual([0.35, 0.7]);
    await expect(page.locator("#zsa-hw-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: count the north patch, p with a mistake, the pink plants with a mistake, then the other patches.
    await key(page, "count").click();
    await expect(page.locator("#zsa-hw-note")).toHaveText(t(es, "Counted the {patch}: {r} red (RR), {p} pink (RW) and {w} white (WW).", {patch: tr(es, "North patch").toLowerCase(), r: 45, p: 181, w: 174}));
    await check(page, "p", "double");
    await expect(page.locator("#zsa-hw-fb-p")).toContainText(tr(es, "There are 2 × 400 = 800 alleles in 400 plants. Divide by 800, not 400."));
    await check(page, "p", "right");
    await expect(page.locator("#zsa-hw-fb-p")).toContainText("0.339");
    await expect(key(page, "check-pink")).toBeFocused();
    await check(page, "pink", "pq");
    await expect(page.locator("#zsa-hw-fb-pink")).toContainText(tr(es, "Heterozygotes can get R from either parent, so their frequency is 2pq, not pq."));
    await check(page, "pink", "right");
    await expect(page.locator("#zsa-hw-fb-pink")).toContainText("179");
    for (const n of ["south", "east"]) { await key(page, "patch:" + n).click(); await key(page, "count").click(); }
    await expect(page.locator("#zsa-hw-bench table").first().locator("tbody tr")).toHaveCount(3);
    await expect(page.locator("#zsa-hw-bench table").first()).toContainText("0.354");
    await check(page, "patches", "evolving");
    await expect(page.locator("#zsa-hw-fb-patches")).toContainText(tr(es, "Small differences between samples are chance, not evolution. All three patches are close."));
    await check(page, "patches", "same");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: the founders, a pink prediction of 0 first, five generations, then what happens after the first.
    await expect(page.locator(".zsa-hw-benchtitle")).toHaveText(tr(es, "Garden bench"));
    await check(page, "p0", "right");
    await check(page, "gpink", "zero");
    await expect(page.locator("#zsa-hw-fb-gpink")).toContainText(tr(es, "The founders have no pink plants, but their seedlings can: an R from a red parent and a W from a white parent make RW."));
    await check(page, "gpink", "right");
    await expect(page.locator("#zsa-hw-fb-gpink")).toContainText(tr(es, "Right. With random pollination a seedling is RW if it gets R from one parent and W from the other: 2pq = 2(0.3)(0.7) = 0.42. Make the first generation and compare the tray."));
    for (let g = 1; g <= 5; g++) await key(page, "pollinate").click();
    await expect(page.locator("#zsa-hw-note")).toHaveText(t(es, "Generation {n}: {r} red (RR), {p} pink (RW) and {w} white (WW) seedlings, p = {pv}.", {n: 5, r: 88, p: 407, w: 505, pv: "0.292"}));
    await check(page, "after", "allpink");
    await check(page, "after", "stay");
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: drift at three sizes, a wrong size first, the lost count, then the three other conditions with mistakes.
    await expect(page.locator(".zsa-hw-benchtitle")).toHaveText(tr(es, "Simulator"));
    for (const n of [10, 50, 500]) await simulate(page, "drift", n);
    await check(page, "size", "five");
    await expect(page.locator("#zsa-hw-fb-size")).toContainText(tr(es, "Compare the end values in the table: the populations of 500 stay closest to 0.500."));
    await check(page, "size", "ten");
    await check(page, "lost", "right");
    await expect(page.locator("#zsa-hw-fb-lost")).toContainText(t(es, "Right. {n} of your 5 populations of 10 plants ended with p = 0 or p = 1: one allele was lost by chance alone. Drift can lose alleles, even useful ones.", {n: 5}));
    await simulate(page, "selection");
    await check(page, "sel", "fall");
    await check(page, "sel", "rise");
    await expect(page.locator("#zsa-hw-fb-sel")).toContainText("0.936");
    await simulate(page, "flow");
    await check(page, "flow", "toward");
    await expect(page.locator("#zsa-hw-fb-flow")).toContainText("0.979");
    await simulate(page, "selfing");
    await check(page, "self", "rise");
    await expect(page.locator("#zsa-hw-fb-self")).toContainText(tr(es, "Look at the pink dashed line: the pink share falls, not rises. An RW plant that pollinates itself has only half pink offspring."));
    await check(page, "self", "pink");
    await expect(page.locator("#zsa-hw-fb-self")).toContainText("0.333");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: Field A with mistakes, then Field B.
    await expect(page.locator(".zsa-hw-benchtitle")).toHaveText(tr(es, "Field bench"));
    await key(page, "countfield").click();
    await expect(page.locator("#zsa-hw-note")).toHaveText(t(es, "Counted {field}: {r} red (RR), {p} pink (RW) and {w} white (WW).", {field: tr(es, "Field A"), r: 86, p: 94, w: 20}));
    await check(page, "exp", "even");
    await expect(page.locator("#zsa-hw-fb-exp")).toContainText(tr(es, "Hardy-Weinberg does not predict equal shares. Use p², 2pq and q² with the packet's p."));
    await check(page, "exp", "right");
    await expect(page.locator("#zsa-hw-fb-exp")).toContainText("98, 84, 18");
    await check(page, "chiA", "nosq");
    await check(page, "chiA", "right");
    await expect(page.locator("#zsa-hw-fb-chiA")).toContainText("2.88");
    await check(page, "df", "three");
    await expect(page.locator("#zsa-hw-fb-df")).toContainText(tr(es, "df is the number of categories minus 1, not the number of categories."));
    await check(page, "df", "right");
    await check(page, "endA", "reject");
    await check(page, "endA", "fail");
    await key(page, "field:B").click();
    await key(page, "countfield").click();
    await check(page, "chiB", "right");
    await expect(page.locator("#zsa-hw-fb-chiB")).toContainText("66.50");
    await check(page, "endB", "fail");
    await expect(page.locator("#zsa-hw-fb-endB")).toContainText(t(es, "{chi} is greater than 5.99: reject the null hypothesis.", {chi: "66.50"}));
    await check(page, "endB", "selfing");
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 5: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator(".zsa-hw-benchtitle")).toHaveText(tr(es, "Your results"));
    const pick = (name, value) => key(page, "zsa-hw-cer-" + name + ":" + value).check();
    await pick("result", "no"); await pick("compare", "more"); await pick("pink", "right");
    await pick("kind", "selection"); await pick("more", "homo"); await pick("what", "geno"); await pick("stays", "allele");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-hw-cer-note")).toHaveText(tr(es, "A flower pollinating itself does not mate at random: it is nonrandom mating, not selection or drift."));
    await pick("kind", "nonrandom");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-hw-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-hw-datatable");
    await expect(table).toContainText("RR 45, RW 181, WW 174, p = 0.339");
    await expect(table).toContainText("χ² = 66.50");
    await expect(table).toContainText("hardy-weinberg-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-hw-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("RR 88, RW 407, WW 505, p = 0.292");
    expect(copied).toContain("p = 0.936");
    expect(copied).toContain(tr(es, "Hardy-Weinberg Lab"));
    await finish(page);
  });
}

test("with motion on, the quadrat count, a generation, a simulation and a field count run to the end, and slow motion slows them", async ({page}) => {
  test.setTimeout(120000);
  await open(page, "?seed=1234", true);
  await key(page, "count").click();
  await expect(key(page, "count")).toBeDisabled();
  await expect(key(page, "count")).toHaveText("Counting");
  await expect(page.locator("#zsa-hw-note")).toHaveText("Counted the north patch: 45 red (RR), 181 pink (RW) and 174 white (WW).", {timeout: 30000});
  await expect(page.locator(".zsa-hw-scene title")).toContainText("Counted: 45 red (RR), 181 pink (RW) and 174 white (WW).");
  await key(page, "part:2").click();
  await key(page, "pollinate").click();
  await expect(key(page, "pollinate")).toHaveText("Pollinating");
  await expect(page.locator("#zsa-hw-note")).toHaveText("Generation 1: 80 red (RR), 418 pink (RW) and 502 white (WW) seedlings, p = 0.289.", {timeout: 30000});
  await key(page, "part:3").click();
  await key(page, "cond:selection").click();
  await key(page, "slow").click();
  await expect(key(page, "slow")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-hw-live")).toHaveText("Slow motion is on: counts, generations and simulations play at one fifth of their speed.");
  const t0 = Date.now();
  await key(page, "simulate").click();
  await expect(key(page, "simulate")).toHaveText("Running");
  await expect(page.locator("#zsa-hw-note")).toContainText("After 30 generations p is 0.936 and the pink share is 0.124.", {timeout: 60000});
  expect(Date.now() - t0).toBeGreaterThan(3000);
  await key(page, "slow").click();
  await key(page, "part:4").click();
  await key(page, "countfield").click();
  await expect(page.locator("#zsa-hw-note")).toHaveText("Counted Field A: 86 red (RR), 94 pink (RW) and 20 white (WW).", {timeout: 30000});
  await finish(page);
});

test("the scene titles describe the meadow, the garden, the simulator and a field", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator(".zsa-hw-scene title");
  await expect(title).toHaveText("Meadow X: the north patch inside a quadrat, 20 rows of 20 plants. Red flowers are RR, pink flowers are RW and white flowers are WW.");
  await key(page, "patch:east").click();
  await expect(key(page, "patch:east")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-hw-live")).toHaveText("East patch on the bench.");
  await key(page, "part:2").click();
  await key(page, "found:60").click();
  await expect(title).toContainText("The garden, generation 0: 60 red (RR), 0 pink (RW) and 40 white (WW) plants.");
  await key(page, "part:3").click();
  await key(page, "cond:flow").click();
  await expect(title).toHaveText("Pollen from an all-red field: one very large population, starting at p = 0.500.");
  await key(page, "part:4").click();
  await key(page, "field:B").click();
  await expect(title).toHaveText("Field B, grown from the seed packet (p = 0.70): flowers under mesh bags. 200 seedlings in 10 rows of 20.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the counts", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await key(page, "count").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-hw-task-title")).toHaveText(ES["Meadow"]);
  await expect(page.locator("#zsa-hw-bench table").first().locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("#zsa-hw-bench table").first()).toContainText(String(model.patch(run, "north").counts[1]));
  await expect(page.locator("#zsa-hw-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-hw-live")).toHaveText(ES["New run. Meadow X, the seed packet and the fields are new, and your counts and answers are cleared."]);
  await expect(page.locator("#zsa-hw-bench table").first()).toContainText(ES["No patches counted yet."]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-hw-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/college-biology/unit-7-natural-selection/7-4-population-genetics/"));
  await expect(page.locator("#zsa-hw-back")).toHaveAttribute("href", /7-4-population-genetics/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-hw-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      test.setTimeout(120000);
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      // Enough work that every part shows its questions.
      await key(page, "count").click();
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        if (n === 2) await key(page, "pollinate").click();
        if (n === 3) { for (const s of [10, 50, 500]) await simulate(page, "drift", s); await simulate(page, "selfing"); }
        if (n === 4) { await key(page, "countfield").click(); await key(page, "field:B").click(); await key(page, "countfield").click(); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-hw button, .zsa-hw-choice, .zsa-hw-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
