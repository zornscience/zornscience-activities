"use strict";
// Molar Volume of Hydrogen Lab in the browser: the whole lab in English and in Spanish with mistakes, the air bubble
// run, Copy my data, the tube close-up, normal motion, the in-place language switch, new run, links, and layout and axe
// at phone and laptop sizes. Every test fails on console errors or warnings, page errors, CSP violations and any text
// the page asks zsa-i18n.js to translate that has no Mexican Spanish. The numbers come from the model.
const {test, expect} = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const model = require("../../molar-volume-lab/model.js");
const data = require("../../molar-volume-lab/data.js");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ES = data.copy.es;
const SEED = 1234;
const LESSON = "science/chemistry/unit-6-stoichiometry/1-step-conversions/";

async function open(page, query, opts = {}) {
  const problems = [];
  page.on("pageerror", e => problems.push("page error: " + e.message));
  page.on("console", m => { if (["error", "warning"].includes(m.type())) problems.push(m.type() + ": " + m.text()); });
  await page.addInitScript(() => {
    window.__mvMissing = [];
    document.addEventListener("securitypolicyviolation", e => console.error("CSP " + e.violatedDirective));
  });
  if (opts.noClipboard) await page.addInitScript((noCopy) => { Object.defineProperty(navigator, "clipboard", {value: undefined}); if (noCopy) document.execCommand = () => false; }, opts.noCopyCommand !== false);
  await page.route("**/shared/zsa-i18n.js*", route => {
    const source = fs.readFileSync(path.join(ROOT, "shared/zsa-i18n.js"), "utf8");
    const instrument = `strings = copy.es || {};
    var originalText = api.text;
    api.text = function (text, values) {
      if (/[A-Za-z]{2}/.test(text) && !Object.hasOwn(strings, text) && !/^(ZornScience|Idioma|About this activity|Related lessons|React a weighed piece of magnesium|1-Step Conversions$|3\\.4 Ideal Gas Law$|Chemistry$|AP Chemistry$)/.test(text)) window.__mvMissing.push(text);
      return originalText(text, values);
    };`;
    return route.fulfill({contentType: "text/javascript", body: source.replace("strings = copy.es || {};", instrument)});
  });
  if (opts.reduced !== false) await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/molar-volume-lab/" + query);
  await expect(page.locator("#zsa-mv-task-title")).toBeVisible();
  page.__problems = problems;
  return problems;
}
async function finish(page) {
  expect(page.__problems).toEqual([]);
  expect(await page.evaluate(() => window.__mvMissing)).toEqual([]);
}
async function axe(page, label) {
  await page.evaluate(AXE);
  const found = await page.evaluate(() => window.axe.run(document, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]}}));
  expect(found.violations.map(v => label + ": " + v.id + " " + v.nodes.slice(0, 4).map(n => n.target.join(" ")).join(", "))).toEqual([]);
}
const key = (page, k) => page.locator('[data-zsa-key="' + k + '"]');
const tx = es => s => es && Object.hasOwn(ES, s) ? ES[s] : s;
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
// Click the main action button n times, each once it is ready.
async function act(page, n) {
  for (let i = 0; i < n; i++) {
    const b = key(page, "act");
    await expect(b).not.toHaveAttribute("aria-disabled", "true", {timeout: 8000});
    await b.click();
  }
}
async function check(page, id, value) {
  if (value) await key(page, id + ":" + value).check();
  await key(page, "check-" + id).click();
}
const rows = page => page.locator("#zsa-mv-bench table tbody tr");

