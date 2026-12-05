"use strict";
// Crucible Oxide Lab in the browser: Mode 1 and Mode 2 (tin, then magnesium with the lid error) done start to finish in
// English and in Spanish with mistakes; the stop check; Copy my data; the in-place language switch; new run; links; and
// layout and axe at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations
// and any text the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../crucible-oxide-lab/model.js");
const data = require("../../crucible-oxide-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = 1234;
const g3 = mg => (mg / 1000).toFixed(3);

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__coxMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript((noCopy) => { Object.defineProperty(navigator, "clipboard", {value: undefined}); if (noCopy) document.execCommand = () => false; }, opts.noCopyCommand !== false);
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|Burn magnesium ribbon in a crucible|Binary Compounds$|Empirical Formulas$|Gravimetric Analysis$|Chemistry$)/.test(text)) window.__coxMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced !== false) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/crucible-oxide-lab/" + query);
  await expect(page.locator("#zsa-cox-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__coxMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tx = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
// Click the main action button n times, each once it is ready.
async function act(page, n) {
  for (let i = 0; i < n; i++) {
    const b = key(page, "act");
    await expect(b).not.toHaveAttribute("aria-disabled", "true", {timeout: 6000});
    await b.click();
  }
}
// Mode 2: prepare, add the metal, heat once, then heat again until heating `upTo` has been weighed.
async function heatTo(page, upTo, from) {
  if (!from) { await act(page, 5 + 3); from = 1; }
  for (let k = from + 1; k <= upTo; k++) { await key(page, "again").click(); await act(page, 2); }
}
async function rows(page) { return page.locator("#zsa-cox-bench table tbody tr"); }

for (const lang of ["en", "es"]) {
  test("both modes start to finish with mistakes, the stop check, the smoke error and Copy my data (" + lang + ")", async ({page, context}) => {
    const es = lang === "es", t = tx(es);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "?seed=" + SEED + "&mode=1" + (es ? "&lang=es" : ""));
    await expect(page.locator("h1")).toHaveText(t("Crucible Oxide Lab"));
    await expect(page.locator("#zsa-cox-back")).toHaveAttribute("href", "https://zornscience.org/" + (es ? "es/" : "") + "science/chemistry/unit-3-ionic-bonding/binary-compounds/");

    // Mode 1: magnesium burned once.
    const one = model.generate(SEED, {mode: 1});
    await act(page, 9);
    await expect(page.locator("#zsa-cox-task-title")).toHaveText(t("Find the formula"));
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText(g3(one.heatings[0]));
    await expect(await rows(page)).toHaveCount(3);
    await expect(page.locator("#zsa-cox-bench table")).toContainText("24.586");
    await expect(page.locator("#zsa-cox-bench table")).toContainText("25.059");
    // The ratio choices are the right ratio and three common mistakes, smallest first.
    await expect(page.locator(".zsa-cox-choices").first().locator(".zsa-cox-choice")).toHaveText(["0.50", "0.66", "1.00", "2.52"]);
    await key(page, "check-ratio").click();
    await expect(page.locator("#zsa-cox-fb-ratio")).toContainText(t("Pick one answer."));
    await key(page, "ratio:o2").check();
    await key(page, "check-ratio").click();
    await expect(page.locator("#zsa-cox-fb-ratio")).toHaveClass(/retry/);
    await expect(page.locator("#zsa-cox-fb-ratio")).toContainText(t("Not yet."));
    await expect(key(page, "check-ratio")).toBeFocused();
    await key(page, "ratio:grams").check();
    await key(page, "check-ratio").click();
    // After two wrong tries the work is shown step by step.
    await expect(page.locator(".zsa-cox-work")).toContainText("0.188 g ÷ 16.00 g/mol");
    await key(page, "ratio:right").check();
    await key(page, "check-ratio").click();
    await expect(page.locator("#zsa-cox-fb-ratio")).toHaveClass(/good/);
    await expect(key(page, "ratio:right")).toBeDisabled();
    await expect(key(page, "second:right")).toBeFocused();
    await expect(page.locator(".zsa-cox-choices").nth(1).locator(".zsa-cox-choice")).toHaveText(["MgO", "Mg₂O", "Mg₃O₂", "MgO₂"]);
    await key(page, "second:charge").check();
    await key(page, "check-second").click();
    await expect(page.locator("#zsa-cox-fb-second")).toContainText("Mg²⁺");
    await key(page, "second:right").check();
    await key(page, "check-second").click();
    await expect(key(page, "copy")).toBeFocused();
    await key(page, "copy").click();
    await expect(page.locator("#zsa-cox-copystatus")).toHaveText(t("Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(t("Crucible Oxide Lab"));
    expect(copied).toContain("1234");
    expect(copied).toContain("25.059 g");
    expect(copied).toContain("\t1.00");
    expect(copied).toContain("\tMgO");
    expect(copied).toContain("https://activities.zornscience.org/crucible-oxide-lab/?seed=1234&mode=1" + (es ? "&lang=es" : ""));

    // Mode 2, tin: the stop check after one reading, after two that disagree, then at constant mass.
    await key(page, "mode:2").click();
    await expect(page).toHaveURL(/mode=2/);
    await expect(page.locator("#zsa-cox-back")).toHaveAttribute("href", /unit-6-stoichiometry\/empirical-formulas\/$/);
    await key(page, "metal:sn").click();
    await expect(page).toHaveURL(/metal=sn/);
    await expect(page.locator("#zsa-cox-runbar")).toContainText(t("Tin makes no white smoke, so the lid error is for magnesium only."));
    const tin = model.generate(SEED, {mode: 2, metal: "sn"});
    await heatTo(page, 1);
    await key(page, "stop").click();
    await expect(page.locator(".zsa-cox-feedback--retry")).toContainText(t("You have only one reading after heating. Heat, cool and weigh again, then compare two readings in a row."));
    await heatTo(page, 2, 1);
    await key(page, "stop").click();
    await expect(page.locator(".zsa-cox-feedback--retry")).toContainText("0.052 g");
    const k = model.constantAt(tin);
    expect(k).toBe(4);
    await heatTo(page, k, 2);
    await expect(await rows(page)).toHaveCount(2 + k);
    await key(page, "stop").click();
    await expect(page.locator("#zsa-cox-task-title")).toHaveText(t("Find the formula"));
    await expect(page.locator("#zsa-cox-stopdone")).toContainText(g3(tin.heatings[k - 1]) + " g");
    await expect(page.locator(".zsa-cox-choices").first().locator(".zsa-cox-choice")).toHaveText(["0.27", "1.00", "2.01", "9.43"]);
    await key(page, "ratio:right").check();
    await key(page, "check-ratio").click();
    await key(page, "second:flipped").check();
    await key(page, "check-second").click();
    await expect(page.locator("#zsa-cox-fb-second")).toContainText("2.01");
    await key(page, "second:right").check();
    await key(page, "check-second").click();
    await expect(page.locator("#zsa-cox-datatable")).toContainText("SnO₂");
    await expect(page.locator("#zsa-cox-datatable")).toContainText(t("After heating {a} and {b}").replace("{a}", "3").replace("{b}", "4"));

    // Mode 2, magnesium with the lid lifted too long: white smoke, a low ratio, and why.
    await key(page, "metal:mg").click();
    await key(page, "error").check();
    await expect(page).toHaveURL(/error=lid/);
    await act(page, 5);
    await expect(page.locator(".zsa-cox-next")).toContainText(t("Heat strongly with the lid off for a long time"));
    await act(page, 1);
    // With reduced motion the heating ends at once; the live region says what happened.
    await expect(page.locator("#zsa-cox-live")).toHaveText(t("Heating 1 is done. White smoke escaped while the lid was off. Cool the crucible, then weigh it."));
    await act(page, 2);
    const smoke = model.generate(SEED, {mode: 2, metal: "mg", smoke: true});
    await heatTo(page, model.constantAt(smoke), 1);
    await key(page, "stop").click();
    await key(page, "ratio:right").check();
    await key(page, "check-ratio").click();
    await expect(page.locator("#zsa-cox-fb-ratio")).toContainText("0.79");
    await key(page, "second:unreacted").check();
    await key(page, "check-second").click();
    await expect(page.locator("#zsa-cox-fb-second")).toContainText(t("Your last two readings agree, so the reaction was complete. Heating more would not add any mass."));
    await key(page, "second:smoke").check();
    await key(page, "check-second").click();
    await expect(page.locator(".zsa-cox-done")).toContainText(t("Explain it in your own words on your worksheet: what the smoke was, and why losing it made the ratio low."));
    await expect(page.locator("#zsa-cox-datatable")).toContainText(t("Left off too long (error run)"));
    await expect(page.locator("#zsa-cox-datatable")).toContainText(t("White smoke of magnesium oxide escaped while the lid was off, so the product weighed too little."));

    // Each mode keeps its own progress: Mode 1 is still finished.
    await key(page, "mode:1").click();
    await expect(page.locator("#zsa-cox-task-title")).toHaveText(t("Find the formula"));
    await expect(key(page, "second:right")).toBeChecked();
    await finish(page);
  });
}

test("normal motion: the action button says Working while it runs and keeps focus, and the smoke shows in the drawing", async ({page}) => {
  await open(page, "?seed=" + SEED + "&mode=2&metal=mg&error=lid", {reduced: false});
  await key(page, "act").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, "act")).toContainText("Working. Please wait.");
  await expect(key(page, "act")).toBeFocused();
  await expect(key(page, "act")).not.toHaveAttribute("aria-disabled", "true");
  await expect(key(page, "act")).toBeFocused();
  // The first press starts cooling; the second, while it cools, does nothing extra.
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).not.toHaveAttribute("aria-disabled", "true", {timeout: 6000});
  await expect(page.locator("#zsa-cox-bench table")).toContainText("No readings yet.");
  await expect(page.locator(".zsa-cox-next")).toContainText("Weigh the crucible and lid");
  // Heating 1 with the lid off: the drawing shows the smoke and its title says so while the heating runs.
  await act(page, 3);
  await key(page, "act").click();
  await expect(page.locator("#zsa-cox-scene-title")).toContainText("White smoke is rising out of the crucible.");
  await expect(page.locator("#zsa-cox-scene-title")).toContainText("The lid is off.");
  await expect(page.locator(".zsa-cox-scene .zsa-cox-smoke")).toHaveCount(1);
  await expect(page.locator("#zsa-cox-live")).toContainText("Never look straight at burning magnesium.");
  await expect(key(page, "act")).not.toHaveAttribute("aria-disabled", "true", {timeout: 6000});
  await expect(page.locator(".zsa-cox-scene .zsa-cox-smoke")).toHaveCount(0);
  await finish(page);
});

