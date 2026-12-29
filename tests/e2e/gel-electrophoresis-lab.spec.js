"use strict";
// Gel Electrophoresis and Restriction Mapping Lab in the browser: all five parts start to finish in English and Spanish
// with mistakes, a run, a stain, a measurement and a digest with motion on, slow motion, the scene titles, a new run,
// the language switch, links, and layout and axe at phone and laptop sizes. Every test fails on console errors or
// warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has no Mexican
// Spanish. The values come from the model for seed 1234: samples of 400, 2600 and 7000 bp, Plasmid X of 7000 bp with
// BamHI at 2300 and 3300 bp, Suspect 4 the match and Suspect 2 the relative.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../gel-electrophoresis-lab/model.js");
const data = require("../../gel-electrophoresis-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/college-biology/unit-6-gene-expression-and-regulation/6-8-biotechnology/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__geMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Run DNA through|6\\.[178] |DNA Technology|AP® Biology|Biology$)/.test(text)) window.__geMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/gel-electrophoresis-lab/" + query);
  await expect(page.locator("#zsa-ge-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__geMissing)).toEqual([]);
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
// Runs and stains a good gel in part 1 (reduced motion, so each ends at once).
async function goodGel(page) {
  await key(page, "run").click();
  await key(page, "stain").click();
}

for (const lang of ["en", "es"]) {
  test("all five parts on seed 1234 with mistakes (" + lang + ")", async ({page}) => {
    test.setTimeout(120000);
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.slope, RUN.top, RUN.samples, RUN.plasmid]).toEqual([20, 4.55, {A: 400, B: 2600, C: 7000}, {L: 7000, bam: [2300, 3300]}]);
    await expect(page.locator("#zsa-ge-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: the wells at the red (+) electrode first, then a good gel and its three questions with mistakes.
    await expect(page.locator(".zsa-ge-benchtitle")).toHaveText(tr(es, "Gel box"));
    await key(page, "wells:pos").click();
    await expect(key(page, "wells:pos")).toHaveAttribute("aria-pressed", "true");
    await key(page, "run").click();
    await expect(page.locator("#zsa-ge-note")).toHaveText(tr(es, "The dyes left the wells toward the red (+) electrode and ran into the buffer. The DNA went the same way. Pour a new gel with the wells at the black (−) electrode."));
    await key(page, "stain").click();
    await expect(page.locator("#zsa-ge-note")).toHaveText(tr(es, "No bands: the DNA left the gel. Pour a new gel with the wells at the black (−) electrode."));
    await key(page, "pour").click();
    await expect(page.locator("#zsa-ge-note")).toHaveText(tr(es, "A new gel is poured and loaded."));
    await key(page, "wells:neg").click();
    await goodGel(page);
    await expect(page.locator("#zsa-ge-note")).toHaveText(tr(es, "Stained. The bands glow on the blue light. Each band is DNA of one size."));
    await expect(page.locator("#zsa-ge-bench table").first()).toContainText("39.0");
    await check(page, "charge", "bases");
    await expect(page.locator("#zsa-ge-fb-charge")).toContainText(tr(es, "The bases are not what carries the charge. The phosphate groups in DNA's backbone are negative."));
    await check(page, "charge", "phosphate");
    await check(page, "shortest", "B");
    await expect(page.locator("#zsa-ge-fb-shortest")).toContainText(tr(es, "Find the band that moved farthest from the wells. Shorter DNA moves farther."));
    await check(page, "shortest", "A");
    await check(page, "pores", "charge");
    await expect(page.locator("#zsa-ge-fb-pores")).toContainText(tr(es, "Every base pair adds the same negative charge, so the charge per length is about the same for short and long DNA. The gel's pores sort them."));
    await check(page, "pores", "pores");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: measure, the base pair graph first, then Sample B with the nearest ladder band first.
    await expect(page.locator(".zsa-ge-benchtitle")).toHaveText(tr(es, "Ruler and standard curve"));
    await key(page, "measure").click();
    await expect(page.locator("#zsa-ge-note")).toHaveText(tr(es, "Every band is measured. The table and the graph show the distances."));
    await key(page, "axis:bp").click();
    await expect(key(page, "axis:bp")).toHaveAttribute("aria-pressed", "true");
    await check(page, "curve", "bp");
    await expect(page.locator("#zsa-ge-fb-curve")).toContainText(tr(es, "Switch the graph to base pairs: the points bend into a curve. Switch to the log scale: they line up."));
    await check(page, "curve", "log");
    await check(page, "sizeB", "near");
    await expect(page.locator("#zsa-ge-fb-sizeB")).toContainText(t(es, "That is the nearest ladder band. Read the size from the line at {d}, between the bands.", {d: t(es, "{d} mm", {d: "22.5"})}));
    await check(page, "sizeB", "right");
    await expect(page.locator("#zsa-ge-fb-sizeB")).toContainText("2650");
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: digest, all lanes added for the length, then band sizes taken as positions for the map.
    await expect(page.locator(".zsa-ge-benchtitle")).toHaveText(tr(es, "Gel: Plasmid X"));
    await key(page, "go").click();
    await expect(page.locator("#zsa-ge-note")).toHaveText(tr(es, "The gel is stained. The table gives each band's distance and its size from the standard curve."));
    await expect(page.locator("#zsa-ge-bench table").first()).toContainText("3800, 2350, 1000");
    await check(page, "sites", "right");
    await check(page, "length", "all");
    await expect(page.locator("#zsa-ge-fb-length")).toContainText(tr(es, "Each lane holds a whole plasmid cut a different way. Add the bands of one lane only."));
    await check(page, "length", "right");
    await check(page, "map", "lengths");
    await expect(page.locator("#zsa-ge-fb-map")).toContainText(t(es, "Band sizes are lengths between cuts, not positions. This map's double digest would show {list} bp. Compare with lane 4.", {list: "3300, 2300, 1400"}));
    await check(page, "map", "right");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the fingerprint, the relative first, then the sum of the chances.
    await expect(page.locator(".zsa-ge-benchtitle")).toHaveText(tr(es, "Gel: DNA fingerprint"));
    await key(page, "go").click();
    await key(page, "guides:true").click();
    await expect(key(page, "guides:true")).toHaveAttribute("aria-pressed", "true");
    const suspect = n => t(es, "Suspect {n}", {n});
    await check(page, "match", "2");
    await expect(page.locator("#zsa-ge-fb-match")).toContainText(t(es, "Close, but {who} has a band where the evidence has none (or lacks one the evidence has). Turn on the guide lines and check every band.", {who: suspect(2)}));
    await check(page, "match", "4");
    await check(page, "relative", "out");
    await check(page, "odds", "sum");
    await expect(page.locator("#zsa-ge-fb-odds")).toContainText(t(es, "Chances that must all happen are multiplied, not added: {a} × {b} × {c}.", {a: 20, b: 8, c: 10}));
    await check(page, "odds", "right");
    await expect(page.locator("#zsa-ge-fb-odds")).toContainText("1600");
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 5: the builder. A wrong reasoning blank first, then all right.
    await expect(page.locator(".zsa-ge-benchtitle")).toHaveText(tr(es, "Your results"));
    const pick = (name, value) => key(page, "zsa-ge-cer-" + name + ":" + value).check();
    await pick("who", "right"); await pick("n", "right"); await pick("odds", "right");
    await pick("charge", "neg"); await pick("pole", "pos"); await pick("short", "short"); await pick("what", "bright"); await pick("rule", "out");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-ge-cer-note")).toHaveText(tr(es, "The gel sorts DNA by length: fragments of the same length move the same distance."));
    await pick("what", "length");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-ge-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:5")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-ge-datatable");
    await expect(table).toContainText("39.0 mm");
    await expect(table).toContainText("2650");
    await expect(table).toContainText("; EcoRI 0; BamHI 2300, 3300");
    await expect(table).toContainText(t(es, "{v} bp", {v: "3800, 2350, 1000"}));
    await expect(table).toContainText(t(es, "1 in {v}", {v: 1600}));
    await expect(table).toContainText("gel-electrophoresis-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-ge-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("3800, 2350, 1000");
    expect(copied).toContain(suspect(4));
    expect(copied).toContain(tr(es, "Gel Electrophoresis and Restriction Mapping Lab"));
    await finish(page);
  });
}

test("with motion on, a run, a stain, a measurement and a digest run to the end, and slow motion slows them", async ({page}) => {
  test.setTimeout(120000);
  await open(page, "?seed=1234", true);
  await key(page, "run").click();
  await expect(key(page, "run")).toHaveText("Running");
  await expect(page.locator("#zsa-ge-note")).toHaveText("The run is over. Stain the gel to see the DNA.", {timeout: 30000});
  await key(page, "stain").click();
  await expect(page.locator("#zsa-ge-note")).toHaveText("Stained. The bands glow on the blue light. Each band is DNA of one size.", {timeout: 30000});
  await expect(page.locator(".zsa-ge-scene title").first()).toContainText("Stained after 45 minutes: Sample A moved 39.0 mm, Sample B 22.5 mm and Sample C 14.0 mm.");
  await key(page, "part:2").click();
  await key(page, "measure").click();
  await expect(key(page, "measure")).toHaveText("Measuring");
  await expect(page.locator("#zsa-ge-note")).toHaveText("Every band is measured. The table and the graph show the distances.", {timeout: 30000});
  await key(page, "part:3").click();
  await key(page, "slow").click();
  await expect(key(page, "slow")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-ge-live")).toHaveText("Slow motion is on: runs, stains and measurements play at one fifth of their speed.");
  const t0 = Date.now();
  await key(page, "go").click();
  await expect(key(page, "go")).toHaveText("Running");
  await expect(page.locator("#zsa-ge-note")).toHaveText("The gel is stained. The table gives each band's distance and its size from the standard curve.", {timeout: 90000});
  expect(Date.now() - t0).toBeGreaterThan(5000);
  await finish(page);
});

test("the scene titles describe the gel before and after the run", async ({page}) => {
  await open(page, "?seed=1234");
  const title = page.locator(".zsa-ge-scene title").first();
  await expect(title).toHaveText("A gel box with four lanes: the DNA ladder (L) and Samples A, B and C. The wells are at the black (−) electrode. Run time: 45 minutes. Not run yet.");
  await key(page, "time:15").click();
  await expect(key(page, "time:15")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-ge-live")).toHaveText("Run time: 15 minutes.");
  await goodGel(page);
  await expect(title).toHaveText("A gel box with four lanes: the DNA ladder (L) and Samples A, B and C. The wells are at the black (−) electrode. Stained after 15 minutes: Sample A moved 13.0 mm, Sample B 8.0 mm and Sample C 4.5 mm.");
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the results", async ({page}) => {
  await open(page, "?seed=1234");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=1234(?!\d)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  const run = model.generate(seed);
  await goodGel(page);
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-ge-task-title")).toHaveText(ES["Run a gel"]);
  await expect(page.locator("#zsa-ge-bench table").first()).toContainText(model.f1(model.sampleDistance(run, "A", 45)));
  await expect(page.locator("#zsa-ge-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-ge-live")).toHaveText(ES["New run. The samples, Plasmid X and the suspects are new, and your results and answers are cleared."]);
  await expect(key(page, "run")).toHaveText(ES["Run the gel"]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-ge-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/college-biology/unit-6-gene-expression-and-regulation/6-1-dna-and-rna-structure/"));
  await expect(page.locator("#zsa-ge-back")).toHaveAttribute("href", /6-1-dna-and-rna-structure/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-ge-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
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
      await goodGel(page);
      for (const n of [1, 2, 3, 4, 5]) {
        await key(page, "part:" + n).click();
        if (n === 2) { await key(page, "measure").click(); await check(page, "curve", "log"); }
        if (n === 3) { await key(page, "go").click(); await check(page, "sites", "right"); }
        if (n === 4) { await key(page, "go").click(); await key(page, "guides:true").click(); await check(page, "match", "4"); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-ge button, .zsa-ge-choice, .zsa-ge-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