for (const lang of ["en", "es"]) {
  test("the whole lab with mistakes, the air bubble run and Copy my data (" + lang + ")", async ({page, context}) => {
    const es = lang === "es", t = tx(es);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "?seed=" + SEED + (es ? "&lang=es" : ""));
    await expect(page.locator("h1")).toHaveText(t("Molar Volume of Hydrogen Lab"));
    await expect(page.locator("#zsa-mv-back")).toHaveAttribute("href", "https://zornscience.org/" + (es ? "es/" : "") + LESSON);
    const run = model.generate(SEED), w = model.results(run);

    // Parts 1 to 3: prepare, collect and read. Five readings go into the Data table.
    await act(page, 2);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText("0.0308 g");
    await act(page, 7);
    await expect(page.locator('[data-zsa-key="reading"]')).toHaveText("32.3 mL");
    await expect(page.locator("#zsa-mv-task-title")).toHaveText(t("Read the conditions"));
    await act(page, 2);
    // The vapor step shows the table and points at the run's row.
    await expect(page.locator(".zsa-mv-vapor tbody tr")).toHaveCount(7);
    await expect(page.locator("#zsa-mv-task")).toContainText(fill(t("Your water is at {t} °C. Find that row in the table."), {t: 23}));
    await act(page, 1);
    await expect(page.locator("#zsa-mv-task-title")).toHaveText(t("Find the molar volume"));
    await expect(rows(page)).toHaveCount(5);
    for (const v of ["0.0308 g", "32.3 mL", "23 °C", "756 mmHg", "21.1 mmHg"]) await expect(page.locator("#zsa-mv-bench table")).toContainText(v);

    // Moles: the choices are the right value and three mistakes, smallest first. Pick one, two mistakes, the work.
    await expect(page.locator(".zsa-mv-choices").first().locator(".zsa-mv-choice")).toHaveText(["0.00127 mol", "0.00254 mol", "0.0152 mol", "0.749 mol"]);
    await check(page, "moles");
    await expect(page.locator("#zsa-mv-fb-moles")).toContainText(t("Pick one answer."));
    await check(page, "moles", "h2");
    await expect(page.locator("#zsa-mv-fb-moles")).toHaveClass(/retry/);
    await expect(page.locator("#zsa-mv-fb-moles")).toContainText(t("Not yet."));
    await expect(key(page, "check-moles")).toBeFocused();
    await check(page, "moles", "double");
    await expect(page.locator("#zsa-mv-fb-moles")).toContainText(t("That doubles the moles. The 2 in the equation is in front of HCl, not H₂, so 1 Mg makes 1 H₂."));
    await expect(page.locator(".zsa-mv-work")).toContainText("0.0308 g Mg × (1 mol Mg ÷ 24.31 g Mg) = 0.00127 mol Mg");
    await check(page, "moles", "right");
    await expect(page.locator("#zsa-mv-fb-moles")).toHaveClass(/good/);
    await expect(key(page, "moles:right")).toBeDisabled();
    // Pressure: the barometer alone, then right.
    await expect(page.locator(".zsa-mv-choices").nth(1).locator(".zsa-mv-choice")).toHaveText(["734.9 mmHg", "738.9 mmHg", "756.0 mmHg", "777.1 mmHg"]);
    await check(page, "pressure", "barometer");
    await expect(page.locator("#zsa-mv-fb-pressure")).toContainText(t("That is the barometer, the pressure of all the gas in the tube. Part of it is water vapor, so subtract the water vapor pressure."));
    await check(page, "pressure", "right");
    await expect(page.locator("#zsa-mv-fb-pressure")).toContainText("756 mmHg − 21.1 mmHg = 734.9 mmHg");
    // Volume at STP: the temperature in °C, then right.
    await expect(page.locator(".zsa-mv-choices").nth(2).locator(".zsa-mv-choice")).toHaveText(["28.8 mL", "29.6 mL", "33.9 mL", "370.7 mL"]);
    await check(page, "stp", "celsius");
    await expect(page.locator("#zsa-mv-fb-stp")).toContainText("23 °C + 273 = 296 K");
    await check(page, "stp", "right");
    // Molar volume: milliliters, then right.
    await expect(page.locator(".zsa-mv-choices").nth(3).locator(".zsa-mv-choice")).toHaveText(["0.0441 L/mol", "22.7 L/mol", "25.4 L/mol", "22677 L/mol"]);
    await check(page, "molar", "milliliters");
    await expect(page.locator("#zsa-mv-fb-molar")).toContainText("28.8 mL = 0.0288 L");
    await check(page, "molar", "right");
    await expect(page.locator(".zsa-mv-done")).toContainText("|22.7 − 22.4| ÷ 22.4 × 100 = 1.3%");
    expect(model.fmt.molar(w.molar)).toBe("22.7");
    await expect(key(page, "copy")).toBeFocused();
    await key(page, "copy").click();
    await expect(page.locator("#zsa-mv-copystatus")).toHaveText(t("Copied. Paste it into your worksheet or document."));
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    for (const s of [t("Molar Volume of Hydrogen Lab"), "1234", "0.0308 g", "32.3 mL", "\t0.00127 mol", "\t734.9 mmHg", "\t28.8 mL", "\t22.7 L/mol", "\t1.3%",
      "https://activities.zornscience.org/molar-volume-lab/?seed=1234" + (es ? "&lang=es" : "")]) expect(copied).toContain(s);

    // The air bubble run: the same magnesium, more gas read, a high molar volume, and why.
    await key(page, "error").check();
    await expect(page).toHaveURL(/error=bubble/);
    await expect(page.locator("#zsa-mv-task-title")).toHaveText(t("Prepare"));
    await act(page, 4);
    await expect(page.locator("#zsa-mv-live")).toHaveText(t("The tube holds the acid with water on top. The water stops a little short of the top, so an air bubble is left."));
    await act(page, 8);
    await expect(page.locator("#zsa-mv-bench table")).toContainText("34.3 mL");
    for (const id of ["moles", "pressure", "stp", "molar"]) await check(page, id, "right");
    await expect(page.locator("#zsa-mv-fb-molar")).toContainText("24.1 L/mol");
    await check(page, "why", "unreacted");
    await expect(page.locator("#zsa-mv-fb-why")).toContainText(t("The magnesium was all gone. Magnesium that did not react would make less hydrogen, so the molar volume would come out low, not high."));
    await check(page, "why", "bubble");
    await expect(page.locator(".zsa-mv-done")).toContainText(t("Explain it in your own words on your worksheet: where the extra gas came from, and why it made the molar volume high."));
    await expect(page.locator("#zsa-mv-datatable")).toContainText(t("Left in the tube (error run)"));
    await expect(page.locator("#zsa-mv-datatable")).toContainText("7.6%");

    // Each run keeps its own progress: the normal run is still finished.
    await key(page, "error").uncheck();
    await expect(page.locator("#zsa-mv-task-title")).toHaveText(t("Find the molar volume"));
    await expect(key(page, "molar:right")).toBeChecked();
    await finish(page);
  });
}

