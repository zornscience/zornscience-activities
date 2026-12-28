"use strict";
// Water Potential and Transpiration Lab in the browser: all five parts start to finish in English and Spanish with
// mistakes, a soak, a cell count, a potometer run and a peel count with motion on, slow motion, the scene titles, a new
// run, the language switch, links, and layout and axe at phone and laptop sizes. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. The values come from the model for seed 1234: 20 °C, c = 0.18 M, leaf area 83 cm².
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../water-potential-lab/model.js");
const data = require("../../water-potential-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/college-biology/unit-2-cells/2-7-tonicity-and-osmoregulation/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__wpMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Soak dialysis bags|2\\.[457] |Passive Transport|AP® Biology|Biology$)/.test(text)) window.__wpMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/water-potential-lab/" + query);
  await expect(page.locator("#zsa-wp-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__wpMissing)).toEqual([]);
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
const CONDITIONS = ["room", "fan", "lamp", "humid", "jellyLow", "jellyUp"];

for (const lang of ["en", "es"]) {
  test("all five parts on seed 1234 with mistakes (" + lang + ")", async ({page}) => {
    test.setTimeout(120000);
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.temp, RUN.base, RUN.squares]).toEqual([20, 0.18, 83]);
    await expect(page.locator("#zsa-wp-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: Bag A's beaker with T in °C, inside Bag D with i = 1, soak, Bag D by molarity, then Bag C.
    await expect(page.locator(".zsa-wp-benchtitle")).toHaveText(tr(es, "Dialysis bags"));
    await check(page, "outA", "celsius");
    await expect(page.locator("#zsa-wp-fb-outA")).toContainText(t(es, "Use the temperature in kelvin: {T} + 273 = {K} K.", {T: 20, K: 293}));
    await check(page, "outA", "right");
    await expect(page.locator("#zsa-wp-fb-outA")).toContainText("−13.1");
    await expect(key(page, "check-inD")).toBeFocused();
    await check(page, "inD", "ion");
    await expect(page.locator("#zsa-wp-fb-inD")).toContainText(tr(es, "NaCl splits into two ions, Na⁺ and Cl⁻, so i = 2."));
    await check(page, "inD", "right");
    await expect(page.locator("#zsa-wp-fb-inD")).toContainText("−8.8");
    await key(page, "soak").click();
    await expect(page.locator("#zsa-wp-note")).toHaveText(tr(es, "After 30 minutes the bags were blotted and weighed again. The table shows each change in mass."));
    await expect(page.locator("#zsa-wp-bench table").first()).toContainText("15.41");
    await check(page, "dirD", "molar");
    await expect(page.locator("#zsa-wp-fb-dirD")).toContainText(t(es, "Look at the mass: Bag D gained {dm} g. Compare water potential, not molarity: NaCl makes two particles for each formula unit.", {dm: "0.27"}));
    await check(page, "dirD", "into");
    await check(page, "eqC", "short");
    await check(page, "eqC", "equal");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: count all seven slides, the slide below the 50% point first, then the cells' ΨS and ΨP = 0 first.
    await expect(page.locator(".zsa-wp-benchtitle")).toHaveText(tr(es, "Microscope: onion cells"));
    for (let k = 0; k < 7; k++) { await key(page, "slide:" + k).click(); await key(page, "countcells").click(); }
    await expect(page.locator("#zsa-wp-note")).toHaveText(t(es, "Counted the {c} M slide: {n} of 50 cells plasmolyzed ({pct}%).", {c: "0.30", n: 50, pct: 100}));
    await check(page, "c50", "lower");
    await expect(page.locator("#zsa-wp-fb-c50")).toContainText(t(es, "At {lo} M only {plo}% of the cells had plasmolyzed. Estimate between the two slides where the share passes 50%.", {lo: "0.15", plo: 24}));
    await check(page, "c50", "right");
    await expect(page.locator("#zsa-wp-fb-c50")).toContainText("0.170");
    await check(page, "psiCell", "right");
    await expect(page.locator("#zsa-wp-fb-psiCell")).toContainText("−8.3");
    await check(page, "turgor", "zero");
    await expect(page.locator("#zsa-wp-fb-turgor")).toContainText(tr(es, "ΨP is 0 only in a limp cell. In distilled water the cells are firm: Ψ = ΨP + ΨS = 0, so ΨP = −ΨS."));
    await check(page, "turgor", "right");
    await expect(page.locator("#zsa-wp-fb-turgor")).toContainText("+8.3");
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: run every condition, the rate without ÷ area first, the lamp as the biggest change, the bag blocking light.
    await expect(page.locator(".zsa-wp-benchtitle")).toHaveText(tr(es, "Potometer"));
    await key(page, "runpot").click();
    await expect(page.locator("#zsa-wp-note")).toHaveText(t(es, "{condition}: the shoot took up {v} mL of water in 30 minutes.", {condition: tr(es, "Room air"), v: "0.30"}));
    await check(page, "rate", "noarea");
    await expect(page.locator("#zsa-wp-fb-rate")).toContainText(t(es, "That is mL per minute for the whole shoot. Divide by the leaf area, {a} m², too.", {a: "0.0083"}));
    await check(page, "rate", "right");
    await expect(page.locator("#zsa-wp-fb-rate")).toContainText("1.20");
    for (const c of CONDITIONS.slice(1)) { await key(page, "cond:" + c).click(); await key(page, "runpot").click(); }
    await check(page, "most", "lamp");
    await expect(page.locator("#zsa-wp-fb-most")).toContainText(t(es, "The lamp raised the rate to {lamp} mL/(min·m²), but the fan raised it more, to {fan}.", {lamp: "1.69", fan: "2.17"}));
    await check(page, "most", "fan");
    await check(page, "humid", "dark");
    await expect(page.locator("#zsa-wp-fb-humid")).toContainText(tr(es, "The bag is clear, so light still reaches the leaves. Look at the air inside the bag: it is humid."));
    await check(page, "humid", "moist");
    await check(page, "jelly", "lower");
    await expect(page.locator("#zsa-wp-fb-jelly")).toContainText("0.28");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the lower surface with the raw count first, then the upper surface and why.
    await expect(page.locator(".zsa-wp-benchtitle")).toHaveText(tr(es, "Microscope: leaf peel"));
    await key(page, "countpeel").click();
    await expect(page.locator("#zsa-wp-note")).toHaveText(t(es, "Counted the {surface}: {n} stomata in the field of view.", {surface: tr(es, "Lower surface").toLowerCase(), n: 37}));
    await check(page, "dens", "raw");
    await expect(page.locator("#zsa-wp-fb-dens")).toContainText(tr(es, "That is the count in one field. Divide by the field's area, 0.16 mm², to get stomata per mm²."));
    await check(page, "dens", "right");
    await expect(page.locator("#zsa-wp-fb-dens")).toContainText("231");
    await key(page, "surface:upper").click();
    await key(page, "countpeel").click();
    await check(page, "densUp", "right");
    await expect(page.locator("#zsa-wp-fb-densUp")).toContainText("31");
    await check(page, "why", "gravity");
    await check(page, "why", "shade");
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 5: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator(".zsa-wp-benchtitle")).toHaveText(tr(es, "Your results"));
    const pick = (name, value) => key(page, "zsa-wp-cer-" + name + ":" + value).check();
    await pick("effect", "raised"); await pick("fan", "right");
    await pick("dir", "down"); await pick("what", "humid"); await pick("air", "high"); await pick("grad", "steep"); await pick("exit", "stomata");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-wp-cer-note")).toHaveText(tr(es, "Dry air has a very negative water potential, far below the leaf's."));
    await pick("air", "low");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-wp-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-wp-datatable");
    await expect(table).toContainText("17.00 g → 15.41 g");
    await expect(table).toContainText("0.170 M NaCl");
    await expect(table).toContainText("2.17 mL/(min·m²)");
    await expect(table).toContainText("231 / mm²");
    await expect(table).toContainText("water-potential-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-wp-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("−8.3 bar");
    expect(copied).toContain("0.54 mL");
    expect(copied).toContain(tr(es, "Water Potential and Transpiration Lab"));
    await finish(page);
  });
}

test("with motion on, a soak, a cell count, a potometer run and a peel count run to the end, and slow motion slows them", async ({page}) => {
  test.setTimeout(120000);
  await open(page, "?seed=1234", true);
  await key(page, "soak").click();
  await expect(key(page, "soak")).toBeDisabled();
  await expect(key(page, "soak")).toHaveText("Soaking");
  await expect(page.locator("#zsa-wp-note")).toHaveText("After 30 minutes the bags were blotted and weighed again. The table shows each change in mass.", {timeout: 30000});
  await expect(page.locator(".zsa-wp-scene title").first()).toContainText("Bag A: distilled water inside, 0.54 M sucrose in the beaker, 15.41 g.");
  await key(page, "part:2").click();
  await key(page, "slide:4").click();
  await key(page, "countcells").click();
  await expect(key(page, "countcells")).toHaveText("Counting");
  await expect(page.locator("#zsa-wp-note")).toHaveText("Counted the 0.20 M slide: 45 of 50 cells plasmolyzed (90%).", {timeout: 30000});
  await key(page, "part:3").click();
  await key(page, "cond:fan").click();
  await key(page, "slow").click();
  await expect(key(page, "slow")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-wp-live")).toHaveText("Slow motion is on: soaks, counts and runs play at one fifth of their speed.");
  const t0 = Date.now();
  await key(page, "runpot").click();
  await expect(key(page, "runpot")).toHaveText("Running");
  await expect(page.locator("#zsa-wp-note")).toHaveText("Fan: the shoot took up 0.54 mL of water in 30 minutes.", {timeout: 90000});
  expect(Date.now() - t0).toBeGreaterThan(5000);
  await key(page, "slow").click();
  await key(page, "part:4").click();
  await key(page, "countpeel").click();
  await expect(page.locator("#zsa-wp-note")).toHaveText("Counted the lower surface: 37 stomata in the field of view.", {timeout: 30000});
  await finish(page);
});

test("the scene titles describe the bags, a slide, the potometer and a peel", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator(".zsa-wp-scene title").first();
  await expect(title).toHaveText("Four bags of dialysis tubing in four beakers, each on a balance. Bag A: distilled water inside, 0.54 M sucrose in the beaker, 17.00 g. Bag B: 0.36 M sucrose inside, distilled water in the beaker, 16.40 g. Bag C: 0.18 M NaCl inside, 0.36 M sucrose in the beaker, 18.50 g. Bag D: 0.18 M NaCl inside, 0.27 M sucrose in the beaker, 18.40 g. Before soaking.");
  await key(page, "bag:D").click();
  await expect(key(page, "bag:D")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-wp-live")).toHaveText("Close-up: Bag D");
  await key(page, "part:2").click();
  await key(page, "slide:3").click();
  await expect(title).toHaveText("Red onion cells on a slide of 0.15 M NaCl, seen through the microscope: 50 cells in 10 columns of 5.");
  await key(page, "part:3").click();
  await key(page, "cond:jellyLow").click();
  await expect(title).toHaveText("A leafy shoot in a potometer, joined to a 1.0 mL pipette. Condition: Jelly on lower surfaces. Leaf area 83 cm².");
  await key(page, "part:4").click();
  await key(page, "surface:upper").click();
  await expect(title).toHaveText("A nail polish peel of the upper surface, seen through the microscope at 40×: a round field of view of 0.16 mm².");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the results", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await key(page, "soak").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-wp-task-title")).toHaveText(ES["Bags"]);
  await expect(page.locator("#zsa-wp-bench table").first()).toContainText(model.bag(run, "A").m1.toFixed(2));
  await expect(page.locator("#zsa-wp-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-wp-live")).toHaveText(ES["New run. The bags, cells, shoot and leaf are new, and your results and answers are cleared."]);
  await expect(key(page, "soak")).toHaveText(ES["Soak the bags for 30 minutes"]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-wp-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/college-biology/unit-2-cells/2-5-membrane-transport/"));
  await expect(page.locator("#zsa-wp-back")).toHaveAttribute("href", /2-5-membrane-transport/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-wp-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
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
      await check(page, "outA", "right"); await check(page, "inD", "right");
      await key(page, "soak").click();
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        if (n === 2) { for (let k = 0; k < 7; k++) { await key(page, "slide:" + k).click(); await key(page, "countcells").click(); } }
        if (n === 3) { for (const c of CONDITIONS) { await key(page, "cond:" + c).click(); await key(page, "runpot").click(); } await check(page, "rate", "right"); }
        if (n === 4) { await key(page, "countpeel").click(); await check(page, "dens", "right"); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-wp button, .zsa-wp-choice, .zsa-wp-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
