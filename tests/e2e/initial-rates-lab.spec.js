"use strict";
// Initial Rates Lab in the browser: both cases start to finish in English and Spanish with mistakes, the evidence
// table, New reactions, the language switch, links, and layout and axe at phone and laptop sizes. Every test fails on
// console errors or warnings, page errors, CSP violations and any text the page asks zsa-i18n.js to translate that has
// no Mexican Spanish. The hidden laws come from the model: seed 7 is rate = k[A], then rate = k[A]^2; seed 2 is
// rate = k[B], then rate = k[B]^2.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../initial-rates-lab/model.js");
const data = require("../../initial-rates-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const LESSON = "science/ap-chemistry/unit-5-kinetics/5-2-introduction-to-rate-law/";

async function open(page, query) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__irMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Choose the starting concentrations|5\\.2 Introduction to Rate Law$|5\\.3 Concentration Changes Over Time$|AP Chemistry$)/.test(text)) window.__irMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/initial-rates-lab/" + query);
  await expect(page.locator("#zsa-ir-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__irMissing)).toEqual([]);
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
// Text as the page shows it: a caret exponent is a <sup>, so its text runs on with no caret.
const plain = text => text.replace(/\^/g, "");
async function check(page, id, value) {
  await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
const rows = page => page.locator("#zsa-ir-bench table tbody tr");

for (const [lang, seed] of [["en", 7], ["es", 2]]) {
  test("both cases start to finish, with mistakes (" + lang + ", seed " + seed + ")", async ({page}) => {
    const es = lang === "es";
    const run = model.generate(seed);
    expect(run.law1).toBe(es ? "B" : "A");
    expect(run.law2).toEqual(es ? [0, 2] : [2, 0]);
    await open(page, "?seed=" + seed + (es ? "&lang=es" : ""));
    await expect(page.locator("html")).toHaveAttribute("lang", es ? "es-MX" : "en");
    await expect(page.locator("#zsa-ir-task-title")).toHaveText(tr(es, "Case 1: Two possible laws"));
    // Nothing takes focus on first load.
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    await expect(rows(page)).toHaveCount(2);
    await expect(rows(page).nth(0)).toContainText("0.100");
    await expect(rows(page).nth(0).locator("td").nth(2)).toHaveText("2.0 × 10−3");
    await expect(rows(page).nth(0).locator("td sup").first()).toHaveText("−3");

    // Which laws fit trials 1 and 2: one law only, then both.
    await check(page, "fits", "law1");
    await expect(page.locator("#zsa-ir-fb-fits")).toContainText(plain(tr(es, "Law 1 fits, but check Law 2 too: [B] also doubled, so Law 2 also says the rate doubles.")));
    await check(page, "fits", "both");
    await expect(page.locator("#zsa-ir-fb-fits")).toHaveClass(/zsa-ir-feedback--good/);
    await expect(key(page, "plan:a2")).toBeFocused();

    // A plan that doubles both cannot tell the laws apart; a wrong prediction is explained.
    await key(page, "check-plan").click();
    await expect(page.locator("#zsa-ir-fb-plan")).toContainText(tr(es, "Pick a plan and both predictions."));
    await key(page, "plan:ab2").check();
    await key(page, "p1:40").check();
    await key(page, "p2:40").check();
    await key(page, "check-plan").click();
    await expect(page.locator("#zsa-ir-fb-plan")).toHaveClass(/zsa-ir-feedback--retry/);
    await expect(page.locator("#zsa-ir-fb-p1")).toHaveClass(/zsa-ir-feedback--good/);
    await expect(key(page, "run1")).toHaveCount(0);
    await key(page, "plan:a3").check();
    await key(page, "p1:40").check();
    await key(page, "p2:20").check();
    await key(page, "check-plan").click();
    await expect(page.locator("#zsa-ir-fb-plan")).toHaveClass(/zsa-ir-feedback--good/);
    await expect(page.locator("#zsa-ir-fb-p1")).toHaveClass(/zsa-ir-feedback--retry/);
    await expect(page.locator("#zsa-ir-fb-p1")).toContainText(plain(t(es, "Law {n} says the rate changes by the same factor as [{x}]. In this plan [{x}] {change}, so the rate is {rate} M/s.",
      {n: 1, x: "A", change: tr(es, "triples"), rate: "6.0 × 10^−3"})));
    await key(page, "p1:60").check();
    await key(page, "check-plan").click();
    await expect(key(page, "run1")).toBeFocused();
    await expect(key(page, "plan:a3")).toBeDisabled();

    // Trial 3: the hidden rate, the held-constant cell in words, and the comparison.
    await key(page, "run1").click();
    await expect(page.locator("#zsa-ir-compare-title")).toBeFocused();
    await expect(rows(page)).toHaveCount(3);
    const measured = es ? "2.0 × 10−3" : "6.0 × 10−3";
    await expect(rows(page).nth(2).locator("td").nth(2)).toHaveText(measured);
    await expect(rows(page).nth(2).locator(".zsa-ir-held")).toHaveText("0.100 " + tr(es, "held constant"));
    await expect(page.locator("#zsa-ir-bench")).toContainText(t(es, "Trial {n} holds [{x}] constant at {c} M, the same as trial 1.", {n: 3, x: "B", c: "0.100"}));
    await expect(page.locator("#zsa-ir-live")).toContainText(t(es, "Trial {n}: [A] = {a} M, [B] = {b} M, initial rate {rate} M/s.", {n: 3, a: "0.300", b: "0.100", rate: measured}));
    const compare = page.locator("#zsa-ir-task table");
    await expect(compare.locator("tbody tr").nth(es ? 1 : 0)).toContainText(tr(es, "Yes"));
    await expect(compare.locator("tbody tr").nth(es ? 0 : 1)).toContainText(tr(es, "No"));

    // The claim: rate = k[A][B] is explained, then the right law.
    await check(page, "claim", "AB");
    await expect(page.locator("#zsa-ir-fb-claim")).toContainText(plain(t(es, "If the rate law were {law}, trial 2 would be 4 times as fast as trial 1, not 2 times.",
      {law: t(es, "rate = k{term}", {term: "[A][B]"})})));
    await check(page, "claim", run.law1);
    await expect(page.locator("#zsa-ir-fb-claim")).toHaveClass(/zsa-ir-feedback--good/);
    await expect(key(page, "part:1")).toContainText(tr(es, "(done)"));

    // Case 2: a refused plan, two trials that change one concentration each, the orders, then k.
    await key(page, "next").click();
    await expect(page.locator("#zsa-ir-task-title")).toHaveText(tr(es, "Case 2: A new reaction"));
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).nth(0).locator("td").nth(2)).toHaveText("3.0 × 10−4");
    await key(page, "plan2:ab2").check();
    await key(page, "run2").click();
    await expect(page.locator("#zsa-ir-fb-plan2")).toHaveClass(/zsa-ir-feedback--retry/);
    await expect(rows(page)).toHaveCount(1);
    await expect(key(page, "check-orders")).toHaveCount(0);
    await key(page, "plan2:a2").check();
    await key(page, "run2").click();
    await expect(key(page, "run2")).toBeFocused();
    await key(page, "plan2:b3").check();
    await key(page, "run2").click();
    await expect(rows(page)).toHaveCount(3);
    await expect(rows(page).nth(1).locator("td").nth(2)).toHaveText(es ? "3.0 × 10−4" : "1.2 × 10−3");
    await expect(rows(page).nth(2).locator("td").nth(2)).toHaveText(es ? "2.7 × 10−3" : "3.0 × 10−4");
    await key(page, "m:1").check();
    await key(page, "n:" + run.law2[1]).check();
    await key(page, "check-orders").click();
    await expect(page.locator("#zsa-ir-fb-A")).toHaveClass(/zsa-ir-feedback--retry/);
    await expect(page.locator("#zsa-ir-fb-B")).toHaveClass(/zsa-ir-feedback--good/);
    await key(page, "m:" + run.law2[0]).check();
    await key(page, "check-orders").click();
    await expect(page.locator(".zsa-ir-law")).toHaveText(plain(t(es, "rate = k{term}", {term: es ? "[B]^2" : "[A]^2"})));
    await check(page, "k", "units");
    await expect(page.locator("#zsa-ir-fb-k")).toHaveClass(/zsa-ir-feedback--retry/);
    await check(page, "k", "right");
    await expect(page.locator("#zsa-ir-fb-k")).toContainText(es ? "3.0 × 10−2 M−1 s−1" : "7.5 × 10−3 M−1 s−1");
    await expect(page.locator("#zsa-ir-bench")).toContainText(es ? "k = 3.0 × 10−2 M−1 s−1" : "k = 7.5 × 10−3 M−1 s−1");
    await expect(key(page, "part:2")).toContainText(tr(es, "(done)"));
    await expect(key(page, "next")).toHaveText(tr(es, "New reactions"));
    await finish(page);
  });
}

test("New reactions asks first once there is work, and the language switches in place keeping the trials", async ({page}) => {
  await open(page, "?seed=7");
  await key(page, "new").click();
  await expect(page).not.toHaveURL(/seed=7(&|$)/);
  const seed = Number(new URL(page.url()).searchParams.get("seed"));
  await key(page, "part:2").click();
  await key(page, "plan2:a2").check();
  await key(page, "run2").click();
  await key(page, "new").click();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await page.getByRole("link", {name: /ES/}).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page).toHaveURL(new RegExp("seed=" + seed));
  await expect(page.locator("#zsa-ir-task-title")).toHaveText(ES["Case 2: A new reaction"]);
  await expect(rows(page)).toHaveCount(2);
  await expect(page.locator("#zsa-ir-bench thead")).toContainText(ES["Initial rate (M/s)"]);
  await expect(page.locator("#zsa-ir-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  await expect(page.locator("#zsa-ir-live")).toHaveText(ES["New reactions. The hidden rate laws are new, and your trials and answers are cleared."]);
  await expect(page.locator("#zsa-ir-task-title")).toHaveText(ES["Case 1: Two possible laws"]);
  await finish(page);
});

test("links: back to the lesson, a safe ?from= and an unsafe one", async ({page}) => {
  await open(page, "");
  await expect(page.locator("#zsa-ir-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await open(page, "?from=" + encodeURIComponent("https://zornscience.org/science/ap-chemistry/unit-5-kinetics/5-3-concentration-changes-over-time/"));
  await expect(page.locator("#zsa-ir-back")).toHaveAttribute("href", /5-3-concentration-changes-over-time/);
  await open(page, "?from=" + encodeURIComponent("https://evil.example/zornscience.org/"));
  await expect(page.locator("#zsa-ir-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await finish(page);
});

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=7" + (es ? "&lang=es" : ""));
      const targets = () => page.evaluate(() => Array.from(document.querySelectorAll(".zsa-ir button, .zsa-ir-choice, summary"))
        .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
        .filter(([, w, h]) => w < 44 || h < 44));
      const sideways = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      // Case 1 with trial 3 run and its feedback showing.
      await check(page, "fits", "both");
      await key(page, "plan:a2").check();
      await key(page, "p1:40").check();
      await key(page, "p2:20").check();
      await key(page, "check-plan").click();
      await key(page, "run1").click();
      await check(page, "claim", "cant");
      expect(await sideways(), "sideways in case 1").toBe(true);
      expect(await targets(), "targets in case 1").toEqual([]);
      await axe(page, width + " " + lang + " case 1");
      // Case 2 with two trials, the orders and the k choices showing.
      await key(page, "part:2").click();
      await key(page, "plan2:a3").check();
      await key(page, "run2").click();
      await key(page, "plan2:b2").check();
      await key(page, "run2").click();
      await key(page, "m:2").check();
      await key(page, "n:0").check();
      await key(page, "check-orders").click();
      await check(page, "k", "slip");
      expect(await sideways(), "sideways in case 2").toBe(true);
      expect(await targets(), "targets in case 2").toEqual([]);
      await axe(page, width + " " + lang + " case 2");
      await finish(page);
    });
  }
}