test("the tube close-up shows once there is gas, and the scene title follows the gas", async ({page}) => {
  await open(page, "?seed=" + SEED);
  await act(page, 5);
  await expect(page.locator("#zsa-mv-scene-title")).toContainText("The gas measuring tube is upside down in a beaker of water");
  await expect(page.locator("#zsa-mv-scene-title")).toContainText("The tube is full of liquid.");
  await expect(page.locator(".zsa-mv-closenum")).toHaveCount(0);
  await act(page, 1);
  await expect(page.locator("#zsa-mv-scene-title")).toContainText("About 32 mL of gas is at the top of the tube.");
  await expect(page.locator(".zsa-mv-closenum")).not.toHaveCount(0);
  await expect(page.locator(".zsa-mv-closenum").first()).toHaveText("30");
  await expect(page.locator("#zsa-mv-scene-title")).toContainText("The water inside the tube is higher than the water outside.");
  await act(page, 2);
  await expect(page.locator("#zsa-mv-scene-title")).toContainText("The water inside the tube is at the same level as the water outside.");
  // The air bubble is in the tube as soon as it is turned over.
  await key(page, "error").check();
  await act(page, 5);
  await expect(page.locator("#zsa-mv-scene-title")).toContainText("An air bubble was at the top before the reaction started.");
  await expect(page.locator(".zsa-mv-closenum").first()).toHaveText("0");
  await finish(page);
});

