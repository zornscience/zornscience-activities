"use strict";
// Chi-Square Genetics Lab in the browser: all four parts start to finish in English and Spanish with mistakes, the
// count and the sorts with motion on, slow motion, a new run, the language switch, links, and layout and axe at phone
// and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text the page
// asks zsa-i18n.js to translate that has no Mexican Spanish. The values come from the model for seed 1234: an ear of
// 416 kernels (244, 75, 66, 31; χ² 3.35), a b and vg test cross of 1076 flies (438, 470, 84, 84; χ² 510.8, 15.6 map
// units) and crosses 2 and 3 at 8.6 and 9.5 map units.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../chi-square-genetics-lab/model.js");
const data = require("../../chi-square-genetics-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const RUN = model.generate(1234);
const LESSON = "science/college-biology/unit-5-heredity/5-4-non-mendelian-genetics/";

async function open(page, query, motion) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__csqMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.prototype.hasOwnProperty.call(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Count the kernels on an F2 ear|5\\.[34] |Null Hypothesis and Chi-Square|Punnett Squares|Quantitative Skills|AP® Biology|Biology$)/.test(text)) window.__csqMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: motion ? "no-preference" : "reduce"});
  await page.goto("/chi-square-genetics-lab/" + query);
  await expect(page.locator("#zsa-csq-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__csqMissing)).toEqual([]);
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
const fb = (page, id) => page.locator("#zsa-csq-fb-" + id);

for (const lang of ["en", "es"]) {
  test("all four parts on seed 1234 with mistakes (" + lang + ")", async ({page}) => {
    test.setTimeout(120000);
    const es = lang === "es";
    await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
    expect([RUN.ear.N, RUN.ear.counts, RUN.flies.bvg.N]).toEqual([416, [244, 75, 66, 31], 1076]);
    await expect(page.locator("#zsa-csq-runbar")).toContainText(t(es, "Run number {n}", {n: 1234}));

    // Part 1: count the ear, then the ratio (1:1:1:1 first), the expected count (3/16 first), χ² (divided by O first),
    // degrees of freedom (4 first) and the conclusion (reject first).
    await key(page, "count").click();
    await expect(page.locator("#zsa-csq-read-ear")).toHaveText(t(es, "Counted: {N} kernels on both sides of the ear.", {N: 416}));
    await expect(page.locator("#zsa-csq-eartable")).toContainText("244");
    await check(page, "ratio", "test");
    await expect(fb(page, "ratio")).toContainText(tr(es, "1:1:1:1 comes from a test cross, with a yellow, wrinkled (rrsusu) parent. Here both parents are RrSusu."));
    await check(page, "ratio", "f2");
    await expect(page.locator("#zsa-csq-punnett-h")).toHaveText(tr(es, "Punnett square: RrSusu × RrSusu"));
    await check(page, "expected", "three");
    await check(page, "expected", "right");
    await expect(fb(page, "expected")).toContainText(t(es, "Right. 9/16 × {N} = {e}. The other expected counts are 3/16 × {N} = {e3} and 1/16 × {N} = {e1}. The table now shows them.", {N: 416, e: 234, e3: 78, e1: 26}));
    await check(page, "chi", "obs");
    await expect(fb(page, "chi")).toContainText(tr(es, "Divide each (O − E)² by E, the expected count, not by O."));
    await check(page, "chi", "right");
    await expect(page.locator("#zsa-csq-eartable")).toContainText(t(es, "χ² = {v}", {v: "3.35"}));
    await check(page, "df", "four");
    await check(page, "df", "three");
    await check(page, "decide", "reject");
    await expect(fb(page, "decide")).toContainText(t(es, "Real counts are almost never exact. Reject only when χ² is greater than the critical value, and {chi} is less than 7.81.", {chi: "3.35"}));
    await check(page, "decide", "fail");
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 2: sort the flies, then the ratio (9:3:3:1 first), what χ² shows (sorted wrong first), the parental types
    // and the recombination frequency (the parental share first).
    await key(page, "sort").click();
    await expect(page.locator("#zsa-csq-read-flies")).toHaveText(t(es, "Sorted: {N} offspring in four dishes.", {N: 1076}));
    await check(page, "expect", "f2");
    await check(page, "expect", "test");
    await expect(page.locator("#zsa-csq-flytable")).toContainText(t(es, "χ² = {v}", {v: "510.8"}));
    await check(page, "reject", "counted");
    await expect(fb(page, "reject")).toContainText(tr(es, "A large χ² does not mean a counting mistake. It means the 1:1:1:1 hypothesis does not fit the flies."));
    await check(page, "reject", "reject");
    await check(page, "parental", "right");
    await expect(page.locator("#zsa-csq-flytable")).toContainText(tr(es, "Recombinant"));
    await check(page, "rf", "par");
    await check(page, "rf", "right");
    await expect(fb(page, "rf")).toContainText(t(es, "Right. ({wm} + {mw}) ÷ {N} × 100% = {rf}%, so b and vg are about {rf} map units apart.", {wm: 84, mw: 84, N: 1076, rf: "15.6"}));
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 3: sort crosses 2 and 3, the closest pair, the middle gene (b first), the viewer and the double crossovers.
    await key(page, "sort").click();
    await expect(page.locator("#zsa-csq-crosstable")).toContainText("8.6%");
    await expect(page.locator("#zsa-csq-read-map")).toHaveText(t(es, "b to cn: {bc} map units. cn to vg: {cv} map units. b to vg: {bv} map units.", {bc: "8.6", cv: "9.5", bv: "15.6"}));
    await check(page, "close", "bcn");
    await check(page, "order", "b");
    await expect(fb(page, "order")).toContainText(t(es, "If b were in the middle, b to cn plus b to vg would add up to cn to vg. The largest distance, {bv}, is between b and vg, so they are at the ends.", {bv: "15.6"}));
    await check(page, "order", "cn");
    await key(page, "view:both").click();
    await expect(key(page, "view:both")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#zsa-csq-read-egg")).toContainText(tr(es, "parental for b and vg"));
    await key(page, "view:r1").click();
    await expect(page.locator("#zsa-csq-read-egg")).toContainText(tr(es, "recombinant for b and vg"));
    await check(page, "double", "far");
    await check(page, "double", "double");
    await expect(fb(page, "double")).toContainText("2.5");
    await expect(key(page, "part:3")).toContainText(tr(es, "(done)"));
    await key(page, "next").click();

    // Part 4: the builder. A wrong corn blank first, then all right.
    const pick = (name, value) => key(page, "zsa-csq-cer-" + name + ":" + value).check();
    await pick("linked", "linked"); await pick("dist", "right"); await pick("chi", "right"); await pick("crit", "right"); await pick("par", "right");
    await pick("inherit", "together"); await pick("rare", "rarely"); await pick("corn", "linked");
    await key(page, "check-cer").click();
    await expect(page.locator(".zsa-csq-cer-note")).toHaveText(tr(es, "Use your part 1 χ² test: the corn kernels fit 9:3:3:1."));
    await pick("corn", "indep");
    await key(page, "check-cer").click();
    await expect(page.locator("#zsa-csq-cerfb")).toContainText(tr(es, "Strong explanation. Every sentence is supported."));
    await expect(key(page, "part:4")).toContainText(tr(es, "(done)"));
    const table = page.locator("#zsa-csq-datatable");
    await expect(table).toContainText("244, 75, 66, 31");
    await expect(table).toContainText("438, 470, 84, 84");
    await expect(table).toContainText("b, cn, vg");
    await expect(table).toContainText("chi-square-genetics-lab/?seed=1234");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await key(page, "copy").click();
    await expect(page.locator("#zsa-csq-copystatus")).toHaveText(tr(es, "Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("244, 75, 66, 31");
    expect(copied).toContain(tr(es, "Chi-Square Genetics Lab"));
    await finish(page);
  });
}

test("with motion on, the count and the sorts run to the end, and slow motion slows them", async ({page}) => {
  test.setTimeout(120000);
  await open(page, "?seed=1234", true);
  await key(page, "count").click();
  await expect(page.locator("#zsa-csq-read-ear")).toHaveText("Counted: 416 kernels on both sides of the ear.", {timeout: 30000});
  await expect(page.locator(".zsa-csq-scene title").first()).toContainText("The counted ear: 244 purple, smooth; 75 purple, wrinkled; 66 yellow, smooth; 31 yellow, wrinkled, 416 kernels in all.");
  await key(page, "part:2").click();
  await key(page, "slow").click();
  await expect(key(page, "slow")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zsa-csq-live")).toHaveText("Slow motion is on: counting and sorting run at one fifth of their speed.");
  const t0 = Date.now();
  await key(page, "sort").click();
  await expect(page.locator("#zsa-csq-read-flies")).toHaveText("Sorted: 1076 offspring in four dishes.", {timeout: 60000});
  expect(Date.now() - t0).toBeGreaterThan(10000);
  await expect(page.locator(".zsa-csq-scene title").first()).toContainText("Gray body, normal wings, 438; Black body, vestigial wings, 470");
  await key(page, "slow").click();
  await key(page, "part:3").click();
  await key(page, "sort").click();
  await expect(page.locator("#zsa-csq-crosstable")).toContainText("9.5%", {timeout: 30000});
  await finish(page);
});

test("a new run asks first once there is work, and the language switches in place keeping the results", async ({page}) => {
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
  await expect(page.locator("#zsa-csq-task-title")).toHaveText(ES["Corn ear"]);
  await expect(page.locator("#zsa-csq-eartable")).toContainText(String(run.ear.counts[0]));
  await expect(page.locator("#zsa-csq-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-csq-live")).toHaveText(ES["New run. The ear and the flies are new, and your counts and answers are cleared."]);
  await expect(key(page, "count")).toHaveText(ES["Count the ear"]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-csq-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/college-biology/unit-5-heredity/5-3-mendelian-genetics/"));
  await expect(page.locator("#zsa-csq-back")).toHaveAttribute("href", /5-3-mendelian-genetics/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-csq-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      test.setTimeout(120000);
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=1234" + (es ? "&lang=es" : ""));
      for (const n of [1, 2, 3, 4]) {
        await key(page, "part:" + n).click();
        if (n === 1) { await key(page, "count").click(); await check(page, "ratio", "f2"); await check(page, "expected", "right"); await check(page, "chi", "right"); }
        if (n === 2) { await key(page, "sort").click(); await check(page, "expect", "test"); await check(page, "reject", "reject"); await check(page, "parental", "right"); }
        if (n === 3) { await key(page, "sort").click(); await check(page, "close", "bcn"); await key(page, "view:both").click(); }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sideways at part " + n).toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll(".zsa-csq button, .zsa-csq-choice, .zsa-csq-chip, summary"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, "targets at part " + n).toEqual([]);
        await axe(page, width + " " + lang + " part " + n);
      }
      await finish(page);
    });
  }
}