test("the language switches in place and keeps the run, the mode and the work", async ({page}) => {
  await open(page, "?seed=" + SEED + "&mode=2&metal=sn");
  await heatTo(page, 2);
  await key(page, "stop").click();
  await expect(page.locator(".zsa-cox-feedback--retry")).toContainText("Two readings in a row must agree within 0.002 g.");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).toHaveText(ES["Crucible Oxide Lab"]);
  await expect(page.locator(".zsa-cox-feedback--retry")).toContainText("0.002 g");
  await expect(page.locator(".zsa-cox-feedback--retry")).not.toContainText("Two readings");
  await expect(page.locator("#zsa-cox-bench table tbody tr")).toHaveCount(4);
  await expect(key(page, "again")).toHaveText(ES["Heat, cool and weigh again"]);
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  expect(new URL(page.url()).searchParams.get("metal")).toBe("sn");
  await expect(page.locator("#zsa-cox-back")).toHaveAttribute("href", "https://zornscience.org/es/science/chemistry/unit-6-stoichiometry/empirical-formulas/");
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(key(page, "again")).toHaveText("Heat, cool and weigh again");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "?mode=1", {noClipboard: true});
  const first = new URL(page.url()).searchParams.get("seed");
  expect(first).toMatch(/^\d+$/);
  await key(page, "new").click();
  const second = new URL(page.url()).searchParams.get("seed");
  expect(second).not.toBe(first);
  await act(page, 1);
  await key(page, "new").click();
  await expect(page.locator("#zsa-cox-confirm")).toBeVisible();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(second);
  await expect(page.locator("#zsa-cox-bench table tbody")).toHaveText("No readings yet.");
  await act(page, 9);
  await key(page, "ratio:right").check();
  await key(page, "check-ratio").click();
  await key(page, "second:right").check();
  await key(page, "check-second").click();
  await key(page, "copy").click();
  await expect(page.locator("#zsa-cox-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Crucible Oxide Lab");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/chemistry/unit-6-stoichiometry/gravimetric-analysis/";
  await open(page, "?seed=" + SEED + "&mode=2&from=" + encodeURIComponent(lesson + "#lab"));
  await expect(page.locator("#zsa-cox-back")).toHaveAttribute("href", lesson + "#lab");
  await page.goto("/crucible-oxide-lab/?mode=2&from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-cox-back")).toHaveAttribute("href", "https://zornscience.org/science/chemistry/unit-6-stoichiometry/empirical-formulas/");
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/crucible-oxide-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/crucible-oxide-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-cox-back")).toBeHidden();
  await finish(page);
});

// Every part at phone and laptop sizes in both languages: no sideways scrolling, 44 px targets, and axe.
for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=" + SEED + "&mode=2&metal=mg&error=lid" + (es ? "&lang=es" : ""));
      const check = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-cox-runbar button, #zsa-cox-runbar label, #zsa-cox-task button, .zsa-cox-choice, .zsa-back"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await check("start");
      await heatTo(page, 1);
      await check("decide");
      await key(page, "stop").click();
      await heatTo(page, 4, 1);
      await key(page, "stop").click();
      await key(page, "ratio:o2").check();
      await key(page, "check-ratio").click();
      await key(page, "ratio:right").check();
      await key(page, "check-ratio").click();
      await key(page, "second:smoke").check();
      await key(page, "check-second").click();
      await check("formula");
      await finish(page);
    });
  }
}