test("normal motion: the action button says Working while it runs and keeps focus, and the magnesium fizzes", async ({page}) => {
  await open(page, "?seed=" + SEED, {reduced: false});
  await key(page, "act").focus();
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).toHaveAttribute("aria-disabled", "true");
  await expect(key(page, "act")).toContainText("Working. Please wait.");
  await expect(key(page, "act")).toBeFocused();
  // A second press while it works does nothing extra.
  await page.keyboard.press("Enter");
  await expect(key(page, "act")).not.toHaveAttribute("aria-disabled", "true", {timeout: 6000});
  await expect(key(page, "act")).toBeFocused();
  await expect(page.locator(".zsa-mv-next")).toContainText("Weigh the magnesium ribbon");
  await act(page, 4);
  await expect(page.locator(".zsa-mv-next")).toContainText("Watch the magnesium react");
  await key(page, "act").click();
  await expect(page.locator("#zsa-mv-scene-title")).toContainText("The magnesium in the copper cage is fizzing, and bubbles rise to the top.");
  await expect(page.locator(".zsa-mv-scene .zsa-mv-fizz")).toHaveCount(1);
  await expect(key(page, "act")).not.toHaveAttribute("aria-disabled", "true", {timeout: 8000});
  await expect(page.locator(".zsa-mv-scene .zsa-mv-fizz")).toHaveCount(0);
  await expect(page.locator("#zsa-mv-live")).toHaveText("The magnesium is gone. Hydrogen gas fills the top of the tube.");
  await finish(page);
});

test("the language switches in place and keeps the run and the readings", async ({page}) => {
  await open(page, "?seed=" + SEED);
  await act(page, 12);
  await check(page, "moles", "times");
  await expect(page.locator("#zsa-mv-fb-moles")).toContainText("That multiplies by the molar mass.");
  await page.getByRole("link", {name: "ES Español"}).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).toHaveText(ES["Molar Volume of Hydrogen Lab"]);
  await expect(page.locator("#zsa-mv-fb-moles")).toContainText(ES["That multiplies by the molar mass. To go from grams to moles, put grams on the bottom: divide by 24.31 g/mol."]);
  await expect(rows(page)).toHaveCount(5);
  await expect(page.locator("#zsa-mv-task-title")).toHaveText(ES["Find the molar volume"]);
  expect(new URL(page.url()).searchParams.get("seed")).toBe(String(SEED));
  await expect(page.locator("#zsa-mv-back")).toHaveAttribute("href", "https://zornscience.org/es/" + LESSON);
  await page.getByRole("link", {name: "EN English"}).click();
  await expect(page.locator("#zsa-mv-task-title")).toHaveText("Find the molar volume");
  await finish(page);
});

test("new run asks first once there is work, and the copy fallback selects the table", async ({page}) => {
  await open(page, "", {noClipboard: true});
  const first = new URL(page.url()).searchParams.get("seed");
  expect(first).toMatch(/^\d+$/);
  await key(page, "new").click();
  const second = new URL(page.url()).searchParams.get("seed");
  expect(second).not.toBe(first);
  await act(page, 1);
  await key(page, "new").click();
  await expect(page.locator("#zsa-mv-confirm")).toBeVisible();
  await expect(key(page, "new-yes")).toBeFocused();
  await key(page, "new-no").click();
  expect(new URL(page.url()).searchParams.get("seed")).toBe(second);
  await key(page, "new").click();
  await key(page, "new-yes").click();
  expect(new URL(page.url()).searchParams.get("seed")).not.toBe(second);
  await expect(page.locator("#zsa-mv-bench table tbody")).toHaveText("No readings yet.");
  await act(page, 12);
  for (const id of ["moles", "pressure", "stp", "molar"]) await check(page, id, "right");
  await key(page, "copy").click();
  await expect(page.locator("#zsa-mv-copystatus")).toContainText("The data is selected.");
  expect(await page.evaluate(() => getSelection().toString())).toContain("Molar Volume of Hydrogen Lab");
  await finish(page);
});

test("without the Clipboard API, the browser's own copy command is tried first, so a phone still gets the data", async ({page}) => {
  await page.addInitScript(() => { window.__copyCommands = 0; document.execCommand = (name) => { if (name === "copy") window.__copyCommands++; return true; }; });
  await open(page, "", {noClipboard: true, noCopyCommand: false});
  await act(page, 12);
  for (const id of ["moles", "pressure", "stp", "molar"]) await check(page, id, "right");
  await key(page, "copy").click();
  await expect(page.locator("#zsa-mv-copystatus")).toContainText("Copied.");
  expect(await page.evaluate(() => window.__copyCommands)).toBe(1);
  expect(await page.evaluate(() => getSelection().toString())).toContain("Molar Volume of Hydrogen Lab");
  await finish(page);
});

test("links: back to the lesson, safe from=, clean share link, local requests only, embed", async ({page}) => {
  const requests = [];
  page.on("request", req => requests.push(req.url()));
  const lesson = "https://zornscience.org/science/ap-chemistry/unit-3-properties-of-substances-and-mixtures/3-4-ideal-gas-law/";
  await open(page, "?seed=" + SEED + "&from=" + encodeURIComponent(lesson + "#lab"));
  await expect(page.locator("#zsa-mv-back")).toHaveAttribute("href", lesson + "#lab");
  await page.goto("/molar-volume-lab/?from=" + encodeURIComponent("https://evil.example/"));
  await expect(page.locator("#zsa-mv-back")).toHaveAttribute("href", "https://zornscience.org/" + LESSON);
  await page.getByRole("button", {name: "Share activity"}).click();
  await expect(page.locator("#zsa-header-share-url")).toHaveValue("https://activities.zornscience.org/molar-volume-lab/");
  expect(requests.filter(u => !u.startsWith("http://127.0.0.1"))).toEqual([]);
  await page.goto("/molar-volume-lab/?embed=1&seed=" + SEED);
  await expect(page.locator(".zsa-about")).toBeHidden();
  await expect(page.locator("#zsa-mv-back")).toBeHidden();
  await finish(page);
});

// Every part at phone and laptop sizes in both languages: no sideways scrolling, 44 px targets, and axe.
for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  for (const lang of ["en", "es"]) {
    test("layout and axe at " + width + " px (" + lang + ")", async ({page}) => {
      await page.setViewportSize({width, height});
      const es = lang === "es";
      await open(page, "?seed=" + SEED + "&error=bubble" + (es ? "&lang=es" : ""));
      const look = async label => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + " sideways").toBe(true);
        const small = await page.evaluate(() => Array.from(document.querySelectorAll("#zsa-mv-runbar button, #zsa-mv-runbar label, #zsa-mv-task button, .zsa-mv-choice, .zsa-back"))
          .filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 30), Math.round(r.width), Math.round(r.height)]; })
          .filter(([, w, h]) => w < 44 || h < 44));
        expect(small, label).toEqual([]);
        await axe(page, width + " " + lang + " " + label);
      };
      await look("start");
      await act(page, 11);
      await look("vapor table");
      await act(page, 1);
      await check(page, "moles", "h2");
      await check(page, "moles", "right");
      for (const id of ["pressure", "stp", "molar"]) await check(page, id, "right");
      await check(page, "why", "bubble");
      await look("done");
      await finish(page);
    });
  }
}
